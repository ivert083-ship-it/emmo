import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { enforceAiRequest } from "../netlify/functions/_shared/rate-limit.mjs";
import { HttpError, errorResponse } from "../netlify/functions/_shared/http.mjs";

const envKeys = [
  "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "NODE_ENV", "FAMILY_PIN",
  "CHAT_IP_HOURLY_LIMIT", "CHAT_IP_DAILY_LIMIT", "CHAT_GLOBAL_DAILY_LIMIT",
  "IMAGE_IP_HOURLY_LIMIT", "IMAGE_IP_DAILY_LIMIT", "IMAGE_GLOBAL_DAILY_LIMIT"
];

function saveEnv() {
  const saved = Object.fromEntries(envKeys.map(key => [key, process.env[key]]));
  return () => {
    for (const key of envKeys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  };
}

test("shared Upstash limiter sends one atomic EVAL for per-IP and global daily caps", async t => {
  const restore = saveEnv();
  t.after(restore);
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.test";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
  process.env.NODE_ENV = "production";
  delete process.env.FAMILY_PIN;
  let command;
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://redis.example.test");
    assert.equal(options.headers.Authorization, "Bearer test-token");
    command = JSON.parse(options.body);
    return new Response(JSON.stringify({ result: [1, 0, 0] }), { status: 200 });
  };
  const request = new Request("https://app.example/api/chat", {
    method: "POST", headers: { "x-real-ip": "203.0.113.4" }, body: "{}"
  });
  await enforceAiRequest(request, "chat");
  assert.equal(command[0], "EVAL");
  assert.equal(command[2], "3");
  assert.equal(command.length, 12);
  assert.ok(command[3].includes("203.0.113.4") === false, "IP identifiers must be hashed");
  assert.equal(command[9], "3700");
  assert.equal(command[10], command[11]);
});

test("production fails closed when shared rate-limit credentials are absent", async t => {
  const restore = saveEnv();
  t.after(restore);
  process.env.NODE_ENV = "production";
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  const request = new Request("https://app.example/api/chat", { method: "POST", body: "{}" });
  await assert.rejects(() => enforceAiRequest(request, "chat"), error => error.status === 503);
});

test("optional family PIN rejects missing and incorrect values and accepts the configured PIN", async t => {
  const restore = saveEnv();
  t.after(restore);
  process.env.NODE_ENV = "development";
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  process.env.FAMILY_PIN = "4826";
  const missing = new Request("https://app.example/api/chat", { method: "POST", body: "{}" });
  await assert.rejects(() => enforceAiRequest(missing, "chat"), error => error.status === 401 && error.details.code === "FAMILY_PIN_REQUIRED");
  const incorrect = new Request("https://app.example/api/chat", { method: "POST", headers: { "x-family-pin": "1111" }, body: "{}" });
  await assert.rejects(() => enforceAiRequest(incorrect, "chat"), error => error.status === 403 && error.details.code === "FAMILY_PIN_INVALID");
  const correct = new Request("https://app.example/api/chat", { method: "POST", headers: { "x-family-pin": "4826" }, body: "{}" });
  await assert.doesNotReject(() => enforceAiRequest(correct, "chat"));
});

test("429 responses expose a Retry-After header", async t => {
  const restore = saveEnv();
  t.after(restore);
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.test";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
  process.env.NODE_ENV = "production";
  delete process.env.FAMILY_PIN;
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => new Response(JSON.stringify({ result: [0, 3, 90] }), { status: 200 });
  const request = new Request("https://app.example/api/image", { method: "POST", body: "{}" });
  await assert.rejects(() => enforceAiRequest(request, "image"), error => error.status === 429 && error.details.retryAfter === 90);
});

test("HTTP error response includes Retry-After for rate-limited requests", async () => {
  const response = errorResponse(new HttpError(429, "AI request limit reached.", { retryAfter: 75, code: "RATE_LIMITED" }));
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "75");
  const payload = await response.json();
  assert.equal(payload.details.code, "RATE_LIMITED");
});


test("Vercel and Render route chat/image through the same protected Netlify handlers", async () => {
  const [apiChat, apiImage, server, chatHandler, imageHandler] = await Promise.all([
    readFile(new URL("../api/chat.mjs", import.meta.url), "utf8"),
    readFile(new URL("../api/image.mjs", import.meta.url), "utf8"),
    readFile(new URL("../server.mjs", import.meta.url), "utf8"),
    readFile(new URL("../netlify/functions/chat.mjs", import.meta.url), "utf8"),
    readFile(new URL("../netlify/functions/image.mjs", import.meta.url), "utf8")
  ]);
  assert.match(apiChat, /\.\.\/netlify\/functions\/chat\.mjs/);
  assert.match(apiImage, /\.\.\/netlify\/functions\/image\.mjs/);
  assert.match(server, /\.\/netlify\/functions\/chat\.mjs/);
  assert.match(server, /\.\/netlify\/functions\/image\.mjs/);
  assert.doesNotMatch(chatHandler, /rateLimit\s*:/);
  assert.doesNotMatch(imageHandler, /rateLimit\s*:/);
});
