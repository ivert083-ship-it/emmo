import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("six additional offline arcade rooms are wired, responsive and locally persisted", async () => {
  const [arcade, html, sw, pkg, cacheName] = await Promise.all([
    read("../public/assets/secret-arcade.js"),
    read("../public/index.html"),
    read("../public/sw.js"),
    read("../package.json"),
    readCacheName(read)
  ]);
  for (const id of ["bubble", "memory", "color", "stars", "treasure", "pattern"]) {
    assert.ok(arcade.includes('id:"' + id + '"'), "missing game " + id);
    assert.ok(arcade.includes('if(id==="' + id + '")'), "missing game launcher " + id);
  }
  for (const token of ["pointerdown", "pointermove", "localStorage", "visibilitychange", "requestAnimationFrame", "touch-action:none", "min-height:48px"]) {
    assert.ok(arcade.includes(token), "Missing mobile/offline behavior: " + token);
  }
  assert.ok(arcade.includes("unlock:1") && arcade.includes("unlock:3") && arcade.includes("unlock:5"));
  assert.ok(html.includes('/assets/secret-arcade.js'));
  assert.ok(sw.includes('/assets/secret-arcade.js'));
  assert.ok(sw.includes(cacheName));
  assert.ok(pkg.includes("node --check public/assets/secret-arcade.js"));
});

test("external game player offers fullscreen and landscape orientation with touch-sized controls", async () => {
  const [hub, css] = await Promise.all([
    read("../public/assets/open-games.js"),
    read("../public/assets/styles.css")
  ]);
  assert.ok(hub.includes("fullscreenOfflineGame"));
  assert.ok(hub.includes("requestFullscreen"));
  assert.ok(hub.includes("orientation?.lock"));
  assert.ok(hub.includes("allowfullscreen"));
  assert.ok(css.includes("offline-game-player-expanded"));
  assert.ok(css.includes("safe-area-inset-bottom"));
  assert.ok(css.includes("min-height:48px"));
});

test("Netlify publish folder has PWA-aware caching rules without stale service workers", async () => {
  const headers = await read("../public/_headers");
  assert.ok(headers.includes("/sw.js") && headers.includes("max-age=0, must-revalidate"));
  assert.ok(headers.includes("/manifest.webmanifest") && headers.includes("max-age=0, must-revalidate"));
  assert.ok(headers.includes("/free-games/*") && headers.includes("stale-while-revalidate=86400"));
});
