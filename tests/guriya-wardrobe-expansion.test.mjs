import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya couture library contains 12 real GLB catalogue entries and 13 design briefs", async () => {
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
  assert.equal((studio.match(/type: "(?:character|garment|accessory)"/g) || []).length, 12);
  assert.equal((studio.match(/\{ id:"/g) || []).length, 13);
  assert.ok(studio.includes("models: Object.keys(MODELS).length"));
  assert.ok(studio.includes("designBriefs: DESIGNS.length"));
  assert.ok(css.includes(".guriya-model-grid"));
  assert.ok(css.includes(".guriya-design-detail"));
  assert.ok(css.includes("@media (max-width:620px)"));
  assert.doesNotMatch(html, /10,200\+|96 innerwear|fashionDollSvg|dollOutfitGrid|dollPaletteExtra/);
});
