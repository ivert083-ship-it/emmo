import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("offline arcade career has local XP, levels, ranks and daily quests", async () => {
  const career = await read("../public/assets/arcade-career.js");
  const html = await read("../public/index.html");
  const css = await read("../public/assets/styles.css");
  for (const token of ["emmo_arcade_career_v1", "Asia/Karachi", "xpForLevel", "rankForLevel", "QUESTS", "localStorage", "emmo:arcade"]) {
    assert.ok(career.includes(token), "Missing career feature: " + token);
  }
  assert.ok(career.includes("Aaj ke missions") || career.includes("Aaj ke missions"));
  assert.ok(career.includes("three-day-streak"));
  assert.ok(css.includes(".arcade-career-hub"));
  assert.ok(html.includes("arcade-career.js"));
});

test("existing core games report starts, finishes and badge unlocks to career mode", async () => {
  const games = await read("../public/assets/mini-games.js");
  const hd = await read("../public/assets/hd-arcade.js");
  assert.ok(games.includes('careerEvent("finish"'));
  assert.ok(games.includes('careerEvent("badge"'));
  assert.ok(games.includes('careerEvent("daily"'));
  assert.ok(hd.includes('detail:{type:"finish",game:"hd-"'));
  assert.ok(games.includes('emmo:arcade'));
  assert.ok(hd.includes('emmo:arcade'));
});
