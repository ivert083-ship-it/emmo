import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const script = await readFile(new URL("../tools/blender/build_guriya_base_layers.py", import.meta.url), "utf8");
const docs = await readFile(new URL("../docs/GURIYA_BASE_LAYER_PROTOTYPE_BUILDER.md", import.meta.url), "utf8");

test("base-layer prototype builder requires an explicit skinned body and matching armature", () => {
  assert.match(script, /--body/);
  assert.match(script, /--armature/);
  assert.match(script, /vertex_groups/);
  assert.match(script, /matchedDeformGroups/);
  assert.match(script, /refusing to guess weights/);
});

test("base-layer prototypes are separate GLBs with preserved armature skinning", () => {
  assert.match(script, /"camisole"/);
  assert.match(script, /"leggings"/);
  assert.match(script, /mod.type == "ARMATURE"/);
  assert.match(script, /export_skins=True/);
  assert.match(script, /SOLIDIFY/);
  assert.match(docs, /not production underwear patterns/);
  assert.match(docs, /canonical skeleton is confirmed/);
});
