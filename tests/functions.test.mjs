import test from "node:test";
import assert from "node:assert/strict";
import chatHandler, { config as chatConfig } from "../netlify/functions/chat.mjs";
import imageHandler, { config as imageConfig } from "../netlify/functions/image.mjs";
import healthHandler from "../netlify/functions/health.mjs";

function request(url, method = "GET", body = undefined) {
  return new Request(`https://studio.test${url}`, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

const originalFetch = global.fetch;
const originalPrimary = process.env.GEMINI_API_KEY;
const originalBackup = process.env.GEMINI_API_KEY_BACKUP;

test.after(() => {
  global.fetch = originalFetch;
  if (originalPrimary === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = originalPrimary;
  if (originalBackup === undefined) delete process.env.GEMINI_API_KEY_BACKUP; else process.env.GEMINI_API_KEY_BACKUP = originalBackup;
});

test("health endpoint does not reveal API keys", async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY_BACKUP;
  const response = await healthHandler(request("/api/health"));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.configured, false);
  assert.equal(data.availableKeys, 0);
  assert.equal(JSON.stringify(data).includes("GEMINI_API_KEY="), false);
});

test("chat reports missing key without exposing any credential", async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY_BACKUP;
  const response = await chatHandler(request("/api/chat", "POST", { message: "Hello" }));
  const data = await response.json();
  assert.equal(response.status, 503);
  assert.match(data.message, /GEMINI_API_KEY/);
  assert.equal(JSON.stringify(data).includes("AQ."), false);
});

test("chat uses the secret header and returns provider text", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  delete process.env.GEMINI_API_KEY_BACKUP;
  let seenUrl = "";
  let seenHeaders = {};
  let seenBody = {};
  global.fetch = async (url, options) => {
    seenUrl = String(url);
    seenHeaders = options.headers;
    seenBody = JSON.parse(options.body);
    return new Response(JSON.stringify({
      steps: [{ type: "model_output", content: [{ type: "text", text: "Assalam o Alaikum! Test reply." }] }]
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const response = await chatHandler(request("/api/chat", "POST", {
    model: "gemini-3.5-flash-lite", message: "Hello", history: [], systemInstruction: "Be helpful."
  }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.text, "Assalam o Alaikum! Test reply.");
  assert.equal(data.modelUsed, "gemini-3.5-flash-lite");
  assert.equal(seenUrl.includes("unit-test-primary-secret"), false);
  assert.equal(seenHeaders["x-goog-api-key"], "unit-test-primary-secret");
  assert.equal(seenHeaders["Api-Revision"], "2026-05-20");
  assert.equal(seenBody.store, false);
});

test("chat tries the backup account after primary quota failure", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  process.env.GEMINI_API_KEY_BACKUP = "unit-test-backup-secret";
  const attempts = [];
  global.fetch = async (_url, options) => {
    attempts.push(options.headers["x-goog-api-key"]);
    if (attempts.length === 1) {
      return new Response(JSON.stringify({ error: { message: "quota exceeded" } }), { status: 429 });
    }
    return new Response(JSON.stringify({
      steps: [{ type: "model_output", content: [{ type: "text", text: "Backup key worked." }] }]
    }), { status: 200 });
  };
  const response = await chatHandler(request("/api/chat", "POST", { message: "Hello", model: "gemini-3.5-flash-lite" }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.keyUsed, "backup");
  assert.deepEqual(attempts, ["unit-test-primary-secret", "unit-test-backup-secret"]);
});

test("image endpoint returns actual Gemini image bytes", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  delete process.env.GEMINI_API_KEY_BACKUP;
  const fakeImage = Buffer.from("sample-png-image-data-".repeat(20)).toString("base64");
  global.fetch = async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.model, "gemini-3.1-flash-lite-image");
    assert.equal(body.response_format.image_size, "1K");
    return new Response(JSON.stringify({
      steps: [{ type: "model_output", content: [{ type: "image", mime_type: "image/png", data: fakeImage }] }]
    }), { status: 200 });
  };
  const response = await imageHandler(request("/api/image", "POST", {
    model: "gemini-3.1-flash-lite-image", prompt: "A small illustrated moon"
  }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.image.data, fakeImage);
  assert.equal(data.image.mimeType, "image/png");
});


test("chat and image endpoints have per-visitor rate limits", () => {
  assert.equal(chatConfig.rateLimit.windowSize, 60);
  assert.equal(chatConfig.rateLimit.windowLimit, 20);
  assert.equal(imageConfig.rateLimit.windowSize, 60);
  assert.equal(imageConfig.rateLimit.windowLimit, 5);
  assert.deepEqual(chatConfig.rateLimit.aggregateBy, ["ip", "domain"]);
});
