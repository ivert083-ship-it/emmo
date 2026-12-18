import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya is now a simple real 3D outfit gallery with no illustrated mannequin", async () => {
  const [html, studio, app, sw] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js"),
    read("../public/assets/app.js"),
    read("../public/sw.js")
  ]);
  assert.ok(html.includes('id="guriyaLookViewer"'));
  for (const id of ["pakistani", "teal", "bridal", "embroidered", "abaya"]) {
    assert.ok(html.includes('data-guriya-look="' + id + '"'));
  }
  assert.doesNotMatch(html, /fashionDollSvg|dollOutfitGrid|guriya3DCanvas|dollLimbStudio/);
  assert.ok(app.includes("loadGuriyaLookGallery"));
  assert.ok(studio.includes("window.loadGuriyaLookGallery"));
  assert.ok(sw.includes("/assets/guriya-studio.js"));
});
