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

## December 17, 2026 — Guriya 3D animation and mobile studio
- The rigged CC0 Grab3D woman model is the animated default when opening Guriya; the two Mint models remain explicitly identified as static preview models.
- Animation clips are discovered from the loaded GLB instead of assuming one fixed Walk clip. The player supports clip selection, loop/one-shot playback, playback speed, timeline seeking, and smooth animation crossfade.
- Camera presets include front, side, back and fit, plus zoom and fullscreen controls. Mobile layouts use dynamic viewport sizing, large touch targets and safe touch handling.
- Imported GLB/glTF files are checked for actual embedded clips. Static models are never presented as if their limbs can move.
- The Grab3D rig is a 24-bone humanoid with Walk and Run; it does not include individual finger bones. The 3D wardrobe is not yet fitted to this rig.
- Additional CC0 resources: [Quaternius Animated Women Pack](https://quaternius.com/packs/animatedwomen.html) (4 animated female models, FBX/OBJ/Blend) and [EvonX Auto Rigger](https://evonx.ai/tools/auto-rigger) (browser-based humanoid rigging and 12-clip GLB export). These are external resources; no third-party binary pack is silently bundled.


## December 17, 2026 — Articulated Guriya Fashion Studio
- Added a local articulated SVG puppet rig for the full-body fashion avatar. Arms, sleeves, legs, trouser legs and shoes are separated into independently transformable groups.
- Added independent left/right arm and leg sliders, plus Walk, Twirl, Dance, Wave and Arms-up poses. Outfit selection continues to update the worn shirt, sleeves, dupatta, embroidery and split trouser legs.
- The motion module is included in the PWA precache and has a dedicated automated integrity test. Motion controls support reduced-motion preferences and touch-friendly range inputs.
- Important limitation: this articulated wardrobe avatar is the editable 2D/SVG character. The external 3D GLB characters are separate; the Grab3D rig still plays only the animation clips embedded in that GLB. Real skinned 3D Pakistani garment meshes have not yet been fitted to either GLB.



## December 17, 2026 — Mobile Touch Audit and Enhancements
- Audited the app's game, painting, hidden-object, 3D fashion and navigation input paths.
- Added a dependency-free coarse-pointer enhancement layer with pressed feedback, larger touch targets, visible keyboard focus and horizontal mobile navigation.
- Upgraded HD Arcade and Hidden Object canvas input to use pointer capture and pointer-cancel cleanup; changed Relax Arcade 2048 from touch-only handlers to unified Pointer Events, supporting mouse, pen and touch.
- Added the new mobile layer to the PWA precache and bumped the shell cache to v40.
- Reference research: [Hammer.js](https://github.com/hammerjs/hammer.js), [Interact.js](https://github.com/taye/interact.js), [Swiper](https://github.com/nolimits4web/swiper), [touch-support topic](https://github.com/topics/touch-support), and [mobile game joystick patterns](https://github.com/benev-gg/nubs). EMMO's implementation is lightweight native Pointer Events; these projects informed the interaction audit, not bundled dependencies.
- Validation: automated Node tests cover script loading, cache inclusion, syntax-check wiring and pointer-capture behavior. Physical Android/iOS device testing remains a separate verification step.


## December 17, 2026 — Full Mobile Gameplay Pass
- Added `public/assets/gameplay-mobile.js`, a shared fullscreen session manager that requests native Fullscreen API, attempts landscape orientation lock on mobile, unlocks on exit, and falls back to a fixed full-viewport session when browser fullscreen is unavailable.
- Integrated the shared manager into Snake, Tic-Tac-Toe, Ball Bounce, Hidden Treasures and Memory Garden's common arcade overlay; HD Arcade; all Relax Arcade mini-games; and Brain & Reflex Challenge.
- Added visible fullscreen controls to the shared arcade header, HD Arcade, Relax Arcade, Brain & Reflex Challenge, and the standalone bundled 2048 page.
- Improved held HD Arcade touch controls with pointer capture and cancellation cleanup; added cancel handling to Zen Doodle drawing.
- Refined short-landscape layouts, safe-area padding and game-stage sizing. Standalone 2048 remains on its original 280px mobile tile geometry so its legacy animated tile coordinates do not drift.
- PWA cache bumped to `emmo-family-world-v42`; shared gameplay manager included in offline shell.
- Validation: GitHub Actions syntax and automated tests are the acceptance gate. Real-device Android/iOS fullscreen and orientation-lock behavior depends on browser support and still needs physical device verification.


## December 17, 2026 — Rigged 3D outfit import workflow
- Added a guided link to Grab3D Character Mixer, which offers modular character parts (including tops, bottoms and shoes) and exports one rigged GLB with its own skeleton and animation clips.
- Clarified that importing such a character replaces the currently selected model; it does not transfer clothing onto the existing 24-bone Grab3D woman rig. The Character Mixer uses a different 19-bone skeleton.
- Improved imported GLB status text to report embedded animation clip count and explain that garments only follow motion when skinned/weighted to that GLB's skeleton.
- Current 10,240+ editable Pakistani-inspired wardrobe remains on the 2D SVG fashion avatar. Custom shalwar kameez, dupatta and bridal 3D garments skinned to the existing 24-bone woman model are not yet implemented; this requires Blender garment fitting, weight painting and export.


## December 21, 2026 — Hidden Game Vault and Guriya Look Presets

### New local game rooms
- Added six original mini-games to public/assets/secret-arcade.js: Bubble Pop, Memory Garden, Color Dash, Star Catcher, Treasure Vault and Magic Pattern.
- The first three rooms are available immediately. Star Catcher unlocks after one win, Treasure Vault after three wins, and Magic Pattern after five wins.
- The games use Canvas/DOM, native Pointer Events and locally generated visuals. No third-party game embeds, remote art or external audio are loaded.
- Wins, stars, plays and best scores are stored in localStorage. The vault module is loaded from the local app and included in the service-worker shell cache.
- Level progression: Bubble Pop increases speed every 10 bubbles; Star Catcher increases falling speed every five catches; Color Dash tightens colour similarity every five correct taps; Memory Garden and Treasure Vault each contain three sequential maps; Magic Pattern contains eight sequence levels.
- Mobile layouts use large touch targets, pointer input, safe-area spacing and a viewport-sized game modal. Backgrounding the app closes the mini-game to avoid runaway animation loops.

### Guriya Look Preset Atelier
- Added local save/apply/delete for up to 12 material-colour presets on the currently loaded Guriya 3D model.
- Presets are matched by exact material names and only update exposed PBR base-colour factors. Random palette and restore-to-load-colours controls are included.
- This is a material appearance tool only. It does not create garments, add missing mesh parts, transfer skin weights, or claim a fitted Pakistani outfit.

### External technology and asset research
- Phaser 4 is a mature MIT-licensed HTML5 game framework with 2,762 examples and complete game examples. It is a good candidate for a future dedicated arcade engine, but this update keeps the current app dependency-free to protect first-load size. Reference: https://www.phaser.io/oss/examples and https://github.com/phaserjs/phaser.
- Phaser's official documentation describes browser/mobile input and framework support. Reference: https://www.phaser.io/oss/docs.
- three.js documentation recommends glTF for runtime delivery and describes skinned animation support; it remains appropriate for the 3D Guriya viewer rather than replacing the 2D mini-game engine. References: https://threejs.org/manual/pages/faq.html and https://threejs.org/manual/pages/animation-system.html.
- Kenney's CC0 collection is a large source of reusable game assets. The All-in-1 bundle is a paid 546 MB download; it was not downloaded or bundled in this change. Check individual pack licences before adding any asset. Reference: https://kenney.itch.io/kenney-game-assets.
- No external source game code or third-party artwork was copied into the new mini-games; all game visuals in this release are generated at runtime.

### Validation boundaries
- Automated tests verify module registration, local persistence, unlock gates, service-worker precache and material-only Guriya preset boundaries.
- Actual Android/iOS device testing, browser fullscreen/orientation behavior and visual review on physical devices still need separate QA.


## User-uploaded Guriya texture pack review

- Inspected index(1).html in full: the document contains **60 embedded SVG swatches across 6 categories**, not 500+ separate 3D outfits. It has no GLB/GLTF/FBX garment meshes, no rig, no sewing patterns and no wearable clothing geometry.
- Added 18 relevant vector swatches from the Royal Fantasy Velvet/Silk and Modern Streetwear categories to public/assets/guriya/fabric-textures/.
- The Guriya studio now displays these swatches as a mobile-friendly fabric library. A swatch is applied only when the selected material already exposes a baseColorTexture slot; the model needs valid UVs. If not, the UI disables the swatches rather than applying a misleading whole-character texture.
- Makeup controls now support blush, eyes, lips and skin tint when the loaded model exposes separately named matching materials. Face close-up camera is tighter, and makeup colours persist locally per model.
- These changes do not turn a static fully dressed reference model into a separate wearable suit. Real clothing changes still require individual garment meshes fitted and skinned to the same canonical Guriya armature.
