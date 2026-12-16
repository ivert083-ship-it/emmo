# Emmo Arcade and Character Asset Sources

Checked on 16 December 2026.

## Free 3D girl models used in the Guriya section

- Pink-haired model: Stylized Girl Character, https://mint.gg/free-3d-models/stylized-girl-character, hosted GLB https://cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4.
- Published size 1,640,112 bytes (1.6 MB), 19,914 triangles, one mesh, one material and three textures.
- Red-haired model: Stylized Female Character, https://mint.gg/free-3d-models/stylized-female-character, hosted GLB https://cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50.
- Published size 1.4 MB, 19,162 triangles, one mesh, one material and three textures.
- Both source pages state CC0 1.0 Universal, commercial use allowed and no attribution required. The catalogue does not identify a separate human artist; both are Mint Modeler originals.
- Both supplied GLBs are static models. The app uses Google's model-viewer for touch rotation and zoom. They are not rigged clothing bases; the editable SVG wardrobe remains separate for now.

## Game content and asset references

The game rules and help text are included locally in public/assets/game-guides.js. Current play graphics are drawn with Canvas and short sound effects are synthesised locally, so gameplay does not fetch art/audio every round.

Free sources researched for future original assets:

- Kenney Simple Space: https://kenney-assets.itch.io/simple-space — publisher page lists 40+ sprites and a CC0 1.0 licence. Reference only; this pack is not bundled in the current games.
- Kenney Mobile Controls and other CC0 packs: https://www.nextgenrungames.com/free-assets — check the individual pack licence before import.
- Tyrbo free game assets: https://tyrbo.ai/free-game-assets — catalogue includes CC0 and MIT packs; keep each pack's licence notice.
- Kenney CC0 assets: https://kenney.nl/assets — review pack-level details before use.

## Mobile gameplay changes

- Game screens use a full-viewport play overlay with a close button; native Fullscreen is attempted where supported and a fixed viewport fallback is used for iOS browsers.
- Game canvas/board and controls move into the play layer and are restored when it closes.
- Controls/actions stay in a bottom dock with safe-area padding.
- Snake uses captured pointer swipes, not only touchstart/touchend.
- Ball supports captured pointer drag and held Left/Right buttons.
- Games pause when the app is backgrounded.

## December 16, 2026 — Guriya studio reliability update

- The editable full-body SVG fashion doll is promoted above the optional external GLB viewer. It renders locally and keeps all 39 outfit designs available if a third-party model CDN is blocked.
- The 3D GLB viewer now loads when the Guriya tab opens, with explicit retry buttons for both CC0 models and a fallback CDN.
- The two Mint models are static characters, not rigged clothing mannequins. Do not claim the SVG wardrobe is physically fitted to their meshes.
