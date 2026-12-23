import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const manifest = JSON.parse(
  await readFile(new URL("../source-assets/guriya/candidates/manifest.json", import.meta.url), "utf8")
);

test("Guriya external candidates remain explicitly noncanonical", () => {
  assert.equal(manifest.scope, "Guriya wardrobe only");
  assert.equal(manifest.canonicalGuriyaRig.status, "blocked-unverified");
  assert.ok(manifest.candidates.length >= 1);
  for (const candidate of manifest.candidates) {
    assert.ok(candidate.sourceUrl);
    assert.ok(candidate.role);
    assert.equal(candidate.productionAvatar, false);
    assert.equal(candidate.productionGarment, false);
  }
});

test("static garment references cannot be counted as fitted wearable GLBs", () => {
  assert.equal(manifest.releaseCounts.independentPakistaniWearableGlbsVerified, 0);
  const staticRefs = manifest.candidates.filter((candidate) =>
    String(candidate.role).startsWith("static-")
  );
  assert.ok(staticRefs.length >= 1);
  assert.ok(staticRefs.every((candidate) => candidate.productionGarment === false));
});

test("Grab3D rigged reference is structurally real but rejected from production budgets", () => {
  const candidate = manifest.candidates.find((item) => item.id === "grab3d-woman-base-rigged");
  assert.ok(candidate);
  assert.equal(candidate.fileBytes, 12902608);
  assert.equal(candidate.sha256, "ea49ef6644dfcaa503b2e009f37b43cf6b2069501201552dc10a5b5ab1fc8bfa");
  assert.equal(candidate.skinCount, 1);
  assert.equal(candidate.jointCount, 24);
  assert.equal(candidate.animationCount, 2);
  assert.deepEqual(candidate.animationNames, ["run", "walk"]);
  assert.equal(candidate.meshCount, 1);
  assert.equal(candidate.materialCount, 1);
  assert.equal(candidate.productionAvatar, false);
  assert.equal(candidate.productionGarment, false);
  assert.equal(candidate.runtimeStatus, "not-added");
  assert.ok(candidate.textureInventory.every((texture) => texture.width === 2048 && texture.height === 2048));
  assert.ok(candidate.fileBytes > 4 * 1024 * 1024);
  assert.ok(candidate.textureInventory.every((texture) => texture.width > 1024 && texture.height > 1024));
  assert.equal(candidate.geometryComparisonStatus, "pending");
});
