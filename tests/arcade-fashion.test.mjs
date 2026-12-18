import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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

test("Guriya page uses real complete 3D outfit models instead of the fake SVG mannequin",()=>{
  assert.ok(html.includes('id="guriyaLookViewer"'));
  assert.ok(html.includes("camera-controls"));
  assert.ok(html.includes('touch-action="pan-y"'));
  for(const id of ["pakistani","teal","bridal","embroidered","abaya"])assert.ok(html.includes('data-guriya-look="'+id+'"'),"Missing 3D outfit "+id);
  assert.match(html,/models static hain/i);
  assert.match(html,/Walk\/Run.*nahi/i);
  assert.doesNotMatch(html,/fashionDollSvg|dollOutfitGrid|guriya3DCanvas|Editable Outfit Preview|Rigged Fashion Doll/);
  assert.doesNotMatch(html,/assets\/(fashion-doll|doll-models|guriya-motion|guriya-3d-wardrobe)\.js/);
  assert.ok(app.includes('tabId === "dollTab"'));
  assert.ok(app.includes("loadGuriyaLookGallery"));
});

test("the five original CC0 GLB outfit models have source links and load recovery",()=>{
  for(const url of [
    "4f023028fd1ff0acc6d0ca85ce2055dd652da29319b2425e6f7f0f01ed8f4edd",
    "9bdaace0375da6cd4414280316fad42e66b739cdda1024ac5d5bbdcbb4651439",
    "417a12226aa78dd6e44c240ad89f2a18b129c15eb709b1f5c76ce6a85030e2c3",
    "d83a0ca505953378cf51410cfe96836ba89bacfdbf0b28a88a7d33ab1995a216",
    "5b55e5e388b7e5b755f656a861e523b893d274d20009e45700fb92cfe007f0d8"
  ])assert.ok(studio.includes(url),"Missing model asset "+url);
  assert.ok(studio.includes("CC0 1.0"));
  assert.ok(studio.includes("unpkg.com/@google/model-viewer"),"Viewer CDN fallback is required");
  assert.ok(studio.includes("addEventListener(\"error\""),"Model errors should be reported");
  assert.ok(studio.includes("guriyaLookRetry"));
  assert.ok(studio.includes("35000"),"Slow model loads should time out with a retry message");
  assert.ok(studio.includes("emmo-guriya-models-v1"),"3D GLB files should persist in browser cache");
  assert.ok(studio.includes("warmPrimaryModel()"),"The first outfit should warm before opening the Guriya tab");
  assert.ok(studio.includes("URL.createObjectURL"),"Cached GLB should load from a local object URL");
  assert.ok(html.includes('fetchpriority="high"'),"The first outfit should be preloaded with high fetch priority");
  assert.ok(studio.includes("window.loadGuriyaLookGallery"));
});

test("the mobile layout and PWA cache include the real Guriya gallery",()=>{
  assert.ok(css.includes(".games-grid-upgraded"));
  assert.ok(css.includes(".guriya-gallery"));
  assert.ok(css.includes("@media (max-width: 560px)"));
  assert.ok(sw.includes("/assets/guriya-studio.js"));
  assert.ok(sw.includes("/assets/mini-games.js"));
  assert.match(sw,/emmo-family-world-v51/);
  assert.doesNotMatch(sw,/fashion-doll\.js|doll-models\.js|guriya-3d-wardrobe\.js|guriya-motion\.js/);
  assert.match(pkg,/node --check public\/assets\/guriya-studio\.js/);
});

test("Babli offline companion can compose at least 500,000 distinct fallback replies",()=>{
  assert.match(app,/const OFFLINE_REPLY_VARIANTS = OFFLINE_BITS\.open\.length \* OFFLINE_BITS\.middle\.length \* OFFLINE_BITS\.advice\.length \* OFFLINE_BITS\.end\.length/);
  assert.match(app,/let offlineReplySequence = 0/);
  assert.match(app,/\+\+offlineReplySequence \* 7919/);
  assert.match(app,/Babli, Allah tumhari zindagi mein rehmat aur noor bhar de/);
});
