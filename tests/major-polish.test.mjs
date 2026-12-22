import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("PWA keeps the install shell lean and defers large media", async () => {
  const sw = await read("../public/sw.js");
  assert.match(sw, /v62-fast-shell/);
  assert.match(sw, /MAX_RUNTIME_ENTRIES/);
  assert.match(sw, /request\.mode === "navigate"/);
  assert.match(sw, /cache\.match\("\/index\.html"\)/);
  assert.doesNotMatch(sw, /"\/Dil-Ki-Kahaniyan-Jild-2\.pdf"/);
  assert.doesNotMatch(sw, /"\/free-games\/extra\/snake\.html"/);
  assert.match(sw, /MODEL_CACHES/);
});

test("Painting Studio supports stylus pressure and functional viewport panning", async () => {
  const paint = await read("../public/assets/painting-studio.js");
  assert.match(paint, /e\.pressure/);
  assert.match(paint, /tiltX/);
  assert.match(paint, /panning=true/);
  assert.match(paint, /board\.scrollLeft=panOrigin\.left/);
  assert.match(paint, /canvas\.style\.touchAction="none"/);
  assert.match(paint, /pointercancel/);
});

test("Guriya makeup actions animate the selected face area and clean up", async () => {
  const motion = await read("../public/assets/guriya/hd-motion.js");
  const studio = await read("../public/assets/guriya/hd-studio.js");
  assert.match(motion, /hd-tool-apply/);
  assert.match(motion, /if \(applyMark\.parentNode\)/);
  assert.match(studio, /kind: "blush", label: "🖌 Blend Blush"/);
});

test("Offline games use the shared mobile fullscreen and landscape session", async () => {
  const games = await read("../public/assets/open-games.js");
  const mobile = await read("../public/assets/gameplay-mobile.js");
  assert.match(games, /EMMO_GAMEPLAY\.toggle\(frameHost, true\)/);
  assert.match(games, /EMMO_GAMEPLAY\.exit\(frameHost\)/);
  assert.match(mobile, /orientation\.lock\("landscape"\)/);
  assert.match(mobile, /emmo-game-fallback-fullscreen/);
});

test("Gemini model discovery and multi-key fallback remain server-side", async () => {
  const gemini = await read("../netlify/functions/_shared/gemini.mjs");
  assert.match(gemini, /GEMINI_API_KEY_BACKUP/);
  assert.match(gemini, /GEMINI_API_KEYS/);
  assert.match(gemini, /CACHE_TTL = 10 \* 60 \* 1000/);
  assert.match(gemini, /function canFailoverKey/);
  assert.match(gemini, /function isModelMissing/);
  assert.match(gemini, /fetchModelCatalog/);
  assert.match(gemini, /model=\$\{model\.id\}/);
});
