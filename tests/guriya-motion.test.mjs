import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya opens a real searchable couture gallery without the retired cartoon mannequin", async () => {
  const [html, studio, app, sw] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js"),
    read("../public/assets/app.js"),
    read("../public/sw.js")
  ]);
  for (const id of ["guriyaLookViewer", "guriyaModelGrid", "guriyaDesignGrid", "guriyaModelSearch", "guriyaLookSource"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing " + id);
  }
  for (const filter of ["character", "garment", "accessory", "favorites"]) {
    assert.ok(html.includes('data-guriya-filter="' + filter + '"'), "Missing filter " + filter);
  }
  for (const key of ["pakistani", "teal", "bridal", "embroidered", "abaya", "hijabWoman", "indianSalwar", "lehengaForm", "anarkali", "cottonKurti", "abayaForm", "hijabForm"]) {
    assert.ok(studio.includes(key + ":"), "Missing catalogue entry " + key);
  }
  assert.doesNotMatch(html, /fashionDollSvg|dollOutfitGrid|guriya3DCanvas|dollLimbStudio/);
  assert.ok(app.includes("loadGuriyaLookGallery"));
  assert.ok(studio.includes("window.loadGuriyaLookGallery"));
  assert.ok(sw.includes("/assets/guriya-studio.js"));
});

test("Guriya distinguishes complete characters from garment-only and accessory references", async () => {
  const studio = await read("../public/assets/guriya-studio.js");
  assert.ok(studio.includes('type: "character"'));
  assert.ok(studio.includes('type: "garment"'));
  assert.ok(studio.includes('type: "accessory"'));
  assert.ok(studio.includes("Complete 3D character"));
  assert.ok(studio.includes("Garment on display form"));
  assert.ok(studio.includes("Garment only · no body"));
});
