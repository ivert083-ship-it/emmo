# Guriya wardrobe — current status

**Audit date:** 2026-12-23  
**Release status:** **NOT VERIFIED / NO-GO for a canonical fitted Pakistani wardrobe**  
**Release wearable count:** `fittedWearables = 0`

This is the status authority for the overlapping Guriya research notes. See [Documentation index](INDEX.md), [rig inspection evidence](GURIYA_RIG_INSPECTION.md), [rig pipeline](GURIYA_RIG_PIPELINE.md) and [single-avatar look builder](GURIYA_SINGLE_AVATAR_LOOK_BUILDER.md).

## What is verified

- Blender 5.3.0 opened the uploaded compressed `woman-base-character.blend`. It contains one mesh (166,130 vertices, 305,702 polygons), no vertex groups, no weighted vertices, no armature and no animation actions. It is not a rigged clothing-fit body.
- Ten local Quaternius wardrobe GLBs report one skin, 62 joints and 24 animation clips each. They are complete dressed character assets; structural inspection does not prove their clothing is independently selectable, shared-bind-pose modular geometry, or interchangeable garments.
- The current single-avatar Look Builder operates on the selected GLB's named PBR materials. It can change available material colors; it does not create separate kameez, shalwar, dupatta, jewellery, footwear, or a skinned clothing layer.
- The selected model viewer is local/vendor-hosted. External Mint catalogue references are explicitly labelled online-only; they are not guaranteed to work offline.
- Two Blender research utilities are available: `compare_guriya_base_variants.py` is evidence-only; `build_guriya_canonical_rig.py` creates a new experimental Rigify skeleton and does not recover an absent original rig.

## What is not verified

- A canonical original Guriya armature, bone hierarchy, weights or derivative permission.
- The historical Grab3D Woman Base candidate as the original Guriya avatar. Its source-branch report is historical metadata only; its 12.9 MB binary has not been added to this testing tree, optimized to 4 MiB, or revalidated here.
- Any independent Pakistani wearable fitted to the original Guriya body.
- Front/side screenshots for idle, walk and run for every outfit, garment intersection/poke-through review, or device performance acceptance.
- Makeup-to-3D synchronization on the real viewer face; the proposed face profiles have no real-face screenshot proof.
- Fabric texture presets in a live tested fabric control.

## Why the Grab3D rig was not promoted

The candidate is a separate external neutral female base, not the user's original Guriya model. Its branch-reported size is 12,902,608 bytes, above the 4 MiB target. A skinned 24-joint animated external character does not prove compatibility with the source Guriya mesh. The requested optimized-byte validation and idle/walk/run front/side screenshots for every garment were not produced. Its license note and historical measurements are recorded separately; no runtime outfit count is increased.

## Release gate

1. Obtain the actual original Guriya body with its matching armature or establish approved use of a new replacement avatar.
2. Preserve the exact candidate package licence and calculate SHA-256 for the downloaded binary.
3. If using the external Grab3D candidate, optimize to at most 4 MiB and compare source/output joint hierarchy, JOINTS/WEIGHTS, inverse bind matrices, mesh/material integrity, and Walk/Run clips.
4. Fit separate Pakistani garments to the verified target skeleton. Do not count a full character wearing an outfit as a separate wearable.
5. Capture and review idle, walk and run, front and side for every outfit; check body intersections and mobile performance.
6. Only after that evidence passes may the manifest and UI report a nonzero `fittedWearables` count.

Until all six gates pass, keep `fittedWearables = 0`.
