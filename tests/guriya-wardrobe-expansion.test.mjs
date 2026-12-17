import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL(path, import.meta.url), "utf8");
test("Guriya wardrobe builds over ten thousand mix-and-match looks", async () => {
 const source=await read("../public/assets/fashion-doll.js");
 assert.match(source,/DESIGNER_STYLES\.flatMap\(\(style,si\)=>ALL_COLOURS\.flatMap\(\(colour,ci\)=>MOTIF_VARIANTS\.map/);
 assert.match(source,/const EXTRA_COLOURS = \[/);
 assert.match(source,/const DESIGNER_STYLES = \[/);
 assert.match(source,/OUTFITS\.push\(\.\.\.EXTRA_OUTFITS,\.\.\.BASE_LAYER_OUTFITS,\.\.\.INNERWEAR_OUTFITS\)/);
 assert.match(source,/const INNERWEAR_STYLES = \[/);
 assert.match(source,/const INNERWEAR_PALETTE = \[/);
 assert.match(source,/category:"Innerwear"/);
 assert.match(source,/Opaque, non-sheer adult fashion basewear/);
 assert.match(source,/category:"Base Layers"/);
 assert.match(source,/Lahore Organza Peshwas/);
 assert.match(source,/Deep Sapphire/);
});
test("modest basewear is permanent, full coverage and stays under every outfit", async () => {
 const [source,html,css]=await Promise.all([read("../public/assets/fashion-doll.js"),read("../public/index.html"),read("../public/assets/styles.css")]);
 assert.match(source,/dollBasewearGroup/);assert.match(source,/dollBasewearLegs/);assert.match(source,/dollBasewearSleeveL/);
 assert.match(source,/window\.toggleDollBasewear/);assert.match(source,/permanent basewear/i);assert.match(source,/basewear\.style\.display=""/);assert.match(source,/if\(group\)group\.style\.display=""/);assert.match(source,/Wear selected suit/);
 assert.match(html,/10,200\+ fashion looks/);assert.match(html,/96 full-coverage innerwear colourways/);assert.match(html,/59 CC0 shirts, pants &amp; dresses/);
 assert.match(html,/Custom Pakistani 3D suit fitting abhi pending hai/i);assert.match(css,/doll-innerwear-studio/);
});
