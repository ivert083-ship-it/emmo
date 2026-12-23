# Guriya rig source inspection

## Verified CI evidence

- Workflow: [Inspect Guriya Blender source](https://github.com/ivert083-ship-it/emmo/actions/runs/51260399602)
- Evidence artifact: [guriya-rig-inspection-evidence](https://github.com/ivert083-ship-it/emmo/actions/runs/51260399602/artifacts/17631194070)
- Blender: 5.3.0
- Inspection job: completed successfully; the publisher download candidate was explicitly rejected by the rig-validation step.

## Original uploaded source

The compressed Blender file passed Zstandard validation and decompressed to a valid Blender file (32,619,282 bytes). Blender opened it successfully.

| Property | Observed value |
|---|---:|
| Scene objects | 1 |
| Mesh objects | 1 |
| Vertices | 166,130 |
| Polygons | 305,702 |
| Armatures | 0 |
| Vertex groups | 0 |
| Armature modifiers | 0 |
| Weighted vertices | 0 |
| Animation actions | 0 |

The corresponding `woman-base-character.glb` is 13,261,824 bytes and has one mesh, zero skins and zero animations. **This is not a rigged character source.**

## External acquisition attempt

The automated download from the InnerScene publisher endpoint returned a small placeholder mesh whose node name says bulk downloads are not allowed. It had zero skins and zero animations. The workflow rejected it; it is not an acceptable rig source and must not be added to the app.

## Existing wardrobe inventory

The Blender GLB scan found 12 files under the current wardrobe asset inventory:

| Asset | Skins | Joints | Animations |
|---|---:|---:|---:|
| adventurer.glb | 1 | 62 | 24 |
| casual.glb | 1 | 62 | 24 |
| formal.glb | 1 | 62 | 24 |
| medieval.glb | 1 | 62 | 24 |
| punk.glb | 1 | 62 | 24 |
| scifi.glb | 1 | 62 | 24 |
| soldier.glb | 1 | 62 | 24 |
| suit.glb | 1 | 62 | 24 |
| witch.glb | 1 | 62 | 24 |
| worker.glb | 1 | 62 | 24 |
| research/female-adult-12.glb | 1 | 80 | 0 |
| woman-base-character.glb | 0 | 0 | 0 |

The ten 62-joint assets are skinned and animated character models. This structural scan does **not** prove that their garment meshes are separate, share identical bind poses, or can be transferred as modular clothing onto one canonical avatar. The 80-joint research model has no animation. No canonical rig has been established from these results.

## Release decision

- Original uploaded source as a clothing-fit base: **NOT SUITABLE** (no armature or weights).
- InnerScene download candidate: **REJECTED** (placeholder response, no skin/animation).
- Existing 10 animated wardrobe characters: **STRUCTURALLY RIGGED**, but not certified as interchangeable modular garments.
- Canonical same-avatar Pakistani wardrobe: **NOT VERIFIED / STILL BLOCKED** until a redistributable rigged base with suitable licence and compatible separate garment geometry is inspected.
