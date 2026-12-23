import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const families = ["amiri", "fredoka", "outfit", "plus-jakarta-sans"];
const fonts = [
  "amiri/files/amiri-arabic-400-normal.woff2",
  "amiri/files/amiri-latin-400-normal.woff2",
  "amiri/files/amiri-latin-ext-400-normal.woff2",
  "fredoka/files/fredoka-latin-wght-normal.woff2",
  "fredoka/files/fredoka-latin-ext-wght-normal.woff2",
  "outfit/files/outfit-latin-wght-normal.woff2",
  "outfit/files/outfit-latin-ext-wght-normal.woff2",
  "plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  "plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2"
];

test("Google Fonts and jsDelivr are removed from the main HTML and replaced by local licensed font CSS", async () => {
  const html = await read("public/index.html");
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/);
  for (const family of families) assert.match(html, new RegExp(`/assets/vendor/fonts/${family}/index\\.css`));
  const vendor = await read("public/assets/vendor/fonts/VENDOR.md");
  assert.match(vendor, /license/i);
});

test("all local WOFF2 files are valid WOFF2 assets and included in the PWA shell cache", async () => {
  const sw = await read("public/sw.js");
  for (const path of fonts) {
    const bytes = await readFile(new URL(`public/assets/vendor/fonts/${path}`, root));
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "wOF2", path + " must be WOFF2");
    assert.ok(sw.includes("/assets/vendor/fonts/" + path), path + " is missing from service worker shell");
  }
  for (const family of families) assert.ok(sw.includes(`/assets/vendor/fonts/${family}/index.css`));
});

test("all 15 remote Mint model sources are visibly marked online-only", async () => {
  const studio = await read("public/assets/guriya-studio.js");
  const entries = studio.split(/\n    [A-Za-z0-9_]+: \{/).slice(1);
  const remote = entries.filter(entry => /src: "https:\/\/cdn\.mint\.gg\/owned-artifacts\//.test(entry));
  assert.equal(remote.length, 15);
  for (const entry of remote) assert.match(entry, /typeLabel: "Online-only · /);
  const html = await read("public/index.html");
  assert.match(html, /Online-only references: 15 Mint-hosted 3D models/);
  assert.match(html, /not bundled or certified for offline use/);
  assert.match(html, /ONLINE ONLY \(not wearable Guriya outfits\)/);
  assert.equal((html.match(/data-guriya-ref-load=/g) || []).length, 3);
  assert.match(html, /external preview downloads require internet/);
  assert.doesNotMatch(html, /CC0 static design references|Source \+ CC0 licence/);
});
