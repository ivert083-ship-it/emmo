import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya Ghar dollhouse ships engine, page wiring, cache and studio look-sync", async () => {
  const [house, studio, page, sw, pkg] = await Promise.all([
    read("../public/assets/guriya/hd-house.js"),
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/guriya-hd-studio.html"),
    read("../public/sw.js"),
    read("../package.json")
  ]);
  /* five living areas with Roman Urdu labels */
  for (const room of ["bedroom", "salon", "kitchen", "baithak", "garden"]) {
    assert.ok(house.includes('id: "' + room + '"'), "missing room " + room);
  }
  for (const label of ["Sona Ghar", "Salon & Spa", "Rasoi", "Baithak", "Bagicha"]) {
    assert.ok(house.includes('label: "' + label + '"'), "missing room label " + label);
  }
  /* every furniture interaction is tappable */
  for (const action of ["bed", "lamp", "stove", "fridge", "bath", "sofa", "tv", "cat", "mirror", "swing", "flowers"]) {
    assert.ok(house.includes('"data-house-action", "' + action + '"'), "missing house action " + action);
  }
  /* day/night cycle + feedback effects */
  assert.ok(house.includes("hh-night"), "night mode class missing");
  assert.ok(house.includes("#hhWindowGlow"), "window night glow missing");
  assert.ok(house.includes("hh-firefly"), "night fireflies missing");
  assert.ok(house.includes("hh-steam"), "cooking steam missing");
  assert.ok(house.includes("hh-bubble"), "bath bubbles missing");
  assert.ok(house.includes("hh-zzz"), "sleep Zzz missing");
  assert.ok(house.includes("hh-bloom"), "flower bloom missing");
  assert.ok(house.includes("hh-fly"), "butterfly missing");
  assert.ok(house.includes("hh-walking"), "doll walking animation missing");
  assert.ok(house.includes("prefers-reduced-motion"), "house must respect reduced motion");
  assert.ok(house.includes("hh-room-nav"), "direct room navigation must be available");
  assert.ok(house.includes("data-house-room-btn"), "each room must have a navigation button");
  assert.ok(house.includes("function syncRoomControls()"), "active room state must sync to room buttons");
  assert.ok(house.includes('setAttribute("role", "button")'), "furniture must expose button semantics");
  assert.ok(house.includes('setAttribute("tabindex", "0")'), "furniture must be keyboard focusable");
  assert.ok(house.includes('addEventListener("keydown"'), "furniture must support keyboard activation");
  assert.ok(house.includes('setAttribute("aria-pressed", String(!!on))'), "toggle controls must expose state");
  assert.ok(house.includes('id = "hhHouseStatus"'), "house must expose a live action status");
  assert.ok(house.includes("function announce(message)"), "actions must announce their feedback");
  /* look sync + persistence + API */
  assert.ok(house.includes("setLook"), "house must accept the studio look");
  assert.ok(house.includes("paintDoll(holder)"), "live house doll must refresh when the studio look changes");
  assert.ok(house.includes("emmo_hd_house_v1"), "house state persistence key missing");
  assert.ok(house.includes("window.EMMO_HD_HOUSE"), "house API export missing");
  assert.ok(house.includes('document.getElementById(STYLE_ID)'), "injected style must be cleaned between openings");
  assert.ok(house.includes('if (styleNode) styleNode.remove()'), "close must remove the injected stylesheet");
  assert.ok(house.includes("onExit"), "house must support exit callback");
  /* studio wires the Ghar button and passes current colours */
  assert.ok(studio.includes("EMMO_HD_HOUSE"), "studio must wire the house engine");
  assert.ok(studio.includes("lookSummary"), "studio must summarise the current look");
  assert.ok(studio.includes("topColour"), "studio must pass suit colours");
  assert.ok(studio.includes('houseBtn.setAttribute("aria-pressed", String(nowOn))'), "house toggle must expose open state");
  assert.ok(studio.includes('houseBtn.textContent = "Guriya Ghar"'), "mirror exit must restore the house button");
  assert.ok(studio.includes("setLook(lookSummary())"), "latest outfit colours must be passed before opening the house");
  /* page loads engine and shows the Ghar button */
  assert.ok(page.includes("/assets/guriya/hd-house.js"), "studio page must load house engine");
  assert.ok(page.includes('id="hdHouse"'), "Ghar button missing on studio page");
  assert.ok(page.includes("Guriya Ghar"), "Ghar label missing");
  /* offline + build gates */
  assert.ok(sw.includes("/assets/guriya/hd-house.js"), "service worker must precache house engine");
  assert.ok(pkg.includes("guriya/hd-house.js"), "npm check script must include house engine");
});
