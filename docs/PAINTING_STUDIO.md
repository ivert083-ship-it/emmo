# Painting Studio repair

## Static findings

- The live page contains `#emmoPaintCanvas` inside `#emmoPaintBoard`; there is no `#emmoPaintCanvasWrap` element. The previous acrylic-host CSS targeted that nonexistent wrapper.
- The canvas had two competing `#emmoPaintCanvas` rules (white and transparent backgrounds). Neither background declaration alone prevents drawing, but duplicate rules made the visual surface ambiguous.
- The drawing script initialized on `DOMContentLoaded` even though the Painting Studio tab starts hidden. It did not explicitly re-check the canvas layout when the tab first became visible.
- Freehand `pointerdown` synchronously read the entire 1600 × 1000 canvas with `getImageData`. That is unnecessary readback work at the start of every stroke and can cause severe input latency on phones.
- The old canvas context requested `willReadFrequently: true` despite the primary workload being drawing, not frequent readback.
- The service-worker shell already precached the script, so an old cached script could survive until the cache name changed.

## Changes

- Initialize idempotently and call the initializer when `paintingStudioTab` is activated. A `ResizeObserver` watches the canvas and its real wrapper.
- Keep one canvas CSS rule, with explicit pointer events and `touch-action: none`; remove selectors for the nonexistent wrapper.
- Keep the canvas coordinate conversion based on its live bounding rectangle and intrinsic 1600 × 1000 dimensions, so CSS scaling and zoom do not change pointer mapping.
- Freehand history now captures only 128 × 128 dirty tiles touched by the stroke, rather than reading the entire canvas on pointerdown. Undo and redo restore those tiles. Full snapshots remain for shape previews, fill, text, import and clear operations.
- Add offline stamp shapes, mirror drawing, code-drawn colouring outlines and background choices.
- Remove the unused, unintegrated vendor acrylic engine instead of shipping an extra 139 KB script that the page did not use.
- Bump the service-worker cache to `emmo-family-world-v71-paint-studio-fix`.

## Browser verification

`tests/painting-studio.playwright.test.mjs` opens the actual app at desktop and 390 × 844 mobile sizes. It records the canvas bounding box, backing-store dimensions, computed styles, the element at the canvas centre, browser console/page errors and before/after screenshots for each drawing tool. It asserts pixel changes, exact undo/redo restoration, non-empty PNG export, and touch-emulated drawing.

CI uploads screenshots under the artifact name `painting-studio-browser-evidence`. No browser run output is included in this document until CI has executed successfully. The static findings above are confirmed from source; the live-site runtime root cause must be stated from the Playwright diagnostics, not guessed from CSS alone.
