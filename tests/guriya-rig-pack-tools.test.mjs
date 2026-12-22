import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("rig pack tools are stored outside public runtime assets", async () => {
  const [inspector, qa, reference, archiveReadme, browserQa] = await Promise.all([
    read("../tools/inspect_glb.py"),
    read("../tools/qa/headless-wardrobe-qa.mjs"),
    read("../tools/reference/guriya-3d-wardrobe.reference.js"),
    read("../docs/archive/GURIYA_RIG_PACK_README.md"),
    read("../tools/qa/browser-wardrobe-qa.mjs")
  ]);
  assert.ok(inspector.includes("skeleton joints"));
  assert.ok(qa.includes('path.resolve(here, "../reference/guriya-3d-wardrobe.reference.js")'));
  assert.ok(qa.includes("wardrobe-under-test-"));
  assert.ok(qa.includes("INCONCLUSIVE - no comparable body vertices moved."));
  assert.ok(qa.includes("Grab3D basewear split did not create a substantial permanent skin-weighted full-coverage mesh."));
  assert.ok(qa.includes("A non-Grab3D technical rig received an unsupported basewear split."));
  assert.ok(qa.includes("permanentBasewearTriangles"));
  assert.ok(qa.includes("remainingOriginalTriangles"));
  assert.ok(reference.includes("function hasGrab3DRigHierarchy()"));
  assert.ok(reference.includes("function ensurePermanentBasewear()"));
  assert.ok(reference.includes('bodywear.name="Guriya.PermanentFullCoverageBasewear"'));
  assert.ok(reference.includes("original.setIndex(new THREE.BufferAttribute(new Uint32Array(remaining),1))"));
  assert.ok(reference.includes("hasGrab3DRigHierarchy()"));
  assert.ok(reference.includes("captureBodySurfaceSamples"));
  assert.ok(reference.includes("bodyProfileAtY"));
  assert.ok(reference.includes("bodyTorsoSurfaceSamples"));
  assert.ok(reference.includes("torsoInfluence>=.32"));
  assert.ok(reference.includes("state.bodyTorsoSurfaceSamples?.length?state.bodyTorsoSurfaceSamples"));
  assert.ok(reference.includes("leftSign*w*(.22-.48*t)"));
  assert.ok(reference.includes("measuredLimbRadius"));
  assert.ok(reference.includes("state.bodyWeightGrid={cellSize,bins}"));
  assert.ok(reference.includes("nearestBodyWeights(p)||nearestWeights(p,candidates)"));
  assert.ok(reference.includes("skinIndex.getX(i)"));
  assert.ok(reference.includes("skinWeight.getX(i)"));
  assert.ok(reference.includes("layerOffset:.012"));
  assert.ok(reference.includes("Permanent full-coverage basewear is fitted directly to the Grab3D body triangles"));
  assert.ok(reference.includes("leftUpperArm=boneBy(bones,\"left\",[/upperarm|arm$/]"));
  assert.ok(reference.includes("rightUpperArm=boneBy(bones,\"right\",[/upperarm|arm$/]"));
  assert.ok(reference.includes("makeDupatta(bounds,bones,clothMat)"));
  assert.ok(reference.includes("halfW=w*(.045-.012*t)"));
  assert.ok(reference.includes("width*.043,material,bones,/foot|ankle|toe/,side,.012,false"));
  assert.ok(reference.includes('color:"#40343a"'));
  assert.ok(reference.includes("This rig is missing the bone mapping"));
  assert.ok(reference.includes("final body/cloth visual fit still needs review"));
  assert.ok(reference.includes('"/assets/guriya/woman-base-character-rigged.glb"'));
  assert.equal(reference.includes("https://grab3d.com/dl/"), false);
  assert.ok(reference.includes("window.scanGuriya3DRig"));
  assert.ok(archiveReadme.includes("do not call the Grab3D test candidate the final Guriya appearance"));
  assert.ok(browserQa.includes("Playwright Chromium with SwiftShader software WebGL"));
  assert.ok(browserQa.includes('public/assets/guriya-3d-wardrobe.js'));
  assert.ok(browserQa.includes("singleViewerSwitch"));
  assert.ok(browserQa.includes("screenshotStyles"));
  assert.ok(browserQa.includes("window.GURIYA_RIG_URL"));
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

test("Grab3D candidate has a measured rig report but is not falsely release-approved", async () => {
  const [doc, report, qa] = await Promise.all([
    read("../docs/GURIYA_CANONICAL_RIG.md"),
    read("../reports/grab3d/woman-base-character-rigged-inspection.json"),
    read("../reports/grab3d/woman-base-character-rigged-wardrobe-qa.txt")
  ]);
  const rig = JSON.parse(report);
  assert.equal(rig.skins[0].jointCount, 24);
  assert.deepEqual(rig.animations.map(x => x.name), ["run", "walk"]);
  assert.match(doc, /Grab3D Woman Base — acquired and inspected/);
  assert.ok(doc.includes("**24**"));
  assert.match(doc, /visual review/);
  assert.match(doc, /fittedWearables stays 0/);
  assert.match(qa, /INCONCLUSIVE - no comparable body vertices moved/);
  assert.match(qa, /OK\s+Waist twist\s+→ Spine01/);
});

test("Grab3D rigged source and lazy-loaded public preview are the same CC0 asset", async () => {
  const [source, publicPreview, license, html, worker, runtime, loader] = await Promise.all([
    stat(new URL("../source-assets/guriya/woman-base-character/woman-base-character-rigged.glb", import.meta.url)),
    stat(new URL("../public/assets/guriya/woman-base-character-rigged.glb", import.meta.url)),
    read("../source-assets/guriya/woman-base-character/GRAB3D-WOMAN-BASE-LICENSE.md"),
    read("../public/index.html"),
    read("../public/sw.js"),
    read("../public/assets/guriya-3d-wardrobe.js"),
    read("../public/assets/guriya-rigged-wardrobe-loader.js")
  ]);
  assert.equal(source.size, 12902608);
  assert.equal(publicPreview.size, source.size);
  assert.match(license, /CC0 1.0/);
  assert.ok(html.includes('id="guriyaRiggedWardrobePanel"'));
  assert.ok(html.includes('onclick="openGuriyaRiggedWardrobe()"'));
  assert.ok(html.includes('/assets/guriya-rigged-wardrobe-loader.js'));
  assert.ok(loader.includes('import("/assets/guriya-3d-wardrobe.js")'));
  assert.ok(runtime.includes('/assets/guriya/woman-base-character-rigged.glb'));
  assert.ok(runtime.includes("window.closeGuriyaRiggedWardrobe"));
  assert.ok(worker.includes('/assets/guriya-rigged-wardrobe-loader.js'));
  assert.ok(worker.includes('/assets/guriya-3d-wardrobe.css'));
  assert.doesNotMatch(worker, /guriya-3d-wardrobe\.js/);
  assert.doesNotMatch(worker, /woman-base-character-rigged\.glb/);
});

test("the main Guriya studio shows only one 3D avatar panel at a time", async () => {
  const html = await read("../public/index.html");
  const runtime = await read("../public/assets/guriya-3d-wardrobe.js");
  assert.ok(html.includes('id="guriyaReferenceGallery"'));
  assert.ok(html.includes('id="guriyaOptionalModelLibrary"'));
  assert.ok(runtime.includes('if (gallery) gallery.hidden = true;'));
  assert.ok(runtime.includes('if (panel) panel.hidden = true;'));
  assert.ok(runtime.includes('window.setGuriya3DWardrobeVisible?.(false)'));
});

test("legacy ZIP snapshots have redacted inventories and are kept out of the live app", async () => {
  const [outerText, nestedText, placementDoc] = await Promise.all([
    read("../reports/rig-pack-qa/emmo-final-zip-inventory.json"),
    read("../reports/rig-pack-qa/netlify-zip-inventory.json"),
    read("../docs/LEGACY_ARCHIVE_REVIEW.md")
  ]);
  const outer = JSON.parse(outerText);
  const nested = JSON.parse(nestedText);
  assert.equal(outer.entryCount, 349);
  assert.equal(outer.secretFindings.length, 0);
  assert.equal(outer.unsafeEntries.length, 0);
  assert.equal(outer.duplicateNames.length, 0);
  assert.equal(outer.placeholderAssignments.length, 3);
  assert.equal(outer.variableAssignments.length, 1);
  assert.equal(nested.entryCount, 21);
  assert.equal(nested.secretFindings.length, 0);
  assert.deepEqual(nested.assetCandidates, []);
  assert.match(placementDoc, /Do not copy these older files over/);
});

test("real-browser Grab3D visual QA rendered all outfit styles and Walk/Run", async () => {
  const [textReport, doc, runner] = await Promise.all([
    read("../reports/grab3d/browser-qa.json"),
    read("../docs/GURIYA_CANONICAL_RIG.md"),
    read("../tools/qa/browser-wardrobe-qa.mjs")
  ]);
  const report = JSON.parse(textReport);
  // The checked-in report is historical evidence from the earlier 7-screenshot run.
  // The current runner has a separate, explicit no-release-approval state.
  assert.equal(report.status, "PASS");
  assert.ok(runner.includes('report.status = "RENDER_PASS_REVIEW_REQUIRED"'));
  assert.ok(runner.includes('report.visualFitApproval = "PENDING_HUMAN_REVIEW"'));
  assert.ok(runner.includes('report.automatedChecks = "PASS"'));
  assert.ok(runner.includes("new Set(styles)"));
  assert.equal(report.styles.length, 14);
  assert.deepEqual(report.animations.map(item => item.name), ["walk", "run"]);
  assert.equal(report.consoleErrors.length, 0);
  assert.ok(report.pixelMetrics.uniqueColorBuckets > 20);
  assert.ok(report.pixelMetrics.screenshotBytes > 12000);
  assert.equal(report.screenshots.length, 7);
  assert.match(doc, /Chromium browser visual QA/);
  assert.match(doc, /human review/i);
  assert.match(doc, /human review/i);
});
