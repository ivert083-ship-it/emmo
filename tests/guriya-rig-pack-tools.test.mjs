import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("rig pack tools are stored outside public runtime assets", async () => {
  const [inspector, qa, reference, archiveReadme] = await Promise.all([
    read("../tools/inspect_glb.py"),
    read("../tools/qa/headless-wardrobe-qa.mjs"),
    read("../tools/reference/guriya-3d-wardrobe.reference.js"),
    read("../docs/archive/GURIYA_RIG_PACK_README.md")
  ]);
  assert.ok(inspector.includes("skeleton joints"));
  assert.ok(qa.includes('path.resolve(here, "../reference/guriya-3d-wardrobe.reference.js")'));
  assert.ok(qa.includes("wardrobe-under-test-"));
  assert.ok(qa.includes("INCONCLUSIVE - no comparable body vertices moved."));
  assert.ok(reference.includes("Guriya.PermanentFullCoverageBasewear"));
  assert.ok(reference.includes('"/assets/guriya/woman-base-character-rigged.glb"'));
  assert.equal(reference.includes("https://grab3d.com/dl/"), false);
  assert.ok(reference.includes("window.scanGuriya3DRig"));
  assert.ok(archiveReadme.includes("do not claim Grab3D bone data until inspected"));
});

test("the uploaded rig-pack archive is preserved as source material", async () => {
  const archive = new URL("../source-assets/guriya/rig-pack/emmo-rig-pack.zip", import.meta.url);
  const info = await stat(archive);
  assert.ok(info.size > 0);
  assert.ok(info.size < 5_000_000);
});

test("the rig-pack reference is not connected to the live public app", async () => {
  const [html, sw] = await Promise.all([
    read("../public/index.html"),
    read("../public/sw.js")
  ]);
  assert.doesNotMatch(html, /guriya-3d-wardrobe\.reference\.js/);
  assert.doesNotMatch(sw, /guriya-3d-wardrobe\.reference\.js/);
});

test("canonical rig notes do not promote the absent Grab3D GLB", async () => {
  const doc = await read("../docs/GURIYA_CANONICAL_RIG.md");
  assert.match(doc, /Grab3D.*NOT INSPECTED/s);
  assert.match(doc, /fittedWearables` must stay 0/);
  assert.match(doc, /substitute for visual QA/);
});
