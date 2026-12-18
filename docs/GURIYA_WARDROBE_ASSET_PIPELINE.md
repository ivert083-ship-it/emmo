# Guriya Wardrobe Asset Pipeline

## What this phase adds

- A versioned wardrobe manifest with 18 garment/accessory slots.
- A Blender automation starter that imports the canonical avatar and one garment mesh, transfers body vertex weights to the garment, attaches the canonical armature and exports a garment-only GLB.
- A mobile-first delivery policy: selected item only, Cache Storage after successful download, no preload of the full library.

## Research-backed sources

- [Poly Molly Bazaar Shopper](https://polymolly.dev/characters/bazaar-shopper-f): modular wardrobe reference with 112 garments across 12 slots, 25-bone Mixamo-named skeleton and 14 built-in animations. It uses the Poly Molly Free License, not CC0. Its modular garment architecture is a useful reference; its clothes are not assumed to fit the Guriya body.
- [Grab3D Woman Base Mesh](https://grab3d.com/models/characters/woman-base-character/): CC0 rigged A-pose base with high-detail and lighter rigged Walk/Run variants. The publisher lists 305,702 triangles for the high-detail version and 152,851 for the lighter version. It is a comparison/reference, not a silent replacement for Guriya.
- [Grab3D Woman in Knit Sweater](https://grab3d.com/models/characters/woman-in-sweater/): CC0 source page lists a 31 MB GLB, rigged Walk/Run version, 800k-triangle high-detail version and 400k-triangle light version. This demonstrates why a 100 MB asset library should be lazy-loaded and why high-detail source files must not be sent to phones by default.
- [Mint CC0 clothing catalogue](https://mint.gg/free-3d-models/collection/blank-apparel-and-clothing): 115 CC0 clothing/accessory references. These are suitable as modelling references and some are static; do not mark them wearable without fitting, skinning and animation validation.
- [Blender glTF exporter manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html): documents mesh, material, texture, skinning and animation export support in glTF.

## Blender fitting command

```bash
blender --background --python tools/blender/fit_guriya_garment.py -- \
  --base /path/to/guriya-base.glb \
  --garment /path/to/garment-mesh.glb \
  --out public/assets/guriya/wardrobe/tops/straight-kameez.glb \
  --body-name GuriyaBody
```

The script transfers weights from the named base body using Blender's nearest-surface polygon interpolation and exports the garment with the canonical armature. It intentionally sets review metadata. Automatic weight transfer is only a starting point: it cannot correct garment tailoring, sleeve topology, cloth collision, dupatta dynamics or severe clipping. Every output must be opened in Blender and tested in the browser against Idle, Walk, Run, Twirl and Dance before the manifest can change to `skinned: true`.

## Asset approval and licensing

For every imported file, record the original creator, exact source page, licence, required attribution, modifications, byte size, triangle count, texture dimensions, skeleton ID, rest pose and animation test results. A free-to-download label is not a licence. Preserve source licence files. Do not scrape paid packs or copy assets with unclear redistribution rights.

## 100 MB and mobile budget

The manifest sets a 100 MB total optional-library target, not a first-load budget. The app should load the avatar plus one selected starter outfit, fetch other garments only after selection, show progress, and cache successful responses in a dedicated versioned cache. Target most mobile garment GLBs below 2–4 MB, with high-detail desktop variants separate. A 31 MB source GLB is a high-quality source candidate, not an acceptable default mobile download.

## Current status (truthful)

The manifest entries are placeholders marked `awaiting-fitted-glb`. No new binary garment is claimed to be wearable yet. The existing static Mint garment studies and complete-character GLBs remain reference assets; the Quaternius variants remain complete rigged characters, not separate Pakistani clothes. The actual Guriya base mesh and canonical skeleton must be audited before fitting garments.


## Runtime cache lifecycle hardening

The Guriya viewer now bounds its persistent model cache to a 100 MiB budget and
32 entries, trimming older entries while preserving the asset most recently
written. The browser keeps the currently displayed object URL and revokes
unused in-memory GLB object URLs after the next model finishes loading. This
prevents browsing many full-character variants from retaining every decoded
download URL in memory indefinitely. Cache Storage availability and quota are
browser-managed, so this policy is a best-effort application cap rather than a
guarantee of device storage reservation.

The main app boot does not fetch the 3D viewer or any GLB. The first GLB is fetched
only after the user selects a look; all remaining GLBs stay on-demand. This avoids
spending mobile bandwidth and main-thread work on a hidden fashion tab. This is runtime cache hardening, not a
claim that the pending Pakistani wearable GLBs have been produced.
