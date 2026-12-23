# Guriya rig source inspection

## Current CI evidence

- Workflow: [Inspect Guriya Blender source](https://github.com/ivert083-ship-it/emmo/actions/runs/51306253938)
- Evidence artifact: [guriya-rig-inspection-evidence](https://github.com/ivert083-ship-it/emmo/actions/runs/51306253938/artifacts/17651092957)
- Blender: 5.3.0
- Job result: success; the external InnerScene candidate step was configured `continue-on-error` and explicitly rejected its downloaded placeholder response. Do not interpret the green job as acceptance of that candidate.

## Original uploaded Blender source

The Zstandard-compressed source passed `zstd --test`, decompressed to 32,619,282 bytes, and opened in Blender 5.3.0.

| Property | Observed value |
|---|---:|
| Mesh objects | 1 |
| Vertices | 166,130 |
| Edges | 471,518 |
| Polygons | 305,702 |
| Vertex groups | 0 |
| Armature modifiers | 0 |
| Weighted vertices | 0 |
| Armatures | 0 |
| Animation actions | 0 |

**Conclusion:** the uploaded `woman-base-character.blend` is an unweighted static mesh, not a rigged character source.

## External download rejection

The attempted InnerScene download returned 227,296 bytes and a single mesh node labelled `BULK DOWNLOADS ARE NOT ALLOWED`. The GLB report recorded `skinCount: 0` and `animationCount: 0`; the workflow's validation step rejected it as a clothing-fit base. Do not add this response to the project as a rig.

## Existing local wardrobe inventory

The current repository scan reported ten animated character GLBs with one skin, 62 joints and 24 animation clips each: `adventurer.glb`, `casual.glb`, `formal.glb`, `medieval.glb`, `punk.glb`, `scifi.glb`, `soldier.glb`, `suit.glb`, `witch.glb`, and `worker.glb`. It also reported `research/female-adult-12.glb` with 80 joints and zero animations, plus `woman-base-character.glb` with zero skins and zero animations.

The ten animated models are structurally skinned/animated **complete character assets**. This scan does not prove their clothing is modular, that their bind poses match, or that garment meshes can be transferred to one common body. It is not proof of the single-avatar Pakistani wardrobe.

## Release decision

- Original uploaded source as clothing-fit base: **NOT SUITABLE** (no armature or weights).
- InnerScene download response: **REJECTED** (placeholder text mesh, no skin or animation).
- Ten existing local animated characters: **STRUCTURALLY SKINNED/ANIMATED**, not verified interchangeable modular garments.
- Grab3D rigged Woman Base from the historical rig-pack branch: **NONCANONICAL RESEARCH CANDIDATE**; its binary is not included in this testing tree and its size/visual acceptance gate remains open.
- Canonical original Guriya rig and visually checked Pakistani wearables: **NOT VERIFIED**; keep `fittedWearables` at 0.
