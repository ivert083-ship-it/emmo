import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const serviceWorker = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const match = serviceWorker.match(/^const CACHE_NAME = ["']([^"']+)["'];/m);
assert.ok(match, "service worker must declare CACHE_NAME");

/** The active cache name, read from the service worker at test startup. */
export const CACHE_NAME = match[1];

/** Async compatibility helper for tests that already await cache metadata. */
export async function readCacheName() {
  return CACHE_NAME;
}
