import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya couture library contains 25 real GLB catalogue entries and 25 design briefs", async () => {
  const [html, studio, css] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js"),
    read("../public/assets/styles.css")
  ]);
  assert.ok(html.includes("Guriya ka 3D Fashion Studio"));
  assert.ok(html.includes("GURIYA COUTURE HOUSE"));
  assert.ok(html.includes('id="guriyaLookViewer"'));
  assert.ok(html.includes('id="guriyaModelGrid"'));
  assert.ok(html.includes('id="guriyaDesignGrid"'));
  assert.equal((studio.match(/type: "(?:character|garment|accessory)"/g) || []).length, 25);
  const designIds = ["mehndi-emerald","ivory-nikah","velvet-burgundy","lilac-peshwas","teal-lawn","rose-sharara","mustard-kurti","royal-anarkali","seafoam-gharara","peach-pishwas","maroon-lehenga","black-abaya","indigo-festive","dusty-rose-angrakha","sapphire-chikankari","phulkari-cotton","sindhi-sheesha","multani-tilla-farshi","ivory-mukesh-peshwas","plum-velvet-peshwas","ajrak-heritage","sozni-winter","seafoam-angrakha","champagne-tissue-lehenga","black-tilla-abaya"];
  for (const id of designIds) assert.ok(studio.includes(id), "Missing couture brief " + id);
  assert.ok(studio.includes("models: Object.keys(MODELS).length"));
  assert.ok(studio.includes("designBriefs: DESIGNS.length"));
  for (const id of ["dusty-rose-angrakha","sapphire-chikankari","phulkari-cotton","sindhi-sheesha","multani-tilla-farshi","ivory-mukesh-peshwas","plum-velvet-peshwas","ajrak-heritage","sozni-winter","seafoam-angrakha","champagne-tissue-lehenga","black-tilla-abaya"]) assert.ok(studio.includes('id": "' + id + '"'), "Missing couture brief " + id);
  assert.ok(css.includes(".guriya-model-grid"));
  assert.ok(css.includes(".guriya-design-detail"));
  assert.ok(css.includes("@media (max-width:620px)"));
  assert.doesNotMatch(html, /10,200\+|96 innerwear|fashionDollSvg|dollOutfitGrid|dollPaletteExtra/);
});
