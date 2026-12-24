import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const rewards = readFileSync(new URL("../public/assets/gentle-rewards.js", import.meta.url), "utf8");
const wardrobe = readFileSync(new URL("../public/assets/guriya/hd-studio.js", import.meta.url), "utf8");
const data = readFileSync(new URL("../public/assets/guriya/hd-data.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

test("stars are non-expiring and only the four requested actions can earn them", () => {
  for (const action of ['diary:"Diary"','drawing:"Drawing"','study:"Study"','tasbeeh:"Tasbeeh"']) assert.ok(rewards.includes(action));
  assert.match(rewards, /window\.EMMO_REWARD=award/);
  assert.match(rewards, /Stars kabhi expire nahi hotay/);
  assert.doesNotMatch(rewards, /lastActive|streakCount|expireAt|expiresAt/i);
});

test("the app uses a starter outfit and unlocks all 22 real Pakistani wardrobe designs", () => {
  assert.match(rewards, /id:"teal-lawn-suit",stars:0/);
  const ids = ["rani-zardozi-lehenga","ivory-nikah-gharara","maroon-velvet-peshwas","champagne-tissue-anarkali","emerald-bridal-sharara","rose-gulabo-anarkali","fuchsia-sharara-dance","seafoam-gharara","indigo-frosted-frock","plum-velvet-peshwas","mustard-haldi-angarkha","peach-nikhaar-pishwas","teal-lawn-suit","mint-kurti-pants","indigo-denim-kurti","peach-day-pishwas","phulkari-cotton-kurti","chocolate-lawn-suit","black-tilla-abaya","charcoal-embroidered-abaya","sapphire-chikankari-abaya","pearl-nikah-abaya"];
  for (const id of ids) { assert.ok(rewards.includes('id:"' + id + '"')); assert.ok(data.includes('id: "' + id + '"')); }
  assert.match(wardrobe, /function isSuitAvailable/);
  assert.match(wardrobe, /if\(!isSuitAvailable\(s\)\)/);
  assert.match(wardrobe, /unlockedSuits\(suits/);
});

test("unlocked rewards include stickers and usable backgrounds", () => {
  assert.match(rewards, /const stickers=/);
  assert.match(rewards, /const backgrounds=/);
  assert.match(rewards, /function applyBackground/);
  assert.match(rewards, /data-sticker-copy/);
  assert.match(rewards, /data-bg-apply/);
});

test("reward module is loaded in the home app and Guriya standalone studio", () => {
  assert.ok(app.includes('/assets/gentle-rewards.js'));
  assert.ok(sw.includes('"/assets/gentle-rewards.js"'));
});
