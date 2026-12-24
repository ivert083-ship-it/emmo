import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile(new URL("../source-assets/guriya/candidates/manifest.json", import.meta.url), "utf8"));

test("external Guriya rig candidates remain noncanonical and release wearables stay at zero", () => {
  assert.equal(manifest.scope, "Guriya wardrobe only");
  assert.equal(manifest.canonicalGuriyaRig.status, "NOT VERIFIED");
  assert.equal(manifest.canonicalGuriyaRig.releaseWearables, 0);
  assert.equal(manifest.releaseCounts.independentPakistaniWearablesVisuallyVerified, 0);
  for (const candidate of manifest.candidates) {
    assert.equal(candidate.productionAvatar, false, candidate.id);
    assert.equal(candidate.productionGarment, false, candidate.id);
  }
});

test("Grab3D evidence is labelled historical and binary is not shipped", () => {
  const candidate = manifest.candidates.find(item => item.id === "grab3d-woman-base-rigged");
  assert.ok(candidate);
  assert.equal(candidate.status, "historical-branch-acquisition-and-structural-QA-recorded; binary-not-in-testing");
  assert.equal(candidate.historicalMeasurements.bytes, 12902608);
  assert.equal(candidate.historicalMeasurements.joints, 24);
  assert.equal(candidate.historicalMeasurements.animations.length, 2);
  assert.equal(candidate.productionGarmentTarget, false);
  assert.equal(candidate.fittedWearables, 0);
});
