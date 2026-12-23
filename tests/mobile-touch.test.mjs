import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";
const activeCacheName = await readCacheName();
const read = path => readFile(new URL(path, import.meta.url), "utf8");
test("mobile touch layer is loaded, cached and syntax checked", async () => {
  const [html, touch, css, sw, pkg] = await Promise.all([
    read("../public/index.html"), read("../public/assets/mobile-touch.js"),
    read("../public/assets/styles.css"), read("../public/sw.js"), read("../package.json")
  ]);
  assert.match(html, /mobile-touch\.js/);
  assert.match(touch, /pointerdown/);
  assert.match(touch, /pointercancel/);
  assert.match(touch, /pointer: coarse/);
  assert.match(css, /emmo-coarse-pointer/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(sw, /mobile-touch\.js/);
  assert.ok(sw.includes(activeCacheName), "service-worker cache assertions must follow the active cache version");
  assert.match(pkg, /node --check public\/assets\/mobile-touch\.js/);
});
test("HD Arcade, Hidden Object and 2048 use unified pointer gestures", async () => {
  const [hd, hidden, relax] = await Promise.all([
    read("../public/assets/hd-arcade.js"), read("../public/assets/hidden-object-game.js"),
    read("../public/assets/relax-arcade.js")
  ]);
  assert.match(hd, /setPointerCapture/);
  assert.match(hd, /pointercancel/);
  assert.match(hidden, /setPointerCapture/);
  assert.match(hidden, /pointercancel/);
  assert.match(relax, /\.relax-2048/);
  assert.match(relax, /setPointerCapture/);
  assert.match(relax, /pointercancel/);
});
