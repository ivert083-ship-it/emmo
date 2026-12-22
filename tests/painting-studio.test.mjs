import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("Painting Studio has distinct round, chisel and square brush-tip rendering", async () => {
  const paint = await read("../public/assets/painting-studio.js");
  assert.match(paint, /tip==="chisel"\|\|marker\|\|highlight/);
  assert.match(paint, /ctx\.fillRect\(-length\/2,-wide\/2,length,wide\)/);
  assert.match(paint, /tip==="square"/);
  assert.match(paint, /tool==="marker"/);
  assert.match(paint, /tool==="highlighter"/);
});

test("Painting Studio keeps pressure, tilt, smooth interpolation and pointer recovery", async () => {
  const paint = await read("../public/assets/painting-studio.js");
  assert.match(paint, /pressure:clamp\(raw,0\.12,1\)/);
  assert.match(paint, /tiltX:Number\(e\.tiltX\)\|\|0/);
  assert.match(paint, /const mix=o\.smooth\*0\.82/);
  assert.match(paint, /pointercancel/);
  assert.match(paint, /lostpointercapture/);
});

test("Painting Studio retains undo, redo, local autosave, image import and PNG export", async () => {
  const paint = await read("../public/assets/painting-studio.js");
  assert.match(paint, /function undo\(/);
  assert.match(paint, /function redo\(/);
  assert.match(paint, /localStorage\.setItem\(KEY/);
  assert.match(paint, /function importImage\(/);
  assert.match(paint, /function exportPng\(/);
  assert.match(paint, /output\.toBlob/);
});

test("UI exposes selectable chisel and square nibs", async () => {
  const html = await read("../public/index.html");
  assert.match(html, /value="chisel">Chisel \/ Flat Marker/);
  assert.match(html, /value="square">Square Pixel/);
});

test("Painting Studio exposes keyboard shortcuts for tools, size, undo, redo and export", async () => {
  const paint = await read("../public/assets/painting-studio.js");
  assert.match(paint, /const shortcuts=\{b:"brush",p:"pencil",m:"marker"/);
  assert.match(paint, /key==="\["\|\|key==="\]"/);
  assert.match(paint, /if\(key==="s"\)\{e\.preventDefault\(\);exportPng\(\)/);
  assert.match(paint, /if\(key==="z"\).*e\.shiftKey\?redo\(\):undo\(\)/);
});

test("Shift constrains line angles and keeps rectangles and ellipses proportional", async () => {
  const paint = await read("../public/assets/painting-studio.js");
  assert.match(paint, /if\(constrain&&start\)/);
  assert.match(paint, /Math\.round\(Math\.atan2\(dy,dx\)\/\(Math\.PI\/4\)\)/);
  assert.match(paint, /const side=Math\.max\(Math\.abs\(dx\),Math\.abs\(dy\)\)/);
  assert.match(paint, /preview\(s,e\.shiftKey\)/);
});
