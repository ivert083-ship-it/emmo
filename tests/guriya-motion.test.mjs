import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");
test("Guriya motion studio exposes independent limb controls and wearable wardrobe", async () => {
  const [html, motion, fashion, sw] = await Promise.all([
    read("../public/index.html"), read("../public/assets/guriya-motion.js"),
    read("../public/assets/fashion-doll.js"), read("../public/sw.js")
  ]);
  assert.match(html, /guriya-motion\.js/);
  assert.match(html, /setDollLimbAngle\('armLeft'/);
  assert.match(html, /setDollLimbAngle\('armRight'/);
  assert.match(html, /setDollLimbAngle\('legLeft'/);
  assert.match(html, /setDollLimbAngle\('legRight'/);
  for (const pose of ["dance", "wave", "arms-up"]) assert.ok(html.includes("setDollPose('" + pose + "')"));
  assert.match(motion, /dollArmLeftRig/);
  assert.match(motion, /dollArmRightRig/);
  assert.match(motion, /dollLegLeftRig/);
  assert.match(motion, /dollLegRightRig/);
  assert.match(motion, /prefers-reduced-motion/);
  assert.match(fashion, /pantsLeft/);
  assert.match(fashion, /pantsRight/);
  assert.match(sw, /\/assets\/guriya-motion\.js/);
  assert.match(sw, /emmo-family-world-v39/);
});
