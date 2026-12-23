import assert from "node:assert/strict";

/** Read the active service-worker cache name instead of pinning a version in tests. */
export async function readCacheName(read) {
  const sw = await read("../public/sw.js");
  const match = sw.match(/^const CACHE_NAME = ["']([^"']+)["'];/m);
  assert.ok(match, "service worker must declare CACHE_NAME");
  return match[1];
}
