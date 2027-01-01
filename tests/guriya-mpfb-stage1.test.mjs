import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Stage 1 MPFB candidate is isolated from the live Guriya viewer", async () => {
  const [workflow, builder, credits] = await Promise.all([
    read("../.github/workflows/guriya-assets.yml"),
    read("../tools/blender/make_doll.py"),
    read("../CREDITS.md")
  ]);
  assert.match(workflow, /branches:\s*\[testing\]/);
  assert.match(workflow, /bpy==4\.2\.23/);
  assert.match(workflow, /Universal-Animation-Library-Standard\.zip/);
  assert.match(workflow, /guriya-stage1-mpfb-candidate/);
  assert.match(builder, /HumanService\.create_human/);
  assert.match(builder, /HumanService\.add_builtin_rig\(body, "mixamo"/);
  assert.match(builder, /material_service\.load_ink_layer/i);
  assert.match(builder, /"idle"/);
  assert.match(builder, /"walk"/);
  assert.match(builder, /"turn"/);
  assert.match(builder, /create_original_turn_action/);
  assert.match(builder, /before_object_ptrs/);
  assert.match(builder, /UAL_SOURCE_CLEANUP/);
  assert.match(builder, /face UV island is on the right side/);
  assert.match(builder, /view_settings.exposure = -0.32/);
  assert.match(builder, /12 \* 1024 \* 1024/);
  assert.match(builder, /approval_status/);
  assert.match(credits, /MakeHuman system assets.*CC0/i);
  assert.match(credits, /Universal Animation Library 1, Standard \(UAL1\).*CC0/i);
  assert.match(credits, /Original EMMO-authored 180-degree root rotation/i);
  assert.match(credits, /GPL-3\.0-or-later/i);
});

test("the previous safe Guriya app remains the active app while a new candidate is reviewed", async () => {
  const loader = await read("../public/assets/guriya-house-loader.js");
  const html = await read("../public/index.html");
  assert.match(loader, /guriya-3d-wardrobe\.bundle\.js/);
  assert.doesNotMatch(html, /guriya-stage1-candidate/);
});
