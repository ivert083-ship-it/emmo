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

test("Guriya page is a searchable couture house with a real 3D catalog and design book",()=>{
  assert.ok(html.includes('id="guriyaLookViewer"'));
  assert.ok(html.includes("camera-controls"));
  assert.ok(html.includes('touch-action="pan-y"'));
  assert.ok(html.includes('id="guriyaModelGrid"'));
  assert.ok(html.includes('id="guriyaDesignGrid"'));
  assert.ok(html.includes('id="guriyaModelSearch"'));
  assert.ok(html.includes('data-guriya-filter="character"'));
  assert.ok(html.includes('data-guriya-filter="garment"'));
  assert.ok(html.includes('data-guriya-filter="accessory"'));
  assert.ok(html.includes('id="guriyaCopyDesign"'));
  assert.ok(html.includes('id="guriyaDownloadDesign"'));
  assert.ok(html.includes("Garment study"));
  assert.ok(html.includes("skin weights"));
  assert.doesNotMatch(html,/fashionDollSvg|dollOutfitGrid|guriya3DCanvas|Editable Outfit Preview|Rigged Fashion Doll/);
  assert.doesNotMatch(html,/assets\/(fashion-doll|doll-models|guriya-motion|guriya-3d-wardrobe)\.js/);
  assert.ok(app.includes('tabId === "dollTab"'));
  assert.ok(app.includes("loadGuriyaLookGallery"));
});

test("25 real CC0 GLB entries include local rigged variants plus garment mannequins and accessories",()=>{
  for(const token of [
    "4f023028fd1ff0acc6d0ca85ce2055dd652da29319b2425e6f7f0f01ed8f4edd",
    "9bdaace0375da6cd4414280316fad42e66b739cdda1024ac5d5bbdcbb4651439",
    "417a12226aa78dd6e44c240ad89f2a18b129c15eb709b1f5c76ce6a85030e2c3",
    "d83a0ca505953378cf51410cfe96836ba89bacfdbf0b28a88a7d33ab1995a216",
    "5b55e5e388b7e5b755f656a861e523b893d274d20009e45700fb92cfe007f0d8",
    "74e54ff8cd345bdec3aff8b475b9e90a44b396c4095002d4d9619b1c9f2ce82a",
    "5f92455cdd064c7f987a47f94917f7309090839b1d6b63fb33b9d688e9382078",
    "d3f98ce84f8eb1fbc0864452f105366eb7f0323a294b819ee2800ed5d7b941b6",
    "d4fdce6071073dfa385ea961687f951ec8e72d707bdbd168238758af2e2d10f8",
    "9f21a2ba0cf10ac564bc763e5fd132734a819fa1a8a92c85391d565fb4665988",
    "4e606beab9d362d2e168044ae719814c7a24a24eb2efe9a469495f15ca1cadca",
    "73dd1c4255916bf16d90063248dd644d175dbda7be87f25e4be9f2ba6c2b1136",
    "642aeb257c9aa8ccd1d20eedee500f6aac82e8815dd7c1f641aaa092af0514a2",
    "6056a767de1fea74534778be696637a8c2b0c7ec2c7bccd2ec3b4152da38de92",
    "4db55ab719816ad3283ab4950073269e503d0890af5881215328577744557f2b"
  ]) assert.ok(studio.includes(token),"Missing verified CC0 GLB " + token);
  assert.ok(studio.includes('type: "character"'));
  assert.ok(studio.includes('type: "garment"'));
  assert.ok(studio.includes('type: "accessory"'));
  for (const name of ["adventurer","casual","formal","medieval","punk","scifi","soldier","suit","witch","worker"]) assert.ok(studio.includes("/assets/guriya/wardrobe/" + name + ".glb"));
  assert.ok(studio.includes("24 animations"));
  assert.ok(studio.includes("window.EMMO_GURIYA_COUTURE"));
  assert.ok(studio.includes("models: Object.keys(MODELS).length"));
  assert.ok(studio.includes("designBriefs: DESIGNS.length"));
  assert.ok(studio.includes("const DESIGNS = ["));
  assert.ok(/zardozi/i.test(studio));
  assert.ok(studio.includes("gharara"));
  assert.ok(studio.includes("sharara"));
  assert.ok(studio.includes("abaya"));
});

test("Guriya cache, camera, favourites and mobile model presentation are wired",()=>{
  assert.ok(studio.includes("emmo-guriya-models-v2"));
  assert.ok(studio.includes("emmo-guriya-models-v1"),"Legacy offline GLB cache is migrated");
  assert.ok(studio.includes("URL.createObjectURL"));
  assert.ok(studio.includes("load model-viewer and the first GLB only after"));
  assert.ok(studio.includes("data-guriya-camera"));
  assert.ok(studio.includes("toggleFavorite"));
  assert.ok(studio.includes("modelMatches(id, model"));
  assert.ok(studio.includes("/assets/vendor/model-viewer/model-viewer.min.js"));
  assert.ok(studio.includes("addEventListener(\"error\""));
  assert.ok(studio.includes("guriyaLookRetry"));
  assert.ok(html.includes('guriyaLookPosterImage'));
  assert.ok(css.includes(".guriya-model-grid"));
  assert.ok(css.includes(".guriya-design-detail"));
  assert.ok(css.includes("@media (max-width:620px)"));
  assert.ok(sw.includes("/assets/guriya-studio.js"));
  assert.ok(sw.includes("emmo-guriya-models-v1"));
  assert.ok(sw.includes("emmo-guriya-models-v2"));
  assert.ok(sw.includes(activeCacheName), "service-worker cache assertions must follow the active cache version");
  assert.match(pkg,/node --check public\/assets\/guriya-studio\.js/);
});

test("Babli offline companion can compose at least 500,000 distinct fallback replies",()=>{
  assert.match(app,/const OFFLINE_REPLY_VARIANTS = OFFLINE_BITS\.open\.length \* OFFLINE_BITS\.middle\.length \* OFFLINE_BITS\.advice\.length \* OFFLINE_BITS\.end\.length/);
  assert.match(app,/let offlineReplySequence = 0/);
  assert.match(app,/\+\+offlineReplySequence \* 7919/);
  assert.match(app,/Babli, Allah tumhari zindagi mein rehmat aur noor bhar de/);
});


test("Guriya keeps one main character visible and tucks alternate model studies away",()=>{
  assert.match(html,/Ahmad ki Behan/);
  assert.match(html,/guriya-optional-model-library/);
  assert.match(html,/<details><summary>Optional 3D asset library/);
  assert.match(html,/One Guriya · Mix & Match Wardrobe/);
});
