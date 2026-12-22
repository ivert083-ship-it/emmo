import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Painting Studio markup, tool registry and canvas CSS stay in sync", () => {
  const html=read("public/index.html"),js=read("public/assets/painting-studio.js"),css=read("public/assets/styles.css");
  const tools=[...js.matchAll(/\b(brush|pencil|marker|highlighter|eraser|spray|airbrush|watercolor|calligraphy|bucket|eyedropper|line|rect|ellipse|arrow|text|pointer):"/g)].map(m=>m[1]);
  const markup=[...html.matchAll(/data-paint-tool="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(tools).size,17);
  assert.deepEqual([...markup].sort(),[...tools].sort());
  assert.equal((css.match(/#emmoPaintCanvas\s*\{/g)||[]).length,1,"canvas must have one CSS source of truth");
  assert.doesNotMatch(css,/emmoPaintCanvasWrap/,"stale wrapper selector must be removed");
  assert.doesNotMatch(js,/willReadFrequently/);
  assert.match(js,/function captureTiles/);
  assert.match(js,/ResizeObserver/);
  assert.match(read("public/assets/app.js"),/emmoPaintInit/);
  assert.match(read("public/sw.js"),/v76-paint-doc-current/);
  assert.equal(existsSync(new URL("../public/assets/vendor/paint-engine.js",import.meta.url)),false,"unused vendor engine must not ship");
});

test("Painting Studio starter aids are present and offline", () => {
  const html=read("public/index.html"),js=read("public/assets/painting-studio.js");
  for(const id of ["paintStamp","paintStampAdd","paintMirror","paintTemplate","paintTemplateAdd","paintBackground","paintBackgroundApply"]) assert.match(html,new RegExp('id="'+id+'"'));
  for(const name of ["addStamp","drawTemplate","applyBackground"]) assert.match(js,new RegExp("function "+name));
  assert.match(js,/heart/);assert.match(js,/butterfly/);assert.match(js,/destination-over/);
});
