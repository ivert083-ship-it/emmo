/* EMMO PWA worker — critical shell first, optional features best-effort, bounded runtime cache. */
const CACHE_NAME = "emmo-family-world-v62-fast-shell";
const MODEL_CACHES = new Set(["emmo-guriya-models-v1", "emmo-guriya-models-v2"]);
const CORE_SHELL = [
  "/", "/index.html", "/assets/styles.css", "/manifest.webmanifest", "/assets/favicon.svg",
  "/assets/gallery-data.js", "/assets/skills.js", "/assets/response-library.js",
  "/assets/islamic-companion.js", "/assets/painting-studio.js", "/assets/open-games.js",
  "/assets/love-world.js", "/assets/story-world.js", "/assets/dil-ki-kahaniyan.js"
];
const OPTIONAL_SHELL = [
  "/assets/game-packs/snake-pack.js", "/assets/game-packs/ttt-pack.js",
  "/assets/game-packs/ball-pack.js", "/assets/game-packs/memory-pack.js",
  "/assets/memory-game.js", "/assets/game-guides.js", "/assets/hidden-object-game.js",
  "/assets/mini-games.js", "/assets/arcade-career.js", "/assets/secret-arcade.js",
  "/assets/hd-arcade.js", "/assets/relax-arcade.js", "/assets/challenge-arcade.js",
  "/assets/mobile-touch.js", "/assets/gameplay-mobile.js", "/assets/guriya-studio.js",
  "/assets/guriya-look-builder.js", "/assets/offline-responses.js", "/assets/app.js",
  "/assets/app-tools.js", "/guriya-hd-studio.html", "/assets/guriya/hd-data.js",
  "/assets/guriya/hd-svg.js", "/assets/guriya/hd-wardrobe.js",
  "/assets/guriya/hd-motion.js", "/assets/guriya/hd-house.js", "/assets/guriya/hd-studio.js"
];
const CACHE_PATHS = [...CORE_SHELL, ...OPTIONAL_SHELL];
const MAX_RUNTIME_ENTRIES = 90;
const isApiPath = path => path === "/api" || path.startsWith("/api/");

async function trimRuntimeCache(cache) {
  const keys = await cache.keys();
  const protectedUrls = new Set(CACHE_PATHS.map(path => new URL(path, self.location.origin).href));
  const removable = keys.filter(request => !protectedUrls.has(request.url));
  const excess = keys.length - MAX_RUNTIME_ENTRIES;
  for (const request of removable.slice(0, Math.max(0, excess))) await cache.delete(request);
}
async function storeResponse(cache, request, response) {
  if (!response || !response.ok || response.type === "opaque" || request.headers.has("range")) return;
  const control = response.headers.get("cache-control") || "";
  if (/no-store|private/i.test(control)) return;
  try {
    await cache.put(request, response.clone());
    await trimRuntimeCache(cache);
  } catch (_) { /* Storage quota or private browsing: network still works. */ }
}
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Only the small critical app shell can fail the install.
    await cache.addAll(CORE_SHELL);
    await Promise.allSettled(OPTIONAL_SHELL.map(path => cache.add(path)));
    self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME && !MODEL_CACHES.has(key)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || isApiPath(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === "navigate") {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) await storeResponse(cache, request, fresh);
        return fresh;
      } catch (_) {
        return await cache.match(request) || await cache.match("/index.html") || Response.error();
      }
    }
    const cached = await cache.match(request);
    const refresh = fetch(request).then(async response => {
      await storeResponse(cache, request, response);
      return response;
    });
    if (cached) {
      event.waitUntil(refresh.catch(() => undefined));
      return cached;
    }
    try { return await refresh; }
    catch (_) { return await cache.match(request) || Response.error(); }
  })());
});
