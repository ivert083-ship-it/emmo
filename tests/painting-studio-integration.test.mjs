import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("Painting Studio uses one real canvas style and has no stale wrapper selector", async () => {
  const [html, css] = await Promise.all([read("public/index.html"), read("public/assets/styles.css")]);
  assert.match(html, /id="emmoPaintCanvas"/);
  assert.match(html, /id="emmoPaintBoard"/);
  assert.equal((css.match(/#emmoPaintCanvas\s*\{/g) || []).length, 1);
  assert.doesNotMatch(css, /emmoPaintCanvasWrap|paint-engine-canvas/);
  assert.match(css, /#emmoPaintCanvas\s*\{[^}]*background:transparent/s);
});

test("Painting Studio initializes on first tab activation and only once", async () => {
  const [app, studio] = await Promise.all([read("public/assets/app.js"), read("public/assets/painting-studio.js")]);
  assert.match(app, /tabId === "paintingStudioTab"[^\n]*window\.emmoPaintInit\(\)/);
  assert.match(studio, /initialized=false,initializing=false/);
  assert.match(studio, /if\(initialized\|\|initializing\)return/);
  assert.match(studio, /window\.emmoPaintInit=/);
  assert.match(studio, /getBoundingClientRect\(\)/);
  assert.match(studio, /pointerdown/);
  assert.match(studio, /pointermove/);
});

test("Painting Studio layer module remains in the offline app shell", async () => {
  const sw = await read("public/sw.js");
  const html = await read("public/index.html");
  assert.match(html, /<script type="module" src="\/assets\/painting-studio\.js"><\/script>/);
  assert.ok(sw.includes('"/assets/painting-studio.js"'));
  assert.ok(sw.includes('"/assets/painting-layer-engine.mjs"'));
});
