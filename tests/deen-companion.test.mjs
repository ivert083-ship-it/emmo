import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../public/assets/deen-companion.js", import.meta.url), "utf8");
const credits = readFileSync(new URL("../CREDITS.md", import.meta.url), "utf8");

test("Deen uses direct, no-key, named sources for Quran, Hadith, prayer times and Qibla", () => {
  assert.match(source, /api\.alquran\.cloud\/v1/);
  assert.match(source, /ur\.jalandhry/);
  assert.match(source, /hadeethenc\.com\/api\/v1/);
  assert.match(source, /language=ur/);
  assert.match(source, /api\.aladhan\.com\/v1/);
  assert.match(source, /timingsByCity/);
  assert.match(source, /\/qibla\//);
  assert.match(credits, /AlQuran Cloud/);
  assert.match(credits, /Fateh Muhammad Jalandhry/);
  assert.match(credits, /HadeethEnc/);
  assert.match(credits, /AlAdhan/);
});

test("Quran text, translations, audio, bookmarks and verified hadith cache locally", () => {
  assert.match(source, /quran:surah:/);
  assert.match(source, /quran:bookmarks/);
  assert.match(source, /audio:surah:/);
  assert.match(source, /daily:hadith:/);
  assert.match(source, /daily:dua:/);
  assert.match(source, /AES-GCM|indexedDB\.open/);
  assert.match(source, /hadeeths\/one/);
  assert.match(source, /reference:ar\.reference/);
});

test("Location and audio require a direct user action; no autoplay or generated religious text", () => {
  const geoClick = source.indexOf('deenUseLocation").addEventListener("click"');
  const geoCall = source.indexOf("navigator.geolocation.getCurrentPosition");
  const playClick = source.indexOf('deenAudioPlay").addEventListener("click"');
  const playCall = source.indexOf("audio.play()");
  assert.ok(geoClick>=0 && geoCall>geoClick);
  assert.ok(playClick>=0 && playCall>playClick);
  assert.doesNotMatch(source, /autoplay|speechSynthesis|\/api\/chat|AI se dua/);
});
