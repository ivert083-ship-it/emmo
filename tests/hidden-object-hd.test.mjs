import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Hidden Treasures renders ten detailed scenes and four difficulty tiers", async () => {
  const [game, html, css, mini, sw, pkg] = await Promise.all([
    read("../public/assets/hidden-object-game.js"),
    read("../public/index.html"),
    read("../public/assets/styles.css"),
    read("../public/assets/mini-games.js"),
    read("../public/sw.js"),
    read("../package.json")
  ]);
  for (const scene of ["Rang Mahal Bedroom","Lahore Sunday Bazaar","Gulabi Rooftop Garden","Purani Kitaabon ki Dukaan","Shaam ka Mehfil Courtyard","Eid Celebration Lounge","Beach Picnic","Little Bakery","Magic Library","Spring Flower Park"]) assert.ok(game.includes(scene));
  for (const tier of ["easy","normal","hard","expert"]) assert.ok(game.includes(tier + ":"));
  assert.match(game,/decoys:108/);
  assert.match(game,/pointerdown/);
  assert.match(game,/ResizeObserver/);
  assert.match(game,/requestFullscreen/);
  assert.match(game,/emmo_hidden_progress_v2/);
  assert.match(html,/id="hiddenDifficulty"/);
  assert.match(html,/id="hiddenObjectBoard"/);
  assert.match(css,/hidden-object-board/);
  assert.match(mini,/hidden-object-settings/);
  assert.match(sw,/emmo-family-world-v61/);
  assert.match(sw,/guriya-hd-studio\.html/);
  assert.match(pkg,/guriya\/hd-studio\.js/);
});

test("Hidden Treasures supports score, timer, streak, misses, hints and unlock progression", async () => {
  const game = await read("../public/assets/hidden-object-game.js");
  for (const token of ["hiddenScore","hiddenTimer","hiddenStreak","hiddenMistakes","hiddenHintsLeft","finish()","giveHint()","missLimit:5","deadline","pendingRound","restoreRound","retryHiddenObjectScene"]) assert.ok(game.includes(token), "Missing " + token);
});
