import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile, access } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("PWA service worker parses and every precache asset exists", async () => {
  const sw = await read("public/sw.js");
  assert.doesNotMatch(sw, /\\\\n/);
  assert.doesNotMatch(sw, /emmo-family-world-v31/);
  assert.match(sw, /emmo-family-world-v32/);
  assert.doesNotThrow(() => new vm.Script(sw, { filename: "public/sw.js" }));
  const shellBlock = sw.match(/const SHELL = \\[([\\s\\S]*?)\\];/);
  assert.ok(shellBlock, "service worker shell list should exist");
  const assets = [...shellBlock[1].matchAll(/["']([^"']+)["']/g)].map(match => match[1]);
  assert.ok(assets.length >= 30, "offline shell should include core app and game assets");
  for (const asset of assets) {
    const relative = asset === "/" ? "public/index.html" : `public${asset}`;
    await assert.doesNotReject(access(new URL(relative, root)), `missing precache asset: ${asset}`);
  }
});

test("HTML script references resolve and no escaped newline text remains", async () => {
  const html = await read("public/index.html");
  assert.doesNotMatch(html, /\\\\n/);
  const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(match => match[1]);
  assert.ok(scripts.length >= 15);
  for (const src of scripts) {
    if (/^https?:\\/\\//.test(src)) continue;
    await assert.doesNotReject(access(new URL(`public${src}`, root)), `missing script: ${src}`);
  }
  const manifest = JSON.parse(await read("public/manifest.webmanifest"));
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length > 0);
});
