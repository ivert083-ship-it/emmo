# Guriya Pakistani Garment Starter Meshes

## Scope

This phase adds a Blender generator for four separate garment mesh exports:
- straight-kameez.glb
- shalwar.glb
- gharara.glb
- sharara.glb

Each export is derived from selected surfaces of the canonical Guriya body mesh, expanded around the body, and assigned the exact vertex-group weights of the source body. Each GLB contains the garment mesh plus the canonical armature; it does not include a duplicate avatar body. The output is an independently loadable skinned mesh, not a dressed full-character GLB.

## Important quality label

The generator intentionally marks every output as procedural-blockout-review-required. It is a production starting point, not a claim that the clothes are final couture assets. Surface extraction follows the source body's topology and may inherit body topology defects, open boundaries, awkward hem shapes, or intersections. The generator does not simulate fabric, create sewn patterns, tailor sleeve openings, add pleats/gathers, or solve cloth collision. A 3D artist must refine each mesh in Blender before it is approved for player-facing use.

## Research and usable references

| Reference | What it offers | Correct use |
|---|---|---|
| [Pakistani Woman in Shalwar Kameez — Mint](https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez) | CC0 static 1.4 MB GLB, 19,636 triangles, combined one-mesh character outfit | Cultural silhouette, color and trim reference; not an individual rigged garment |
| [Women's Salwar Kameez — Mint](https://mint.gg/free-3d-models/womens-salwar-kameez) | CC0 static 1.6 MB GLB, 19,320 triangles, one mesh and three embedded textures | Tunic/loose trouser/dupatta appearance reference; not directly wearable |
| [Men's Shalwar Kameez — Mint](https://mint.gg/free-3d-models/mens-shalwar-kameez) | CC0 static 1 MB GLB, 18,944 triangles | Pakistani garment shape reference; male proportions and static combined mesh mean it must not be dropped onto Guriya |
| [Traditional clothing collection — Mint](https://mint.gg/free-3d-models/collection/traditional-clothing) | 16 CC0 traditional clothing models; includes a red bridal lehenga and women's salwar kameez | Silhouette/material study; inspect each model and licence record individually |
| [Weight Transfer documentation](https://superhivemarket.com/products/weight-transfer-addon/docs) | Describes transferring skeletal deformation weights to different-topology clothing meshes | Technical workflow reference; manual cleanup still required |
| [Blender glTF exporter manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) | glTF mesh, material, skin and animation export details | Export settings and compatibility checks |

Mint's listed shalwar-kameez examples are explicitly static GLBs with one combined mesh. They are valuable visual references and their CC0 status is stated on the source pages, but they are not advertised here as ready-made Guriya clothing. Preserve the source URL and CC0 notice in the asset ledger when using any downloaded reference.

## Generate the independent starter meshes

    blender --background --python tools/blender/generate_guriya_pakistani_starters.py -- \
      --base /path/to/canonical-guriya.glb \
      --body-name GuriyaBody \
      --out-dir public/assets/guriya/wardrobe/pakistani-starters

Optional flags:
- --radial-axis auto|x|y: choose the axis used to distinguish left and right legs.
- --shell-offset 0.012: outward surface offset in Blender units.

Requirements:
1. Use the actual canonical Guriya base GLB, not a reference character or one of the Quaternius dressed variants.
2. The avatar must be in its neutral rest pose and applied scale.
3. Pass the exact body mesh name. The script stops if the body cannot be uniquely identified.
4. Inspect the generated generation-report.json; it records file size, vertex count, triangle count and detected axes.
5. Do not set manifest skinned=true merely because the script exported a file. It means only that vertex groups and an armature modifier were attached.

## Artist refinement checklist

### Kameez
- Rebuild clean neckline, front slit/placket, side slits and hem; remove body-shaped openings.
- Shape shoulders, chest ease, waist ease and lower hem as a garment rather than a tight body duplicate.
- Create separate sleeve topology if sleeves must be swappable; check armpit deformation and wrist cuffs.
- Add embroidery as low-cost material/normal/roughness detail, not thousands of decorative polygons.

### Shalwar
- Preserve loose thigh and knee volume; define crotch gusset and ankle cuff.
- Confirm left/right leg surfaces do not bridge through the pelvis.
- Check knees, hips and ankle folds in Run and Dance.

### Gharara
- Add fitted upper thigh/hip section and a clearly flared lower panel beginning around the knee.
- Create visible flare seams/panels and controlled gathers; prevent cloth from cutting through the legs.
- Test foot clearance, knee bend and turn animations.

### Sharara
- Use two clearly separated wide leg volumes with a smooth flare from hip to hem.
- Keep inner-leg gap open and prevent left/right meshes from merging at the crotch.
- Check running stride and dance kicks for interpenetration.

## Mandatory validation before publishing

For each item:
- Blender: inspect front/side/back, normals, non-manifold edges, UVs, material slots and vertex groups.
- Skeleton: compare armature name and bone hierarchy with the canonical Guriya skeleton.
- Weights: no unweighted vertices; no stray influences; max four influences per vertex for mobile export; normalized weights.
- Animation: Idle, Walk, Run, Dance, Twirl; check hips, knees, shoulders, elbows and cuffs.
- Geometry: no body z-fighting, no major clipping, no floating hems, no visible gaps at rest.
- Runtime: load and unload the item repeatedly; verify outfit switching removes old mesh and does not duplicate skeletons.
- Mobile: target 2–4 MB per item, 1K textures for common outfits, KTX2/Basis where the app pipeline supports it, and no full wardrobe preload.

## Mobile loading policy

Keep the 100 MB figure as the optional wardrobe-library budget, not the first-load payload. Load the avatar plus one selected outfit. Fetch other pieces only when selected, report progress, cache successful GLBs under the versioned wardrobe cache, and release old GPU resources when switching outfits. Do not bundle high-poly source references into the initial mobile route.

## Current repository truth

This commit adds the generator and validation workflow only. It does not add fabricated GLB binaries. The generated files can only be produced and checked once the actual canonical Guriya base GLB is available to the Blender build environment. Until a human reviews the generated meshes and the browser animation tests pass, their status must remain procedural-blockout-review-required, not production-ready.
