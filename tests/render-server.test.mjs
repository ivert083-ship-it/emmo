import test from "node:test";
import assert from "node:assert/strict";
import { resolvePublicPath, isRateLimited } from "../server.mjs";

test("public paths stay inside public directory", () => {
  assert.match(resolvePublicPath("/index.html"), /public[\\/]index\.html$/);
  assert.equal(resolvePublicPath("/../../server.mjs"), null);
  assert.equal(resolvePublicPath("/%2e%2e/server.mjs"), null);
  assert.equal(resolvePublicPath("/%5c..%5cserver.mjs"), null);
});

test("per-IP limiter allows configured requests then blocks", () => {
  const key = "render-server-test-ip";
  const start = 1_000_000;
  assert.equal(isRateLimited(key,2,start),false);
  assert.equal(isRateLimited(key,2,start+1),false);
  assert.equal(isRateLimited(key,2,start+2),true);
  assert.equal(isRateLimited(key,2,start+60_001),false);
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
    assert.equal(api.headers.get("cache-control"),"no-store");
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
