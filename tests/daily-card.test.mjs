import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const daily = readFileSync(new URL("../public/assets/daily-card.js", import.meta.url), "utf8");
const deen = readFileSync(new URL("../public/assets/deen-companion.js", import.meta.url), "utf8");
const credits = readFileSync(new URL("../CREDITS.md", import.meta.url), "utf8");
const index = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

test("daily card greeting and researched facts work without a network request", () => {
      assert.ok(daily.includes("const greeting = () =>"));
  assert.ok(daily.includes("const fact = () =>"));
  assert.match(daily, /NASA Space Place/);
  assert.match(daily, /NOAA/);
  assert.match(daily, /San Diego Zoo Safari Park/);
  assert.match(daily, /243 Earth days/);
  assert.match(daily, /teen dil/);
  assert.match(daily, /taste kar sakti hai/);
});

test("weather is opt-in, has a city and location choice, and shows required credit", () => {
  const cityClick = daily.indexOf('emmoWeatherForm").addEventListener("submit"');
  const locationClick = daily.indexOf('emmoWeatherLocation").addEventListener("click"');
  const geocode = daily.indexOf("geocoding-api.open-meteo.com");
  const forecast = daily.indexOf("api.open-meteo.com/v1/forecast");
  assert.ok(cityClick >= 0 && geocode > cityClick);
  assert.ok(locationClick >= 0 && forecast > locationClick);
  assert.match(daily, /navigator\.geolocation\.getCurrentPosition/);
  assert.match(daily, /Weather data by Open-Meteo\.com/);
  assert.match(credits, /open-meteo\.com\/en\/terms/);
});

test("daily dua opens verified Deen content only after the user's tap", () => {
  const click = daily.indexOf('emmoDailyDua").addEventListener("click"');
  const open = daily.indexOf('window.EMMO_DEEN.open("daily")');
  assert.ok(click >= 0 && open > click);
  assert.match(deen, /window\.EMMO_DEEN=\{version:1,verifiedSources:true/);
  assert.match(deen, /if\(view==="daily"\)\{renderDaily\(\);return loadDailyContent\(\);\}/);
  assert.doesNotMatch(daily, /autoplay|speechSynthesis|setInterval/);
});

test("daily card module is part of the page and offline shell", () => {
  assert.ok(index.includes('/assets/daily-card.js'));
  assert.ok(sw.includes('"/assets/daily-card.js"'));
});
