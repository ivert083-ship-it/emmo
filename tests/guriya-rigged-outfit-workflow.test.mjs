import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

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


test("the one-screen Guriya uses the 24-joint rig and tap-only movement",async()=>{
  const [html,js]=await Promise.all([read("../public/index.html"),read("../public/assets/guriya-3d-wardrobe.js")]);
  for(const item of ["basewear","shalwar","gharara","sharara","peshwas","lehenga","abaya","kurti","winter","maxi","jeans","hoodie","nightwear"])assert.ok(js.includes(item),"missing clothing style "+item);
  assert.ok(js.includes("function ensurePermanentBasewear"));
  assert.ok(js.includes("function addFaceMakeup"));
  assert.ok(js.includes("function addHair"));
  assert.ok(js.includes("window.playGuriya3DMotion"));
  assert.doesNotMatch(js,/clipAction\(preferred\)\.reset\(\)\.play\(\)/);
  assert.ok(html.includes('id="guriya3DCanvas"'));
  assert.ok(html.includes('data-guriya-motion="walk"'));
  assert.ok(html.includes('data-guriya-motion="run"'));
});
test("the Guriya model asset is a complete glTF v2 rig with both motion clips",async()=>{
  const asset=await readFile(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url));
  assert.equal(asset.toString("ascii",0,4),"glTF");
  assert.equal(asset.readUInt32LE(4),2);
  assert.equal(asset.readUInt32LE(8),asset.length);
  const length=asset.readUInt32LE(12);
  const model=JSON.parse(asset.toString("utf8",20,20+length).trim());
  assert.equal(model.skins.length,1);
  assert.equal(model.skins[0].joints.length,24);
  assert.deepEqual(model.animations.map(x=>x.name).sort(),["run","walk"]);
});
