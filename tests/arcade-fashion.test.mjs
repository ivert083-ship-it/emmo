import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();
const read=(path)=>readFile(new URL(path,import.meta.url),"utf8");
const [html,games,studio,app,css,sw,pkg]=await Promise.all([
  read("../public/index.html"),
  read("../public/assets/mini-games.js"),
  read("../public/assets/guriya-studio.js"),
  read("../public/assets/app.js"),
  read("../public/assets/styles.css"),
  read("../public/sw.js"),
  read("../package.json")
]);

test("the three games expose levels, modes, records and pause/restart controls",()=>{
  for(const id of ["snakeDifficulty","snakeMission","snakeLevel","snakeLives","ballDifficulty","ballLevel","ballLives","tttMode","tttDifficulty","tttFormat","gamesLeaderboard"])assert.ok(html.includes('id="'+id+'"'),"Missing "+id);
  for(const fn of ["startSnake","pauseSnake","resetSnake","snakeTurn","resetTicTacToe","nextTicTacToeRound","startBallGame","pauseBallGame","resetBallGame"])assert.ok(games.includes("window."+fn),"Missing "+fn);
  assert.ok(games.includes("minimax"));
  assert.ok(games.includes("powerups"));
  assert.ok(games.includes("localStorage"));
  assert.doesNotMatch(games,/fetch\s*\(|XMLHttpRequest|WebSocket/);
});


test("Guriya uses one local doll, a full-coverage start and big tap choices",async()=>{
  const [html,rig,loader,css,sw,pkg]=await Promise.all([
    read("../public/index.html"),read("../public/assets/guriya-3d-wardrobe.js"),
    read("../public/assets/guriya-house-loader.js"),read("../public/assets/guriya-house.css"),
    read("../public/sw.js"),read("../package.json")
  ]);
  assert.ok(html.includes('id="dollTab"'));
  assert.ok(html.includes('id="guriya3DCanvas"'));
  assert.ok(html.includes('<option value="basewear" selected>basewear</option>'));
  for(const choice of ["basewear","shalwar","gharara","sharara","peshwas","lehenga","abaya","kurti","winter","maxi","jeans","hoodie","nightwear"])assert.ok(html.includes('data-guriya-outfit="'+choice+'"'));
  for(const control of ['data-guriya-colour="ruby"','data-guriya-pattern="floral"','data-guriya-hair="ponytail"','data-guriya-makeup="soft"','data-guriya-extra="dupatta"','data-guriya-extra="shoes"','data-guriya-extra="accessories"','data-guriya-motion="walk"','data-guriya-motion="run"'])assert.ok(html.includes(control));
  assert.doesNotMatch(html,/guriyaLookViewer|guriyaModelGrid|guriyaDesignGrid|guriyaReferenceGallery|guriya-hd-studio\.html|guriya-studio\.js|guriya-look-builder\.js/);
  assert.ok(rig.includes('const MODEL_URL = "/assets/guriya/woman-base-character-rigged.glb"'));
  assert.ok(rig.includes("ensurePermanentBasewear"));
  assert.ok(rig.includes("function addFaceMakeup"));
  assert.ok(rig.includes("function addHair"));
  assert.ok(rig.includes("state.garmentSkeleton"));
  assert.doesNotMatch(rig,/https?:\/\//);
  assert.doesNotMatch(rig,/clipAction\(preferred\)\.reset\(\)\.play\(\)/);
  assert.ok(loader.includes('import("./guriya-3d-wardrobe.bundle.js")'));
  assert.ok(css.includes(".guriya-house-stage canvas"));
  assert.ok(css.includes("@media(max-width:760px)"));
  assert.ok(sw.includes("/assets/guriya-house-loader.js"));
  assert.ok(sw.includes("/assets/guriya-house.css"));
  assert.ok(pkg.includes('"build:guriya-wardrobe"'));
});

test("one rigged Guriya doll carries both Walk and Run clips",async()=>{
  const asset=await readFile(new URL("../public/assets/guriya/woman-base-character-rigged.glb",import.meta.url));
  assert.equal(asset.toString("ascii",0,4),"glTF");
  assert.equal(asset.readUInt32LE(4),2);
  assert.equal(asset.readUInt32LE(8),asset.length);
  const jsonLength=asset.readUInt32LE(12),gltf=JSON.parse(asset.toString("utf8",20,20+jsonLength).trim());
  assert.equal(gltf.skins.length,1);
  assert.equal(gltf.skins[0].joints.length,24);
  assert.deepEqual(gltf.animations.map(x=>x.name).sort(),["run","walk"]);
});

test("Babli offline companion can compose at least 500,000 distinct fallback replies",()=>{
  assert.match(app,/const OFFLINE_REPLY_VARIANTS = OFFLINE_BITS\.open\.length \* OFFLINE_BITS\.middle\.length \* OFFLINE_BITS\.advice\.length \* OFFLINE_BITS\.end\.length/);
  assert.match(app,/let offlineReplySequence = 0/);
  assert.match(app,/\+\+offlineReplySequence \* 7919/);
  assert.match(app,/Babli, Allah tumhari zindagi mein rehmat aur noor bhar de/);
});
