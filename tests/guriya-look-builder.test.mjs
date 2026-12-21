import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
const js = await readFile(new URL("../public/assets/guriya-look-builder.js", import.meta.url), "utf8");
const css = await readFile(new URL("../public/assets/styles.css", import.meta.url), "utf8");

test("single-avatar builder edits the existing Guriya viewer, not a second character", () => {
  assert.match(html, /id="guriyaLookViewer"/);
  assert.match(html, /One Guriya · Mix & Match Wardrobe/);
  assert.ok(js.includes('viewer=()=>$("guriyaLookViewer")'));
  assert.doesNotMatch(js, /createElement\(["']model-viewer/);
});

test("wardrobe categories cover Pakistani suit components and modest base layers", () => {
  for (const slot of ["dress","lower","dupatta","base","accessory","shoes","hair","makeup"]) {
    assert.match(html, new RegExp('data-guriya-slot="' + slot + '"'));
    assert.ok(js.includes(slot));
  }
});

test("only existing named PBR materials can be changed", () => {
  assert.match(js, /v\?\.model\?\.materials/);
  assert.match(js, /filter\(x=>x\.pbr\)/);
  assert.match(js, /baseColorTexture/);
  assert.match(js, /Guriya ka original model safe rakha hai/);
});

test("face camera and face-material tint controls are available", () => {
  assert.match(html, /id="guriyaFaceZoom"/);
  assert.match(html, /id="guriyaMakeupApply"/);
  assert.match(js, /getBoundingBoxCenter/);
  assert.match(js, /Face close-up active/);
  assert.match(js, /MAKEUP_KEY/);
  assert.match(js, /restoreSavedMakeup/);
});

test("static reference gallery is optional and collapsed by default", () => {
  assert.match(html, /<details class="guriya-reference-details">/);
  assert.match(css, /guriya-reference-details/);
});
