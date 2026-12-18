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
  assert.ok(studio.includes("/assets/guriya/wardrobe/suit.glb"));
  assert.ok(studio.includes("quaternius.com/packs/ultimatemodularwomen.html"));
  assert.ok(studio.includes("updateAnimationControls(Array.from(viewer.availableAnimations || []))"));
  assert.ok(studio.includes("availableAnimations"));
  assert.ok(studio.includes("viewer.play()"));
  assert.ok(studio.includes("viewer.pause()"));
  assert.ok(docs.includes("CC0 1.0"));
  assert.ok(docs.includes("Poly Molly Market Visitor"));
});

test("Guriya local wardrobe pack contains ten valid, lightweight animated GLB variants", async () => {
  const names = ["adventurer","casual","formal","medieval","punk","scifi","soldier","suit","witch","worker"];
  const studio = await read("../public/assets/guriya-studio.js");
  const html = await read("../public/index.html");
  const docs = await read("../docs/GURIYA_COUTURE_LIBRARY.md");
  for (const name of names) {
    const asset = await readFile(new URL("../public/assets/guriya/wardrobe/" + name + ".glb", import.meta.url));
    assert.equal(asset.toString("ascii", 0, 4), "glTF", name + " GLB magic");
    assert.equal(asset.readUInt32LE(4), 2, name + " glTF version");
    assert.equal(asset.readUInt32LE(8), asset.length, name + " declared length");
    assert.ok(asset.length < 2_000_000, name + " should remain mobile-friendly");
    assert.ok(studio.includes("/assets/guriya/wardrobe/" + name + ".glb"), name + " catalogue path");
  }
  assert.ok(html.includes('data-guriya-filter="rigged"'));
  assert.ok(docs.includes("62-joint"));
  assert.ok(docs.includes("24 embedded animation clips"));
});


test("Guriya model cache is bounded and unused in-memory GLB URLs are released", async () => {
  const studio = await read("../public/assets/guriya-studio.js");
  assert.ok(studio.includes("MAX_MODEL_CACHE_BYTES = 100 * 1024 * 1024"));
  assert.ok(studio.includes("MAX_MODEL_CACHE_ENTRIES = 32"));
  assert.ok(studio.includes("async function trimModelCache(cache, keepRequest)"));
  assert.ok(studio.includes("await trimModelCache(cache, cacheKey)"));
  assert.ok(studio.includes("function releaseUnusedModelUrls(keepId)"));
  assert.ok(studio.includes("URL.revokeObjectURL(url)"));
  assert.ok(studio.includes("releaseUnusedModelUrls(id)"));
  assert.ok(studio.includes("model-viewer and the first GLB only after"));
});


test("Guriya 3D viewer and first model are not downloaded during main app boot", async () => {
  const [html, studio] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js")
  ]);
  assert.match(html, /camera-controls interaction-prompt="auto" loading="lazy"/);
  assert.match(html, /guriyaLookPosterImage[^>]+loading="lazy"[^>]+decoding="async"/);
  const bootStart = studio.indexOf('document.addEventListener("DOMContentLoaded"');
  assert.ok(bootStart >= 0);
  const boot = studio.slice(bootStart);
  assert.doesNotMatch(boot, /warmPrimaryModel|fetchModelUrl\(/);
  assert.ok(studio.includes("await ensureViewer()"));
  assert.ok(studio.includes("Other GLBs download only when chosen.") === false);
  assert.ok(boot.includes("model-viewer and the first GLB only after"));
});
