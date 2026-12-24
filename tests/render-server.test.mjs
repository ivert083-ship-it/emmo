import test from "node:test";
import assert from "node:assert/strict";
import { resolvePublicPath } from "../server.mjs";

const originalVercelEnv = process.env.VERCEL_ENV;
// Server integration tests use the local limiter, never production Redis.
process.env.VERCEL_ENV = "preview";
test.after(() => {
  if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = originalVercelEnv;
});

test("public paths stay inside public directory", () => {
  assert.match(resolvePublicPath("/index.html"), /public[\\/]index\.html$/);
  assert.equal(resolvePublicPath("/../../server.mjs"), null);
  assert.equal(resolvePublicPath("/%2e%2e/server.mjs"), null);
  assert.equal(resolvePublicPath("/%5c..%5cserver.mjs"), null);
});

test("Render server contains no per-process AI limiter", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../server.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /isRateLimited|const limits = new Map/);
  assert.match(source, /chatHandler/);
  assert.match(source, /imageHandler/);
});

test("Render HTTP server exposes health, API status and static frontend", async () => {
  const { createServer } = await import("../server.mjs");
  const server = createServer();
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;
  try {
    const health = await fetch(base + "/healthz");
    assert.equal(health.status,200);
    assert.equal((await health.json()).runtime,"render-node");
    const api = await fetch(base + "/api/health");
    assert.equal(api.status,200);
    assert.match(api.headers.get("cache-control"),/no-store/);
    const malformedChat = await fetch(base + "/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "192.0.2.80" },
      body: "{"
    });
    assert.equal(malformedChat.status, 400);
    assert.match((await malformedChat.json()).message, /valid JSON/i);
    const page = await fetch(base + "/");
    assert.equal(page.status,200);
    assert.match(page.headers.get("content-type"),/text\/html/);
    assert.match(await page.text(),/Emmo/i);
    const missing = await fetch(base + "/not-a-real-file.js");
    assert.equal(missing.status,404);
  } finally {
    await new Promise((resolve,reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
