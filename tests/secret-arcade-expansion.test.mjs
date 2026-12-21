import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const arcade = await readFile(new URL("../public/assets/secret-arcade.js", import.meta.url), "utf8");
const presets = await readFile(new URL("../public/assets/guriya-look-presets.js", import.meta.url), "utf8");
const index = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");

test("secret arcade registers six original playable rooms", () => {
  for (const id of ["bubble", "memory", "color", "stars", "treasure", "pattern"]) {
    assert.match(arcade, new RegExp('id:"' + id + '"'));
    assert.match(arcade, new RegExp('if\\(id==="'+id+'"\\)'));
  }
  assert.match(arcade, /pointerdown/);
  assert.match(arcade, /pointermove/);
  assert.match(arcade, /localStorage/);
  assert.match(arcade, /visibilitychange/);
  assert.match(arcade, /requestAnimationFrame/);
  assert.match(arcade, /level<3/);
  assert.match(arcade, /level>=8/);
  assert.match(arcade, /Math\.floor\(points\/10\)/);
});

test("secret arcade gates hidden rooms by earned wins", () => {
  assert.match(arcade, /unlock:1/);
  assert.match(arcade, /unlock:3/);
  assert.match(arcade, /unlock:5/);
  assert.match(arcade, /save\.wins>=g\.unlock/);
});

test("Guriya look presets are material-only and persist locally", () => {
  assert.match(presets, /guriyaLookViewer/);
  assert.match(presets, /pbrMetallicRoughness/);
  assert.match(presets, /localStorage/);
  assert.match(presets, /never creates clothing meshes/i);
  assert.match(presets, /Missing materials ko touch nahi kiya/);
});

test("new Guriya and arcade scripts are loaded and precached", () => {
  assert.match(index, /\/assets\/secret-arcade\.js/);
  assert.match(index, /\/assets\/guriya-look-presets\.js/);
  assert.match(sw, /\/assets\/secret-arcade\.js/);
  assert.match(sw, /\/assets\/guriya-look-presets\.js/);
});
