import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
const read=path=>readFile(new URL(path,import.meta.url),"utf8");
test("Guriya has one simple screen and loads a local moving doll only when opened",async()=>{
 const [html,js,css,sw,pkg,credits,loader]=await Promise.all([read("../public/index.html"),read("../public/assets/guriya-3d-wardrobe.js"),read("../public/assets/guriya-house.css"),read("../public/sw.js"),read("../package.json"),read("../CREDITS.md"),read("../public/assets/guriya-house-loader.js")]);
 for(const id of ["guriya3DCanvas","guriya3DStage","guriya3DWardrobeStatus","guriya3DMakeup","guriya3DHairStyle"])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(js.includes("function renderHouseControls"));assert.ok(js.includes('button.dataset[attribute]=value'));assert.ok(js.includes("Object.entries(styles)"));
 assert.ok(js.includes('for(const label of ["Kapray","Makeup","Mazeed cheezen"])'));assert.ok(js.includes('window.chooseGuriyaOutfit=style=>{if(style!=="basewear")return;'));
 assert.ok(js.includes('const styleKey="basewear",style=styles.basewear;'));
 assert.doesNotMatch(js,/renderHouseControls\(\);/);assert.ok(html.includes('data-guriya-motion="walk"'));
 assert.doesNotMatch(html,/href="\/guriya-hd-studio\.html"|src="\/assets\/guriya-studio\.js"|src="\/assets\/guriya-look-builder\.js"|GURIYA COUTURE HOUSE|Material Colour Lab|Download TXT/);
 assert.ok(js.includes('import * as THREE from "three"'));assert.ok(js.includes('import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"'));
 assert.ok(js.includes('const MODEL_URL = "/assets/guriya/woman-base-character-rigged.glb"'));assert.doesNotMatch(js,/https?:\/\//);
 assert.ok(js.includes("function ensurePermanentBasewear"));assert.ok(js.includes("function addFaceMakeup"));assert.ok(js.includes("function addHair"));
 assert.ok(js.includes("panelVisible:false"));assert.doesNotMatch(js,/clipAction\(preferred\)\.reset\(\)\.play\(\)/);
 assert.ok(loader.includes('import("./guriya-3d-wardrobe.bundle.js")'));
 assert.ok(css.includes(".guriya-house-stage canvas"));assert.ok(css.includes("@media(max-width:760px)"));
 assert.ok(sw.includes("/assets/guriya-house.css"));assert.ok(sw.includes("/assets/guriya-house-loader.js"));
 assert.ok(pkg.includes('"three": "0.188.0"'));assert.ok(pkg.includes('"esbuild": "0.28.2"'));
 assert.ok(credits.includes("CC0 1.0"));assert.ok(credits.includes("Three.js 0.188.0"));
});
test("the doll asset contains one 24-joint skin and real Walk/Run clips",async()=>{
 const asset=await readFile(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url));
 assert.equal(asset.toString("ascii",0,4),"glTF");assert.equal(asset.readUInt32LE(4),2);assert.equal(asset.readUInt32LE(8),asset.length);
 const size=asset.readUInt32LE(12),gltf=JSON.parse(asset.toString("utf8",20,20+size).trim());
 assert.equal(gltf.skins.length,1);assert.equal(gltf.skins[0].joints.length,24);assert.deepEqual(gltf.animations.map(x=>x.name).sort(),["run","walk"]);
 assert.ok((await stat(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url))).size<14*1024*1024);
});
test("movement is only started by the tap controls",async()=>{
 const js=await read("../public/assets/guriya-3d-wardrobe.js");assert.ok(js.includes("window.playGuriya3DMotion"));assert.ok(js.includes("state.mixer.clipAction(clip).reset().play()"));assert.doesNotMatch(js,/clipAction\(preferred\)\.reset\(\)\.play\(\)/);
});

test("every GLB asset path referenced by the Guriya 3D wardrobe exists in the repository",async()=>{
 const js=await read("../public/assets/guriya-3d-wardrobe.js");
 const paths=js.split(/["']/).filter(value=>value.startsWith("/assets/")&&value.endsWith(".glb"));
 assert.ok(paths.length>0,"Guriya wardrobe must reference its canonical GLB model");
 for(const assetPath of paths){
  assert.ok(!assetPath.includes(".."),"asset path must stay inside public/assets");
  await stat(new URL("../public"+assetPath,import.meta.url));
 }
});
