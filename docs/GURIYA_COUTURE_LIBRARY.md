# Guriya Couture House — 3D Asset Sources & Build Notes

## What is in the catalogue

The Guriya tab now has one searchable 3D catalogue with three explicit asset types:

- **10 rigged character variants** — local Quaternius GLBs sharing one 62-bone skeleton and 24 animation clips each.
- **9 complete static characters** — fully dressed figures, not editable clothing layers.
- **5 garment studies** — separate clothing references shown on a mannequin form or as garment-only meshes.
- **1 accessory study** — a hijab mesh on a display bust.

There are **25 catalogue entries** in total. The 10 rigged models are stored locally and load one at a time; the original 15 models remain separate static character, garment and accessory references.

## 3D model source register

All listed assets are from Mint pages that identify the published GLB as **CC0 1.0 Universal**. The source page is linked in the app for each entry.

| Studio key | Asset | Type in app | Source |
|---|---|---|---|
| pakistani | Pakistani Woman in Shalwar Kameez | Complete character | https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez |
| teal | Women's Salwar Kameez | Garment study | https://mint.gg/free-3d-models/womens-salwar-kameez |
| bridal | Indian Bride in Red Lehenga | Complete character | https://mint.gg/free-3d-models/indian-bride-in-red-lehenga |
| embroidered | Palestinian Woman in Embroidered Dress | Complete character | https://mint.gg/free-3d-models/palestinian-woman-in-embroidered-dress |
| abaya | Arab Woman in Abaya | Complete character | https://mint.gg/free-3d-models/arab-woman-in-abaya |
| hijabWoman | Woman in Hijab | Complete character | https://mint.gg/free-3d-models/woman-in-hijab |
| indianSalwar | Indian Woman in Salwar Kameez | Complete character | https://mint.gg/free-3d-models/indian-woman-in-salwar-kameez |
| lehengaForm | Red Bridal Lehenga | Garment study | https://mint.gg/free-3d-models/red-bridal-lehenga |
| anarkali | Indian Anarkali Dress | Garment study | https://mint.gg/free-3d-models/indian-anarkali-dress |
| cottonKurti | Women's Cotton Kurti | Garment study | https://mint.gg/free-3d-models/womens-cotton-kurti |
| abayaForm | Black Abaya | Garment-only study | https://mint.gg/free-3d-models/black-abaya |
| hijabForm | Hijab Headscarf | Accessory on bust | https://mint.gg/free-3d-models/hijab-headscarf |
| bollywoodDancer | Bollywood Dancer in Pink Lehenga | Complete character · static dance pose | https://mint.gg/free-3d-models/bollywood-dancer |
| traditionalSari | Woman in Traditional Sari | Complete character | https://mint.gg/free-3d-models/woman-in-traditional-sari |
| maharani | Indian Maharani Queen in Purple Lehenga | Complete character | https://mint.gg/free-3d-models/indian-maharani-queen |

## Design book contents

The local design book has 25 editable design briefs covering construction, rather than pretending that clicking a brief re-stitches the GLB:

1. Mehndi Emerald Peshwas
2. Ivory Nikkah Gharara
3. Burgundy Velvet Formal
4. Pastel Lilac Peshwas
5. Teal Lawn Day Suit
6. Rose Pink Sharara
7. Mustard Cotton Kurti
8. Royal Green Anarkali
9. Seafoam Gharara Set
10. Peach Chiffon Pishwas
11. Maroon Bridal Lehenga
12. Black Abaya with Gold Edge
13. Indigo Festive Suit
14. Dusty Rose Gota Angrakha
15. Sapphire Chikankari Kurta Set
16. Punjab Phulkari Dupatta Suit
17. Sindhi Sheesha Mirrorwork Set
18. Multani Tilla Farshi Shalwar
19. Ivory Mukesh Nikkah Peshwas
20. Plum Velvet Royal Peshwas
21. Sindhi Ajrak Print Kurta Set
22. Kashmiri Sozni Shawl Set
23. Seafoam Organza Angrakha Sharara
24. Champagne Tissue Bridal Lehenga
25. Black Tilla Modest Abaya Set

The briefs identify fabric, silhouette, embroidery placement, dupatta, lower garment, palette and a construction note. They can be copied or downloaded as TXT.

Design references used while preparing the brief library:
- [Karigur — Gharara, Sharara and Lehenga silhouette guide](https://karigur.com/blogs/craft-library/gharara-sharara-lehenga-guide)
- [Pakistani Designer Dresses — sea-green addawork bridal ensemble](https://pakistanidesignerdresses.com/products/haris-shakeel-sea-green)
- [Pakistani bridal embroidered component reference](https://www.dressyzone.com/products/embroidered-chiffon-dress-dz18415)
- [Embroidery craft notes: zardozi, dabka, tilla, gota and mirrorwork](https://kifat.com/blogs/news/pakistani-designer-embroidery-styles-explained)
- [Phulkari of Punjab and zardozi techniques — participant handbook](https://www.sscamh.com/public/backend-assets/js/ckfinder/files/PH_Hand%20Embroidrer-Addawala_ENG_V4-compressed.pdf)
- [South Punjab textile craft research — gota kinari, salma sitara and hand embroidery](https://fid4sa-repository.ub.uni-heidelberg.de/3438/1/Cultural_Expressions%20South%20Punjab.pdf)
- [Angrakha, peshwas and gharara bridal silhouette notes](https://www.urdupoint.com/women/en/article/apparel/anghra-kurta-lehenga-choli-aur-pashwas-aroosi-joron-mein-maqbool-1929.html)
- [Traditional Pakistani dress embroidery: zari, dabka and gota](https://salmaqadir.com/blogs/salmaqadir-diaries/pakistani-dress-embroidery-guide)
- [Regional embroidery styles: Phulkari, Sindhi mirrorwork, Swati and tilla](https://askanigroup.com/blog/types-of-pakistani-embroidery-a-guide-to-traditional-embroidery-styles)

These pages are visual/craft references, not files copied into this repository. The design briefs are original text written for this app.

## Performance and offline behaviour

- The model-viewer 4.4.0 runtime and first Pakistani GLB are warmed early; the first GLB also has high-priority preload in the document head.
- Other GLBs download only when the user selects them. After a successful CORS-readable download, the file is stored in Cache Storage under emmo-guriya-models-v2.
- Existing files in emmo-guriya-models-v1 are checked and migrated to v2 when accessed, so the previous offline cache is not discarded.
- The service worker app-shell version is emmo-family-world-v59; both Guriya model caches survive shell upgrades.
- The model viewer is loaded from jsDelivr with unpkg fallback. Direct Mint source loading remains as a fallback if the local Blob/cache route fails.
- First-ever downloads still need a network connection. A successful cache lets that selected model reopen offline on the same browser/device, subject to browser storage policy.
- Model thumbnails are source GLB renders. They are not fabricated 2D dress drawings.

## Important capability limits

The current 12 GLBs are **static meshes**. They do not provide:
- a shared base avatar with interchangeable garment layers;
- skeletal rigging or clothing skin weights;
- walk/run clips;
- cloth simulation or cloth physics;
- automatic fit/size adaptation;
- live re-colouring of the original model materials.

The app labels complete-character models, garment studies and accessory busts separately. A true avatar dress-up system requires compatible source avatar + individual garment meshes, a common skeleton, correctly painted weights, and in-browser fit/animation testing. Those assets and steps are a separate production phase.

## Model viewer

- Google model-viewer runtime 4.4.0: https://modelviewer.dev/
- Runtime package is Apache-2.0; each GLB has its own licence noted above.
- CC0 1.0 Universal deed: https://creativecommons.org/publicdomain/zero/1.0/

## New HD Studio tailoring and interaction controls

The separate HD Beauty Studio now includes a custom look layer for:
- kameez/kurta/anarkali/pishwas/frock/blouse/angarkha/abaya silhouettes;
- shalwar, pants, churidar, gharara, sharara and lehenga bottoms;
- full, three-quarter, cap, bell and bishop sleeves;
- round, V, square, boat and keyhole neckline trims;
- cotton/lawn, silk, velvet, organza and chiffon fabric finishes;
- independent kameez, lower garment, dupatta and embroidery colours;
- zardozi, tilla, gota, phulkari, mirror, chikankari, bandhani, ajrak and border craft treatments.

The makeup panel also contains lipstick, blush and eyeshadow brush gestures with the selected colour. The 3D tool GLBs remain user-triggered previews.

The main 3D rig test includes clip playback speed, Loop / Play once / Ping-pong, a live timeline scrubber and restart. The service-worker shell was advanced to v59 so the updated UI modules are refreshed on installed clients.

## Additional rig and garment research

These external sources were evaluated for later wardrobe development:
- Poly Molly Market Visitor (woman): modular clothing slots and a Mixamo-compatible 25-bone rig. https://polymolly.dev/characters/market-visitor-f
- Vinish.Dev animation mannequins: 65-bone Mixamo-style rig; CC BY 4.0 attribution required. https://vinish.dev/free-3d-models/character-animations
- Grab3D Woman Base Mesh: CC0 base mesh with a separate rigged walk/run variant. https://grab3d.com/models/characters/woman-base-character/

## Rig-source acquisition audit — 21 December 2026

The Innerscene CC0 female-base listing advertises 163 bones and an A-pose rig, but the publisher download endpoint returned an anti-bulk-download placeholder rather than the advertised model. Inspection found one mesh node, zero skins and zero animation clips. The measured response is preserved in `reports/innerscene-rig-inspection.json`, the wardrobe manifest marks the candidate as blocked, and the Blender acquisition workflow now checks for a real skin and animation before considering a downloaded rig usable.

## Local rigged character collection — 2.4

The studio now ships ten local GLB character variants from Quaternius' **Ultimate Modular Women Pack**: Adventurer, Casual, Formal, Medieval, Punk, Sci-Fi, Soldier, Suit, Witch and Worker.
- Official pack: https://quaternius.com/packs/ultimatemodularwomen.html
- Source mirror used for the downloadable glTF files: https://github.com/agentkaerf/FreeModels/tree/main/Ultimate%20Modular%20Women%20-%20April%202022
- Licence: CC0 1.0. The source pack's License.txt is preserved alongside the assets.
- Each converted local GLB has a 62-joint CharacterArmature, 24 embedded animation clips and 4–5 mesh parts.
- GLB files are approximately 1.54–1.75 MiB each, have no external texture dependencies, and are loaded one at a time through the existing model cache. This keeps the first page load light.
- Animation clip controls now work on any of these models via the existing model-viewer availableAnimations, play() and pause() APIs.
- The rigged filter shows only the new animated variants. The Rig & Motion Test loads the local Suit GLB rather than depending on a third-party runtime download.

**Important distinction:** these ten are complete dressed character variants that share one skeleton and animation set. They are not ten separate Pakistani garments, and they do not yet replace the original Guriya avatar with independently fitted kameez, shalwar, gharara, sharara, lehenga, dupatta or shoes. Existing Pakistani garment studies remain reference assets until their meshes are fitted and skin-weighted to the selected base avatar. No cloth physics or garment/body collision system is claimed.
