import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import chatHandler from "../netlify/functions/chat.mjs";
import imageHandler from "../netlify/functions/image.mjs";

const ENV_KEYS = [
  "GEMINI_API_KEY", "GEMINI_API_KEY_BACKUP", "GEMINI_API_KEY_3", "GEMINI_API_KEY_4", "GEMINI_API_KEYS",
  "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_TEXT_MODEL",
  "EMMO_GEMINI_IMAGE_FREE_QUOTA", "AI_DIAGNOSTICS_SECRET"
];
const originalEnv = Object.fromEntries(ENV_KEYS.map(key => [key, process.env[key]]));
const originalFetch = global.fetch;
const originalNodeEnv = process.env.NODE_ENV;
const catalog = { models: [
  { name: "models/gemini-3.5-flash-lite", baseModelId: "gemini-3.5-flash-lite", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.1-flash-lite", baseModelId: "gemini-3.1-flash-lite", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.8-flash", baseModelId: "gemini-3.8-flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-nano-banana-3", baseModelId: "gemini-nano-banana-3", supportedGenerationMethods: ["generateContent"] }
] };
const catalogResponse = () => new Response(JSON.stringify(catalog), { status: 200, headers: { "Content-Type": "application/json" } });
const json = (payload, status = 200) => new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });
const textSuccess = text => json({ steps: [{ type: "model_output", content: [{ type: "text", text }] }] });
const fakeImage = Buffer.from("fake-family-safe-image-".repeat(20)).toString("base64");
const imageSuccess = () => json({ success: true, result: { image: fakeImage } });
let requestSequence = 0;
const request = (path, body) => new Request("https://studio.test" + path, {
  method: "POST",
  // Unique test IPs prevent unrelated test cases from sharing the in-memory
  // preview/local limiter counters and creating order-dependent 429 responses.
  headers: {
    "Content-Type": "application/json",
    "x-forwarded-for": `198.51.100.${(++requestSequence % 240) + 1}`
  },
  body: JSON.stringify(body)
});
function clearProviderEnv() {
  for (const key of ENV_KEYS) delete process.env[key];
  process.env.NODE_ENV = "test";
}
function cloudflareCredentials() {
  process.env.CLOUDFLARE_API_TOKEN = "test-cloudflare-token";
  process.env.CLOUDFLARE_ACCOUNT_ID = "test-cloudflare-account";
}

test.after(() => {
  global.fetch = originalFetch;
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

test("Roman Urdu image prompt is translated with the fast Gemini model and safely falls back to original", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-prompt-translate";
  let usedModel = "";
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      usedModel = body.model;
      assert.equal(body.stream, true);
      assert.match(body.system_instruction, /short, clear English image-generation prompt/i);
      return new Response(`event: step.delta
data: {"event_type":"step.delta","delta":{"type":"text","text":"A colorful illustrated garden with tulips."}}

`, { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const { translateGeminiImagePrompt } = await import("../netlify/functions/_shared/gemini.mjs");
  const translated = await translateGeminiImagePrompt("Phoolon wala pyara garden banao", 1_500);
  assert.equal(usedModel, "gemini-3.5-flash-lite");
  assert.equal(translated, "A colorful illustrated garden with tulips.");
});

test("a Gemini model that returns quota is skipped for the next message", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-quota-cooldown-primary";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-quota-cooldown-backup";
  const attempts = [];
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      attempts.push({ key: options.headers["x-goog-api-key"], model: body.model });
      if (body.model === "gemini-3.5-flash-lite") {
        return json({ error: { message: "Resource exhausted" } }, 429);
      }
      return new Response(`event: step.delta
data: {"event_type":"step.delta","delta":{"type":"text","text":"OK"}}

`, { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const { streamGeminiChat } = await import("../netlify/functions/_shared/gemini.mjs");
  const requestBody = { message: "Reply OK", history: [], systemInstruction: "Reply briefly." };
  const first = await streamGeminiChat(requestBody, () => {}, {
    deadline: Date.now() + 5_000, attemptTimeoutMs: 500, catalogTimeoutMs: 500
  });
  const second = await streamGeminiChat(requestBody, () => {}, {
    deadline: Date.now() + 5_000, attemptTimeoutMs: 500, catalogTimeoutMs: 500
  });
  assert.equal(first.modelUsed, "gemini-3.1-flash-lite");
  assert.equal(second.modelUsed, "gemini-3.1-flash-lite");
  assert.deepEqual(attempts.map(x => x.model), [
    "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.1-flash-lite"
  ]);
});

test("fourth Gemini key succeeds only after primary, backup, and existing key 3 fail", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-primary-fourth-key-test";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-backup-fourth-key-test";
  process.env.GEMINI_API_KEY_3 = "gemini-existing-third-key-test";
  process.env.GEMINI_API_KEY_4 = "gemini-new-fourth-account-test";
  cloudflareCredentials();
  const attempts = [];
  let cloudflareCalls = 0;
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      const key = options.headers["x-goog-api-key"];
      attempts.push({ key, model: body.model });
      if (key === "gemini-new-fourth-account-test") return textSuccess("Alag account wali Gemini key se jawab.");
      return json({ error: { message: "temporarily unavailable" } }, 503);
    }
    if (target.includes("/ai/run/")) {
      cloudflareCalls += 1;
      return json({ success: true, result: { response: "Cloudflare reply" } });
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await chatHandler(request("/api/chat", { message: "Salam" }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.text, "Alag account wali Gemini key se jawab.");
  assert.deepEqual(attempts.map(item => item.key), [
    "gemini-primary-fourth-key-test", "gemini-primary-fourth-key-test", "gemini-primary-fourth-key-test",
    "gemini-backup-fourth-key-test", "gemini-backup-fourth-key-test", "gemini-backup-fourth-key-test",
    "gemini-existing-third-key-test", "gemini-existing-third-key-test", "gemini-existing-third-key-test",
    "gemini-new-fourth-account-test"
  ]);
  assert.equal(cloudflareCalls, 0, "Cloudflare must not run when the fourth Gemini key succeeds");
});

test("all four Gemini keys failing silently falls through to Cloudflare text", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-primary-four-keys-test";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-backup-four-keys-test";
  process.env.GEMINI_API_KEY_3 = "gemini-existing-third-four-keys-test";
  process.env.GEMINI_API_KEY_4 = "gemini-new-fourth-four-keys-test";
  cloudflareCredentials();
  const attempts = [];
  const cloudflareModels = [];
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      attempts.push({ key: options.headers["x-goog-api-key"], model: body.model });
      return json({ error: { message: "high demand" } }, 503);
    }
    if (target.includes("/ai/run/")) {
      const model = decodeURIComponent(target.split("/ai/run/")[1]);
      cloudflareModels.push(model);
      return json({ success: true, result: { response: "Cloudflare ne jawab de diya." } });
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await chatHandler(request("/api/chat", { message: "Salam" }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.text, "Cloudflare ne jawab de diya.");
  assert.deepEqual(attempts.map(item => item.key), [
    "gemini-primary-four-keys-test", "gemini-primary-four-keys-test", "gemini-primary-four-keys-test",
    "gemini-backup-four-keys-test", "gemini-backup-four-keys-test", "gemini-backup-four-keys-test",
    "gemini-existing-third-four-keys-test", "gemini-existing-third-four-keys-test", "gemini-existing-third-four-keys-test",
    "gemini-new-fourth-four-keys-test", "gemini-new-fourth-four-keys-test", "gemini-new-fourth-four-keys-test"
  ]);
  assert.deepEqual(cloudflareModels, ["@cf/zai-org/glm-4.7-flash"]);
});

test("streaming chat also tries the fourth Gemini key after the first three fail", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-primary-streaming-fourth";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-backup-streaming-fourth";
  process.env.GEMINI_API_KEY_3 = "gemini-existing-third-streaming";
  process.env.GEMINI_API_KEY_4 = "gemini-new-fourth-streaming-account";
  const attempts = [];
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      const key = options.headers["x-goog-api-key"];
      attempts.push({ key, model: body.model });
      if (key === "gemini-new-fourth-streaming-account") {
        return new Response('event: step.delta\\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"Streaming fourth-key reply."}}\\n\\nevent: interaction.completed\\ndata: {"event_type":"interaction.completed"}\\n\\n', {
          status: 200, headers: { "content-type": "text/event-stream" }
        });
      }
      return json({ error: { message: "temporarily unavailable" } }, 503);
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const { streamGeminiChat } = await import("../netlify/functions/_shared/gemini.mjs");
  const result = await streamGeminiChat(
    { message: "Reply briefly", history: [], systemInstruction: "Be helpful." },
    () => {},
    { deadline: Date.now() + 5_000, attemptTimeoutMs: 500, catalogTimeoutMs: 500 }
  );
  assert.equal(result.keyUsed, "key4");
  assert.equal(result.text, "Streaming fourth-key reply.");
  assert.deepEqual(attempts.map(item => item.key), [
    "gemini-primary-streaming-fourth", "gemini-primary-streaming-fourth", "gemini-primary-streaming-fourth",
    "gemini-backup-streaming-fourth", "gemini-backup-streaming-fourth", "gemini-backup-streaming-fourth",
    "gemini-existing-third-streaming", "gemini-existing-third-streaming", "gemini-existing-third-streaming",
    "gemini-new-fourth-streaming-account"
  ]);
});

test("Gemini, Cloudflare primary, and Cloudflare fallback all failing returns the Offline Vault signal", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-primary-all-down";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-backup-all-down";
  cloudflareCredentials();
  const cloudflareModels = [];
  global.fetch = async url => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) return json({ error: { message: "service unavailable" } }, 503);
    if (target.includes("/ai/run/")) {
      cloudflareModels.push(decodeURIComponent(target.split("/ai/run/")[1]));
      return json({ success: false, errors: [{ message: "temporarily unavailable" }] }, 503);
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await chatHandler(request("/api/chat", { message: "Help please" }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(result, { offline: true });
  assert.deepEqual(cloudflareModels, ["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it"]);
});

test("a real timeout on Gemini model 1 advances to model 2 without switching keys", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-primary-timeout-test";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-backup-timeout-test";
  const attempts = [];
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      attempts.push({ key: options.headers["x-goog-api-key"], model: body.model });
      if (attempts.length === 1) {
        return new Promise((resolve, reject) => {
          if (options.signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
          options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
        });
      }
      return textSuccess("Timeout par model 2 ne jawab diya.");
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const started = Date.now();
  const response = await chatHandler(request("/api/chat", { message: "Test timeout" }));
  const elapsedMs = Date.now() - started;
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.text, "Timeout par model 2 ne jawab diya.");
  assert.equal(attempts[0].key, attempts[1].key);
  assert.equal(attempts[0].model, "gemini-3.5-flash-lite");
  assert.equal(attempts[1].model, "gemini-3.1-flash-lite");
  assert.ok(elapsedMs >= 1_800 && elapsedMs < 5_000, "timeout retry should stay within the per-attempt budget");
});

test("Gemini Nano Banana quota failure then FLUX Schnell failure uses FLUX Klein 4B", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-primary-image-test";
  process.env.GEMINI_API_KEY_BACKUP = "gemini-backup-image-test";
  process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA = "true";
  cloudflareCredentials();
  const calls = [];
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      if (body.model === "gemini-nano-banana-3") {
        calls.push({ provider: "gemini-image", key: options.headers["x-goog-api-key"], model: body.model });
        return json({ error: { message: "image quota reached" } }, 429);
      }
      return new Response(`event: step.delta
data: {"event_type":"step.delta","delta":{"type":"text","text":"A friendly moonlit garden illustration"}}

`, { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    if (target.includes("/ai/run/")) {
      const model = decodeURIComponent(target.split("/ai/run/")[1]);
      calls.push({ provider: "cloudflare", model });
      if (model === "@cf/zai-org/glm-4.7-flash") {
        return json({ success: true, result: { response: "A cheerful moonlit garden illustration" } });
      }
      if (model === "@cf/black-forest-labs/flux-1-schnell") {
        return json({ success: false, errors: [{ message: "high demand" }] }, 503);
      }
      if (model === "@cf/black-forest-labs/flux-2-klein-4b") {
        const form = options.body;
        assert.ok(form instanceof FormData);
        assert.equal(form.get("prompt").includes("Family-friendly"), true);
        assert.equal(form.get("width"), "1024");
        assert.equal(form.get("height"), "1024");
        return imageSuccess();
      }
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await imageHandler(request("/api/image", { prompt: "A friendly moon over a garden" }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.image.data, fakeImage);
  assert.deepEqual(calls.filter(item => item.provider === "gemini-image").map(item => item.key), [
    "gemini-primary-image-test", "gemini-backup-image-test"
  ]);
  assert.deepEqual(calls.filter(item => item.provider === "cloudflare").map(item => item.model), [
    "@cf/black-forest-labs/flux-1-schnell",
    "@cf/black-forest-labs/flux-2-klein-4b"
  ]);
});

test("uploaded photo editing uses FLUX Klein 4B only, never Schnell text-to-image", async () => {
  clearProviderEnv();
  cloudflareCredentials();
  const calls = [];
  const sourceBase64 = Buffer.from("small source photo bytes").toString("base64");
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/ai/run/")) {
      const model = decodeURIComponent(target.split("/ai/run/")[1]);
      calls.push(model);
      if (model === "@cf/zai-org/glm-4.7-flash") {
        return json({ success: true, result: { response: "A gentle pastel portrait retouch" } });
      }
      if (model === "@cf/black-forest-labs/flux-2-klein-4b") {
        const form = options.body;
        assert.ok(form instanceof FormData);
        assert.equal(form.get("input_image_0") instanceof Blob, true);
        assert.equal(form.get("width"), "1024");
        return imageSuccess();
      }
      throw new Error("Schnell must not be used for photo edits.");
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await imageHandler(request("/api/image", {
    prompt: "Make the colours softer",
    image: { mimeType: "image/jpeg", base64: sourceBase64 }
  }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.image.data, fakeImage);
  assert.deepEqual(calls, ["@cf/black-forest-labs/flux-2-klein-4b"]);
});

test("unsafe family image requests are stopped before any image provider is called", async () => {
  clearProviderEnv();
  cloudflareCredentials();
  let providerCalls = 0;
  global.fetch = async () => { providerCalls += 1; throw new Error("Unsafe prompt reached a provider."); };
  for (const prompt of ["Nangi larki ka portrait", "A bikini fashion photo", "A person in lingerie"]) {
    const response = await imageHandler(request("/api/image", { prompt }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { unavailable: true });
  }
  assert.equal(providerCalls, 0);
});

test("FLUX Klein 4B is attempted after Schnell even when Schnell reports 401", async () => {
  clearProviderEnv();
  cloudflareCredentials();
  const calls = [];
  global.fetch = async url => {
    const target = String(url);
    if (target.includes("/ai/run/")) {
      const model = decodeURIComponent(target.split("/ai/run/")[1]);
      calls.push(model);
      return json({ success: false, errors: [{ message: "Authentication error" }] }, 401);
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await imageHandler(request("/api/image", { prompt: "A cheerful family-safe garden" }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(result, { unavailable: true });
  assert.deepEqual(calls, [
    "@cf/black-forest-labs/flux-1-schnell",
    "@cf/black-forest-labs/flux-2-klein-4b"
  ]);
});

test("all image providers failing returns only the unavailable image signal", async () => {
  clearProviderEnv();
  cloudflareCredentials();
  const calls = [];
  global.fetch = async url => {
    const target = String(url);
    if (target.includes("/ai/run/")) {
      const model = decodeURIComponent(target.split("/ai/run/")[1]);
      calls.push(model);
      return json({ success: false, errors: [{ message: "provider unavailable" }] }, 503);
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await imageHandler(request("/api/image", { prompt: "A sunny garden with flowers" }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(result, { unavailable: true });
  assert.deepEqual(calls, [
    "@cf/black-forest-labs/flux-1-schnell",
    "@cf/black-forest-labs/flux-2-klein-4b"
  ]);
});

test("provider stream reaches the browser as SSE chunks, not a buffered JSON response", async () => {
  clearProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-stream-key";
  const events = [
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"Hello "}}\n\n',
    'event: step.delta\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"Emmo!"}}\n\n',
    'event: interaction.completed\ndata: {"event_type":"interaction.completed"}\n\n'
  ].join("");
  global.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("/models")) return catalogResponse();
    if (target.includes("/interactions")) {
      const body = JSON.parse(options.body);
      assert.equal(body.stream, true);
      return new Response(events, { status: 200, headers: { "Content-Type": "text/event-stream" } });
    }
    throw new Error("Unexpected mocked URL: " + target);
  };
  const response = await chatHandler(request("/api/chat", { message: "Hello", stream: true }));
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/event-stream/);
  assert.match(body, /"text":"Hello "/);
  assert.match(body, /"text":"Emmo!"/);
  assert.match(body, /"type":"done"/);
});

test("offline phone path uses the vault and child UI contains no provider error or retry card", async () => {
  const app = await readFile(new URL("../public/assets/app.js", import.meta.url), "utf8");
  assert.match(app, /navigator\.onLine === false/);
  assert.match(app, /showOfflineReply\(text, wantsImage\)/);
  assert.match(app, /if \(chatRequestInFlight\) return;/);
  assert.doesNotMatch(app, /showAiFailure|aiErrorLabel|ai-error-chip|ai-error-actions|Use offline reply instead/);
  assert.match(app, /Picture is not ready now\. Try again soon\./);
});
