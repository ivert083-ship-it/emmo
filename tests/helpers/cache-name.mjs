import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

/** Read the active service-worker cache name instead of pinning a version in tests. */
export async function readCacheName() {
  const sw = await readFile(new URL("../../public/sw.js", import.meta.url), "utf8");
  const match = sw.match(/^const CACHE_NAME = ["']([^"']+)["'];/m);
  assert.ok(match, "service worker must declare CACHE_NAME");
  return match[1];
}
