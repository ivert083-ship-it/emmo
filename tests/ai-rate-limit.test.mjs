import test from "node:test";
import assert from "node:assert/strict";
import { enforceAiRequest } from "../netlify/functions/_shared/rate-limit.mjs";
import { HttpError, errorResponse } from "../netlify/functions/_shared/http.mjs";

const ENV = [
  "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "NODE_ENV", "VERCEL", "VERCEL_ENV", "NETLIFY", "CONTEXT",
  "CHAT_IP_HOURLY_LIMIT", "CHAT_IP_DAILY_LIMIT", "CHAT_GLOBAL_DAILY_LIMIT",
  "IMAGE_IP_HOURLY_LIMIT", "IMAGE_IP_DAILY_LIMIT", "IMAGE_GLOBAL_DAILY_LIMIT"
];
function isolateEnv(t, values) {
  const before = Object.fromEntries(ENV.map(key => [key, process.env[key]]));
  for (const key of ENV) delete process.env[key];
  Object.assign(process.env, values);
  t.after(() => {
    for (const key of ENV) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
  });
}
const req = (ip = "203.0.113.27") => new Request("https://emmo.example/api/chat", {
  method: "POST", headers: { "x-real-ip": ip }, body: "{}"
});

test("shared limiter uses one atomic Upstash EVAL with hashed per-IP and global keys", async t => {
  isolateEnv(t, { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "https://redis.example.test", UPSTASH_REDIS_REST_TOKEN: "test-token" });
  const originalFetch = globalThis.fetch;
  let command;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://redis.example.test");
    assert.equal(options.headers.Authorization, "Bearer test-token");
    command = JSON.parse(options.body);
    return new Response(JSON.stringify({ result: [1, 0, 0] }), { status: 200 });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  await enforceAiRequest(req(), "chat");
  assert.equal(command[0], "EVAL");
  assert.equal(command[2], "3");
  assert.equal(command.length, 12);
  assert.ok(command[3].includes("203.0.113.27") === false);
  assert.deepEqual(command.slice(6, 9), ["20", "150", "1500"]);
  assert.equal(command[9], "3700");
  assert.equal(command[10], command[11]);
});

test("Vercel preview does not mistake NODE_ENV=production for production target", async t => {
  isolateEnv(t, { NODE_ENV: "production", VERCEL: "1", VERCEL_ENV: "preview" });
  // Preview has no Upstash credentials yet; requests must still exercise the
  // Gemini and Offline Vault paths under the isolated local request limiter.
  await enforceAiRequest(req("203.0.113.28"), "chat");
});

test("Vercel production still fails closed when shared storage is absent", async t => {
  isolateEnv(t, { NODE_ENV: "production", VERCEL: "1", VERCEL_ENV: "production" });
  await assert.rejects(() => enforceAiRequest(req("203.0.113.29"), "chat"), error =>
    error instanceof HttpError && error.status === 503 && error.details.code === "RATE_LIMIT_STORE_UNAVAILABLE"
  );
});

test("production fails closed when shared storage is absent", async t => {
  isolateEnv(t, { NODE_ENV: "production" });
  await assert.rejects(() => enforceAiRequest(req(), "chat"), error =>
    error instanceof HttpError && error.status === 503 && error.details.code === "RATE_LIMIT_STORE_UNAVAILABLE"
  );
});

test("production fails closed when Upstash is unavailable", async t => {
  isolateEnv(t, { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "https://redis.example.test", UPSTASH_REDIS_REST_TOKEN: "test-token" });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("unavailable", { status: 503 });
  t.after(() => { globalThis.fetch = originalFetch; });
  await assert.rejects(() => enforceAiRequest(req(), "chat"), error => error.status === 503);
});

test("shared limiter returns scoped 429 details and HTTP Retry-After", async t => {
  isolateEnv(t, { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "https://redis.example.test", UPSTASH_REDIS_REST_TOKEN: "test-token" });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ result: [0, 2, 83] }), { status: 200 });
  t.after(() => { globalThis.fetch = originalFetch; });
  let caught;
  try { await enforceAiRequest(req(), "chat"); } catch (error) { caught = error; }
  assert.ok(caught instanceof HttpError);
  assert.equal(caught.status, 429);
  assert.equal(caught.details.limitScope, "daily");
  assert.equal(caught.details.retryAfter, 83);
  const response = errorResponse(caught);
  assert.equal(response.headers.get("Retry-After"), "83");
  assert.equal((await response.json()).details.code, "RATE_LIMITED");
});

test("local development limiter applies configurable chat caps without shared credentials", async t => {
  isolateEnv(t, { NODE_ENV: "development", CHAT_IP_HOURLY_LIMIT: "1" });
  await enforceAiRequest(req("192.0.2.18"), "chat");
  await assert.rejects(() => enforceAiRequest(req("192.0.2.18"), "chat"), error =>
    error.status === 429 && error.details.limitScope === "hourly"
  );
});

test("image endpoint uses its smaller documented default quotas", async t => {
  isolateEnv(t, { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "https://redis.example.test", UPSTASH_REDIS_REST_TOKEN: "test-token" });
  const originalFetch = globalThis.fetch;
  let command;
  globalThis.fetch = async (_url, options) => {
    command = JSON.parse(options.body);
    return new Response(JSON.stringify({ result: [1, 0, 0] }), { status: 200 });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  await enforceAiRequest(req("198.51.100.9"), "image");
  assert.deepEqual(command.slice(6, 9), ["6", "20", "150"]);
});

test("unknown AI endpoint kinds are rejected", async () => {
  await assert.rejects(() => enforceAiRequest(req(), "video"), TypeError);
});
