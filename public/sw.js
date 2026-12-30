const CACHE_NAME = "emmo-family-world-v79-guriya-offline-and-outfits";
const SHELL = [
  "/",
  "/index.html",
  "/assets/styles.css",
  "/assets/guriya-house.css",
  "/assets/guriya-house-loader.js",
  "/assets/guriya-3d-wardrobe.bundle.js",
  "/assets/vendor/fonts/amiri/index.css",
  "/assets/vendor/fonts/amiri/files/amiri-arabic-400-normal.woff2",
  "/assets/vendor/fonts/amiri/files/amiri-latin-400-normal.woff2",
  "/assets/vendor/fonts/amiri/files/amiri-latin-ext-400-normal.woff2",
  "/assets/vendor/fonts/fredoka/index.css",
  "/assets/vendor/fonts/fredoka/files/fredoka-latin-wght-normal.woff2",
  "/assets/vendor/fonts/fredoka/files/fredoka-latin-ext-wght-normal.woff2",
  "/assets/vendor/fonts/outfit/index.css",
  "/assets/vendor/fonts/outfit/files/outfit-latin-wght-normal.woff2",
  "/assets/vendor/fonts/outfit/files/outfit-latin-ext-wght-normal.woff2",
  "/assets/vendor/fonts/plus-jakarta-sans/index.css",
  "/assets/vendor/fonts/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  "/assets/vendor/fonts/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2",
  "/assets/gallery-data.js",
  "/assets/skills.js",
  "/assets/response-library.js",
  "/assets/islamic-companion.js",
  "/assets/painting-studio.js",
  "/assets/painting-layer-engine.mjs",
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
  "/assets/guriya-look-builder.js",
  "/assets/offline-responses.js",
  "/assets/talk-vault-data.js",
  "/assets/chat-enhancements.js",
  "/assets/my-corner.js",
  "/assets/deen-companion.js",
  "/assets/groups-navigation.js",
  "/assets/games-art.js",
  "/assets/gentle-rewards.js",
  "/assets/daily-card.js",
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

const REQUIRED_SHELL = new Set(["/", "/index.html"]);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await Promise.allSettled(SHELL.map(async path => {
      const response = await fetch(path, { cache: "reload" });
      if (!response.ok) throw new Error(`Precache failed (${response.status}): ${path}`);
      await cache.put(path, response);
    }));
    const requiredFailures = results
      .map((result, index) => ({ result, path: SHELL[index] }))
      .filter(({ result, path }) => result.status === "rejected" && REQUIRED_SHELL.has(path));
    if (requiredFailures.length) {
      throw new Error("Required offline app shell could not be cached: " + requiredFailures.map(item => item.path).join(", "));
    }
    const optionalFailures = results.filter(result => result.status === "rejected").length;
    if (optionalFailures) console.warn(`EMMO offline cache: ${optionalFailures} optional assets will be cached on first visit.`);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key !== CACHE_NAME && key !== "emmo-guriya-models-v1" && key !== "emmo-guriya-models-v2")
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put("/", response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request)) || (await caches.match("/")) || (await caches.match("/index.html"));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return new Response("This EMMO resource is not available offline yet.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
  })());
});
