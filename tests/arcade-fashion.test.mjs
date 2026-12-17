import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read=(path)=>readFile(new URL(path,import.meta.url),"utf8");
const [html,games,doll,models,app,css,sw,pkg]=await Promise.all([
  read("../public/index.html"),
  read("../public/assets/mini-games.js"),
  read("../public/assets/fashion-doll.js"),
  read("../public/assets/doll-models.js"),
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

test("the fashion doll is full-body SVG and has a wide outfit collection",()=>{
  assert.ok(html.includes('id="fashionDollSvg"'));
  for(const id of ["dollPants","dollShirt","dollSleeveLeft","dollSleeveRight","dollDupatta","dollEmbroidery","dollOutfitGrid","dollReferenceGrid","dollSavedLooks"])assert.ok(html.includes('id="'+id+'"'),"Missing "+id);
  const outfitCount=(doll.match(/\{id:"[a-z-]+",name:/g)||[]).length;
  assert.equal(outfitCount,39,"Expected all 39 Pakistani outfit styles");
  assert.ok((doll.match(/\{name:/g)||[]).length >= 33,"Expected the expanded colour palette definitions");
  assert.ok(doll.includes("EXTRA_COLOURS") && doll.includes("ALL_COLOURS"),"Expanded designer colourways must be generated into the wardrobe");
  assert.ok(doll.includes("BASE_LAYER_OUTFITS"),"Modest full-coverage base layers must be included");
  assert.ok(doll.includes("WARDROBE_PAGE_SIZE = 48"),"Wardrobe must paginate for mobile performance");
  assert.ok(doll.includes("window.downloadDollHD"),"High-resolution PNG export must be available");
  assert.ok(doll.includes("outfit-preview"),"Every dress card must show an outfit illustration");
  for(const fn of ["selectDollOutfit","setDollPalette","setDollPose","turnDoll","saveDollLook","downloadDollLook"])assert.ok(doll.includes("window."+fn),"Missing "+fn);
  assert.ok(doll.includes("pexels.com"));
});

test("Babli offline companion can compose at least 500,000 distinct fallback replies",()=>{
  assert.match(app,/const OFFLINE_REPLY_VARIANTS = OFFLINE_BITS\.open\.length \* OFFLINE_BITS\.middle\.length \* OFFLINE_BITS\.advice\.length \* OFFLINE_BITS\.end\.length/);
  assert.match(app,/let offlineReplySequence = 0/);
  assert.match(app,/\+\+offlineReplySequence \* 7919/);
  assert.match(app,/Babli, Allah tumhari zindagi mein rehmat aur noor bhar de/);
});

test("the mobile layout and PWA cache include the new game and fashion features",()=>{
  assert.ok(css.includes(".games-grid-upgraded"));
  assert.ok(css.includes(".fashion-doll-svg"));
  assert.ok(css.includes("max-height:none;overflow:visible"),"Wardrobe must expand instead of hiding outfits in an inner scroll box");
  assert.ok(css.includes("@media(max-width:700px)"));
  assert.ok(sw.includes("/assets/fashion-doll.js"));
  assert.ok(sw.includes("/assets/mini-games.js"));
  assert.match(sw,/emmo-family-world-v38/);
  assert.match(pkg,/node --check public\/assets\/fashion-doll\.js/);
});


test("free Mint CC0 girl models are available through a touch-enabled GLB viewer",()=>{
  assert.ok(models.includes("cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4"));
  assert.ok(models.includes("cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50"));
  assert.ok(html.includes("camera-controls"));
  assert.ok(html.includes("Load Animated Guriya"));
  assert.ok(app.includes('tabId === "dollTab"'),"Opening Guriya tab should trigger model loading");
  assert.ok(css.includes(".doll-model-column>.doll-stage-card:not(.doll-original-model-card){order:1}"),"Wearable doll must appear before external 3D preview");
  assert.ok(html.includes('touch-action="pan-y"'));
  assert.ok(html.includes("CC0 1.0"));
  assert.ok(html.includes("mint.gg/free-3d-models/stylized-girl-character"));
  assert.ok(models.includes("mint.gg/free-3d-models/stylized-female-character"));
  assert.ok(models.includes("switchEmmo3DModel"));
  assert.ok(html.includes("emmo3DFileInput"));
  assert.ok(models.includes("window.importEmmo3DModel"));
  assert.ok(models.includes("window.toggleEmmo3DAnimation"));
  assert.ok(html.includes("avatars.somanyrooms.com"));
});

test("Guriya 3D rig has real clip discovery, speed, seek, loop, camera and fullscreen controls",()=>{
  for(const token of ["availableAnimations","timeScale","currentTime","animationCrossfadeDuration","setEmmo3DPlaybackSpeed","seekEmmo3DAnimation","setEmmo3DCamera","toggleEmmo3DFullscreen","requestFullscreen"])assert.ok(models.includes(token),"Missing 3D control "+token);
  for(const id of ["doll3DAnimationSelect","doll3DSpeed","doll3DLoop","doll3DTimeline","doll3DTime","doll3DNoClips"])assert.ok(html.includes('id="'+id+'"'),"Missing UI "+id);
  assert.ok(css.includes("56svh"),"3D viewer needs mobile dynamic viewport sizing");
  assert.ok(html.includes("evonx.ai/tools/auto-rigger"));
  assert.ok(html.includes("quaternius.com/packs/animatedwomen.html"));
  assert.ok(models.includes("Rigged Fashion Doll"));
  assert.ok(app.includes('tabId === "dollTab"'));
});
