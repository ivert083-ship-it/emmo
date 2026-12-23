# Guriya external rig and garment acquisition — 2026-12-22

## Scope
This workstream is limited to Guriya Wardrobe and 3D garment fitting. It does not change AI, painting, games, chat, calendar, or unrelated app modules.

## Newly verified external candidate: Grab3D Woman Base Mesh (rigged variant)

Source page: https://grab3d.com/models/characters/woman-base-character/
Direct rigged GLB link shown by the source page:
https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.glb
Rigged FBX: https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.fbx
Rigged Blender source: https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.blend
License page for the model family: https://grab3d.com/dl/woman-base-character/LICENSE.txt
Published license: CC0 1.0. Source page describes a separate rigged version with Walk and Run clips; page lists rigged GLB as approximately 12 MB, FBX 18 MB and BLEND 13 MB.

Important: this is **not the original Guriya avatar**. It is an external neutral female base model and must never silently replace Guriya or be labelled canonical. It may only be stored as a clearly marked noncanonical pipeline test/reference candidate after its own downloaded package license/manifest and GLB structure have been checked. The standard non-rigged package manifest lists a 305,702-triangle mesh, 4K textures and a 13,261,824-byte GLB; those figures must not be assumed to describe the rigged variant.

## Why this is useful but not the final answer
The repo's previously uploaded `woman-base-character.blend` was inspected in Blender and found to have no armature, vertex groups, Armature modifier or animation actions. The source page now separately advertises a rigged variant. Acquiring and inspecting that exact rigged variant can validate the Blender/GLB pipeline, but its skeleton is not evidence of Guriya's canonical rig. Garments weighted to this model will not automatically fit the original Guriya.

## Acquisition and acceptance checklist
1. Download the rigged GLB/FBX/BLEND from the direct source links above.
2. Save the source's matching `LICENSE.txt` and `manifest.json` alongside the asset. Do not infer rigged-file metadata from the static package manifest.
3. Record SHA-256, byte size, source URL, retrieval date and license in the candidate asset ledger.
4. Run `tools/blender/validate_downloaded_glb.py` and `tools/blender/inspect_guriya_rig_sources.py` against the candidate.
5. Confirm skin count, joint count, full joint names and parents, mesh parts, vertex groups, animations, transforms, scale and material texture sizes from actual downloaded bytes.
6. Keep candidate under `source-assets/guriya/candidates/` and label it `noncanonical-reference`.
7. Never point the live Guriya avatar or production garment manifest at this candidate.
8. Continue canonical source discovery for the actual original Guriya body/armature and ownership/derivative permission.
9. Only after the real canonical source is verified, fit separate Pakistani garments and run structural plus visual deformation QA.

## Pakistani outfit research leads

- Mint Pakistani Woman in Shalwar Kameez: https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez — combined static visual reference, not a wearable rigged garment.
- Mint Women's Salwar Kameez: https://mint.gg/free-3d-models/womens-salwar-kameez — combined static visual reference, not a wearable rigged garment.
- Mint Traditional Clothing collection: https://mint.gg/free-3d-models/collection/traditional-clothing — inspect each item and its individual package/license before use.
- TurboSquid Kurta Shalwar: https://www.turbosquid.com/3d-models/3d-kurta-shalwar-1454560 — Standard License; do not redistribute its source mesh in this repository without a separate redistribution grant.
- MPFB / MakeHuman: https://extensions.blender.org/add-ons/mpfb/ — procedural human generator and clothing/material asset-library workflow; useful for authoring new garments, not a source of Guriya's original rig.

## Current release truth
- Canonical original Guriya armature: still unverified.
- Independent Guriya-skinned Pakistani garments: 0 release-verified.
- External rigged base candidate: source listing verified; binary download and structural inspection are not yet verified in this environment.
- Garment source meshes: visual references only unless individually downloaded, licensed, and checked.
- No candidate or placeholder may be marked production-ready.


## Source-page verification update — 2026-12-23

The Grab3D model page was reopened and verified:
- The page labels the model **High Detail / Rigged** and advertises a separate rigged version with Walk and Run clips; the rigged GLB download is listed as approximately 12 MB.
- The model page links a family-level `LICENSE.txt` that explicitly states CC0 1.0 Universal and includes an AI-assisted-content disclosure.
- The linked `manifest.json` describes the static package (13,261,824-byte GLB, 305,702 triangles, 4K textures); it does **not** describe the separate rigged variant. Do not copy those static-file byte/triangle/texture values into the rigged candidate ledger.
- The direct rigged GLB URL is queued for an automated GitHub Actions download and Blender inspection. The actual binary, SHA-256, skin count, joint hierarchy and animation clips remain NOT VERIFIED until that workflow artifact is produced.

Source references:
- Model page: https://grab3d.com/models/characters/woman-base-character/
- CC0 license: https://grab3d.com/dl/woman-base-character/LICENSE.txt
- Family manifest (static variant): https://grab3d.com/dl/woman-base-character/manifest.json

This model remains a **noncanonical pipeline reference only**. Its CC0 license does not make it Guriya's original avatar or prove compatibility with Guriya's garment geometry.


## Actual rigged binary inspection — 2026-12-23

**VERIFIED** GitHub Actions downloaded and inspected the separate rigged GLB. The exact file was preserved in the workflow artifact only; it was not copied into the production runtime.

| Property | Observed |
|---|---:|
| GLB size | 12,902,608 bytes (12.3 MiB) |
| SHA-256 | `ea49ef6644dfcaa503b2e009f37b43cf6b2069501201552dc10a5b5ab1fc8bfa` |
| Meshes | 1 |
| Materials | 1 |
| Skins | 1 |
| Armature | `Armature` |
| Joints | 24 |
| Animations | 2 (`run`, `walk`) |
| Textures | 3 × 2048×2048 |
| glTF inspection errors | 0 |

The file is a genuine skinned and animated GLB, unlike the earlier InnerScene placeholder. It is still **not a canonical Guriya avatar or modular garment pack**:
- Its 24-joint skeleton does not match the 62-joint `CharacterArmature` found in the ten existing wardrobe character GLBs.
- It contains one mesh and one material, so it does not provide separately fitted Pakistani garments.
- It exceeds the 4 MiB mobile model budget and its 2048 px textures exceed the 1024 px texture budget.
- It remains in the GitHub Actions evidence artifact only and is not shipped in `public/assets`.

Evidence:
- Workflow run: https://github.com/ivert083-ship-it/emmo/actions/runs/51263412828
- Artifact: https://github.com/ivert083-ship-it/emmo/actions/runs/51263412828/artifacts/17633562397
- Machine-readable report: `reports/grab3d-rig-inspection.json` inside the artifact.

Decision: **ACCEPTED AS A NONCANONICAL RIG-PIPELINE TEST FIXTURE; REJECTED AS THE PRODUCTION GURIYA BASE OR MODULAR WARDROBE SOURCE.**


## Same-listing counterpart verification — pending

A further source comparison changes the classification from "unrelated reference" to **same-listing rigged counterpart, pending geometry validation**:
- The original Blender scene contains one mesh named `woman-base-character`.
- The downloaded rigged GLB's mesh is also named `woman-base-character`.
- Both are linked from the same Grab3D model page; the static source has 166,130 vertices and the rigged GLB has 163,993 vertices.
- Both have one mesh and one material. The rigged variant adds a 24-joint armature and the Walk/Run clips.

A new Blender workflow step compares normalized bounds and sampled nearest-surface distances between the original static mesh and the rigged counterpart. It does not transfer weights or promote the candidate yet. If the geometry comparison passes, the next step is to transfer the 24-joint weights to the original mesh, validate deformation, and export an optimized GLB. Until then, canonical promotion remains false.


## Geometry comparison result — 2026-12-23

The first normalized nearest-surface comparison did **not** pass the strict equivalence thresholds:
- Original static mesh bounds: 0.904 × 0.302 × 1.680 m.
- Rigged counterpart bounds: 0.643 × 1.032 × 1.567 m.
- After uniform height/center alignment: p95 nearest-surface distance 0.044 m (2.62% of original height); p99 0.068 m (4.04%).
- Dimension-ratio spread: 2.895 (threshold 0.05).

This is a material pose/orientation/proportion mismatch in the current imported rest state. The two files share the same listing and mesh name, but that alone is not enough to declare them geometrically equivalent. A visual front/side render is being added to determine whether a pose/axis alignment can make weight transfer safe. Until then, no weights are transferred and canonical promotion remains false.

## Corrected comparison pose

The front/side renders from run #51269242093 revealed the rigged GLB was displayed in its Run animation pose, while the static Blender source is neutral. Therefore the earlier dimension and nearest-surface mismatch cannot be treated as a geometry rejection. The comparison script now forces the imported armature to REST pose and frame 0 before measuring or rendering. Re-run required.
