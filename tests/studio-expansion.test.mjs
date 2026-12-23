import test from "node:test";
import assert from "node:assert/strict";
import { readCacheName } from "./helpers/cache-name.mjs";
import { readFile } from "node:fs/promises";
const read=(p)=>readFile(new URL(p,import.meta.url),"utf8");
test("Islamic companion offers 200,000 clearly-labelled personal dua combinations",async()=>{
 const dua=await read("../public/assets/islamic-companion.js");
 assert.match(dua,/const count=OPEN\.length\*NEED\.length\*FOCUS\.length\*END\.length/);
 assert.match(dua,/Personal dua wording/);
  assert.match(dua,/Quran\/Hadith ka matn nahi/);
 assert.match(dua,/window\.generateIslamicDua/);
});
test("painting studio supports touch pointer input, undo and PNG export",async()=>{
 const js=await read("../public/assets/painting-studio.js"),html=await read("../public/index.html"),engine=await read("../public/assets/painting-layer-engine.mjs");
 for(const tool of ["brush","pencil","marker","highlighter","eraser","spray","line","rect","ellipse","pointer"])assert.ok(html.includes(`data-paint-tool="${tool}"`));
 for(const fn of ["emmoPaintSetColor","emmoPaintSave"])assert.ok(js.includes("window."+fn));
 for(const event of ["pointerdown","pointermove","pointerup"])assert.ok(js.includes(event));
 assert.ok(js.includes("toBlob"));assert.ok(js.includes("layerStack.persist"));assert.ok(engine.includes("localStorage"));assert.ok(engine.includes("PAINT_LAYER_STORAGE_KEY"));
 assert.ok(html.includes('id="emmoPaintCanvas"'));
 assert.ok(html.includes('id="paintingStudioTab"'));
});
test("MIT 2048 game is bundled with its required source files and license",async()=>{
 const html=await read("../public/free-games/2048/index.html");
 for(const file of ["bind_polyfill","classlist_polyfill","animframe_polyfill","keyboard_input_manager","html_actuator","grid","tile","local_storage_manager","game_manager","application"])assert.ok(html.includes("js/"+file+".js"),"Missing "+file);
 assert.ok((await read("../public/free-games/2048/LICENSE.txt")).includes("MIT License"));
 assert.ok((await read("../public/free-games/2048/style/main.css")).includes(".game-container"));
});
test("new features are linked in navigation and cached by the PWA",async()=>{
 const html=await read("../public/index.html"),sw=await read("../public/sw.js");
 const cacheName=await readCacheName();
 for(const id of ["islamicCompanionTab","paintingStudioTab","openGamesTab"])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(sw.includes(cacheName));
 assert.ok(sw.includes("/assets/islamic-companion.js"));
 assert.ok(sw.includes("/assets/painting-studio.js"));
 assert.ok(sw.includes("/assets/painting-layer-engine.mjs"));
 assert.ok(sw.includes("/assets/open-games.js"));
 assert.ok(sw.includes("/free-games/extra/snake.html"));
 assert.ok(sw.includes("/free-games/2048/index.html"));
});
