import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");
test("rigged clothing workflow explains skeleton compatibility and imports clips", async () => {
 const [html,js,sw]=await Promise.all([read("../public/index.html"),read("../public/assets/doll-models.js"),read("../public/sw.js")]);
 assert.match(html,/Real 3D Fitted Outfit Builder/);
 assert.match(html,/grab3d\.com\/tools\/character-mixer/);
 assert.match(html,/19-bone rig/);
 assert.match(html,/Custom Pakistani 3D suit fitting abhi pending hai/i);
 assert.match(html,/Adult 18\+ fashion character/);
 assert.match(html,/96 full-coverage innerwear colourways/);
 assert.match(js,/Skinned garments move only if they are weighted to this GLB skeleton/);
 assert.match(js,/no animation clips detected/);
 assert.match(sw,/emmo-family-world-v49/);
});
