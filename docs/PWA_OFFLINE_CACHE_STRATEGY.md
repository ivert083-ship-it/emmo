# EMMO PWA offline cache strategy

The service worker keeps the app shell usable when a connection is unavailable or an optional asset fails during installation.

## Install behavior

- The home documents (`/` and `/index.html`) are required. If either cannot be fetched, installation fails rather than activating a worker that cannot show the app.
- Other shell assets are optional during the install transaction. Each asset is fetched and cached independently with `Promise.allSettled`; a single missing game or studio asset no longer aborts the complete service-worker install.
- Optional assets that fail the initial precache can still be cached on their first successful same-origin visit.

## Request behavior

- Navigation requests are network-first. A successful home response refreshes the cached `/` document; offline navigation falls back to the exact cached request, then `/`, then `/index.html`.
- Same-origin GET assets are cache-first. A cache miss is fetched and stored only when the response is successful.
- API requests and cross-origin requests are intentionally excluded. AI endpoints must not be silently cached, and third-party CDNs remain network dependencies.
- An uncached asset requested while offline receives a controlled HTTP 503 response instead of an uncontrolled browser network error.

## Release validation

`tests/pwa-integrity.test.mjs` verifies service-worker syntax, every declared precache path, required shell policy, independent precache failure handling, navigation fallback, cache-first static assets, and the controlled offline-miss response.

## Known boundary

The Guriya 3D viewer library is currently loaded from external CDNs. This service-worker change does not claim that the 3D viewer works offline; only the locally hosted Guriya Studio shell and its cached local assets are covered. Vendoring the viewer and validating the full 3D model path is a separate release task.
