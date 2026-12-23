const CACHE_NAME = "emmo-family-world-v63-local-model-viewer-fonts-r1";
const SHELL = [
  "/",
  "/index.html",
  "/assets/styles.css",
  "/assets/gallery-data.js",
  "/assets/skills.js",
  "/assets/response-library.js",
  "/assets/islamic-companion.js",
  "/assets/painting-studio.js",
  "/assets/open-games.js",
  "/assets/love-world.js",
  "/assets/story-world.js",
  "/assets/dil-ki-kahaniyan.js",
  "/Dil-Ki-Kahaniyan-Jild-2.pdf",
  "/Dil-Ki-Kahaniyan-Kitaab-Poori.pdf",
  "/assets/game-packs/snake-pack.js",
  "/assets/game-packs/ttt-pack.js",
  "/assets/game-packs/ball-pack.js",
  "/assets/game-packs/memory-pack.js",
  "/assets/memory-game.js",
  "/assets/game-guides.js",
  "/assets/hidden-object-game.js",
  "/assets/mini-games.js",
  "/assets/arcade-career.js",
  "/assets/secret-arcade.js",
  "/assets/hd-arcade.js",
  "/assets/relax-arcade.js",
  "/assets/challenge-arcade.js",
  "/assets/mobile-touch.js",
  "/assets/gameplay-mobile.js",
  "/guriya-hd-studio.html",
  "/assets/guriya/hd-data.js",
  "/assets/guriya/hd-svg.js",
  "/assets/guriya/hd-wardrobe.js",
  "/assets/guriya/hd-motion.js",
  "/assets/guriya/hd-house.js",
  "/assets/guriya/hd-studio.js",
  "/assets/guriya-studio.js",
  "/assets/vendor/model-viewer/model-viewer.min.js",
  "/assets/vendor/fonts/amiri/index.css",
  "/assets/vendor/fonts/fredoka/index.css",
  "/assets/vendor/fonts/outfit/index.css",
  "/assets/vendor/fonts/plus-jakarta-sans/index.css",
  "/assets/guriya-look-builder.js",
  "/assets/offline-responses.js",
  "/assets/app.js",
  "/assets/app-tools.js",
  "/manifest.webmanifest",
  "/assets/favicon.svg",
  "/free-games/extra/snake.html",
  "/free-games/extra/tetris.html",
  "/free-games/extra/bubble-shooter.html",
  "/free-games/extra/doodle-jump.html",
  "/free-games/extra/pac-man.html",
  "/free-games/extra/frogger.html",
  "/free-games/extra/asteroids.html",
  "/free-games/extra/breakout.html",
  "/free-games/extra/maze.html",
  "/free-games/extra/flappy-bird.html",
  "/free-games/extra/space-invaders.html",
  "/free-games/extra/whack-a-mole.html",
  "/free-games/extra/sfx.js",
  "/free-games/2048/index.html",
  "/free-games/2048/style/main.css",
  "/free-games/2048/js/bind_polyfill.js",
  "/free-games/2048/js/classlist_polyfill.js",
  "/free-games/2048/js/animframe_polyfill.js",
  "/free-games/2048/js/keyboard_input_manager.js",
  "/free-games/2048/js/local_storage_manager.js",
  "/free-games/2048/js/game_manager.js",
  "/free-games/2048/js/application.js",
  "/free-games/2048/js/html_actuator.js",
  "/free-games/2048/js/grid.js",
  "/free-games/2048/js/tile.js"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME && key !== "emmo-guriya-models-v1" && key !== "emmo-guriya-models-v2").map(key => caches.delete(key)))));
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
