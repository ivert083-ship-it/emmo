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
const modelCatalog = { models: [
  { name: "models/gemini-3.8-flash", baseModelId: "gemini-3.8-flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.5-flash-lite", baseModelId: "gemini-3.5-flash-lite", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.1-flash-lite-image", baseModelId: "gemini-3.1-flash-lite-image", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-nano-banana-3", baseModelId: "gemini-nano-banana-3", supportedGenerationMethods: ["generateContent"] }
] };
const catalogResponse = () => new Response(JSON.stringify(modelCatalog), { status: 200, headers: { "Content-Type": "application/json" } });
const originalPrimary = process.env.GEMINI_API_KEY;
const originalBackup = process.env.GEMINI_API_KEY_BACKUP;
const originalKey3 = process.env.GEMINI_API_KEY_3;
const originalKey4 = process.env.GEMINI_API_KEY_4;
const originalKeysList = process.env.GEMINI_API_KEYS;
const originalDiagnosticsSecret = process.env.AI_DIAGNOSTICS_SECRET;
const originalCloudflareToken = process.env.CLOUDFLARE_API_TOKEN;
const originalCloudflareAccount = process.env.CLOUDFLARE_ACCOUNT_ID;
const originalGeminiImageFlag = process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA;
const originalVercelEnv = process.env.VERCEL_ENV;
// Unit tests must exercise the local limiter; production remains fail-closed.
process.env.VERCEL_ENV = "preview";

test.after(() => {
  global.fetch = originalFetch;
  if (originalPrimary === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = originalPrimary;
  if (originalBackup === undefined) delete process.env.GEMINI_API_KEY_BACKUP; else process.env.GEMINI_API_KEY_BACKUP = originalBackup;
  if (originalKey3 === undefined) delete process.env.GEMINI_API_KEY_3; else process.env.GEMINI_API_KEY_3 = originalKey3;
  if (originalKey4 === undefined) delete process.env.GEMINI_API_KEY_4; else process.env.GEMINI_API_KEY_4 = originalKey4;
  if (originalKeysList === undefined) delete process.env.GEMINI_API_KEYS; else process.env.GEMINI_API_KEYS = originalKeysList;
  if (originalDiagnosticsSecret === undefined) delete process.env.AI_DIAGNOSTICS_SECRET; else process.env.AI_DIAGNOSTICS_SECRET = originalDiagnosticsSecret;
  if (originalCloudflareToken === undefined) delete process.env.CLOUDFLARE_API_TOKEN; else process.env.CLOUDFLARE_API_TOKEN = originalCloudflareToken;
  if (originalCloudflareAccount === undefined) delete process.env.CLOUDFLARE_ACCOUNT_ID; else process.env.CLOUDFLARE_ACCOUNT_ID = originalCloudflareAccount;
  if (originalGeminiImageFlag === undefined) delete process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA; else process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA = originalGeminiImageFlag;
  if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = originalVercelEnv;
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

test("chat uses the Offline Reply Vault when no provider credentials exist", async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY_BACKUP;
  delete process.env.CLOUDFLARE_API_TOKEN;
  delete process.env.CLOUDFLARE_ACCOUNT_ID;
  const response = await chatHandler(request("/api/chat", "POST", { message: "Hello" }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.offline, true);
  assert.equal(JSON.stringify(data).includes("AQ."), false);
});

test("chat uses the secret header and returns provider text", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  delete process.env.GEMINI_API_KEY_BACKUP;
  let seenUrl = "";
  let seenHeaders = {};
  let seenBody = {};
  global.fetch = async (url, options) => {
    if (String(url).includes("/models")) return catalogResponse();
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
  assert.equal(seenHeaders["Api-Revision"], undefined);
  assert.equal(seenBody.store, false);
});

test("chat tries the next model on key 1 before switching to key 2", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  process.env.GEMINI_API_KEY_BACKUP = "unit-test-backup-secret";
  const attempts = [];
  global.fetch = async (_url, options) => {
    if (String(_url).includes("/models")) return catalogResponse();
    const body = JSON.parse(options.body);
    attempts.push({ key: options.headers["x-goog-api-key"], model: body.model });
    if (attempts.length === 1) {
      return new Response(JSON.stringify({ error: { message: "high demand" } }), { status: 503 });
    }
    return new Response(JSON.stringify({
      steps: [{ type: "model_output", content: [{ type: "text", text: "Primary key fallback worked." }] }]
    }), { status: 200 });
  };
  const response = await chatHandler(request("/api/chat", "POST", { message: "Hello" }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.keyUsed, "primary");
  assert.deepEqual(attempts.map(item => item.key), ["unit-test-primary-secret", "unit-test-primary-secret"]);
  assert.deepEqual(attempts.map(item => item.model), ["gemini-3.5-flash-lite", "gemini-3.8-flash"]);
});

test("all models on the first three Gemini keys failing returns Offline Vault fallback", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  process.env.GEMINI_API_KEY_BACKUP = "unit-test-backup-secret";
  process.env.GEMINI_API_KEY_3 = "unit-test-third-secret";
  delete process.env.GEMINI_API_KEY_4;
  delete process.env.GEMINI_API_KEYS;
  delete process.env.CLOUDFLARE_API_TOKEN;
  delete process.env.CLOUDFLARE_ACCOUNT_ID;
  const attempts = [];
  global.fetch = async (_url, options) => {
    if (String(_url).includes("/models")) return catalogResponse();
    attempts.push(options.headers["x-goog-api-key"]);
    return new Response(JSON.stringify({ error: { message: "temporarily overloaded" } }), { status: 503 });
  };
  const response = await chatHandler(request("/api/chat", "POST", { message: "Hello" }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.offline, true);
  assert.equal(attempts.length, 6);
  assert.equal(attempts.includes("unit-test-third-secret"), true);
  assert.deepEqual([...new Set(attempts)], [
    "unit-test-primary-secret",
    "unit-test-backup-secret",
    "unit-test-third-secret"
  ]);
});

test("GEMINI_API_KEYS comma list supplies extra rotation keys", async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY_BACKUP;
  delete process.env.GEMINI_API_KEY_3;
  delete process.env.GEMINI_API_KEY_4;
  process.env.GEMINI_API_KEYS = "list-key-one, list-key-two";
  const attempts = [];
  global.fetch = async (_url, options) => {
    if (String(_url).includes("/models")) return catalogResponse();
    attempts.push(options.headers["x-goog-api-key"]);
    if (attempts.length === 1) {
      return new Response(JSON.stringify({ error: { message: "quota exceeded" } }), { status: 429 });
    }
    return new Response(JSON.stringify({
      steps: [{ type: "model_output", content: [{ type: "text", text: "List key worked." }] }]
    }), { status: 200 });
  };
  const response = await chatHandler(request("/api/chat", "POST", { message: "Hello", model: "gemini-3.5-flash-lite" }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.keyUsed, "key5");
  assert.deepEqual(attempts, ["list-key-one", "list-key-one"]);
});

test("image endpoint uses Nano Banana only when free quota is explicitly enabled", async () => {
  process.env.GEMINI_API_KEY = "unit-test-primary-secret";
  delete process.env.GEMINI_API_KEY_BACKUP;
  process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA = "true";
  const fakeImage = Buffer.from("sample-png-image-data-".repeat(20)).toString("base64");
  global.fetch = async (_url, options) => {
    if (String(_url).includes("/models")) return catalogResponse();
    const body = JSON.parse(options.body);
    assert.equal(body.model, "gemini-nano-banana-3");
    assert.deepEqual(body.response_format, { type: "image" });
    return new Response(JSON.stringify({
      status: "completed",
      output_image: { mime_type: "image/png", data: fakeImage }
    }), { status: 200 });
  };
  const response = await imageHandler(request("/api/image", "POST", {
    model: "gemini-nano-banana-3", prompt: "A small illustrated moon"
  }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.image.data, fakeImage);
  assert.equal(data.image.mimeType, "image/png");
});


test("chat and image handlers delegate to the shared limiter instead of platform-local limits", () => {
  assert.deepEqual(chatConfig, { path: "/api/chat", method: "POST" });
  assert.deepEqual(imageConfig, { path: "/api/image", method: "POST" });
});


test("deep Gemini diagnostics require a private request header, never a query-string secret", async () => {
  process.env.AI_DIAGNOSTICS_SECRET = "private-diagnostics-test-secret";
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY_BACKUP;
  delete process.env.GEMINI_API_KEY_3;
  delete process.env.GEMINI_API_KEY_4;
  delete process.env.GEMINI_API_KEYS;
  const denied = await healthHandler(request("/api/health?deep=1&secret=private-diagnostics-test-secret"));
  assert.equal(denied.status, 403);
  const allowed = await healthHandler(new Request("https://studio.test/api/health?deep=1", {
    headers: { "x-emmo-diagnostics-secret": "private-diagnostics-test-secret" }
  }));
  const data = await allowed.json();
  assert.equal(allowed.status, 200);
  assert.equal(data.deep.summary.keysPresent, 0);
  assert.equal(JSON.stringify(data).includes("private-diagnostics-test-secret"), false);
});
