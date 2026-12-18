# Guriya single-avatar wardrobe and beauty builder

## Interaction model
The studio now prioritizes one currently loaded avatar in the existing `guriyaLookViewer`. Outfit categories operate on that same viewer rather than adding another full-body model. Users can choose Suit/Kameez, Shalwar/Trouser, Dupatta, modest base layer, Jewellery/Accessories, Shoes, Hair and Makeup/Face, then apply palette colors to matching named PBR materials.

## Important geometry boundary
The builder only edits material surfaces exposed by the currently loaded GLB. It does not create separate kameez, shalwar, dupatta, underwear/base-layer, jewellery or shoe geometry. If a GLB has merged/unnamed materials or lacks a layer, the matching slot reports that no separate surface exists. No fitted wearable, garment skinning or canonical Guriya rig compatibility is claimed.

## Face / makeup
Face close-up calculates a camera target from the loaded model bounds. Face tint is a base-color material preview only; it is not a real makeup texture, lipstick, eyeshadow or face-mesh edit. A dedicated makeup texture workflow remains a future asset task.

## Same-avatar state
Changing a slot or color never changes the model URL or replaces the character. Reset restores the selected material's original PBR base color for the current session. The optional external reference gallery is collapsed by default so the primary workflow remains the single avatar.

## Release requirements still open
- Identify and verify the original Guriya body and exact skeleton.
- Create independent modest underlayer and outer garment meshes from licensed source geometry.
- Fit and weight-paint every wearable to the canonical skeleton.
- Test Idle, Walk, Run, Dance and Twirl, with front/back/left/right clipping review.
- Produce optimized GLBs and verify actual browser/mobile behavior.
