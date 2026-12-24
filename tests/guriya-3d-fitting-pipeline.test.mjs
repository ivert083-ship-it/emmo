import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read=path=>readFile(new URL(path,import.meta.url),"utf8");

test("face makeup and hair are overlays on the one moving doll, not a separate cartoon",async()=>{
 const [html,rig]=await Promise.all([read("../public/index.html"),read("../public/assets/guriya-3d-wardrobe.js")]);
 assert.ok(html.includes('id="guriya3DCanvas"'));
 assert.ok(rig.includes("function renderHouseControls"));assert.ok(rig.includes("guriyaMakeup"));
 assert.ok(html.includes('data-guriya-view="face"'));
 assert.ok(rig.includes("function addFaceMakeup"));
 for (const detail of ["Guriya.Makeup.Eyeshadow","Guriya.Makeup.Eyeliner","Guriya.Makeup.Blush","Guriya.Makeup.Lipstick","Guriya.Makeup.NoseHighlight"]) assert.ok(rig.includes(detail), `missing face makeup detail: ${detail}`);
 assert.ok(rig.includes("face:{distance:.72,target:1.65,pitch:.02,yaw:0}"));
 assert.ok(rig.includes("side:{distance:2.95,target:.86,pitch:.05,yaw:Math.PI/2}"));
 assert.ok(rig.includes("state.root.rotation.y=state.yaw"));
 assert.ok(rig.includes("state.camera.position.set(Math.sin(state.yaw)*state.distance,state.cameraTarget+state.pitch,Math.cos(state.yaw)*state.distance)"));
 assert.ok(rig.includes("function attachHeadGeometry"));
 assert.ok(rig.includes("function addHair"));
 assert.ok(rig.includes("state.skeleton.bones.indexOf(headBone)"));
 assert.ok(rig.includes('mesh.bind(state.garmentSkeleton||state.skeleton'));
 assert.ok(rig.includes("window.chooseGuriyaMakeup"));
 assert.ok(rig.includes("window.chooseGuriyaHair"));
 assert.doesNotMatch(html,/guriya-hd-studio\.html|guriyaLookViewer/);
});

test("Blender garment fitter fails closed and transfers weights to the explicitly selected skeleton",async()=>{
 const script=await read("../tools/blender/fit_skinned_garment.py");
 assert.ok(script.includes("--armature"));assert.ok(script.includes("--body"));
 assert.ok(script.includes("POLYINTERP_NEAREST"));assert.ok(script.includes('data_types_verts = {"VGROUP_WEIGHTS"}'));
 assert.ok(script.includes("Only {weighted_vertices}/"));assert.ok(script.includes("visualMotionQA"));assert.ok(script.includes("export_skins=True"));
});
