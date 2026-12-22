import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("game routes permit same-origin framing without weakening other routes", async () => {
  const [vercel, netlify, headers, server] = await Promise.all([
    read("../vercel.json"), read("../netlify.toml"), read("../public/_headers"), read("../server.mjs")
  ]);
  assert.match(vercel, /"source": "\/free-games\/:path\*"[\s\S]*?"X-Frame-Options", "value": "SAMEORIGIN"[\s\S]*?"Content-Security-Policy", "value": "frame-ancestors 'self'"/);
  assert.match(netlify, /for = "\/free-games\/\*"\s+\[headers\.values\][\s\S]*?X-Frame-Options = "SAMEORIGIN"[\s\S]*?Content-Security-Policy = "frame-ancestors 'self'"/);
  assert.match(headers, /\/free-games\/\*[\s\S]*X-Frame-Options: SAMEORIGIN[\s\S]*Content-Security-Policy: frame-ancestors 'self'/);
  assert.match(server, /pathname\.startsWith\("\/free-games\/"\)[\s\S]*X-Frame-Options":"SAMEORIGIN"[\s\S]*Content-Security-Policy":"frame-ancestors 'self'/);
  assert.match(vercel, /"source": "\/:path\*"[,\s\S]*?"key": "X-Frame-Options",[\s\S]*?"value": "DENY"/);
  assert.match(netlify, /for = "\/\*"[,\s\S]*X-Frame-Options = "DENY"/);
  assert.match(server, /"X-Frame-Options": extra\["X-Frame-Options"\] \|\| "DENY"/);
});

test("all local open-game documents and 2048 assets are precached", async () => {
  const sw = await read("../public/sw.js");
  const games = ["snake","tetris","bubble-shooter","doodle-jump","pac-man","frogger","asteroids","breakout","maze","flappy-bird","space-invaders","whack-a-mole"];
  for (const game of games) assert.ok(sw.includes(`/free-games/extra/${game}.html`), `Missing precache entry: ${game}`);
  for (const asset of ["index.html","style/main.css","js/bind_polyfill.js","js/classlist_polyfill.js","js/animframe_polyfill.js","js/keyboard_input_manager.js","js/local_storage_manager.js","js/game_manager.js","js/application.js","js/html_actuator.js","js/grid.js","js/tile.js"]) {
    assert.ok(sw.includes(`/free-games/2048/${asset}`), `Missing 2048 precache entry: ${asset}`);
  }
  assert.match(sw, /emmo-family-world-v62-game-frames/);
});

test("failed game frames expose a retry action", async () => {
  const source = await read("../public/assets/open-games.js");
  assert.match(source, /This game could not load/);
  assert.match(source, /retryOfflineGame/);
  assert.match(source, /addEventListener\("error", showLoadError\)/);
  assert.match(source, /setTimeout\(showLoadError, 15000\)/);
});
