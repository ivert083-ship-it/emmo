# Guriya Studio — Major Functional Update (21 December 2026)

## Delivered in this update

### Couture composer
The HD studio now supports mix-and-match outfit construction on its illustrated Guriya stage. A chosen look can be adjusted independently by top silhouette, lower silhouette, sleeve cut, dupatta drape and embroidery treatment. Four separately adjustable colour channels are provided: kameez/top, shalwar/lower, dupatta and embroidery/border. Choices are saved with the current local look, and the random couture action creates a new combination. The original suit preset can be restored with one action.

Supported silhouette options include straight kameez, kurta, Anarkali, Pishwas, frock, blouse, Angarkha and abaya; lower options include shalwar, trousers, churidar, gharara, sharara and lehenga. Rendered changes use the HD studio's existing SVG garment renderer.

### Makeup application actions
The vanity adds animated lipstick, blush-brush and eye-shadow-brush gestures. The current selected makeup colour is passed to the motion layer. The stage has a dedicated tool overlay layer, so an action does not replace or damage the body, face, hair, clothing or jewellery layers. The 3D brush and lipstick GLB previews remain lazy-loaded only when opened.

### Rigged 3D animation controls
The 3D rig test adds:
- playback speeds from 0.5× to 2×, stored on the device;
- Loop, Play once and Ping-pong modes;
- a timeline scrubber using the selected clip duration;
- Restart clip;
- preset Idle, Walk, Run and Dance controls using the selected playback settings.

The controls use the public `<model-viewer>` animation API. Its documentation exposes `availableAnimations`, `currentTime`, `timeScale`, `duration`, `play()` and `pause()`; the animation example documents playback speed. Sources:
- https://modelviewer.dev/docs/
- https://modelviewer.dev/examples/animation/
- https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/features/animation.ts

### Asset research additions
Two candidates have been added to the wardrobe research manifest; neither has been copied into runtime assets or treated as a verified fitted garment.

1. **Grab3D — Woman Base Mesh**: publisher page lists a CC0 base character and a separate rigged Walk/Run version, with high-detail and lighter quality options. It is a clothed female base-character reference, not a Pakistani garment. Candidate record: `grab3d-woman-base-rigged-cc0`.
   - https://grab3d.com/models/characters/woman-base-character/

2. **Sketchfab — Female Cloth**: publisher describes a female clothing/armour model and the page lists a Creative Commons Attribution licence. Exact licence version, attribution requirements, downloaded file structure, rig and weights still need inspection. Candidate record: `sketchfab-female-cloth-ccby`.
   - https://sketchfab.com/3d-models/female-cloth-b884e723ab674d6ebb9b29e544789297

The Three.js glTF documentation confirms GLB/glTF can carry meshes, materials, skins, morph targets and animation clips, and its animation system supports skinned-bone animation. This remains the preferred interchange path for any additional independently-authored 3D assets:
- https://threejs.org/manual/pages/loading-3d-models.html
- https://threejs.org/docs/pages/GLTFLoader.html
- https://threejs.org/manual/pages/animation-system.html

## Quality checks added

New tests cover the couture composer, separate colour controls, makeup tool action hooks, tool overlay layer, research-manifest metadata, animation speed, clip seeking, restart and playback modes. Both GitHub validation workflows run on these changes.

## Runtime and licensing discipline

- External candidates stay research-only until the actual model file, source licence and any attribution obligations are verified.
- No external model is added to the app's startup payload.
- The existing 3D preview assets remain lazy-loaded; the cache is already bounded by the project's 100 MB / 32-entry policy.
- The new tailoring composer is a fast SVG design layer. The makeup tool gestures are rendered on the SVG stage; they are not represented as a fully 3D hand-held prop simulation.
- The animation speed and scrub controls operate on loaded GLB animation clips, not on the independent 2D design stage.



### Timeline playback sync and app refresh

The animation slider now tracks the active clip while it is playing using a requestAnimationFrame loop. It reads the selected model-viewer's currentTime and duration, updates the percentage output, and cancels the frame loop when playback pauses or the one-shot animation finishes. The page also stops the animation UI frame loop on pagehide.

The service worker shell version is now `emmo-family-world-v59`, ensuring the modified studio scripts and pages are fetched under the new cache generation rather than continuing to use a previously cached shell. The existing 100 MB / 32-entry optional model cache remains separate.

### Further asset research checked 21 December 2026

The research manifest now includes:
- **Grab3D Woman Base Mesh** — source listing offers a static choice and a separate rigged Walk/Run option, CC0, high-detail 305,702 triangles / 4K and light 152,851 triangles / 1K variants. Treat the downloaded rigged variant as unverified until its own GLB and skeleton have been inspected.
- **Sketchfab Shalwar Kameez scan** — a photogrammetry scan described as a typical Pakistani dress; publisher listing reports 55.9k triangles. Redistribution licence is not asserted from the available listing excerpt.
- **Sketchfab Punjabi Traditional Cloth** — publisher page describes two polycount versions, an included Mixamo rig, 8K PBR textures and multiple file formats. Licence and actual downloadable bytes must be confirmed before use.
- **Mint Stylized Female Base Mesh** — 1.2 MB, 19,254-triangle static GLB, one mesh, 3 textures, CC0 1.0. This is a proportion/topology reference only, not a rigged model or clothing asset.

Source pages:
- https://grab3d.com/models/characters/woman-base-character/
- https://sketchfab.com/3d-models/shalwar-kameez-7bb79397467c46ddb2180a98191f88ed
- https://sketchfab.com/3d-models/punjabi-a-traditional-cloth-for-men-ee6d72e74761486ea8feabe4540d7d04
- https://mint.gg/free-3d-models/stylized-female-base-mesh

