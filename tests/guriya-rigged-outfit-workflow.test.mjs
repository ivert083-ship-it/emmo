import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya viewer has camera controls, retry, source links and a truthful static-mesh boundary", async () => {
  const [html, studio, docs] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js"),
    read("../docs/GURIYA_COUTURE_LIBRARY.md")
  ]);
  assert.ok(html.includes("camera-controls"));
  assert.ok(html.includes('touch-action="pan-y"'));
  assert.ok(html.includes('data-guriya-camera="front"'));
  assert.ok(html.includes('data-guriya-camera="threeQuarter"'));
  assert.ok(html.includes('data-guriya-camera="side"'));
  assert.ok(html.includes('data-guriya-camera="back"'));
  assert.ok(html.includes('id="guriyaLookRetry"'));
  assert.ok(studio.includes("CC0 1.0"));
  assert.ok(studio.includes("unpkg.com/@google/model-viewer"));
  assert.ok(studio.includes("viewer.addEventListener(\"load\""));
  assert.ok(studio.includes("viewer.addEventListener(\"error\""));
  assert.ok(studio.includes("No skeleton") || docs.includes("skeletal rigging"));
  assert.ok(docs.includes("shared base avatar"));
  assert.ok(docs.includes("walk/run clips"));
  assert.ok(docs.includes("cloth simulation"));
  assert.doesNotMatch(studio, /AnimationMixer|SkinnedMesh|fabricPhysics/);
});

test("Guriya design briefs include Pakistani garment construction details", async () => {
  const studio = await read("../public/assets/guriya-studio.js");
  for (const term of ["zardozi", "gharara", "sharara", "Anarkali", "dupatta", "raw silk", "lawn"]) {
    assert.ok(studio.toLowerCase().includes(term.toLowerCase()), "Missing design detail " + term);
  }
  assert.ok(studio.includes("Copy design brief") || studio.includes("guriyaCopyDesign"));
  assert.ok(studio.includes("guriyaDownloadDesign"));
});

test("Guriya exposes a real CC0 rigged GLB animation test with clip controls", async () => {
  const [html, studio, docs] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js"),
    read("../docs/GURIYA_COUTURE_LIBRARY.md")
  ]);
  assert.ok(html.includes('id="guriyaRiggedDemoLoad"'));
  assert.ok(html.includes('id="guriyaAnimationSelect"'));
  assert.ok(html.includes('id="guriyaAnimationPlay"'));
  assert.ok(html.includes('id="guriyaAnimationPause"'));
  assert.ok(studio.includes("models.codelove.in/library/q-animated-characters/suit-female.glb"));
  assert.ok(studio.includes("availableAnimations"));
  assert.ok(studio.includes("viewer.play()"));
  assert.ok(studio.includes("viewer.pause()"));
  assert.ok(docs.includes("CC0 1.0"));
  assert.ok(docs.includes("Poly Molly Market Visitor"));
});
