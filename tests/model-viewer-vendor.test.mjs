import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { readCacheName } from "./helpers/cache-name.mjs";

const localRuntime = "/assets/vendor/model-viewer/model-viewer.min.js";

test("Guriya studios load the same-origin model-viewer bundle", async () => {
  const studio = await readFile(new URL("../public/assets/guriya-studio.js", import.meta.url), "utf8");
  const hdStudio = await readFile(new URL("../public/assets/guriya/hd-studio.js", import.meta.url), "utf8");
  assert.ok(studio.includes(localRuntime));
  assert.ok(hdStudio.includes(localRuntime));
  assert.doesNotMatch(studio, /cdn\.jsdelivr\.net\/npm\/@google\/model-viewer|unpkg\.com\/@google\/model-viewer/);
  assert.doesNotMatch(hdStudio, /cdn\.jsdelivr\.net\/npm\/@google\/model-viewer|unpkg\.com\/@google\/model-viewer/);
});

test("service worker precaches the local 3D viewer runtime", async () => {
  const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes(await readCacheName()));
  assert.ok(sw.includes(localRuntime));
});

test("vendored model-viewer bundle is present and non-empty", async () => {
  const bundle = new URL("../public/assets/vendor/model-viewer/model-viewer.min.js", import.meta.url);
  assert.ok((await stat(bundle)).size > 100_000);
  assert.match(await readFile(bundle, "utf8"), /model-viewer/);
});
