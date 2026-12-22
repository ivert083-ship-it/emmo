import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const games = ["snake","tetris","bubble-shooter","doodle-jump","pac-man","frogger","asteroids","breakout","maze","flappy-bird","space-invaders","whack-a-mole"];

test("extra arcade games are bundled locally and usable on touch screens", async () => {
  const sw = await read("public/sw.js");
  const hub = await read("public/assets/open-games.js");
  const notice = await read("public/free-games/extra/SOURCE-NOTICE.md");
  assert.match(notice, /MIT/i);
  assert.match(notice, /stahllll\/simple-games/);
  for (const game of games) {
    const html = await read(`public/free-games/extra/${game}.html`);
    assert.match(html, /name="viewport"/i, `${game} needs a mobile viewport`);
    assert.match(html, /touch-action|touch(start|move|end)|pointerdown|addEventListener\(['"]click/i, `${game} needs touch-friendly input`);
    assert.doesNotMatch(html, /https?:\/\//i, `${game} must not require external network assets`);
    assert.match(sw, new RegExp(`/free-games/extra/${game}\\.html`), `${game} must be precached for offline play`);
    assert.match(hub, new RegExp(`["']${game}["']`), `${game} must be listed in the arcade hub`);
  }
  assert.match(sw, /\/free-games\/extra\/sfx\.js/);
});

test("painting studio has pointer-first mobile tools and local export", async () => {
  const html = await read("public/index.html");
  const js = await read("public/assets/painting-studio.js");
  const css = await read("public/assets/styles.css");
  for (const tool of ["brush","pencil","marker","highlighter","eraser","spray","airbrush","watercolor","calligraphy","bucket","eyedropper","line","rect","ellipse","arrow","text","pointer"]) {
    assert.match(html, new RegExp(`data-paint-tool="${tool}"`));
  }
  assert.match(js, /pointerdown/);
  assert.match(js, /pointermove/);
  assert.match(js, /pointerup/);
  assert.match(js, /toBlob/);
  assert.match(js, /localStorage/);
  assert.match(js, /destination-out/);
  assert.match(js, /function flood/);
  assert.match(js, /function picker/);
  assert.match(js, /panning=true/);
  assert.match(js, /board.scrollLeft/);
  assert.match(js, /tool==="marker"/);
  assert.match(js, /const shortcuts=/);
  for (const tool of ["gradient","blur","smudge","select"]) { assert.match(html, new RegExp(`data-paint-tool="${tool}"`)); assert.ok(js.includes(`"${tool}"`), `${tool} engine must be registered`); }
  assert.match(js, /function paintLayer/);
  assert.match(js, /function setActiveLayer/);
  assert.match(js, /function composite/);
  assert.match(js, /function cropSelection/);
  assert.match(js, /function resizeArtwork/);
  assert.match(html, /id="paintLayersList"/);
  assert.match(html, /id="paintAddLayer"/);
  assert.match(html, /id="paintCrop"/);
  assert.match(html, /id="paintResize"/);
  assert.match(css, /paint-layer-dock/);

  assert.match(js, /pressure/);
  for (const id of ["paintBrushType","paintFlow","paintSmoothing","paintZoom","paintTransparentExport"]) assert.match(html, new RegExp('id="'+id+'"'));
  assert.match(css, /touch-action:none/);
  assert.match(html, /id="imageModelSelect"/);
  assert.doesNotMatch(html, /vendor\/paint-engine\.js/);
});
