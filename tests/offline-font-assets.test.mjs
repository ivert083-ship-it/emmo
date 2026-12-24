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


test("Guriya doll, style and viewer are bundled locally after the first visit",async()=>{
 const [html,sw,loader,rig]=await Promise.all([read("public/index.html"),read("public/sw.js"),read("public/assets/guriya-house-loader.js"),read("public/assets/guriya-3d-wardrobe.js")]);
 assert.ok(html.includes("/assets/guriya-house.css"));
 assert.ok(html.includes("/assets/guriya-house-loader.js"));
 assert.ok(sw.includes("/assets/guriya-house.css"));
 assert.ok(sw.includes("/assets/guriya-house-loader.js"));
 assert.ok(loader.includes('import("./guriya-3d-wardrobe.bundle.js")'));
 assert.ok(rig.includes('/assets/guriya/woman-base-character-rigged.glb'));
 assert.doesNotMatch(html,/cdn\.mint\.gg|Online-only references: 15 Mint-hosted 3D models|guriya-hd-studio\.html|guriya-studio\.js/);
 assert.doesNotMatch(rig,/cdn\.jsdelivr\.net|cdn\.threejs\.org/);
 const model=await readFile(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url));
 assert.equal(model.toString("ascii",0,4),"glTF");
});
