import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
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
  assert.ok(studio.includes("/assets/vendor/model-viewer/model-viewer.min.js"));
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


test("Uploaded Guriya source files are organized and the 12.66 MB GLB is not mislabelled as rigged", async () => {
  const root = "../source-assets/guriya/woman-base-character/";
  const [glb, blend, zip, manifest, inventory] = await Promise.all([
    readFile(new URL(root + "woman-base-character.glb", import.meta.url)),
    readFile(new URL(root + "woman-base-character.blend", import.meta.url)),
    readFile(new URL(root + "woman-base-character-obj.zip", import.meta.url)),
    read("../public/assets/guriya/wardrobe/manifest.json"),
    read("../docs/GURIYA_UPLOADED_ASSET_INVENTORY.md")
  ]);
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  assert.equal(glb.readUInt32LE(4), 2);
  assert.equal(glb.readUInt32LE(8), glb.length);
  const jsonLength = glb.readUInt32LE(12);
  assert.equal(glb.readUInt32LE(16), 0x4e4f534a);
  const gltf = JSON.parse(glb.toString("utf8", 20, 20 + jsonLength).trim());
  assert.equal(gltf.nodes.length, 1);
  assert.equal(gltf.meshes.length, 1);
  assert.equal((gltf.skins || []).length, 0);
  assert.equal((gltf.animations || []).length, 0);
  assert.equal(blend.readUInt32LE(0), 0xfd2fb528, "raw Zstandard Blender source signature");
  assert.equal(zip.toString("ascii", 0, 2), "PK");
  const data = JSON.parse(manifest);
  const source = data.wardrobePipeline.sourceAssetInventory.find(x => x.id === "uploaded-woman-base-character-source");
  assert.ok(source);
  assert.equal(source.files.find(x => x.format === "GLB").status, "static-mesh-only-not-rigged");
  assert.ok(inventory.includes("12.66 MB") || inventory.includes("13,261,824 bytes"));
  assert.ok(inventory.includes("must be reviewed"));
});

test("Uploaded Ice Skater authoring files are preserved outside the Guriya wardrobe runtime", async () => {
  const root = "../source-assets/games/ice-skater/";
  const [blend, zip] = await Promise.all([
    readFile(new URL(root + "ice-skater.blend", import.meta.url)),
    readFile(new URL(root + "ice-skater-obj.zip", import.meta.url))
  ]);
  assert.equal(blend.readUInt32LE(0), 0xfd2fb528);
  assert.equal(zip.toString("ascii", 0, 2), "PK");
});


test("Guriya external research is clearly separated from verified runtime wardrobe assets", async () => {
  const [manifestText, research, inspector] = await Promise.all([
    read("../public/assets/guriya/wardrobe/manifest.json"),
    read("../docs/GURIYA_EXTERNAL_ASSET_RESEARCH_2.md"),
    read("../tools/blender/inspect_guriya_blend_scene.py")
  ]);
  const manifest = JSON.parse(manifestText);
  const candidates = manifest.wardrobePipeline.externalResearchCandidates;
  assert.ok(candidates.length >= 6);
  assert.ok(candidates.every(item => ["not-downloaded-not-verified", "research-reference-only-not-downloaded", "acquisition-blocked-placeholder-not-a-rig"].includes(item.status)));
  assert.ok(candidates.some(item => item.license === "MIT"));
  assert.ok(candidates.some(item => item.license === "CC0-1.0"));
  assert.equal(manifest.wardrobePipeline.sourcePolicy.runtimeOnlyVerifiedAssets, true);
  assert.ok(research.includes("not a clothing mesh"));
  assert.ok(research.includes("canonical Guriya"));
  assert.ok(inspector.includes("import bpy"));
  assert.ok(inspector.includes("armatureModifiers"));
  assert.ok(inspector.includes("weightedVertexCount"));
});


test("Guriya Studio includes three lazy publisher-hosted Pakistani outfit reference models", async () => {
  const [htmlText, manifestText, research] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya/wardrobe/manifest.json"),
    read("../docs/GURIYA_EXTERNAL_ASSET_RESEARCH_2.md")
  ]);
  const manifest = JSON.parse(manifestText);
  const refs = manifest.wardrobePipeline.referenceAssets;
  assert.equal(refs.length, 3);
  assert.ok(refs.every(x => x.license === "CC0-1.0" && x.rigged === false && x.animated === false));
  assert.ok(refs.every(x => x.runtimeStatus === "external-lazy-preview-only"));
  assert.ok(htmlText.includes('class="guriya-reference-gallery"'));
  assert.equal((htmlText.match(/reveal="interaction"/g) || []).length >= 3, true);
  assert.ok(htmlText.includes("Pakistani Woman — Shalwar Kameez"));
  assert.ok(htmlText.includes("Women's Salwar Kameez"));
  assert.ok(htmlText.includes("Men's Shalwar Kameez"));
  assert.ok(research.includes("publisher CDN"));
  assert.ok(research.includes("static single-mesh models"));
});


test("Pakistani reference previews initialize the 3D viewer only after explicit selection", async () => {
  const [htmlText, studio] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js")
  ]);
  assert.ok(htmlText.includes('data-guriya-ref-load="guriyaRefPakistaniWoman"'));
  assert.ok(htmlText.includes('data-guriya-ref-load="guriyaRefWomensSalwar"'));
  assert.ok(htmlText.includes('data-guriya-ref-load="guriyaRefMensShalwar"'));
  assert.ok(studio.includes('document.querySelectorAll("[data-guriya-ref-load]")'));
  assert.ok(studio.includes('await ensureViewer()'));
  assert.ok(studio.includes('viewer.setAttribute("reveal", "auto")'));
  assert.ok(studio.includes('button.textContent = "Retry 3D preview"'));
});

test("Guriya release audit validates GLBs and keeps unverified garments blocked", async () => {
  const { spawnSync } = await import("node:child_process");
  const result = spawnSync(process.execPath, ["tools/validate-guriya-release.mjs"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.ok(["PASS", "PASS_WITH_BLOCKERS"].includes(report.status));
  assert.equal(report.localRiggedModels.length, 10);
  assert.equal(report.referenceModels.length, 3);
  assert.equal(report.canonicalGuriyaRig, "missing-from-repository-inventory");
  assert.equal(report.visualDeformationQA, "NOT_PERFORMED");
  assert.ok(report.wearableSlots > 0);
  assert.equal(report.fittedWearables, 0);
  assert.ok(report.warnings.some(x => x.includes("Canonical Guriya body/rig is not verified")));
});

test("Guriya Blender source inspection decompresses the source wrapper and inventories alternate rigs", async () => {
  const { readFile } = await import("node:fs/promises");
  const { resolve } = await import("node:path");
  const manifest = JSON.parse(await readFile(resolve("public/assets/guriya/wardrobe/manifest.json"), "utf8"));
  const candidate = manifest.wardrobePipeline.externalResearchCandidates.find(x => x.id === "innerscene-cc0-female-base-163");
  assert.ok(candidate);
  assert.equal(candidate.license, "CC0-1.0");
  assert.equal(candidate.reportedBones, 163);
  assert.equal(candidate.status, "acquisition-blocked-placeholder-not-a-rig");
  assert.equal(candidate.inspectionReport, "reports/innerscene-rig-inspection.json");
  assert.equal(candidate.acquisitionAttempt.skinCount, 0);
  assert.equal(candidate.acquisitionAttempt.animationCount, 0);
  const evidence = JSON.parse(await readFile(resolve("reports/innerscene-rig-inspection.json"), "utf8"));
  assert.equal(evidence.retrievedFile.bytes, 237664);
  assert.equal(evidence.retrievedFile.skinCount, 0);
  assert.equal(evidence.retrievedFile.animationCount, 0);
  assert.equal(evidence.decision, "BLOCKED_NOT_A_RIGGED_MODEL");
  assert.match(evidence.retrievedFile.meshNodes[0].name, /BULK DOWNLOADS ARE NOT ALLOWED/);
  assert.equal(manifest.wardrobePipeline.canonicalAvatar.status, "missing-from-repository-inventory");
  const workflow = await readFile(resolve(".github/workflows/guriya-blender-inspection.yml"), "utf8");
  assert.match(workflow, /zstd --decompress/);
  assert.match(workflow, /inspect_guriya_blend_scene.py/);
  assert.match(workflow, /inspect_guriya_rig_sources.py/);
  assert.match(workflow, /skinCount/);
  assert.match(workflow, /animationCount/);
  assert.match(workflow, /do not accept it as a clothing-fit base/);
});


test("Blender-inspected uploaded woman base is explicitly blocked as a non-rigged source", async () => {
  const [manifestText, inventory, evidence, gate] = await Promise.all([
    read("../public/assets/guriya/wardrobe/manifest.json"),
    read("../docs/GURIYA_UPLOADED_ASSET_INVENTORY.md"),
    read("../reports/guriya-blend-inspection.json"),
    read("../docs/GURIYA_WEARABLE_GLB_RELEASE_GATE.md")
  ]);
  const manifest = JSON.parse(manifestText);
  const canonical = manifest.wardrobePipeline.canonicalAvatar;
  assert.equal(canonical.status, "missing-from-repository-inventory");
  assert.equal(canonical.inspectionStatus, "blocked-uploaded-source-has-no-armature");
  assert.equal(canonical.inspectionEvidence, "reports/guriya-blend-inspection.json");
  const report = JSON.parse(evidence);
  assert.equal(report.blenderVersion, "5.3.0");
  assert.equal(report.meshCount, 1);
  assert.equal(report.armatureCount, 0);
  assert.equal(report.actionCount, 0);
  assert.equal(report.meshes[0].weightedVertexCount, 0);
  assert.ok(inventory.includes("305,702 polygons"));
  assert.ok(inventory.includes("not a rigged avatar"));
  assert.ok(gate.includes("zero armatures"));
  assert.ok(manifest.wardrobePipeline.wearableSlots.every(x => x.skinned === false && x.status === "awaiting-fitted-glb"));
});


test("downloaded MIT female base is present as a verified research-only rig, not canonical Guriya", async () => {
  const [manifestText, reportText, model] = await Promise.all([
    read("../public/assets/guriya/wardrobe/manifest.json"),
    read("../public/assets/guriya/wardrobe/research/female-adult-12.report.json"),
    readFile(new URL("../public/assets/guriya/wardrobe/research/female-adult-12.glb", import.meta.url))
  ]);
  const manifest = JSON.parse(manifestText);
  const report = JSON.parse(reportText);
  const candidate = manifest.wardrobePipeline.researchAssets.find(x => x.id === "female-adult-12-mit");
  assert.ok(candidate);
  assert.equal(candidate.role, "alternate rig/garment-pipeline test only; not canonical Guriya");
  assert.equal(candidate.jointCount, 80);
  assert.equal(candidate.animationCount, 0);
  assert.equal(report.skins, 1);
  assert.equal(report.jointCounts[0], 80);
  assert.equal(report.animationCount, 0);
  assert.equal(model.toString("ascii", 0, 4), "glTF");
  assert.equal(model.length, 975948);
});

test("Guriya HD makeup studio supports close-up, full-view return, illustrated outfit cards and persistent state", async () => {
  const [html, studio, worker, sw] = await Promise.all([
    read("../public/guriya-hd-studio.html"),
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/assets/guriya/hd-wardrobe.js"),
    read("../public/sw.js")
  ]);
  assert.ok(html.includes('id="hdFaceZoom"'));
  assert.ok(html.includes("stage-zoom-action"));
  assert.ok(studio.includes("function setFaceZoom(enabled)"));
  assert.ok(studio.includes('"126 28 168 190"'));
  assert.ok(studio.includes('"0 0 420 760"'));
  assert.ok(studio.includes("function makeSuitThumbnail(s)"));
  assert.ok(studio.includes("AUTOSAVE_KEY"));
  assert.ok(studio.includes("localStorage.setItem(AUTOSAVE_KEY"));
  assert.ok(studio.includes("localStorage.getItem(AUTOSAVE_KEY"));
  assert.ok(studio.includes("function paintMakeup(body)"));
  for (const key of ["lipstick","eyeLook","eyeliner","blush","highlighter","mascara","nails","bindi"]) assert.ok(studio.includes(key));
  assert.ok(worker.includes("function renderOutfit(root, suit)"));
  assert.ok(html.includes("@media (max-width:860px)"));
  assert.ok(sw.includes(await readCacheName()), "HD studio must remain in the active service-worker cache");
});

test("Guriya makeup vanity offers lazy 3D CC0 brush and lipstick props with source notices", async () => {
  const [studio, html, workflow] = await Promise.all([
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/guriya-hd-studio.html"),
    read("../.github/workflows/acquire-guriya-makeup-props.yml")
  ]);
  assert.ok(studio.includes("function paintMakeupKitProps(body)"));
  assert.ok(studio.includes("/assets/guriya/makeup/makeup-brush-set.glb"));
  assert.ok(studio.includes("/assets/guriya/makeup/lipstick-set.glb"));
  assert.ok(studio.includes("ensureModelViewer()"));
  assert.ok(studio.includes("camera-controls"));
  assert.ok(html.includes(".makeup-prop-card"));
  assert.ok(workflow.includes("https://grab3d.com/dl/makeup-brush/makeup-brush.glb"));
  assert.ok(workflow.includes("https://grab3d.com/dl/lipstick/lipstick.glb"));
  assert.ok(workflow.includes("CC0 1.0 Universal"));
  assert.ok(workflow.includes("sha256"));
});

test("Guriya rig motion lab supports persistent speed, clip seeking, restart and playback modes", async () => {
  const [html, studio] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js")
  ]);
  for (const id of ["guriyaAnimationSpeed", "guriyaAnimationMode", "guriyaAnimationSeek", "guriyaAnimationSeekOutput", "guriyaAnimationRestart"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing " + id);
  }
  assert.ok(studio.includes("viewer.timeScale"));
  assert.ok(studio.includes("viewer.currentTime = viewer.duration * ratio"));
  assert.ok(studio.includes("viewer.currentTime = 0"));
  assert.ok(studio.includes("ANIMATION_SPEED_KEY"));
  assert.ok(studio.includes("repetitions: 1"));
  assert.ok(studio.includes("pingpong: true"));
  assert.ok(studio.includes("await viewer.updateComplete"));
});

test("Guriya animation timeline follows playback and cleans up its animation frame", async () => {
  const studio = await read("../public/assets/guriya-studio.js");
  assert.ok(studio.includes("function syncAnimationTimeline()"));
  assert.ok(studio.includes("viewer.currentTime || 0"));
  assert.ok(studio.includes("viewer.duration"));
  assert.ok(studio.includes("window.requestAnimationFrame(syncAnimationTimeline)"));
  assert.ok(studio.includes("window.cancelAnimationFrame(animationTimelineFrame)"));
  assert.ok(studio.includes("startAnimationTimelineSync()"));
  assert.ok(studio.includes("stopAnimationTimelineSync()"));
});

test("Guriya modular and standalone clothing research has clear licensing and integration gates", async () => {
  const manifest = JSON.parse(await read("../public/assets/guriya/wardrobe/manifest.json"));
  const c = manifest.wardrobePipeline.externalResearchCandidates;
  const mixer = c.find(x => x.id === "grab3d-character-mixer-198-parts-cc0");
  const female = c.find(x => x.id === "sketchfab-female-cloth-unreal-rig-ccby");
  const fantasy = c.find(x => x.id === "sketchfab-fantasy-female-cloth-unreal-rig-ccby");
  assert.ok(mixer && female && fantasy);
  assert.equal(mixer.reportedParts, 198);
  assert.equal(mixer.license, "CC0-1.0");
  for (const x of [mixer, female, fantasy]) assert.equal(x.status, "not-downloaded-not-verified");
  assert.equal(female.creator, "Kaan Tezcan");
  assert.equal(fantasy.creator, "Kaan Tezcan");
  assert.ok(female.license.includes("CC-BY"));
  assert.ok(fantasy.license.includes("CC-BY"));
});

test("Guriya local viewer rejects stale outfit loads and keeps camera recovery controls",async()=>{
  const [studio,html]=await Promise.all([
    read("../public/assets/guriya-studio.js"),
    read("../public/index.html")
  ]);
  assert.ok(studio.includes("const generation = ++state.generation"));
  assert.ok((studio.match(/if \(generation !== state\.generation\) return;/g)||[]).length>=4);
  assert.ok(studio.includes('injectViewer("/assets/vendor/model-viewer/model-viewer.min.js")'));
  assert.doesNotMatch(studio,/injectViewer\(["']https?:\/\//);
  assert.ok(studio.includes('id="guriyaLookRetry"')===false || html.includes('id="guriyaLookRetry"'));
  assert.ok(studio.includes('viewer.fieldOfView = "30deg"'));
  assert.ok(studio.includes('viewer.cameraTarget = zoom ? "0m 1.45m 0m" : "0m 1m 0m"'));
  assert.ok(studio.includes("local 3D viewer runtime unavailable"));
});
