import test from "node:test";
import assert from "node:assert/strict";
import { generateCloudflareChat } from "../netlify/functions/_shared/cloudflare.mjs";

const originalFetch = globalThis.fetch;
const originalEnv = {
  token: process.env.CLOUDFLARE_API_TOKEN,
  account: process.env.CLOUDFLARE_ACCOUNT_ID,
  model: process.env.CLOUDFLARE_TEXT_MODEL
};

test("Cloudflare auth failures stop model fallback and preserve HTTP status", async () => {
  process.env.CLOUDFLARE_API_TOKEN = "test-token";
  process.env.CLOUDFLARE_ACCOUNT_ID = "test-account";
  process.env.CLOUDFLARE_TEXT_MODEL = "@cf/meta/llama-3.2-3b-instruct";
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
