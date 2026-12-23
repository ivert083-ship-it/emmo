import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile, access } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("PWA service worker parses and every precache asset exists", async () => {
  const sw = await read("public/sw.js");
  assert.equal(sw.includes("\\n"), false, "service worker must not contain literal escaped newlines");
  const cacheName = await readCacheName();
  assert.ok(sw.includes(cacheName), "active service-worker cache name must be present");
  assert.doesNotThrow(() => new vm.Script(sw, { filename: "public/sw.js" }));
  const start = sw.indexOf("const SHELL = [");
  const end = sw.indexOf("];", start);
  assert.ok(start >= 0 && end > start, "service worker shell list should exist");
  const shellText = sw.slice(start, end);
  const assets = [...shellText.matchAll(/"([^"]+)"/g)].map(match => match[1]);
  assert.ok(assets.length >= 30, "offline shell should include core app and game assets");
  assert.match(sw, /Promise\.allSettled\(SHELL\.map/, "one optional precache failure must not cancel the whole PWA install");
  assert.ok(sw.includes('const REQUIRED_SHELL = new Set(["/", "/index.html"]); ') || sw.includes('const REQUIRED_SHELL = new Set(["/", "/index.html"]);\n'), "home documents must remain required offline assets");
  assert.match(sw, /request\.mode === "navigate"/, "document navigation must use an explicit offline fallback");
  assert.match(sw, /const cached = await caches\.match\(request\)/, "static same-origin assets should be served cache-first");
  assert.match(sw, /status: 503/, "uncached offline assets should fail with a controlled response");
  for (const asset of assets) {
    const relative = asset === "/" ? "public/index.html" : "public" + asset;
    await assert.doesNotReject(() => access(new URL(relative, root)), "missing precache asset: " + asset);
  }
});

test("HTML script references resolve and no escaped newline text remains", async () => {
  const html = await read("public/index.html");
  assert.match(html, /onclick="openModal\('settingsModal'\)"/);
  assert.match(html, /AI Settings/);
  assert.doesNotMatch(html, /#settingsModal\{display:none!important\}/);
  const settings = html.slice(html.indexOf('id="settingsModal"'), html.indexOf('id="contextModal"'));
  assert.match(settings, /id="modelSelect"/);
  assert.match(settings, /id="imageModelSelect"/);
  assert.equal(html.includes("\\n"), false, "HTML must not contain literal escaped newline text");
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1]);
  assert.ok(scripts.length >= 15);
  for (const src of scripts) {
    if (src.startsWith("http://") || src.startsWith("https://")) continue;
    await assert.doesNotReject(() => access(new URL("public" + src, root)), "missing script: " + src);
  }
  const manifest = JSON.parse(await read("public/manifest.webmanifest"));
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length > 0);
});
