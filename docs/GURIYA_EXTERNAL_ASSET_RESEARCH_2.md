# Guriya external 3D asset research — second pass

Research checked on 18 December 2026. Links below are acquisition leads, not proof that downloaded bytes have been integrated. Reported sizes, topology and licenses are publisher claims until the exact downloaded files and embedded license files are checked.

## Stronger character/rig candidates

| Asset | Publisher-reported details | License | Possible use | Decision |
|---|---|---|---|---|
| [Female Adult 03](https://models.codelove.in/models/female-adult-03/) | GLB ~1.0 MB, 9,208 triangles, 80-bone biped, 5 textures, 10 animation clips | MIT | Alternate full-character rig/animation test | Candidate only; not the Guriya 24-bone rig and not a clothing mesh |
| [Female base mesh — Innerscene](https://www.innerscene.com/tools/library/3d-parts/female-base-mesh-3d-person-rigged-a-pose-dba97ed5) | GLB ~4.3 MB, 163-bone skeleton, skin weights | CC0 | Alternate base-body / retargeting study | Candidate only; do not replace Guriya |
| [Woman Base Character — Grab3D](https://grab3d.com/models/characters/woman-base-character/) | Publisher lists separate static and rigged Walk/Run variants; CC0; full and light versions | CC0 | Source comparison and alternate rig test | Uploaded repository GLB was inspected and is static (no skin, no animations); page's separate rigged variant has not been acquired |

## Outfit and style references (not reusable clothing meshes)

| Asset | Reported details | License | Decision |
|---|---|---|---|
| [Suit Female](https://models.codelove.in/models/q-animated-characters-suit-female/) | 6,804 triangles, ~215 KB GLB, rigged character | CC0 | Complete character, use as silhouette/material reference only |
| [Kimono Female](https://models.codelove.in/models/q-animated-characters-kimono-female/) | 9,226 triangles, ~237 KB GLB, rigged character | CC0 | Complete character, use as garment construction reference only |
| [Casual Female](https://models.codelove.in/models/q-animated-characters-casual-female/) | 6,614 triangles, ~213 KB GLB | CC0 | Complete character, not a garment |
| [Casual2 Female](https://models.codelove.in/models/q-animated-characters-casual2-female/) | 6,746 triangles, ~213 KB GLB | CC0 | Complete character, not a garment |
| [Casual3 Female](https://models.codelove.in/models/q-animated-characters-casual3-female/) | 8,430 triangles, ~231 KB GLB | CC0 | Complete character, not a garment |

## Acquisition and acceptance checklist

1. Download from the publisher's own page, not an unverified mirror.
2. Keep original archive and LICENSE file under source-assets; record source URL, retrieval date, exact byte size and SHA-256.
3. Inspect GLB header, meshes, skins, joint hierarchy, animation names, materials and texture dimensions. For Blender sources, run tools/blender/inspect_guriya_blend_scene.py.
4. Never place an unverified full character into the wearable catalog. A full-body character with clothes baked into its mesh is not interchangeable clothing.
5. For a wearable, confirm it is a separate mesh, has correct armature modifier / skin weights, matches the canonical Guriya bone hierarchy, and passes deformation tests.
6. Keep runtime assets under the mobile budget; keep source archives out of public/ and load optional outfits only after selection.

## What is still missing

No candidate listed above is an independently fitted Pakistani kameez, shalwar, gharara or sharara for the canonical Guriya skeleton. No source in this list is marked downloaded or verified. The actual uploaded Woman Base GLB remains static; the Blender scene needs inspection on a Blender-enabled runner.


## Verified publisher reference models added to the Guriya Studio

The following publisher pages were checked and the models are now represented in the wardrobe manifest and the in-app Reference Outfit Gallery. Their preview GLBs are loaded from the publisher CDN only after user interaction; they are not copied into the repository's runtime folder.

| Reference | Published GLB | Mesh facts | License | Use |
|---|---:|---|---|---|
| [Pakistani Woman in Shalwar Kameez](https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez) | 1,398,016 bytes | 19,636 triangles, 1 mesh, 1 material, 3 textures | CC0 1.0 | Burgundy kameez, matching trousers, cream dupatta, footwear reference |
| [Women's Salwar Kameez](https://mint.gg/free-3d-models/womens-salwar-kameez) | 1,649,228 bytes | 19,320 triangles, 1 mesh, 1 material, 3 textures | CC0 1.0 | Teal tunic/trouser, gold trim and dupatta reference |
| [Men's Shalwar Kameez](https://mint.gg/free-3d-models/mens-shalwar-kameez) | 1,019,296 bytes | 18,944 triangles, 1 mesh, 1 material, 3 textures | CC0 1.0 | Navy kurta and loose trouser cultural reference |

### Important technical boundary

The publisher identifies all three GLBs as static single-mesh models. They are complete dressed figures/outfit references, not separate clothing parts, and have no verified Guriya-compatible skin or animation. The Studio gallery loads them on interaction from the publisher CDN and does not preload them during app boot. They must not be inserted into the production wearable slots until separate clothing geometry is extracted, cleaned, fitted and skinned to the canonical Guriya rig.

## Additional CC0 female base candidate — Innerscene

- Source page: https://www.innerscene.com/tools/library/3d-parts/female-base-mesh-3d-person-rigged-a-pose-dba97ed5
- Publisher describes a neutral female A-pose GLB with a 163-bone skeleton and skin weights, approximately 109k triangles and a 4.3 MB file.
- License: CC0 1.0, as stated on the source page.
- Download endpoint: https://www.innerscene.com/api/library/female-base-mesh-3d-person-rigged-a-pose-dba97ed5/download
- Use: alternate base-body and clothing-pipeline candidate only. It is not the original Guriya body or 24-bone skeleton.
- Acquisition was attempted on 21 December 2026. The publisher endpoint returned a 237,664-byte anti-bulk-download placeholder GLB, with one mesh node, zero skins and zero animations. The file was rejected as a rig source; permanent evidence is stored in `reports/innerscene-rig-inspection.json`. The advertised 163-bone rig has not been acquired.

## Newly discovered source packaging detail

The uploaded `woman-base-character.blend` begins with Zstandard magic bytes (`KLUv`) rather than Blender's native file header. The Blender inspection workflow now decompresses a temporary copy and then attempts to open it. The first direct Blender attempt failed because the wrapper was still compressed; that failure did not establish whether the decompressed payload is a valid Blender scene.