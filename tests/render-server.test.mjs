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
  const key = "test-ip-" + Math.random();
  const start = 1_000_000;
  assert.equal(isRateLimited(key,2,start),false);
  assert.equal(isRateLimited(key,2,start+1),false);
  assert.equal(isRateLimited(key,2,start+2),true);
  assert.equal(isRateLimited(key,2,start+60_001),false);
});
