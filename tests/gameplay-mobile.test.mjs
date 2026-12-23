import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();
const read = path => readFile(new URL(path, import.meta.url), "utf8");
test("shared gameplay manager supports fullscreen, landscape and fallback", async () => {
  const [manager, html, css, sw, pkg] = await Promise.all([
    read("../public/assets/gameplay-mobile.js"), read("../public/index.html"),
    read("../public/assets/styles.css"), read("../public/sw.js"), read("../package.json")
  ]);
  assert.match(manager, /requestFullscreen/);
  assert.match(manager, /orientation\.lock\("landscape"\)/);
  assert.match(manager, /emmo-game-fallback-fullscreen/);
  assert.match(manager, /visibilitychange/);
  assert.match(html, /gameplay-mobile\.js/);
  assert.match(html, /arcadePlayOverlay/);
  assert.match(css, /orientation:landscape/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(sw, /gameplay-mobile\.js/);
  assert.ok(sw.includes(activeCacheName), "service-worker cache assertions must follow the active cache version");
  assert.match(pkg, /node --check public\/assets\/gameplay-mobile\.js/);
});
test("all arcade families expose fullscreen session controls", async () => {
  const [mini, hd, relax, challenge] = await Promise.all([
    read("../public/assets/mini-games.js"), read("../public/assets/hd-arcade.js"),
    read("../public/assets/relax-arcade.js"), read("../public/assets/challenge-arcade.js")
  ]);
  assert.match(mini, /EMMO_GAMEPLAY\?\.enter\(overlay,true\)/);
  assert.match(mini, /EMMO_GAMEPLAY\?\.exit\(overlay\)/);
  assert.match(hd, /hdFullscreenBtn/);
  assert.match(hd, /EMMO_GAMEPLAY\?\.toggle\(overlay,true\)/);
  assert.match(relax, /relaxFullscreen/);
  assert.match(relax, /EMMO_GAMEPLAY\?\.enter\(ov,true\)/);
  assert.match(challenge, /EMMO_GAMEPLAY\?\.toggle\(panel,\s*false\)/);
});
test("standalone 2048 keeps original tile positions at phone sizes", async () => {
  const css = await read("../public/free-games/2048/style/main.css");
  assert.match(css, /\.game-container\{width:280px;max-width:100%;height:280px/);
  assert.match(css, /overscroll-behavior:none/);
  assert.match(css, /orientation:landscape/);
});
test("HD Arcade controls release held input on cancellation", async () => {
  const [hd, relax] = await Promise.all([
    read("../public/assets/hd-arcade.js"), read("../public/assets/relax-arcade.js")
  ]);
  assert.match(hd, /lostpointercapture/);
  assert.match(hd, /pointercancel/);
  assert.match(relax, /onpointercancel=\(\)=>down=false/);
});


test("tapping a game opens only that game and the play layer has a clear Back control",async()=>{
  const [mini,html,css]=await Promise.all([read("../public/assets/mini-games.js"),read("../public/index.html"),read("../public/assets/styles.css")]);
  assert.match(mini,/return window\.openArcadePlay\(id,false\)/);
  assert.match(html,/aria-label="Back to games">← Back/);
  assert.match(css,/#arcadeGameDeck \[data-game-card\],#hiddenGameCard\{display:none!important\}/);
});
