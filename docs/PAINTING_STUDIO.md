# Painting Studio

**Current implementation:** layered 1600 × 1000 canvas, pointer-driven drawing, per-layer edit/history, browser-local persistence and PNG export. This document describes the code currently on `testing`; older branch notes about the pre-layer canvas are not a specification for this build.

## Current architecture

- `public/index.html` supplies the toolbar, brush settings, palette, canvas, layer panel and PNG export controls.
- `public/assets/painting-studio.js` handles pointer/touch/pen drawing, brushes, shapes, fill, eyedropper, text, image import, zoom, layer-panel actions, undo/redo and export.
- `public/assets/painting-layer-engine.mjs` owns independent transparent layers, ordering, visibility, opacity, duplicate/delete, per-layer undo/redo, composite rendering, PNG data persistence and migration from the previous single-canvas local-storage key.
- `public/sw.js` precaches both drawing modules for same-origin offline use after the app shell has installed.
- The current UI changes the actual 2D canvas artwork; it is separate from Guriya's 3D materials/face pipeline.

## Initialization and responsive input

The app starts on the Home section, so the painting module now waits until the Painting Studio tab is opened before initializing the hidden canvas. Initialization is idempotent; repeated navigation does not register duplicate pointer or toolbar handlers. The canvas remains at its intrinsic 1600 × 1000 resolution and maps pointer coordinates from its current `getBoundingClientRect()`, allowing CSS scaling on smaller screens. `touch-action: none` keeps drawing gestures on the canvas rather than scrolling the page.

## Persistence, history and export

Each layer maintains its own undo and redo stacks. Add, select, duplicate, reorder, hide, opacity and delete actions are available in the layer panel; the last remaining layer cannot be deleted. The layer engine stores serialized PNG data and layer metadata in localStorage and migrates the previous single-canvas save when the new format is absent. Storage quota/decoding failures are surfaced through the app's toast path. PNG export composites the visible canvas into a downloaded PNG; transparent export is an explicit user setting.

The history implementation currently captures canvas image data for edits. The older experimental tile-history implementation in a legacy branch is not part of this layered engine and was not copied because its test/script pair removes the current layer system. Large canvases and lengthy histories can still consume memory; this is a known optimization target, not a claim of constant-time history.

## Regression coverage

- `tests/painting-layer-engine.test.mjs` tests layer CRUD/order/visibility/opacity, per-layer undo/redo, persistence/restore, legacy migration and service-worker integration.
- `tests/painting-studio-integration.test.mjs` verifies the real markup/module wiring, one canvas CSS rule, lazy initialization and service-worker precache declarations.
- `tests/e2e/release-smoke.release.spec.mjs` opens every main-menu section at desktop and 390 × 844, checks offline reload, then draws a real mouse stroke, verifies nontransparent pixels, undo/redo, layer add/duplicate and PNG download in both browser projects. The test saves before/after screenshots and belongs to the browser release artifact.

## Boundaries

Painting Studio stores art in this browser's local storage. It is not cloud backup. Clearing browser storage or exceeding its quota can affect saved work. Guriya makeup/3D garment state is not linked to the Painting Studio canvas.
