import { CACHE_NAME } from "./helpers/cache-name.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

const localRuntime = "/assets/vendor/model-viewer/model-viewer.min.js";

test("Guriya pages load model-viewer from the same-origin vendored bundle", async () => {
  const studio = await readFile(new URL("../public/assets/guriya-studio.js", import.meta.url), "utf8");
  const hdStudio = await readFile(new URL("../public/assets/guriya/hd-studio.js", import.meta.url), "utf8");
  assert.ok(studio.includes(localRuntime));
  assert.ok(hdStudio.includes(localRuntime));
  assert.doesNotMatch(studio, /cdn\.jsdelivr\.net\/npm\/@google\/model-viewer|unpkg\.com\/@google\/model-viewer/);
  assert.doesNotMatch(hdStudio, /cdn\.jsdelivr\.net\/npm\/@google\/model-viewer|unpkg\.com\/@google\/model-viewer/);
});

test("service worker precaches the same-origin model-viewer runtime under a new cache version", async () => {
  const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes(CACHE_NAME));
  assert.match(CACHE_NAME, /local-model-viewer-fonts/);
  assert.ok(sw.includes(localRuntime));
});

test("vendored model-viewer bundle and license are present", async () => {
  const bundle = new URL("../public/assets/vendor/model-viewer/model-viewer.min.js", import.meta.url);
  const license = new URL("../public/assets/vendor/model-viewer/LICENSE", import.meta.url);
  const vendor = new URL("../public/assets/vendor/model-viewer/VENDOR.md", import.meta.url);
  const info = await stat(bundle);
  assert.ok(info.size > 100_000);
  assert.ok((await stat(license)).size > 500);
  assert.match(await readFile(vendor, "utf8"), /@google\/model-viewer/);
  assert.match(await readFile(vendor, "utf8"), /4\.4\.0/);
});

test("Google Fonts are replaced with self-hosted font stylesheets", async () => {
  const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  for (const family of ["amiri", "fredoka", "outfit", "plus-jakarta-sans"]) {
    assert.ok(html.includes(`/assets/vendor/fonts/${family}/index.css`));
    assert.ok(sw.includes(`/assets/vendor/fonts/${family}/index.css`));
  }
});

test("vendored font CSS and font files are present", async () => {
  for (const family of ["amiri", "fredoka", "outfit", "plus-jakarta-sans"]) {
    const css = new URL(`../public/assets/vendor/fonts/${family}/index.css`, import.meta.url);
    const files = new URL(`../public/assets/vendor/fonts/${family}/files`, import.meta.url);
    const license = new URL(`../public/assets/vendor/fonts/${family}/LICENSE`, import.meta.url);
    assert.ok((await stat(css)).size > 100);
    assert.ok((await stat(files)).isDirectory());
    assert.ok((await stat(license)).size > 500);
  }
});
