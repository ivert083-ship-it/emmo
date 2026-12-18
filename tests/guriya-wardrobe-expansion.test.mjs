import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya presents five actual complete outfit models instead of generated fake thumbnails", async () => {
  const [html, studio, css] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js"),
    read("../public/assets/styles.css")
  ]);
  assert.ok(html.includes("Guriya ka 3D Fashion Studio"));
  assert.ok(html.includes('id="guriyaLookViewer"'));
  assert.ok(html.includes('id="guriyaLookSource"'));
  assert.ok(css.includes(".guriya-look-choice"));
  assert.ok(css.includes("@media (max-width: 560px)"));
  assert.doesNotMatch(html, /10,200\+|96 innerwear|fashionDollSvg|dollOutfitGrid|dollPaletteExtra/);
  assert.equal((studio.match(/title: "/g) || []).length, 5);
  assert.equal((html.match(/data-guriya-look="/g) || []).length, 5);
  assert.ok(studio.includes("viewer.addEventListener(\"error\""));
  assert.ok(studio.includes("unpkg.com/@google/model-viewer"));
});
