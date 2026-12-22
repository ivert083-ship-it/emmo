import test from "node:test";
import assert from "node:assert/strict";
import { generateCloudflareChat, generateCloudflareImage, CLOUDFLARE_TEXT_MODEL, CLOUDFLARE_IMAGE_MODEL } from "../netlify/functions/_shared/cloudflare-ai.mjs";
import { DEFAULT_TEXT_MODEL, geminiHealth, generateChat, generateImage } from "../netlify/functions/_shared/gemini.mjs";

function withEnv(values, fn) {
  const before = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) process.env[key] = value;
  return Promise.resolve().then(fn).finally(() => {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

test("Gemini defaults to the lightweight Flash-Lite model", () => {
  assert.equal(DEFAULT_TEXT_MODEL, "gemini-3.1-flash-lite");
});

test("Cloudflare text backup sends credentials only server-side and returns a reply", async () => {
  await withEnv({ CLOUDFLARE_ACCOUNT_ID: "account-test", CLOUDFLARE_API_TOKEN: "server-only-test-token" }, async () => {
    const originalFetch = globalThis.fetch;
    let request;
    globalThis.fetch = async (url, options) => {
      request = { url: String(url), options };
      return new Response(JSON.stringify({ success: true, result: { response: "Assalamualaikum!" } }), {
        status: 200, headers: { "Content-Type": "application/json" }
      });
    };
    try {
      const result = await generateCloudflareChat({ message: "Salam" });
      assert.equal(result.text, "Assalamualaikum!");
      assert.equal(result.modelUsed, CLOUDFLARE_TEXT_MODEL);
      assert.match(request.url, /account-test\/ai\/run/);
      assert.equal(request.options.headers.Authorization, "Bearer server-only-test-token");
      assert.match(request.options.body, /Salam/);
    } finally { globalThis.fetch = originalFetch; }
  });
});

test("Cloudflare FLUX backup returns generated image bytes", async () => {
  await withEnv({ CLOUDFLARE_ACCOUNT_ID: "account-test", CLOUDFLARE_API_TOKEN: "server-only-test-token" }, async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({
      success: true, result: { image: "A".repeat(160) }
    }), { status: 200, headers: { "Content-Type": "application/json" } });
    try {
      const result = await generateCloudflareImage({ prompt: "A cute cartoon doll" });
      assert.equal(result.modelUsed, CLOUDFLARE_IMAGE_MODEL);
      assert.equal(result.image.mimeType, "image/jpeg");
      assert.equal(result.image.data.length, 160);
    } finally { globalThis.fetch = originalFetch; }
  });
});

test("health reports whether Cloudflare backup credentials are configured", async () => {
  await withEnv({ CLOUDFLARE_ACCOUNT_ID: "account-test", CLOUDFLARE_API_TOKEN: "server-only-test-token" }, async () => {
    const health = geminiHealth();
    assert.equal(health.backupConfigured, true);
    assert.equal(health.backupTextModel, CLOUDFLARE_TEXT_MODEL);
    assert.equal(health.backupImageModel, CLOUDFLARE_IMAGE_MODEL);
  });
});

test("Gemini quota failure automatically switches chat to Cloudflare", async () => {
  await withEnv({
    GEMINI_API_KEY: "test-google-key", GEMINI_API_KEY_BACKUP: "", GEMINI_API_KEY_3: "", GEMINI_API_KEY_4: "", GEMINI_API_KEYS: "",
    CLOUDFLARE_ACCOUNT_ID: "account-test", CLOUDFLARE_API_TOKEN: "server-only-test-token"
  }, async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      if (calls === 1) return new Response(JSON.stringify({ error: { message: "quota exceeded" } }), { status: 429 });
      return new Response(JSON.stringify({ success: true, result: { response: "Cloudflare backup reply" } }), { status: 200 });
    };
    try {
      const result = await generateChat({ message: "Hello" });
      assert.equal(result.provider, "cloudflare");
      assert.equal(result.text, "Cloudflare backup reply");
      assert.equal(calls, 2);
    } finally { globalThis.fetch = originalFetch; }
  });
});

test("Gemini image quota failure automatically switches to FLUX Schnell", async () => {
  await withEnv({
    GEMINI_API_KEY: "test-google-key", GEMINI_API_KEY_BACKUP: "", GEMINI_API_KEY_3: "", GEMINI_API_KEY_4: "", GEMINI_API_KEYS: "",
    CLOUDFLARE_ACCOUNT_ID: "account-test", CLOUDFLARE_API_TOKEN: "server-only-test-token"
  }, async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      if (calls === 1) return new Response(JSON.stringify({ error: { message: "quota exceeded" } }), { status: 429 });
      return new Response(JSON.stringify({ success: true, result: { image: "B".repeat(180) } }), { status: 200 });
    };
    try {
      const result = await generateImage({ prompt: "A cute cartoon doll" });
      assert.equal(result.provider, "cloudflare");
      assert.equal(result.modelUsed, CLOUDFLARE_IMAGE_MODEL);
      assert.equal(calls, 2);
    } finally { globalThis.fetch = originalFetch; }
  });
});
