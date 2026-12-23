import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Brain & Reflex Challenge is wired into the app and PWA offline shell", async () => {
  const [html, game, sw, pkg] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/challenge-arcade.js"),
    read("../public/sw.js"),
    read("../package.json")
  ]);
  assert.match(html, /challenge-arcade\.js/);
  assert.match(sw, /\/assets\/challenge-arcade\.js/);
  assert.ok(sw.includes(activeCacheName), "service-worker cache assertions must follow the active cache version");
  assert.match(pkg, /node --check public\/assets\/challenge-arcade\.js/);
  for (const name of ["math", "words", "reflex", "pattern"]) assert.ok(game.includes('id: "' + name + '"'));
  assert.match(game, /Math Sprint/);
  assert.match(game, /Word Scramble/);
  assert.match(game, /Reflex Lab/);
  assert.match(game, /Pattern Memory/);
  assert.match(game, /dailyId/);
  assert.match(game, /localStorage/);
  assert.match(game, /prefers-reduced-motion/);
  assert.match(game, /aria-live/);
  assert.doesNotMatch(game, /\bfetch\s*\(|XMLHttpRequest|WebSocket/);
});

test("Challenge Arcade records scores locally and does not require a remote game engine", async () => {
  const game = await read("../public/assets/challenge-arcade.js");
  assert.match(game, /emmo_challenge_arcade_v1/);
  assert.match(game, /function finish\(/);
  assert.match(game, /data\.played/);
  assert.match(game, /data\.records/);
  assert.match(game, /data\.daily/);
  assert.match(game, /requestAnimationFrame|setInterval|setTimeout/);
});
