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
