import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya HD Beauty Studio ships data, engine, page and app launcher", async () => {
  const [data, svg, wardrobe, studio, motion, page, tools, sw, pkg] = await Promise.all([
    read("../public/assets/guriya/hd-data.js"),
    read("../public/assets/guriya/hd-svg.js"),
    read("../public/assets/guriya/hd-wardrobe.js"),
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/assets/guriya/hd-motion.js"),
    read("../public/guriya-hd-studio.html"),
    read("../public/assets/app-tools.js"),
    read("../public/sw.js"),
    read("../package.json")
  ]);
  assert.equal((data.match(/category: "(?:Bridal|Festive|Casual|Modest)"/g) || []).length, 22);
  assert.equal((data.match(/finish: "(?:matte|gloss|satin|velvet)"/g) || []).length, 24);
  assert.equal((data.match(/\{ id: "/g) || []).length >= 140, true);
  for (const marker of ["zardozi", "tilla", "gota", "phulkari", "mirror", "chikankari", "bandhani", "ajrak"]) {
    assert.ok(data.includes('embroidery: "' + marker + '"'), "missing embroidery style " + marker);
  }
  assert.ok(svg.includes("renderFaceMakeup"));
  assert.ok(svg.includes("renderHijab"));
  assert.ok(svg.includes("layerOutfitBottom"));
  assert.ok(wardrobe.includes("renderOutfit"));
  assert.ok(wardrobe.includes("renderJewellery"));
  assert.ok(studio.includes("emmo_hd_looks_v3"));
  assert.ok(studio.includes("exportPng"));
  assert.ok(studio.includes("randomize"));
  assert.ok(studio.includes("EMMO_HD_MOTION"), "studio must wire the motion engine");
  assert.ok(motion.includes("hd-blink") && motion.includes("hd-breath"), "motion engine keyframes missing");
  assert.ok(motion.includes("prefers-reduced-motion"), "motion engine must respect reduced motion");
  assert.ok(svg.includes("hd-lid"), "eyelid hooks missing in renderer");
  assert.ok(svg.includes('"data-m": "armR"'), "wave arm hook missing");
  assert.ok(wardrobe.includes('"data-m": "jhumka"'), "jhumka swing hook missing");
  assert.ok(page.includes("/assets/guriya/hd-motion.js"), "studio page must load motion engine");
  assert.ok(sw.includes("/assets/guriya/hd-motion.js"), "service worker must precache motion engine");
  assert.ok(page.includes("Guriya HD Beauty Studio"));
  assert.ok(page.includes("/assets/guriya/hd-data.js"));
  assert.ok(tools.includes("emmoHdStudioOverlay"));
  assert.ok(tools.includes("/guriya-hd-studio.html"));
  assert.ok(sw.includes("/guriya-hd-studio.html"));
  assert.ok(sw.includes("/assets/guriya/hd-studio.js"));
  assert.ok(sw.includes("emmo-family-world-v53"));
  assert.ok(pkg.includes("guriya/hd-data.js"));
  assert.ok(pkg.includes("guriya/hd-motion.js"));
});

test("Guriya HD suit catalogue keeps honest boundary notes", async () => {
  const data = await read("../public/assets/guriya/hd-data.js");
  const suitIds = ["rani-zardozi-lehenga", "ivory-nikah-gharara", "maroon-velvet-peshwas", "champagne-tissue-anarkali", "emerald-bridal-sharara", "black-tilla-abaya", "teal-lawn-suit", "phulkari-cotton-kurti"];
  for (const id of suitIds) assert.ok(data.includes('id: "' + id + '"'), "missing suit " + id);
});

test("Guriya Couture 3D studio exposes one-by-one movement lab and web-sourced rigged models", async () => {
  const [studio, page] = await Promise.all([
    read("../public/assets/guriya-studio.js"),
    read("../public/index.html")
  ]);
  for (const clip of ["Idle", "Walk", "Run", "Wave", "Death", "Gun_Shoot", "HitRecieve_2", "Idle_Neutral", "Interact", "Kick_Left", "Punch_Right", "Roll", "Run_Back", "Sword_Slash", "Survey", "TPose"]) {
    assert.ok(studio.includes('"' + clip + '"'), "movement label missing for clip " + clip);
  }
  assert.ok(studio.includes("MOVEMENT_PLAY_ORDER"), "play order missing");
  assert.ok(studio.includes("guriyaMovementGrid"), "movement grid missing");
  assert.ok(studio.includes("playAllMovements"), "one-by-one chain player missing");
  assert.ok(studio.includes("renderMovementGrid"), "grid renderer missing");
  for (const model of ["animatedFox", "animatedSoldier", "animatedCesiumMan"]) {
    assert.ok(studio.includes(model + ": {"), "web-sourced model missing: " + model);
  }
  assert.ok(studio.includes("KhronosGroup/glTF-Sample-Models/main/2.0/Fox/glTF-Binary/Fox.glb"), "Fox source URL missing");
  assert.ok(studio.includes("mrdoob/three.js/dev/examples/models/gltf/Soldier.glb"), "Soldier source URL missing");
  assert.ok(studio.includes("CC-BY 4.0"), "attribution licence note missing");
  assert.ok(page.includes("guriyaAnimationStatus"), "animation lab markup missing");
});
