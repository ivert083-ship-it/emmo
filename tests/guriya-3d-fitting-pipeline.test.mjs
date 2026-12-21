import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya 3D rig lab exposes face zoom and named motion presets without claiming canonical rig", async () => {
  const [html, studio] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js")
  ]);
  assert.ok(html.includes('id="guriyaFaceCameraToggle"'));
  for (const motion of ["idle", "walk", "run", "dance"]) assert.ok(html.includes('data-guriya-motion="' + motion + '"'));
  assert.ok(studio.includes("function playNamedAnimation(kind)"));
  assert.ok(studio.includes("function toggleFaceCamera()"));
  assert.ok(studio.includes("viewer.availableAnimations"));
  assert.ok(studio.includes("clips.length + \" detected clips\""));
  assert.ok(html.includes("not yet separate Pakistani garments fitted to the original Guriya body"));
});

test("Blender garment fitter fails closed and transfers weights to the explicitly selected skeleton", async () => {
  const script = await read("../tools/blender/fit_skinned_garment.py");
  assert.ok(script.includes("--armature"));
  assert.ok(script.includes("--body"));
  assert.ok(script.includes("POLYINTERP_NEAREST"));
  assert.ok(script.includes("data_types_verts = {\"VGROUP_WEIGHTS\"}"));
  assert.ok(script.includes("Only {weighted_vertices}/"));
  assert.ok(script.includes("visualMotionQA"));
  assert.ok(script.includes("export_skins=True"));
});

test("Guriya wardrobe supports accessible live search, filtered surprise outfit and reset", async () => {
  const studio = await read("../public/assets/guriya/hd-studio.js");
  assert.ok(studio.includes('aria-label", "Search Pakistani outfits"'));
  assert.ok(studio.includes('className = "wardrobe-result-count"'));
  assert.ok(studio.includes('textContent = "🎲 Surprise Outfit"'));
  assert.ok(studio.includes('state.suitQuery = ""; state.suitCategory = "All"'));
  assert.ok(studio.includes('includes(query)'));
  assert.ok(studio.includes('M.setEnabled(state.motion !== "off")'));
});
