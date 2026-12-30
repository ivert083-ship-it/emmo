import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
const read=p=>readFile(new URL(p,import.meta.url),"utf8");
test("Guriya offers three working suits, makeup and jewellery on the existing phone-friendly doll",async()=>{
 const [html,js,css,sw,pkg,credits,loader,netlify,studio]=await Promise.all([
  read("../public/index.html"),read("../public/assets/guriya-3d-wardrobe.js"),read("../public/assets/guriya-house.css"),read("../public/sw.js"),
  read("../package.json"),read("../CREDITS.md"),read("../public/assets/guriya-house-loader.js"),read("../netlify.toml"),read("../public/assets/guriya-studio.js")
 ]);
 for(const id of ["guriya3DCanvas","guriya3DStage","guriya3DWardrobeStatus","guriya3DMakeup","guriya3DHairStyle"])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(html.includes('data-guriya-view="side"'));
 assert.ok(js.includes("function renderHouseControls"));
 assert.ok(js.includes('const featuredOutfits=[["shalwar",styles.shalwar,"🌼"],["peshwas",styles.peshwas,"🌸"],["lehenga",styles.lehenga,"👑"]]'));
 assert.ok(js.includes('const requestedStyle=$("guriya3DStyle")?.value;'));
 assert.ok(js.includes('window.chooseGuriyaOutfit=style=>{if(!["shalwar","peshwas","lehenga"].includes(style))return;'));
 assert.ok(js.includes("renderHouseControls();"));
 assert.doesNotMatch(js,/group\.hidden=true;group\.replaceChildren\(\)/);
 assert.ok(js.includes('event.target.closest?.("[data-guriya-motion],[data-guriya-outfit]'));
 for(const needle of ["function makeFlaredSkirt","function makeBodySurfaceGarment","function addFaceMakeup","window.chooseGuriyaMakeup","window.toggleGuriyaExtra"])assert.ok(js.includes(needle));
 assert.doesNotMatch(js,/3D avatar ready.*bones.*animation clips/i);
 assert.doesNotMatch(html,/href="\/guriya-hd-studio\.html"|src="\/assets\/guriya-studio\.js"|src="\/assets\/guriya-look-builder\.js"|GURIYA COUTURE HOUSE|Material Colour Lab|Download TXT/);
 assert.ok(js.includes('const MODEL_URL = "/assets/guriya/woman-base-character-rigged.glb"'));
 assert.ok(loader.includes('import("./guriya-3d-wardrobe.bundle.js")'));
 assert.ok(css.includes(".guriya-house-stage canvas"));assert.ok(css.includes("@media(max-width:760px)"));
 assert.ok(sw.includes("/assets/guriya-house.css"));assert.ok(sw.includes("/assets/guriya-house-loader.js"));assert.ok(sw.includes("/assets/guriya-3d-wardrobe.bundle.js"));
 assert.ok(netlify.includes('command = "npm run build:guriya-wardrobe"'));
 assert.ok(pkg.includes('"pretest": "npm run build:guriya-wardrobe"'));assert.ok(pkg.includes('"three": "0.188.0"'));assert.ok(pkg.includes('"esbuild": "0.28.2"'));
 assert.ok(credits.includes("CC0 1.0"));assert.doesNotMatch(studio,/mint\.gg/i);
 assert.ok(studio.includes('src: "/assets/guriya/wardrobe/formal.glb"'));assert.ok(studio.includes('currentId: "riggedFormal"'));
});
test("the canonical doll has a 24-joint skin and the real Walk and Run clips",async()=>{
 const asset=await readFile(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url));
 assert.equal(asset.toString("ascii",0,4),"glTF");assert.equal(asset.readUInt32LE(4),2);assert.equal(asset.readUInt32LE(8),asset.length);
 const size=asset.readUInt32LE(12),gltf=JSON.parse(asset.toString("utf8",20,20+size).trim());
 assert.equal(gltf.skins.length,1);assert.equal(gltf.skins[0].joints.length,24);assert.deepEqual(gltf.animations.map(x=>x.name).sort(),["run","walk"]);
 assert.ok((await stat(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url))).size<14*1024*1024);
});
test("the three suit cuts use skinned body garments and tap-controlled movement",async()=>{
 const js=await read("../public/assets/guriya-3d-wardrobe.js");
 for(const part of ['"Guriya.Outfit.ContinuousBodiceAndSleeves"','"Guriya.Outfit.ContinuousLegwear"','"Guriya.Outfit.FlaredSkirt"'])assert.ok(js.includes(part));
 assert.ok(js.includes("window.playGuriya3DMotion"));assert.ok(js.includes("state.mixer.clipAction(clip).reset().play()"));
 assert.doesNotMatch(js,/clipAction\(preferred\)\.reset\(\)\.play\(\)/);
});
test("all referenced local GLB assets exist",async()=>{
 const js=await read("../public/assets/guriya-3d-wardrobe.js");
 const paths=js.split(/["']/).filter(v=>v.startsWith("/assets/")&&v.endsWith(".glb"));assert.ok(paths.length>0);
 for(const p of paths){assert.ok(!p.includes(".."));await stat(new URL("../public"+p,import.meta.url));}
});
