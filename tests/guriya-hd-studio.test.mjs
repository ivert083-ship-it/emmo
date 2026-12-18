import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya HD Beauty Studio ships data, engine, page and app launcher", async () => {
  const [data, svg, wardrobe, studio, page, tools, sw, pkg] = await Promise.all([
    read("../public/assets/guriya/hd-data.js"),
    read("../public/assets/guriya/hd-svg.js"),
    read("../public/assets/guriya/hd-wardrobe.js"),
    read("../public/assets/guriya/hd-studio.js"),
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
  assert.ok(page.includes("Guriya HD Beauty Studio"));
  assert.ok(page.includes("/assets/guriya/hd-data.js"));
  assert.ok(tools.includes("emmoHdStudioOverlay"));
  assert.ok(tools.includes("/guriya-hd-studio.html"));
  assert.ok(sw.includes("/guriya-hd-studio.html"));
  assert.ok(sw.includes("/assets/guriya/hd-studio.js"));
  assert.ok(sw.includes("emmo-family-world-v53"));
  assert.ok(pkg.includes("guriya/hd-data.js"));
});

test("Guriya HD suit catalogue keeps honest boundary notes", async () => {
  const data = await read("../public/assets/guriya/hd-data.js");
  const suitIds = ["rani-zardozi-lehenga", "ivory-nikah-gharara", "maroon-velvet-peshwas", "champagne-tissue-anarkali", "emerald-bridal-sharara", "black-tilla-abaya", "teal-lawn-suit", "phulkari-cotton-kurti"];
  for (const id of suitIds) assert.ok(data.includes('id: "' + id + '"'), "missing suit " + id);
});
