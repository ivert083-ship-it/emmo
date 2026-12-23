import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("same-origin game iframes are permitted while cross-origin framing remains blocked", async () => {
  const [vercel, netlify, server] = await Promise.all([
    read("../vercel.json"),
    read("../netlify.toml"),
    read("../server.mjs")
  ]);
  for (const source of [vercel, netlify, server]) {
    assert.match(source, /SAMEORIGIN/);
    assert.match(source, /Content-Security-Policy-Report-Only/);
    assert.ok(source.includes("frame-ancestors 'self'"));
    assert.doesNotMatch(source, /X-Frame-Options[\\s\\S]{0,80}DENY/);
  }
});
