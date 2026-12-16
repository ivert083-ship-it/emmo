const CACHE_NAME = "emmo-family-world-v27";
const SHELL = [
  "/",
  "/index.html",
  "/assets/styles.css",
  "/assets/gallery-data.js",
  "/assets/skills.js",
  "/assets/response-library.js",
  "/assets/islamic-companion.js",
  "/assets/painting-studio.js",
  "/assets/love-world.js",
  "/assets/game-packs/snake-pack.js",
  "/assets/game-packs/ttt-pack.js",
  "/assets/game-packs/ball-pack.js",
  "/assets/game-packs/memory-pack.js",
  "/assets/memory-game.js",
  "/assets/game-guides.js",
  "/assets/hidden-object-game.js",
  "/assets/doll-models.js",
  "/assets/mini-games.js",
  "/assets/relax-arcade.js",
  "/assets/fashion-doll.js",
  "/assets/app.js",
  "/assets/app-tools.js",
  "/manifest.webmanifest",
  "/assets/favicon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match("/index.html"))));
});
