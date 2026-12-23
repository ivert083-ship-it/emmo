# Guriya rig research and Blender tools

## Current release boundary

**Canonical original Guriya rig: NOT VERIFIED.** The original uploaded `woman-base-character.blend` was previously inspected in a historical workflow and reported to contain a single unweighted mesh with no armature. The external Grab3D rigged Woman Base is a separate model, not the original Guriya avatar.

The historical rig-pack branch records a 12,902,608-byte candidate with one skin, 24 joints, Walk and Run clips, three textures and 300,000 triangles. These figures are carried forward as historical branch evidence only; this testing commit does not contain the binary and does not rerun the inspection. No outfit has visual release approval. `fittedWearables` remains 0.

## Tools ported

- `tools/blender/compare_guriya_base_variants.py`: evidence-only geometry/bounds/surface-distance comparison between a static uploaded base and a rigged candidate. It does not modify or approve the source mesh.
- `tools/blender/build_guriya_canonical_rig.py`: experimental project-owned Rigify Human metarig generator for the single unweighted source mesh. Despite the historical filename, it creates a **new project skeleton**; it does not recover or prove the original Guriya rig. Treat its output as a candidate requiring manual bone fit, weight, deformation, and animation review.

Both scripts require Blender's Python runtime and Blender data. They were ported but have **not been run in this environment**.

## Release evidence still required

1. Obtain and retain the exact candidate package licence and source metadata.
2. Reduce the candidate GLB to at most 4 MiB and verify JOINTS/WEIGHTS, inverse bind matrices, material textures, and animation clips before/after optimisation.
3. Compare the candidate body to the actual Guriya body; confirm identity and derivative rights instead of assuming similarity is enough.
4. Render and review idle, walk and run, front and side for every outfit on the real runtime avatar.
5. Record garment intersection/poke-through checks and real-phone GPU/performance evidence.
6. Only then update release wearable counts. Until then `fittedWearables = 0`.

Headless generation success, triangle counts, joint mapping, and nonblank canvases are useful regression data; none alone proves an outfit is visually fitted.
