import { createHash } from "node:crypto";
import { HttpError } from "./http.mjs";

const LUA = `
for i = 1, 3 do
  local current = tonumber(redis.call("GET", KEYS[i]) or "0")
  if current >= tonumber(ARGV[i]) then
    local ttl = redis.call("TTL", KEYS[i])
    if ttl < 1 then ttl = tonumber(ARGV[i + 3]) end
    return { 0, i, ttl }
  end
end
for i = 1, 3 do
  local count = redis.call("INCR", KEYS[i])
  if count == 1 then redis.call("EXPIRE", KEYS[i], tonumber(ARGV[i + 3])) end
end
return { 1, 0, 0 }
`;

const localCounters = new Map();
const hash = value => createHash("sha256").update(value).digest("hex");
const isProduction = () => {
  // Vercel preview builds run with NODE_ENV=production; prefer the platform's
  // deployment target so Preview can use its isolated in-memory test limiter.
  if (process.env.VERCEL === "1") return process.env.VERCEL_ENV === "production";
  if (process.env.NETLIFY === "true") return process.env.CONTEXT === "production";
  if (process.env.RENDER === "true") return true;
  return process.env.NODE_ENV === "production";
};

function positiveLimit(name, fallback) {
  const parsed = Number.parseInt(process.env[name] || "", 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const value = request.headers.get("cf-connecting-ip")
    || request.headers.get("x-nf-client-connection-ip")
    || request.headers.get("x-real-ip")
    || forwarded
    || "unknown";
  return String(value).slice(0, 128);
}

function utcWindow(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const hour = now.toISOString().slice(0, 13).replace(/[-T:]/g, "");
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return { day, hour, dayTtl: Math.max(60, Math.ceil((midnight - now.getTime()) / 1000) + 60) };
}

function localConsume(keys, limits, ttlSeconds, now = Date.now()) {
  if (localCounters.size > 10_000) {
    for (const [key, value] of localCounters) if (value.expiresAt <= now) localCounters.delete(key);
  }
  for (let i = 0; i < keys.length; i += 1) {
    const current = localCounters.get(keys[i]);
    if (current && current.expiresAt > now && current.count >= limits[i]) {
      return { allowed: false, index: i + 1, retryAfter: Math.max(1, Math.ceil((current.expiresAt - now) / 1000)) };
    }
  }
  for (let i = 0; i < keys.length; i += 1) {
    const current = localCounters.get(keys[i]);
    const active = current && current.expiresAt > now;
    localCounters.set(keys[i], {
      count: active ? current.count + 1 : 1,
      expiresAt: active ? current.expiresAt : now + ttlSeconds[i] * 1000
    });
  }
  return { allowed: true, index: 0, retryAfter: 0 };
}

async function consumeShared(keys, limits, ttlSeconds) {
  const endpoint = String(process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
  const token = String(process.env.UPSTASH_REDIS_REST_TOKEN || "");
  if (!endpoint || !token) throw new Error("Shared rate-limit storage is not configured.");
  const parsed = new URL(endpoint);
  if (parsed.protocol !== "https:") throw new Error("Shared rate-limit storage must use HTTPS.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", LUA, "3", ...keys, ...limits.map(String), ...ttlSeconds.map(String)]),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Shared rate-limit storage returned HTTP ${response.status}.`);
    const payload = await response.json();
    const result = payload?.result;
    if (payload?.error || !Array.isArray(result) || result.length < 3) throw new Error("Shared rate-limit storage returned an invalid response.");
    return { allowed: Number(result[0]) === 1, index: Number(result[1]) || 0, retryAfter: Math.max(1, Number(result[2]) || 60) };
  } finally {
    clearTimeout(timeout);
  }
}

export async function enforceAiRequest(request, kind) {
  if (kind !== "chat" && kind !== "image") throw new TypeError("Unknown AI endpoint.");
  const { day, hour, dayTtl } = utcWindow();
  const limits = kind === "chat"
    ? [positiveLimit("CHAT_IP_HOURLY_LIMIT", 20), positiveLimit("CHAT_IP_DAILY_LIMIT", 150), positiveLimit("CHAT_GLOBAL_DAILY_LIMIT", 1500)]
    : [positiveLimit("IMAGE_IP_HOURLY_LIMIT", 6), positiveLimit("IMAGE_IP_DAILY_LIMIT", 20), positiveLimit("IMAGE_GLOBAL_DAILY_LIMIT", 150)];
  const ttlSeconds = [3700, dayTtl, dayTtl];
  const ipHash = hash(clientIp(request));
  const keys = [
    `emmo:ai:${kind}:ip:${ipHash}:hour:${hour}`,
    `emmo:ai:${kind}:ip:${ipHash}:day:${day}`,
    `emmo:ai:${kind}:global:day:${day}`
  ];
  let outcome;
  try {
    outcome = await consumeShared(keys, limits, ttlSeconds);
  } catch (error) {
    console.error("AI shared rate-limit check failed:", error?.name || "Error");
    if (isProduction()) throw new HttpError(503, "AI is temporarily unavailable because request protection is not ready. Please try again later.", { code: "RATE_LIMIT_STORE_UNAVAILABLE" });
    outcome = localConsume(keys, limits, ttlSeconds);
  }
  if (!outcome.allowed) {
    const scopes = ["hourly", "daily", "global-daily"];
    throw new HttpError(429, "AI request limit reached. Please wait before trying again.", {
      code: "RATE_LIMITED", retryAfter: outcome.retryAfter, limitScope: scopes[outcome.index - 1] || "unknown"
    });
  }
}

export function rateLimitHealth() {
  const sharedStorageConfigured = Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
  const deploymentTarget = process.env.VERCEL_ENV
    || process.env.CONTEXT
    || (process.env.RENDER === "true" ? "production" : "local");
  return {
    deploymentTarget,
    sharedStorageConfigured,
    productionReady: deploymentTarget !== "production" || sharedStorageConfigured
  };
}
