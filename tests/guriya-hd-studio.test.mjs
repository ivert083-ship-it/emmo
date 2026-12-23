import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();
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

test("Guriya wardrobe has independent tailoring controls and makeup tool motion actions", async () => {
  const [studio, svg, motion, html] = await Promise.all([
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/assets/guriya/hd-svg.js"),
    read("../public/assets/guriya/hd-motion.js"),
    read("../public/guriya-hd-studio.html")
  ]);
  assert.ok(studio.includes("function paintWardrobeComposer(body)"));
  assert.ok(studio.includes("suitCustom"));
  for (const kind of ["gharara", "sharara", "anarkali", "angarkha", "abaya"]) assert.ok(studio.includes(kind));
  for (const part of ["topColour", "bottomColour", "dupattaColour", "accent"]) assert.ok(studio.includes(part));
  assert.ok(studio.includes("Random Couture Mix"));
  assert.ok(studio.includes("Outfit Inspirations"));
  for (const preset of ["Bridal Gharara","Mehndi Sharara","Velvet Pishwas","Everyday Lawn","Classic Anarkali","Modest Abaya"]) assert.ok(studio.includes(preset));
  assert.ok(studio.includes("M.playTool"));
  assert.ok(studio.includes("Apply Lipstick") && studio.includes("Blend Blush") && studio.includes("Brush Eye Shadow"));
  assert.ok(svg.includes('"layerTools"'));
  assert.ok(motion.includes("function playTool(kind, colour, skinColour)"));
  assert.ok(motion.includes("hd-tool-reach"));
  assert.ok(html.includes(".wardrobe-composer") && html.includes(".composer-swatch"));
});

test("Guriya research inventory adds CC0 rigged base and licensed standalone cloth candidates without runtime claims", async () => {
  const manifest = JSON.parse(await read("../public/assets/guriya/wardrobe/manifest.json"));
  const items = manifest.wardrobePipeline.externalResearchCandidates;
  const base = items.find(x => x.id === "grab3d-woman-base-rigged-cc0");
  const cloth = items.find(x => x.id === "sketchfab-female-cloth-ccby");
  assert.ok(base && cloth);
  assert.equal(base.license, "CC0-1.0");
  assert.equal(base.status, "not-downloaded-not-verified");
  assert.equal(cloth.status, "not-downloaded-not-verified");
  assert.ok(cloth.license.includes("CC-BY"));
});

test("Guriya studio cache version is bumped so updated wardrobe and animation modules refresh on clients", async () => {
  const [sw, rig] = await Promise.all([
    read("../public/sw.js"),
    read("../public/assets/guriya-studio.js")
  ]);
  assert.ok(sw.includes(activeCacheName), "service-worker cache assertions must follow the active cache version");
  assert.ok(sw.includes('/assets/guriya-studio.js'));
  for (const file of ["hd-data.js", "hd-svg.js", "hd-wardrobe.js", "hd-motion.js", "hd-studio.js"]) {
    assert.ok(sw.includes('/assets/guriya/' + file));
  }
  assert.ok(rig.includes("startAnimationTimelineSync"));
});

test("Guriya tailoring composer exposes visible neckline, expanded sleeves and fabric finish controls", async () => {
  const [studio, wardrobe] = await Promise.all([
    read("../public/assets/guriya/hd-studio.js"),
    read("../public/assets/guriya/hd-wardrobe.js")
  ]);
  for (const term of ["neckline", "Fabric Finish", "Bell Sleeves", "Bishop Sleeves", "Keyhole"]) assert.ok(studio.includes(term));
  for (const term of ['sleeve === "bell"', 'sleeve === "bishop"', 'necks = {', 'suit.neckline']) assert.ok(wardrobe.includes(term));
  assert.ok(studio.includes('fabric: pick(["cotton","silk","velvet","organza","chiffon"])'));
});
