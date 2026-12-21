import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/guriya-blender-inspection.yml", import.meta.url), "utf8");

test("Guriya Blender source inspection runs after relevant main-branch merges", () => {
  assert.match(workflow, /push:\s*[\s\S]*?branches:\s*[\s\S]*?- main\b/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /source-assets\/guriya\/\*\*/);
});

test("Blender inspection keeps source decoding and evidence upload in CI", () => {
  assert.match(workflow, /zstd --test/);
  assert.match(workflow, /zstd --decompress/);
  assert.match(workflow, /inspect_guriya_blend_scene\.py/);
  assert.match(workflow, /upload-artifact@v4/);
});
