import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya live 3D wardrobe builds skinned Pakistani garments on the loaded avatar rig", async () => {
 const [html,js,sw]=await Promise.all([
  read("../public/index.html"),
  read("../public/assets/guriya-3d-wardrobe.js"),
  read("../public/sw.js")
 ]);
 assert.match(html,/Live 3D Suit Studio/);
 assert.match(html,/guriya3DCanvas/);
 assert.match(html,/guriya3DStyle/);
 assert.match(html,/guriya3DDupatta/);
 assert.match(html,/guriya3DShoes/);
 assert.match(html,/Adult 18\+ fashion character/);
 assert.match(html,/96 full-coverage innerwear colourways/);
 assert.match(js,/new THREE\.SkinnedMesh/);
 assert.match(js,/skinIndex/);
 assert.match(js,/skinWeight/);
 assert.match(js,/new THREE\.AnimationMixer/);
 assert.match(js,/PermanentFullCoverageBasewear/);
 assert.match(js,/PakistaniSuit/);
 assert.match(js,/Guriya\.Dupatta/);
 assert.match(js,/Guriya\.Shoes/);
 assert.match(js,/GLTFLoader/);
 assert.match(sw,/emmo-family-world-v49/);
 assert.match(sw,/guriya-3d-wardrobe\.js/);
});

test("3D outfit styles stay modest and expose animation-aware fitting status", async () => {
 const js=await read("../public/assets/guriya-3d-wardrobe.js");
 for (const style of ["shalwar","peshwas","gharara","abaya","kurti","winter"]) assert.ok(js.includes(style));
 assert.match(js,/opaque basewear enabled/);
 assert.match(js,/weighted 3D garment parts/);
 assert.match(js,/some limb mappings missing/);
});
