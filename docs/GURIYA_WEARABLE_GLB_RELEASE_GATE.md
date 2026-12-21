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

The uploaded woman-base-character Blender source has now been inspected with Blender 5.3.0. It contains one static mesh (166,130 vertices; 305,702 polygons), zero armatures, zero vertex groups, zero Armature modifiers and zero animation actions. It is therefore not a rigged canonical Guriya source. The external candidate download also returned a publisher notice with zero skins. The existing Quaternius assets have a different 62-bone CharacterArmature. Obtain the actual canonical Guriya body/rig and ownership/license confirmation before generating or approving fitted wearables.


## Explicit project checklist and final target (2026-12-18)

| Work item | Status | Acceptance condition |
|---|---|---|
| Original Guriya rig identification | **BLOCKED** | Body-only source, exact joint names/parents, rest pose and rights confirmed |
| Separate Kameez mesh | Pending | Fitted independent wearable mesh exported |
| Separate Shalwar mesh | Pending | Fitted independent wearable mesh exported |
| Separate Gharara mesh | Pending | Fitted independent wearable mesh exported |
| Separate Sharara mesh | Pending | Fitted independent wearable mesh exported |
| Weight painting | Pending | Valid normalized weights and natural joint deformation |
| Animation testing | Pending | Idle, Walk, Run, Dance and Twirl pass on canonical Guriya |
| Optimized final GLBs | Pending | Four measured, mobile-budget GLBs with lazy loading |

### Final delivery target

- Four individually wearable, independently selectable 3D garments: Kameez, Shalwar, Gharara and Sharara.
- Exact compatibility with the original Guriya skeleton, not a visually similar substitute.
- Natural deformation, sensible cloth silhouette and no visible body/clothing clipping.
- Animation verification for Idle, Walk, Run, Dance and Twirl.
- Front, back and side inspection.
- Each garment targets at most 4 MB; record actual bytes, triangles, texture dimensions and load time.
- Lazy loading: avatar plus only the selected outfit on first load; cache optional assets; never preload the full wardrobe.
- Manifest statuses advance only when evidence exists. No placeholder mesh, untested export or planned target may be labelled production-ready.

### Current honest progress

The source audit did not find the original body-only Guriya asset. Consequently all four meshes, weight painting, animation QA and final GLB exports remain pending. The procedural garment generator is only a blockout tool and is not a completed garment deliverable. The next dependency is the original Guriya source file and permission to create derivatives.

## Canonical rig source discovery

Before selecting the original avatar, scan all available candidate GLBs:

    python tools/blender/inspect_guriya_rig_sources.py \
      public/assets/guriya public/models assets \
      --output artifacts/guriya-rig-source-inventory.json

Pass only directories that exist in the checkout. The scanner records each
candidate's skin count, joint names and parent names, skeleton root, mesh nodes,
animation names, file size and GLTF extensions. It does **not** automatically
declare a candidate canonical. Compare the report with the original Guriya
project/source and confirm the body-only model and derivative-use permission.

The GLB validator's binary-chunk reader recognizes the GLB BIN chunk. A
structural pass is still only one release gate; visual fitting, deformation
and mobile runtime checks remain mandatory.

## Manifest and asset-source QA

Run the metadata gate from the repository root:

    python tools/blender/validate_guriya_wardrobe_manifest.py \
      --manifest public/assets/guriya/wardrobe/manifest.json \
      --repo-root .

This checks required garment slots, duplicate IDs, reference-only asset labels,
catalog file presence and byte counts, and prevents a blocked canonical rig
from being marked production-ready. It does not replace the GLB structural
validator or Blender visual/animation review.

External Pakistani outfit research is recorded in
\`docs/GURIYA_PAKISTANI_ASSET_RESEARCH.md\` and
\`wardrobePipeline.referenceAssets\`. The Mint Pakistani woman GLB is a static
full-character reference (no skeleton, weights or animations); the male Mint
model is also static. The TurboSquid Kurta/Shalwar base has a Standard License
and is not redistributed by this PR. These sources are not interchangeable
with the original Guriya rig or final wearable meshes.


## Completed source inspection evidence (2026-12-21)

The Blender CI inspection successfully completed and its compact report is stored at `reports/guriya-blend-inspection.json`. The uploaded Blender source is conclusively static; the wardrobe generator must not be run against it as if it were rigged. The release gate remains closed for all wearable slots until a canonical skinned Guriya source is supplied and visually verified.
