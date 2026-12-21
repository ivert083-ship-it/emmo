import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const root = new URL("../public/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("assets/guriya/fabric-textures/manifest.json", root), "utf8"));
const builder = await readFile(new URL("assets/guriya-look-builder.js", root), "utf8");
const css = await readFile(new URL("assets/styles.css", root), "utf8");
const sw = await readFile(new URL("sw.js", root), "utf8");

test("uploaded Guriya fabric pack is accurately inventoried", () => {
  assert.equal(manifest.verifiedCounts.cardsInUploadedFile, 60);
  assert.equal(manifest.verifiedCounts.textureCategories, 6);
  assert.equal(manifest.assets.length, 18);
  assert.ok(manifest.assets.some(x => x.category === "Royal Silk"));
  assert.ok(manifest.assets.some(x => x.category === "Modern Fabric"));
});

test("all selected vector fabric swatches exist and are valid SVG", async () => {
  for (const asset of manifest.assets) {
    const path = new URL(asset.path.replace(/^\//, ""), root);
    await access(path);
    const svg = await readFile(path, "utf8");
    assert.match(svg, /^<svg\b/);
    assert.match(svg, /viewBox="0 0 1024 1024"/);
    assert.doesNotMatch(svg, /<script\b|onload\s*=/i);
  }
});

test("Guriya applies textures only to existing UV texture slots", () => {
  assert.match(builder, /createTexture\(path\)/);
  assert.match(builder, /baseColorTexture/);
  assert.match(builder, /typeof info\.setTexture/);
  assert.match(builder, /FABRIC_KEY/);
  assert.match(builder, /restoreSavedFabric/);
  assert.match(builder, /Guriya ka original model safe rakha hai/);
});

test("makeup settings persist by avatar and material area", () => {
  assert.match(builder, /MAKEUP_KEY/);
  assert.match(builder, /restoreSavedMakeup/);
  assert.match(builder, /applyMakeupArea/);
  for (const area of ["cheeks", "eyes", "lips", "face"]) assert.match(builder, new RegExp(area));
});

test("fabric and makeup panels have responsive mobile styles and PWA manifest cache", () => {
  assert.match(css, /guriya-fabric-grid/);
  assert.match(css, /guriya-makeup-grid/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(sw, /emmo-family-world-v55/);
  assert.match(sw, /fabric-textures\/manifest\.json/);
});
