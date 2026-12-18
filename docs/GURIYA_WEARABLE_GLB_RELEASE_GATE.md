# Guriya Wearable GLB Release Gate

The wearable pipeline must use the **original body-only Guriya GLB** as its
canonical skeleton reference. Do not substitute a Quaternius full-character
variant, a static Mint model, or the Character Mixer rig.

## Structural validation

Run from the repository root after exporting the four separate wearable GLBs:

```bash
python tools/blender/validate_guriya_wearable_glbs.py \
  --canonical path/to/original-guriya-body.glb \
  --garments \
    public/assets/guriya/wardrobe/pakistani-starters/straight-kameez.glb \
    public/assets/guriya/wardrobe/pakistani-starters/shalwar.glb \
    public/assets/guriya/wardrobe/pakistani-starters/gharara.glb \
    public/assets/guriya/wardrobe/pakistani-starters/sharara.glb
```

The validator fails closed unless each garment:
- contains one skin with the exact canonical joint list and parent names;
- has independent mesh primitives with JOINTS_0 and WEIGHTS_0;
- references valid joints and has normalized, finite, non-negative weights;
- uses no more than four non-zero influences per vertex;
- stays within the 4,000,000-byte per-item budget.

The canonical source must itself contain one skin. The tool checks structural
compatibility only; it does not prove that the clothing looks tailored or that
the cloth deforms attractively.

## Required Blender and viewer review

For each garment, verify:
1. Correct body coverage, garment silhouette, hem closure, thickness and normals.
2. No visible body poke-through or garment-to-garment intersections.
3. Skin weights deform naturally at shoulders, elbows, hips, knees and ankles.
4. No detached geometry, exploding vertices or severe stretching.
5. Test Idle, Walk, Run, Dance and Twirl on the **same canonical Guriya rig**.
6. Check front, back and side views at mobile camera distance.
7. Record measured file size, triangle count, texture dimensions and load time.

Do not mark an item `production-ready` or `verified` until both the automated
structural gate and the visual/animation review are complete. Keep unverified
items blocked in the manifest. Animation clips normally remain on the avatar;
the wearable GLBs need compatible skinning, not duplicated animation tracks.

## Current blocker

As of the 2026-12-18 repository audit, the original body-only Guriya source and
its verified 24-bone hierarchy were not found in tracked assets. The existing
Quaternius assets have a different 62-bone CharacterArmature. Obtain the
canonical source and ownership/license confirmation before generating or
approving fitted wearables.
