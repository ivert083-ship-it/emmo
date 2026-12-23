import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/guriya-blender-inspection.yml", import.meta.url), "utf8");

test("Blender source inspection runs on main pushes and pull requests targeting main", () => {
  assert.match(workflow, /push:\s*\n\s*branches:\s*\[main\]/);
  assert.match(workflow, /pull_request:\s*\n\s*branches:\s*\[main\]/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /source-assets\/guriya\/\*\*/);
});

test("Blender inspection retains source decoding, GLB inventory and evidence upload", () => {
  assert.match(workflow, /zstd --test/);
  assert.match(workflow, /zstd --decompress/);
  assert.match(workflow, /inspect_guriya_blend_scene\.py/);
  assert.match(workflow, /inspect_guriya_rig_sources\.py/);
  assert.match(workflow, /upload-artifact@v4/);
});
