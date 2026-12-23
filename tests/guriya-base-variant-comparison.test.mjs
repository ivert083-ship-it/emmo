import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("same-listing Guriya rig comparison remains evidence-only", async () => {
  const script = await readFile(new URL("../tools/blender/compare_guriya_base_variants.py", import.meta.url), "utf8");
  const workflow = await readFile(new URL("../.github/workflows/guriya-blender-inspection.yml", import.meta.url), "utf8");
  assert.match(script, /KDTree/);
  assert.match(script, /render_side_by_side/);
  assert.match(script, /pose_position = "REST"/);
  assert.match(script, /nearestSurfaceSample/);
  assert.match(script, /canonicalPromotion/);
  assert.match(script, /No weights were transferred/);
  assert.match(workflow, /compare_guriya_base_variants\.py/);
  assert.match(workflow, /guriya-base-variant-comparison\.json/);
});
