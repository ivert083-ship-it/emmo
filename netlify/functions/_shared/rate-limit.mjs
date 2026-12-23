import { createHash, timingSafeEqual } from "node:crypto";
import { HttpError } from "./http.mjs";

const SCRIPT = `
local limits = { tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3]) }
local ttls = { tonumber(ARGV[4]), tonumber(ARGV[5]), tonumber(ARGV[6]) }
for i = 1, 3 do
  local current = tonumber(redis.call("GET", KEYS[i]) or "0")
  if current >= limits[i] then
    local ttl = redis.call("TTL", KEYS[i])
    if ttl < 1 then ttl = ttls[i] end
    return { 0, i, ttl }
  end
end
for i = 1, 3 do
  local count = redis.call("INCR", KEYS[i])
  if count == 1 then redis.call("EXPIRE", KEYS[i], ttls[i]) end
end
return { 1, 0, 0 }
`;

const memory = new Map();
const isProductionRuntime = () => process.env.NODE_ENV === "production"
  || (process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production")
  || (process.env.NETLIFY === "true" && process.env.CONTEXT === "production")
  || process.env.RENDER === "true";
const positiveInt = (name, fallback) => {
  const value = Number.parseInt(process.env[name] || "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};
const sha = value => createHash("sha256").update(value).digest("hex");

function requestIp(request) {
  const direct = request.headers.get("cf-connecting-ip")
    || request.headers.get("x-nf-client-connection-ip")
    || request.headers.get("x-real-ip")
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return direct || "unknown";
}

function verifyFamilyPin(request) {
  const expected = String(process.env.FAMILY_PIN || "");
  if (!expected) return;
  const supplied = String(request.headers.get("x-family-pin") || "");
  if (!supplied) throw new HttpError(401, "A family PIN is required to use AI.", { code: "FAMILY_PIN_REQUIRED" });
  const expectedHash = createHash("sha256").update(expected).digest();
  const suppliedHash = createHash("sha256").update(supplied).digest();
  if (!timingSafeEqual(expectedHash, suppliedHash)) {
    throw new HttpError(403, "The family PIN is incorrect.", { code: "FAMILY_PIN_INVALID" });
  }
}

function utcWindows(now = new Date()) {
  const date = now.toISOString().slice(0, 10);
  const hour = now.toISOString().slice(0, 13).replace(/[-T:]/g, "");
  const nextMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return { date, hour, dayTtl: Math.max(60, Math.ceil((nextMidnight - now.getTime()) / 1000) + 60) };
}

async function upstashEval(keys, limits, ttls) {
  const url = String(process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
  const token = String(process.env.UPSTASH_REDIS_REST_TOKEN || "");
  if (!url || !token) throw new Error("Shared rate-limit storage is not configured.");
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", SCRIPT, String(keys.length), ...keys, ...limits.map(String), ...ttls.map(String)])
  });
  if (!response.ok) throw new Error(`Shared rate-limit storage returned HTTP ${response.status}.`);
  const payload = await response.json();
  if (payload?.error) throw new Error("Shared rate-limit storage rejected the request.");
  if (!Array.isArray(payload?.result)) throw new Error("Shared rate-limit storage returned an invalid result.");
  return payload.result;
}

function localConsume(keys, limits, ttls, now = Date.now()) {
  for (let i = 0; i < keys.length; i++) {
    const current = memory.get(keys[i]);
    if (current && current.count >= limits[i] && current.expiresAt > now) {
      return { allowed: false, index: i + 1, retryAfter: Math.max(1, Math.ceil((current.expiresAt - now) / 1000)) };
    }
  }
  for (let i = 0; i < keys.length; i++) {
    const current = memory.get(keys[i]);
    memory.set(keys[i], {
      count: current && current.expiresAt > now ? current.count + 1 : 1,
      expiresAt: current && current.expiresAt > now ? current.expiresAt : now + ttls[i] * 1000
    });
  }
  return { allowed: true, index: 0, retryAfter: 0 };
}

export async function enforceAiRequest(request, kind) {
  if (!["chat", "image"].includes(kind)) throw new TypeError("Unknown AI endpoint.");
  verifyFamilyPin(request);
  const ipHash = sha(requestIp(request));
  const { date, hour, dayTtl } = utcWindows();
  const limits = kind === "chat"
    ? [positiveInt("CHAT_IP_HOURLY_LIMIT", 20), positiveInt("CHAT_IP_DAILY_LIMIT", 150), positiveInt("CHAT_GLOBAL_DAILY_LIMIT", 1500)]
    : [positiveInt("IMAGE_IP_HOURLY_LIMIT", 6), positiveInt("IMAGE_IP_DAILY_LIMIT", 20), positiveInt("IMAGE_GLOBAL_DAILY_LIMIT", 150)];
  const ttls = [3700, dayTtl, dayTtl];
  const keys = [
    `emmo:ai:${kind}:ip:${ipHash}:hour:${hour}`,
    `emmo:ai:${kind}:ip:${ipHash}:day:${date}`,
    `emmo:ai:${kind}:global:day:${date}`
  ];
  let outcome;
  try {
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      const result = await upstashEval(keys, limits, ttls);
      outcome = { allowed: Number(result[0]) === 1, index: Number(result[1]) || 0, retryAfter: Math.max(1, Number(result[2]) || 60) };
    } else if (isProductionRuntime()) {
      throw new Error("Shared rate-limit storage is not configured.");
    } else {
      outcome = localConsume(keys, limits, ttls);
    }
  } catch (error) {
    console.error("AI rate-limit storage unavailable:", error?.message || error);
    if (isProductionRuntime()) {
      throw new HttpError(503, "AI is temporarily unavailable because request protection is not ready. Please try again later.", { code: "RATE_LIMIT_STORE_UNAVAILABLE" });
    }
    outcome = localConsume(keys, limits, ttls);
  }
  if (!outcome.allowed) {
    throw new HttpError(429, "AI request limit reached. Please wait before trying again.", {
      code: "RATE_LIMITED",
      retryAfter: outcome.retryAfter,
      limitScope: outcome.index === 1 ? "hourly" : outcome.index === 2 ? "daily" : "global-daily"
    });
  }
}
