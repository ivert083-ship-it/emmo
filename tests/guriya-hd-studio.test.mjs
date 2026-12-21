import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Guriya HD Beauty Studio is integrated into the app and cached offline", async () => {
  const [data, svg, wardrobe, studio, motion, page, html, sw, pkg] = await Promise.all([
    read("../public/assets/guriya/hd-data.js"),
    read("../public/assets/guriya/hd-svg.js"),
    read("../public/assets/guriya/hd-wardrobe.js"),
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/assets/guriya/hd-motion.js"),
    read("../public/guriya-hd-studio.html"),
    read("../public/index.html"),
    read("../public/sw.js"),
    read("../package.json")
  ]);
  assert.equal((data.match(/category: "(?:Bridal|Festive|Casual|Modest)"/g)||[]).length,22);
  assert.equal((data.match(/finish: "(?:matte|gloss|satin|velvet)"/g)||[]).length,24);
  assert.ok((data.match(/\{ id: "/g)||[]).length>=140);
  for(const marker of ["zardozi","tilla","gota","phulkari","mirror","chikankari","bandhani","ajrak"]) assert.ok(data.includes('embroidery: "'+marker+'"'));
  assert.ok(svg.includes("renderFaceMakeup") && svg.includes("hd-lid"));
  assert.ok(wardrobe.includes("renderOutfit") && wardrobe.includes("renderJewellery"));
  assert.ok(studio.includes("emmo_hd_looks_v3") && studio.includes("exportPng"));
  assert.ok(motion.includes("hd-blink") && motion.includes("hd-breath"));
  assert.ok(page.includes("Guriya HD Beauty Studio"));
  assert.ok(html.includes("/guriya-hd-studio.html"));
  assert.ok(sw.includes("/guriya-hd-studio.html"));
  for(const file of ["hd-data.js","hd-svg.js","hd-wardrobe.js","hd-motion.js","hd-studio.js"]) assert.ok(sw.includes("/assets/guriya/"+file));
  assert.ok(pkg.includes("node --check public/assets/guriya/hd-studio.js"));
});

test("HD beauty studio contains full makeup, Pakistani wardrobe, jewellery, motion and PNG export controls", async () => {
  const [data,studio,page]=await Promise.all([
    read("../public/assets/guriya/hd-data.js"),
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/guriya-hd-studio.html")
  ]);
  for(const token of ["lipsticks","eyeLooks","blushes","highlighters","mascaras","eyeliners","brows","bindis","nailPolishes","skinTones"]) assert.ok(data.includes(token));
  for(const token of ["paintMakeup","paintWardrobe","paintJewellery","paintHair","paintPhotoshoot","exportPng","saveBtn"]) assert.ok(studio.includes(token));
  for(const token of ["hdStage","hdTabs","hdBody","hdRandom","viewport-fit=cover"]) assert.ok(page.includes(token));
});
