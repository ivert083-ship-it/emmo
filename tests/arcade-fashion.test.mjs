import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read=(path)=>readFile(new URL(path,import.meta.url),"utf8");
const [html,games,doll,css,sw,pkg]=await Promise.all([
  read("../public/index.html"),
  read("../public/assets/mini-games.js"),
  read("../public/assets/fashion-doll.js"),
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
  assert.ok(outfitCount>=16,"Expected at least 16 outfit styles");
  for(const fn of ["selectDollOutfit","setDollPalette","setDollPose","turnDoll","saveDollLook","downloadDollLook"])assert.ok(doll.includes("window."+fn),"Missing "+fn);
  assert.ok(doll.includes("pexels.com"));
});

test("the mobile layout and PWA cache include the new game and fashion features",()=>{
  assert.ok(css.includes(".games-grid-upgraded"));
  assert.ok(css.includes(".fashion-doll-svg"));
  assert.ok(css.includes("@media(max-width:700px)"));
  assert.ok(sw.includes("/assets/fashion-doll.js"));
  assert.ok(sw.includes("/assets/mini-games.js"));
  assert.match(sw,/emmo-family-world-v6/);
  assert.match(pkg,/node --check public\/assets\/fashion-doll\.js/);
});
