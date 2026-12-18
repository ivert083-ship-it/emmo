import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya outfit choices load complete CC0 3D characters and state the current limits", async () => {
  const [html, studio] = await Promise.all([
    read("../public/index.html"),
    read("../public/assets/guriya-studio.js")
  ]);
  assert.ok(html.includes("models static hain"));
  assert.ok(html.includes("Walk/Run animation"));
  assert.ok(html.includes("camera-controls"));
  assert.ok(html.includes("touch-action=\"pan-y\""));
  for (const model of ["Pakistani Shalwar Kameez", "Teal Salwar Kameez", "Bridal Red Lehenga", "Embroidered Dress", "Black Abaya"]) {
    assert.ok(studio.includes(model), "Missing model: " + model);
  }
  assert.ok(studio.includes("CC0 1.0"));
  assert.ok(studio.includes("addEventListener(\"load\""));
  assert.ok(studio.includes("addEventListener(\"error\""));
  assert.ok(studio.includes("Retry"));
  assert.doesNotMatch(studio, /SkinnedMesh|AnimationMixer|procedural garment/);
});
