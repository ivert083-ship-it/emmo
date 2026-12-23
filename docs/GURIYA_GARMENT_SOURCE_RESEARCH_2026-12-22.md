# Guriya garment-source research — 2026-12-22

## Findings

The strongest open garment reference source found in this pass is Mint's CC0 clothing library. It is useful for garment silhouette and geometry study, but its standalone GLBs are generally static props, not automatically rigged to Guriya.

### Individual garment leads
- Women's Blouse — https://mint.gg/free-3d-models/womens-blouse — CC0, 19,632 triangles, approximately 1.3 MB; floating standalone blouse with no claim of a Guriya-compatible skin.
- Shirts, Pants and Dresses — https://mint.gg/free-3d-models/collection/shirts-pants-and-dresses — 59 CC0 garment models; page lists examples including white wedding dress, women's blouse, crew socks, bathrobe and casual clothing.
- Realistic Clothing and Accessories — https://mint.gg/free-3d-models/style/realistic/clothing — 262 CC0 single-GLB assets, but the collection is explicitly aimed at standalone wardrobe props and mockups, not rigged garments.
- Blank Apparel and Clothing — https://mint.gg/free-3d-models/collection/blank-apparel-and-clothing — 115 CC0 models; mostly blank apparel forms for customization, not pre-skinned to the Guriya rig.
- Traditional Clothing collection — https://mint.gg/free-3d-models/collection/traditional-clothing — culturally relevant visual reference collection; inspect each package before reuse.
- Pakistani Woman in Shalwar Kameez — https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez — combined static character reference; do not extract/ship as an individual skinned Guriya outfit without checking topology and package facts.
- Women's Salwar Kameez — https://mint.gg/free-3d-models/womens-salwar-kameez — combined static reference, not a separate wearable.

### Other sources and cautions
- Meshy community clothing catalogue: https://www.meshy.ai/subcategory/clothing. Community terms may vary by asset and creator; confirm the exact asset-level license and third-party rights before redistribution.
- Sketchfab Clothing and Character Kit: https://sketchfab.com/3d-models/clothing-and-character-kit-10-fbx-cc0-77da31c1350343f9ae2f9ef4cb228b8a. Listing metadata describes a CC0 modular kit, but verify downloadable package and its individual license file before adding.
- TurboSquid Kurta/Shalwar: https://www.turbosquid.com/3d-models/3d-kurta-shalwar-1454560. The listing uses a Standard License; no source binary is copied into this repo.
- BOOTH Simple Frilled Dress: https://booth.pm/en/items/4860777. CC0 but the listing says the garment is fitted to default VRoid and is not retopologized, weight-painted or rigged; unsuitable as drop-in Guriya clothing.

## Required asset ingestion protocol
For every selected candidate:
1. Download the original package, not a preview render.
2. Preserve its exact license, author, source URL, retrieval date, file size and SHA-256.
3. Inspect GLB header, scenes, nodes, meshes, skins, accessors, materials, textures and embedded buffers.
4. Record whether it is static, rigged, skinned, or only a complete dressed character.
5. Keep static garment references separate from final wearable outputs.
6. Fit/retopologize the garment against the verified canonical Guriya body; transfer weights to the exact Guriya skeleton and clean manually.
7. Run the existing structural GLB validator and Blender front/side/back plus Idle/Walk/Run/Dance/Twirl review.
8. Only mark production-ready after no clipping, sensible cloth silhouette, normalized weights and mobile size/load tests.

## No false-positive rule
A CC0 license does not make a model rig-compatible. A single-mesh garment is not necessarily skinned. A character wearing Pakistani clothes is not an independently wearable Pakistani outfit. A structurally valid skin does not prove visual fit. Keep all these states separate in the ledger and UI.
