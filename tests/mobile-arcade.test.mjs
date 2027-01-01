import test from "node:test";
import assert from "node:assert/strict";
import { readCacheName } from "./helpers/cache-name.mjs";
import { readFile, stat } from "node:fs/promises";

const read=(path)=>readFile(new URL(path,import.meta.url),"utf8");
const activeCacheName = await readCacheName();
const [html,games,css,sw,pkg,snake,ttt,ball,hidden]=await Promise.all([
  read("../public/index.html"),
  read("../public/assets/mini-games.js"),
  read("../public/assets/styles.css"),
  read("../public/sw.js"),
  read("../package.json"),
  read("../public/assets/game-packs/snake-pack.js"),
  read("../public/assets/game-packs/ttt-pack.js"),
  read("../public/assets/game-packs/ball-pack.js"),
  read("../public/assets/hidden-object-game.js")
]);

test("mobile arcade has a game picker, touch controls and focus mode",()=>{
  assert.ok(html.includes('id="gameQuickNav"'));
  for(const id of ["snakeGameCard","tttGameCard","ballGameCard","snakeCanvas","tttBoard","ballCanvas","arcadeSoundButton","arcadeHapticButton","arcadeAchievementShelf"])assert.ok(html.includes('id="'+id+'"'));
  assert.ok(games.includes("window.selectArcadeGame"));
  assert.ok(games.includes("window.toggleGameFullscreen"));
  assert.ok(css.includes(".mobile-game-hidden"));
  assert.ok(css.includes(".game-pad-large button{min-height:52px"));
});

test("snake has 30 stages, worlds, skins, missions and lives",()=>{
  assert.ok(snake.includes("window.EMMO_SNAKE_PACK"));
  assert.match(snake,/"level":30/);
  for(const token of ["garden","neon","desert","ocean","survival","Snake Champion"])assert.ok(snake.includes(token));
  for(const fn of ["startSnake","pauseSnake","resetSnake","snakeTurn"])assert.ok(games.includes("window."+fn));
});

test("tic tac toe has 3 difficulties, 2-player mode, best of 5 and perfect AI",()=>{
  assert.ok(ttt.includes("window.EMMO_TTT_PACK"));
  assert.ok(html.includes('value="two"'));
  assert.ok(html.includes('value="best5"'));
  assert.ok(games.includes("minimax"));
  assert.ok(games.includes("tttDifficulty"));
  assert.ok(games.includes("tttMode"));
});

test("ball bounce has 20 configured levels and five power ups",()=>{
  assert.ok(ball.includes("window.EMMO_BALL_PACK"));
  assert.match(ball,/"level":20/);
  for(const token of ["wide","slow","life","shield","blast"])assert.ok(ball.includes('"id":"'+token+'"'));
  assert.ok(games.includes("ballBrickCollision"));
  assert.ok(games.includes("movingRail"));
});

test("each local game content pack stays below the 2MB per-game budget",async()=>{
  const paths=["../public/assets/game-packs/snake-pack.js","../public/assets/game-packs/ttt-pack.js","../public/assets/game-packs/ball-pack.js","../public/assets/game-packs/memory-pack.js","../public/assets/memory-game.js"];
  for(const path of paths){const info=await stat(new URL(path,import.meta.url));assert.ok(info.size<2*1024*1024,path+" exceeded 2 MB");}
});

test("all game packs are included in the PWA cache and syntax checks",()=>{
  for(const path of ["/assets/game-packs/snake-pack.js","/assets/game-packs/ttt-pack.js","/assets/game-packs/ball-pack.js","/assets/game-packs/memory-pack.js","/assets/memory-game.js"])assert.ok(sw.includes(path));
  assert.ok(sw.includes(activeCacheName));
  for(const path of ["snake-pack","ttt-pack","ball-pack","memory-pack"])assert.ok(pkg.includes(path+".js"));
});


test("games open in a full-viewport play layer with a fixed bottom control dock",()=>{
  assert.ok(html.includes('id="arcadePlayOverlay"'));
  assert.ok(html.includes('id="arcadeOverlayStage"'));
  assert.ok(html.includes('id="arcadeOverlayDock"'));
  assert.ok(html.includes("openArcadePlay('snake', true)"));
  assert.ok(html.includes("openArcadePlay('ball', true)"));
  assert.ok(games.includes("window.openArcadePlay"));
  assert.ok(games.includes("window.closeArcadePlay"));
  assert.ok(games.includes("setPointerCapture"));
  assert.ok(css.includes(".arcade-play-overlay.is-open"));
  assert.ok(css.includes(".arcade-play-dock"));
  assert.ok(css.includes("env(safe-area-inset-bottom)"));
});

test("snake and ball use captured pointer events for mobile touch input",()=>{
  assert.ok(games.includes('addEventListener("pointerup"'));
  assert.ok(games.includes('addEventListener("pointercancel"'));
  assert.ok(games.includes('window.startBallPaddle'));
  assert.ok(css.includes("#snakeCanvas,#ballCanvas{touch-action:none!important"));
});

test("game guides and the one-screen Guriya wardrobe are included",async()=>{
  const studio=await read("../public/assets/guriya-3d-wardrobe.js");
  assert.ok(html.includes("game-guides.js"));
  assert.equal((hidden.match(/name:"/g)||[]).length,10);
  assert.ok(html.includes("guriya-house-loader.js"));
  assert.ok(html.includes('id="guriya3DCanvas"'));
  assert.ok(studio.includes("function renderHouseControls"));assert.ok(studio.includes('const styleKey="basewear";const style=styles[styleKey];'));assert.ok(studio.includes("outfitGroup.hidden=true"));assert.ok(studio.includes("extrasGroup.hidden=true"));assert.ok(studio.includes("function addFaceMakeup"));
  assert.ok(html.includes('data-guriya-motion="walk"'));
  assert.ok(studio.includes('const MODEL_URL = "/assets/guriya/woman-base-character-rigged.glb"'));
  assert.ok(studio.includes("function addFaceMakeup"));
  assert.ok(studio.includes("function addHair"));
  assert.ok(studio.includes("AnimationMixer"));
});


test("Memory Garden is wired into arcade, offline cache and syntax checks",async()=>{const [html,game,pack,sw,pkg]=await Promise.all([read("../public/index.html"),read("../public/assets/memory-game.js"),read("../public/assets/game-packs/memory-pack.js"),read("../public/sw.js"),read("../package.json")]);assert.match(html,/memoryGameCard/);assert.match(html,/memory-game.js/);assert.match(game,/startMemoryGame/);assert.match(game,/toggleMemoryHint/);assert.match(pack,/themes/);assert.match(sw,/memory-game.js/);assert.match(pkg,/node --check public\/assets\/memory-game.js/);});


test("HD Arcade ships four original canvas games with touch controls and offline caching",async()=>{
 const [html,hd,css,sw,pkg]=await Promise.all([
  read("../public/index.html"),read("../public/assets/hd-arcade.js"),read("../public/assets/styles.css"),read("../public/sw.js"),read("../package.json")
 ]);
 for(const id of ["breakout","space","racer","bubble"])assert.ok(hd.includes('id:"'+id+'"'));
 assert.match(hd,/devicePixelRatio/);
 assert.match(hd,/requestAnimationFrame/);
 assert.match(hd,/pointerdown/);
 assert.match(hd,/visibilitychange/);
 assert.match(hd,/localStorage/);
 assert.match(html,/hd-arcade\.js/);
 assert.match(css,/\.hd-arcade-overlay\.is-open/);
 assert.match(css,/safe-area-inset-bottom/);
 assert.match(sw,/\/assets\/hd-arcade\.js/);
 assert.ok(sw.includes(activeCacheName));
 assert.match(pkg,/node --check public\/assets\/hd-arcade\.js/);
});

test("no game opens or gets selected when the page first loads",()=>{
  const start = games.indexOf('document.addEventListener("DOMContentLoaded"');
  assert.notEqual(start,-1,"arcade startup handler must exist");
  const end = games.indexOf('\n  });',start);
  assert.notEqual(end,-1,"arcade startup handler must close");
  const startup = games.slice(start,end);
  assert.doesNotMatch(startup,/selectArcadeGame|openArcadePlay/);
  assert.doesNotMatch(startup,/startSnake|startBallPaddle|startMemoryGame/);
});
