# Guriya 3D fitting pipeline

## Current verified baseline

- The uploaded `woman-base-character.blend` / GLB is a static mesh and is not the canonical rig.
- The repository's Quaternius CC0 models share a 62-bone rig and embedded clips, but they are complete alternate characters, not separate Pakistani wearables for Guriya.
- `female-adult-12.glb` is a separate 80-joint research rig with no animation clips. It is not canonical Guriya.
- Do not mix these skeletons or relabel a complete dressed character as a fitted garment.

## Blender garment fitting tool

`tools/blender/fit_skinned_garment.py` is a fail-closed first fitting stage. It requires an explicitly named armature and body mesh in the avatar scene, imports one independent garment mesh, transfers vertex-group weights from the body by nearest-polygon interpolation, normalizes the highest four influences, binds the garment to the exact armature and exports a GLB plus a JSON report.

Example:

```bash
blender --background original-guriya-rigged.blend --python tools/blender/fit_skinned_garment.py -- --garment source-kameez.glb --armature GuriyaArmature --body GuriyaBody --name Kameez --output build/kameez-fitted.glb
```

This tool does not manufacture missing garment geometry and does not prove visual quality. Inspect the output in Blender and test Idle, Walk, Run, Dance and Twirl. Check clipping at shoulders, elbows, wrists, hips, knees, ankles, garment hems and dupatta edges. Only then may a wearable manifest slot move to `verified-release`.

## Makeup prop attachment gate

The current brush/lipstick GLBs are decorative props, not hand-attached objects. A true pick-up/apply animation needs the canonical rig's actual hand/wrist/finger bone names, a hand-held prop pivot, a facial target and a tested arm/hand animation. Do not simulate this with an unrelated character or claim a prop is attached merely because it appears in a viewer.

## Release gate

- [ ] Original Guriya rig source and ownership/license confirmed.
- [ ] Exact armature, bone hierarchy, rest pose and body mesh recorded.
- [ ] Independent garment mesh source and license recorded.
- [ ] Weight transfer reviewed and normalized.
- [ ] Walk/Run/Dance/Twirl visual QA recorded.
- [ ] Makeup prop hand attachment and face-contact animation tested.
- [ ] Mobile GLB size, load time and memory checked.
