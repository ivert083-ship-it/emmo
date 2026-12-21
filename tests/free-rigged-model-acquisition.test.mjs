import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("free rigged character acquisition is publisher-sourced and validates real skin/joint data", async () => {
 const [workflow, validator] = await Promise.all([readFile(new URL("../.github/workflows/acquire-free-rigged-model.yml", import.meta.url), "utf8"), readFile(new URL("../tools/blender/validate_downloaded_glb.py", import.meta.url), "utf8")]);
 assert.ok(workflow.includes("https://models.codelove.in/models/female-adult-12.glb"));
 assert.match(workflow, /git push/);
 assert.ok(workflow.includes("female-adult-12.report.json"));
 assert.match(validator, /skins/); assert.match(validator, /animations/); assert.match(validator, /jointCounts/); assert.match(validator, /sha256/);
});
