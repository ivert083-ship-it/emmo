import test from "node:test";
import assert from "node:assert/strict";
import { generateCloudflareChat, generateCloudflareImage } from "../netlify/functions/_shared/cloudflare.mjs";

const originalFetch = globalThis.fetch;
const originalEnv = {
  token: process.env.CLOUDFLARE_API_TOKEN,
  account: process.env.CLOUDFLARE_ACCOUNT_ID,
  model: process.env.CLOUDFLARE_TEXT_MODEL
};

test("Cloudflare auth failures stop model fallback and preserve HTTP status", async () => {
  process.env.CLOUDFLARE_API_TOKEN = "test-token";
  process.env.CLOUDFLARE_ACCOUNT_ID = "test-account";
  process.env.CLOUDFLARE_TEXT_MODEL = "@cf/zai-org/glm-4.7-flash";
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return new Response(JSON.stringify({ success: false, errors: [{ message: "Invalid token" }] }), { status: 401 });
  };
  try {
    await assert.rejects(
      generateCloudflareChat({ message: "hello" }),
      error => error.status === 401 && /Invalid token/.test(error.message)
    );
    assert.equal(calls, 1, "an invalid token must not trigger another model request");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnv.token === undefined) delete process.env.CLOUDFLARE_API_TOKEN; else process.env.CLOUDFLARE_API_TOKEN = originalEnv.token;
    if (originalEnv.account === undefined) delete process.env.CLOUDFLARE_ACCOUNT_ID; else process.env.CLOUDFLARE_ACCOUNT_ID = originalEnv.account;
    if (originalEnv.model === undefined) delete process.env.CLOUDFLARE_TEXT_MODEL; else process.env.CLOUDFLARE_TEXT_MODEL = originalEnv.model;
  }
});

test("isolated FLUX Schnell mode makes exactly one model request", async () => {
  process.env.CLOUDFLARE_API_TOKEN = "test-token";
  process.env.CLOUDFLARE_ACCOUNT_ID = "test-account";
  const originalToken = originalEnv.token;
  const originalAccount = originalEnv.account;
  let calls = 0;
  let requestedUrl = "";
  globalThis.fetch = async (url, options = {}) => {
    calls += 1;
    requestedUrl = String(url);
    assert.equal(options.method, "POST");
    const body = JSON.parse(options.body);
    assert.equal(body.prompt, "A flower");
    assert.equal(body.steps, 4);
    return Response.json({ success: true, result: { image: "A".repeat(180) } });
  };
  try {
    const result = await generateCloudflareImage({ prompt: "A flower", onlyModel: true });
    assert.equal(calls, 1);
    assert.match(requestedUrl, /@cf\/black-forest-labs\/flux-1-schnell/);
    assert.equal(result.modelUsed, "@cf/black-forest-labs/flux-1-schnell");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalToken === undefined) delete process.env.CLOUDFLARE_API_TOKEN; else process.env.CLOUDFLARE_API_TOKEN = originalToken;
    if (originalAccount === undefined) delete process.env.CLOUDFLARE_ACCOUNT_ID; else process.env.CLOUDFLARE_ACCOUNT_ID = originalAccount;
  }
});
