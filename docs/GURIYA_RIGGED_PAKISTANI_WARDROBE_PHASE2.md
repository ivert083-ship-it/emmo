# Guriya Rigged Pakistani Wardrobe — Phase 2 Production Plan

Status: research-backed implementation specification. This document deliberately does not claim that static reference GLBs are interchangeable clothes.

## Goal

Build one Guriya avatar with separately selectable, skinned Pakistani garments that remain attached during Idle, Walk, Run, Twirl and Dance:

- upper garments: straight kameez, A-line kameez, Anarkali, peshwas, angrakha, peplum/short kurti, long kurta, abaya;
- lower garments: straight trouser, shalwar, Patiala shalwar, farshi shalwar, gharara, sharara, lehenga skirt;
- drapes: dupatta over both shoulders, one-shoulder dupatta, head drape, scarf/hijab;
- details: sleeves (straight, bell, bishop, puff), neckline variants, cuffs, daman borders, side slits, panels, waistbands;
- footwear and accessories: khussa, sandals, heels, jhumka, bangles, necklace, hair ornaments, clutch.

## Research findings and source suitability

### Modular character/clothing reference

- Poly Molly Bazaar Shopper: https://polymolly.dev/characters/bazaar-shopper-f
  - The publisher describes 112 garments across 12 slots, a 25-bone Mixamo-named humanoid rig, and 14 built-in animations plus optional animation-library clips.
  - This is a useful modular wardrobe and slot-design reference. Its Free License must be reviewed and preserved with any downloaded asset; do not assume it is CC0.
  - Important: matching a Mixamo-style skeleton does not automatically make every garment fit Guriya. The exact base mesh, rest pose, bone hierarchy, scale and weights still need validation.

### Rigged base mesh reference

- Grab3D Woman Base Mesh: https://grab3d.com/models/characters/woman-base-character/
  - Publisher describes a CC0 rigged woman base, a 305,702-triangle high-detail option with 4K textures, and a lighter rigged Walk/Run variant.
  - Suitable as a technical comparison/reference for topology, rigging and motion testing, not as a drop-in replacement for the established Guriya avatar without a deliberate migration.
  - Keep high-detail source separate from the mobile runtime version; bake/resize textures and create LODs before shipping.

### Pakistani clothing reference models

- Pakistani Woman in Shalwar Kameez: https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez
  - CC0 listing; complete dressed character, not an independent garment layer.
- Women's Salwar Kameez: https://mint.gg/free-3d-models/womens-salwar-kameez
  - CC0 listing; static garment study with tunic, trousers and dupatta. Useful as visual construction reference, not as a rigged outfit.
- Existing catalogue and source/credit register remain documented in GURIYA_COUTURE_LIBRARY.md.

### Rigged character source already in this repository

- Quaternius Ultimate Modular Women: https://quaternius.com/packs/ultimatemodularwomen.html
  - CC0 collection used by the existing local rigged variants. Keep the upstream License.txt with the imported files.
  - These are complete dressed character variants sharing a rig, not individual Pakistani clothing pieces.

## Non-negotiable compatibility gate

Before adding any garment to the live wardrobe, verify all of the following in Blender or an equivalent DCC tool:

1. Same avatar body dimensions, unit scale, forward axis and rest pose.
2. Garment has a real Armature modifier / skinning and uses the selected avatar skeleton, or has been explicitly retargeted.
3. Bone names and hierarchy are mapped; no silent bone-index assumptions.
4. Weight maps are normalized; each vertex has a bounded influence count; seams, armpits, elbows, knees, ankles and waist are inspected.
5. Body mesh is hidden only under covered garment regions where safe; no exposed holes during walk/run.
6. Test Idle, Walk, Run, Twirl and Dance at full range; inspect clipping at shoulders, elbows, hips, knees and dupatta edges.
7. Validate front, back, side and three-quarter views; inspect at mobile and desktop camera distances.
8. Record source URL, creator, exact license, modifications, file hash, triangle count, texture dimensions and rig identifier in the asset manifest.

A static GLB must remain a static reference card. Never label it wearable, skinned or animated merely because it can rotate in the viewer.

## Asset architecture

Recommended repository layout:

```
public/assets/guriya/
  avatar/
    guriya-base.glb
    rig-map.json
  wardrobe/
    tops/
    bottoms/
    dupattas/
    sleeves/
    footwear/
    accessories/
    materials/
  manifests/
    wardrobe-assets.json
    wardrobe-licenses.json
  previews/
    thumbnails/
```

Each wardrobe manifest entry should include:

- stable id, display name, category, silhouette, occasion, region/craft tags;
- GLB path, preview path, byte size, triangle count and texture budget;
- skeleton id, bone mapping version, rest-pose id, skinned boolean;
- compatible avatar version, body coverage mask, hidden-body groups;
- license identifier, creator, source URL, attribution text and modification note;
- quality tier (mobile / balanced / high), LOD paths and optional animation test results.

## Outfit fitting pipeline

1. Import the chosen Guriya base and preserve its skeleton as the canonical rig.
2. Model each garment against that exact body in its neutral pose. Use modest positive ease rather than scaling a finished character mesh.
3. Transfer/paint weights from the nearest body surface, then manually correct loose cloth and hanging fabric. Dupatta needs dedicated weights and should not be rigidly copied from the torso.
4. Split garments into meaningful independent pieces (kameez body, sleeves, lower garment, dupatta, shoes, accessories) while keeping material slots manageable.
5. Add body-coverage masks to avoid visible body-through-cloth without hiding hands, neck or feet incorrectly.
6. Export GLB with the canonical skeleton, embedded compressed textures and stable mesh names.
7. Run automated GLB checks (valid glTF, expected skeleton, non-empty weights, material/texture bounds, file size) before the model enters the catalogue.
8. Run browser motion checks in the actual Guriya stage; only then set `skinned: true` and enable outfit selection.

## Design collection to produce

The first coherent collection should be authored as complete coordinated sets, not disconnected random meshes:

1. Lawn daily suit: straight kameez + straight trouser + light dupatta.
2. Cotton casual: short kurti + shalwar + simple sleeve options.
3. Chikankari formal: long kameez + cigarette trouser + chiffon dupatta.
4. Peshwas: fitted bodice + paneled flared skirt + dupatta.
5. Gharara: short/medium kameez + fitted thigh + flared gharara panels.
6. Sharara: long kameez + wide flare from thigh/knee + dupatta.
7. Farshi shalwar: long kameez + wide pooled lower silhouette.
8. Anarkali: fitted upper body + circular flare + churidar.
9. Angrakha: overlapping front panels + tie detail + trouser.
10. Bridal lehenga: choli/kameez + separate skirt + dupatta + jewellery.
11. Phulkari set: simple base suit + embroidered regional dupatta.
12. Ajrak set: kurta + trouser + printed scarf.
13. Multani tilla set: long kameez + farshi shalwar + tilla borders.
14. Modest abaya: full-length outer layer + matching head scarf.
15. Winter velvet set: long velvet peshwas + warm shawl + khussa.

Each set needs multiple coordinated palettes and trim/material variants. Material recolouring is allowed only when the garment has named, separate material slots; otherwise create explicit variants.

## Runtime and performance budgets

A 100 MB collection is a reasonable *source-library target*, but not a reason to make every phone download 100 MB on first open.

- Keep the initial Guriya route lightweight: avatar + viewer runtime + one small starter outfit only.
- Download selected garments on demand and cache them after successful fetch.
- Prefer KTX2/Basis textures where the viewer pipeline supports them; otherwise use optimized WebP/PNG textures with sensible dimensions.
- Ship mobile LODs and desktop/high-detail LODs separately.
- Target a starter outfit below 3–5 MB compressed; keep most mobile garments below 2–4 MB each where visual quality permits.
- Keep individual GitHub files below GitHub's hard 100 MB limit; for larger source archives use Git LFS or release assets, not a giant ordinary Git blob.
- Show download size and loading state; support retry, cache reuse and graceful fallback.
- Avoid preloading every outfit. Preload only the avatar and the first selected/default look.

## Acceptance checklist

- [ ] One canonical Guriya avatar remains the only player character.
- [ ] Every wearable item is a separate skinned garment, not a complete character.
- [ ] Garments use the canonical skeleton and survive Walk/Run/Twirl without detaching.
- [ ] Dupatta has independently tuned weights and no severe body/arm clipping.
- [ ] Switching tops, bottoms, dupatta and shoes does not duplicate the body or reset the pose.
- [ ] Saved looks restore exact garment ids and material variants.
- [ ] Mobile first-open downloads only the base avatar and selected outfit.
- [ ] Offline reopen works for assets previously cached successfully.
- [ ] Every asset has a verified source and license record.
- [ ] UI labels static references separately from wearable rigged garments.

## Current truthful status

The repository's existing 3D gallery includes static Pakistani clothing references and separate rigged complete-character variants. The rigged Quaternius characters are not individual Pakistani outfits. This phase defines the safe path to real interchangeable clothing; it does not pretend that the current static GLBs have been skinned or fitted.
