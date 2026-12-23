import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const serviceWorker = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const match = serviceWorker.match(/^const CACHE_NAME = ["']([^"']+)["'];/m);
assert.ok(match, "service worker must declare CACHE_NAME");

/** Active service-worker cache name, read from public/sw.js at test startup. */
export const CACHE_NAME = match[1];

export async function readCacheName() {
  return CACHE_NAME;
}
