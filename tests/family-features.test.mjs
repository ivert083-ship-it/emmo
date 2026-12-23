import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const [html, app, calendar, games, sw, islamic, painting, paintEngine] = await Promise.all([
  read("../public/index.html"),
  read("../public/assets/app.js"),
  read("../public/assets/love-world.js"),
  read("../public/assets/mini-games.js"),
  read("../public/sw.js"),
  read("../public/assets/islamic-companion.js"),
  read("../public/assets/painting-studio.js"),
  read("../public/assets/vendor/paint-engine.js")
]);

test("all personal sections are linked in the side menu", () => {
  for (const id of ["homeTab","chatTab","skillsTab","responsesTab","galleryTab","editorTab","islamicCompanionTab","paintingStudioTab","openGamesTab","duaTab","tasbeehTab","calendarTab","dollTab","gamesTab","loveNotesTab","memoriesTab","moodTab","aboutTab"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
    assert.match(html, new RegExp('data-tab="' + id + '"'));
  }
});

test("local games are present and have no API dependency", () => {
  for (const id of ["snakeCanvas","tttBoard","ballCanvas"]) assert.ok(html.includes(id));
  for (const fn of ["startSnake","resetSnake","resetTicTacToe","startBallGame","resetBallGame"]) assert.ok(games.includes("window." + fn));
  assert.doesNotMatch(games, /fetch\s*\(|XMLHttpRequest|WebSocket/);
});

test("skills launch their workflow directly", () => {
  const start = app.indexOf("function launchSkill");
  const end = app.indexOf("function loadResponseLibrary", start);
  assert.ok(start >= 0 && end > start);
  assert.match(app.slice(start,end), /handleSend\(\)/);
});

test("calendar spans December 2026 to December 2027 with PMD forecast dates", () => {
  for (const expected of [
    '2026-12-10', '2027-01-10', '2027-02-08', '2027-03-10',
    '2027-04-09', '2027-05-08', '2027-06-06', '2027-07-06',
    '2027-08-04', '2027-09-03', '2027-10-03', '2027-11-01',
    '2027-11-30', '2027-12-30'
  ]) assert.ok(calendar.includes(expected), "Missing Hijri start: " + expected);
  assert.match(html, /min="2026-12-01" max="2027-12-31"/);
  assert.match(calendar, /Asia\/Karachi/);
});

test("service worker caches the new local feature scripts", () => {
  assert.ok(sw.includes("/assets/love-world.js"));
  assert.ok(sw.includes("/assets/mini-games.js"));
  assert.match(sw, /emmo-family-world/);
});


test("VIP app tools are mobile-ready, offline-cached and expose safe settings backup",async()=>{const [html,tools,css,sw,pkg]=await Promise.all([read("../public/index.html"),read("../public/assets/app-tools.js"),read("../public/assets/styles.css"),read("../public/sw.js"),read("../package.json")]);assert.match(html,/vip-control-center/);assert.match(html,/emmoBackupInput/);assert.match(tools,/exportEmmoBackup/);assert.match(tools,/importEmmoBackup/);assert.match(tools,/startsWith\("emmo_"\)/);assert.match(css,/\.vip-control-actions/);assert.match(sw,/app-tools.js/);assert.match(pkg,/node --check public\/assets\/app-tools.js/);});


test("Islamic companion composes exactly 200,000 varied longer personal duas", () => {
  assert.match(islamic, /20 x 20 x 25 x 20 = 200,000/);
  assert.match(islamic, /SUPPORT\[n%SUPPORT\.length\]/);
  assert.match(islamic, /Quran\/Hadith ka matn nahi/);
  assert.match(html, /200,000 possible combinations/);
});

test("painting studio is a local-first pointer canvas with mobile tools", () => {
  assert.match(html, /id="emmoPaintCanvas"/);
  assert.match(html, /data-paint-tool="marker"/);
  assert.match(html, /data-paint-tool="highlighter"/);
  assert.match(html, /data-paint-tool="eraser"/);
  assert.match(painting, /pointerdown/);
  assert.match(painting, /pointermove/);
  assert.match(painting, /pointerup/);
  assert.match(painting, /toBlob/);
  assert.match(sw, /assets\/painting-studio\.js/);
  assert.ok(sw.includes(activeCacheName), "service-worker cache assertions must follow the active cache version");
});
