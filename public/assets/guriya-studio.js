/* EMMO Guriya Couture Studio 2.4 — local-first rigged character collection.
   The Quaternius variants are complete CC0 characters sharing a 62-bone rig
   and 24 clips. They are not represented as individual fitted Pakistani
   garments. Existing static garment studies remain clearly labelled. */
(() => {
  "use strict";

  const MODEL_CACHE = "emmo-guriya-models-v2";
  const LEGACY_MODEL_CACHE = "emmo-guriya-models-v1";
  const MAX_MODEL_CACHE_BYTES = 100 * 1024 * 1024;
  const MAX_MODEL_CACHE_ENTRIES = 32;
  const FAVORITES_KEY = "emmo_guriya_favorites_v2";
  const HISTORY_KEY = "emmo_guriya_history_v1";
  const ANIMATION_SPEED_KEY = "emmo_guriya_animation_speed_v1";
  let animationTimelineFrame = 0;

  const MODELS = {
    riggedAdventurer: {
      title: "Rigged Adventurer Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete adventurer character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Adventurer outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.64 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/adventurer.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Adventurer full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedCasual: {
      title: "Rigged Casual Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete casual character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Casual outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.59 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/casual.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Casual full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedFormal: {
      title: "Rigged Formal Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete formal character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Formal outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.56 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/formal.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Formal full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedMedieval: {
      title: "Rigged Medieval Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete medieval character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Medieval outfit materials",
      craft: "5 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.64 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/medieval.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Medieval full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedPunk: {
      title: "Rigged Punk Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete punk character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Punk outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.54 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/punk.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Punk full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedScifi: {
      title: "Rigged Sci-Fi Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete sci-fi character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Sci-Fi outfit materials",
      craft: "5 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.71 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/scifi.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Sci-Fi full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedSoldier: {
      title: "Rigged Soldier Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete soldier character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Soldier outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.75 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/soldier.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Soldier full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedSuit: {
      title: "Rigged Suit Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete suit character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Suit outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.60 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/suit.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Suit full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedWitch: {
      title: "Rigged Witch Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete witch character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Witch outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.64 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/witch.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Witch full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    riggedWorker: {
      title: "Rigged Worker Character",
      short: "62-bone rig · 24 clips · local GLB",
      description: "Complete worker character variant from Quaternius' CC0 modular women collection. Shares the same 62-bone CharacterArmature and 24 embedded animation clips as the other variants. This is a complete dressed character, not a separate Pakistani garment fitted to the original Guriya body.",
      type: "character", typeLabel: "Rigged & animated · 62 bones",
      silhouette: "Full-body modular character variant",
      fabric: "Worker outfit materials",
      craft: "4 independently named mesh parts on the shared character rig",
      occasion: "Rigged character library",
      facts: "1.56 MB · 62-bone rig · 24 animations · CC0 1.0",
      source: "https://quaternius.com/packs/ultimatemodularwomen.html",
      src: "/assets/guriya/wardrobe/worker.glb",
      preview: "https://raw.githubusercontent.com/agentkaerf/FreeModels/main/Ultimate%20Modular%20Women%20-%20April%202022/Preview.jpg",
      alt: "Quaternius Worker full-body rigged female 3D character",
      rigged: true, animationCount: 24, skeleton: "CharacterArmature · 62 bones"
    },
    pakistani: {
      title: "Burgundy Pakistani Shalwar Kameez",
      short: "Burgundy suit · cream dupatta",
      description: "Long burgundy kameez with matching loose trousers, cream dupatta and traditional flats.",
      type: "character", typeLabel: "Static 3D character · no rig",
      silhouette: "Long kameez + loose shalwar",
      fabric: "Matte woven suit with a soft dupatta",
      craft: "Clean neckline and coordinated dupatta drape",
      occasion: "Everyday / cultural look",
      facts: "1.4 MB · 19,636 triangles · 3 textures · CC0 1.0",
      source: "https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez",
      src: "https://cdn.mint.gg/owned-artifacts/4f023028fd1ff0acc6d0ca85ce2055dd652da29319b2425e6f7f0f01ed8f4edd",
      preview: "https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez.webp",
      alt: "3D render of a woman in burgundy Pakistani shalwar kameez with cream dupatta"
    },
    teal: {
      title: "Teal Embroidered Salwar Kameez",
      short: "Teal suit · gold neckline",
      description: "Teal tunic with matching trousers, gold neckline and hem detail, plus a pale blue dupatta.",
      type: "garment", typeLabel: "Garment on display form",
      silhouette: "Straight kameez + loose trousers",
      fabric: "Soft teal fabric with sheer dupatta",
      craft: "Gold embroidered neckline and hem trim",
      occasion: "Festive / semi-formal",
      facts: "1.6 MB · 19,320 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/womens-salwar-kameez",
      src: "https://cdn.mint.gg/owned-artifacts/9bdaace0375da6cd4414280316fad42e66b739cdda1024ac5d5bbdcbb4651439",
      preview: "https://mint.gg/free-3d-models/womens-salwar-kameez.webp",
      alt: "3D render of teal salwar kameez with gold embroidered neckline and dupatta"
    },
    bridal: {
      title: "Red Bridal Lehenga Look",
      short: "Red bridal · gold details",
      description: "A complete bridal character in a deep red lehenga look with gold-inspired details and dupatta.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Fitted blouse + flared lehenga",
      fabric: "Bridal silk-style finish",
      craft: "Gold-style trims and coordinated dupatta",
      occasion: "Wedding / bridal inspiration",
      facts: "2.5 MB · 19,234 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/indian-bride-in-red-lehenga",
      src: "https://cdn.mint.gg/owned-artifacts/417a12226aa78dd6e44c240ad89f2a18b129c15eb709b1f5c76ce6a85030e2c3",
      preview: "https://mint.gg/free-3d-models/indian-bride-in-red-lehenga.webp",
      alt: "3D character in a deep red bridal lehenga"
    },
    embroidered: {
      title: "Embroidered Long Dress",
      short: "Dark dress · red detailing",
      description: "A fully dressed figure wearing a dark floor-length embroidered dress and white headscarf.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Floor-length straight dress",
      fabric: "Dark woven look with scarf",
      craft: "Deep red embroidery across the upper dress",
      occasion: "Traditional / formal inspiration",
      facts: "1.3 MB · 19,430 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/palestinian-woman-in-embroidered-dress",
      src: "https://cdn.mint.gg/owned-artifacts/d83a0ca505953378cf51410cfe96836ba89bacfdbf0b28a88a7d33ab1995a216",
      preview: "https://mint.gg/free-3d-models/palestinian-woman-in-embroidered-dress.webp",
      alt: "3D character in dark embroidered dress with white headscarf"
    },
    abaya: {
      title: "Black Abaya Character",
      short: "Black abaya · modest look",
      description: "A complete character in a black abaya and matching hijab.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Long modest outer layer",
      fabric: "Matte black abaya finish",
      craft: "Flowing sleeves and simple clean lines",
      occasion: "Modest / everyday",
      facts: "1.2 MB · 19,650 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/arab-woman-in-abaya",
      src: "https://cdn.mint.gg/owned-artifacts/5b55e5e388b7e5b755f656a861e523b893d274d20009e45700fb92cfe007f0d8",
      preview: "https://mint.gg/free-3d-models/arab-woman-in-abaya.webp",
      alt: "3D character in black abaya and hijab"
    },
    hijabWoman: {
      title: "Navy Tunic & Grey Hijab",
      short: "Navy tunic · grey hijab",
      description: "A realistic full-body woman wearing a navy long tunic, loose grey trousers, light grey hijab and flats.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Long tunic + loose trousers",
      fabric: "Matte navy and grey outfit",
      craft: "Layered hijab and simple crossbody detail",
      occasion: "Modest / everyday",
      facts: "1.3 MB · 19,430 triangles · 3 textures · CC0 1.0",
      source: "https://mint.gg/free-3d-models/woman-in-hijab",
      src: "https://cdn.mint.gg/owned-artifacts/74e54ff8cd345bdec3aff8b475b9e90a44b396c4095002d4d9619b1c9f2ce82a",
      preview: "https://mint.gg/free-3d-models/woman-in-hijab.webp",
      alt: "Realistic full-body 3D woman wearing a grey hijab and navy tunic"
    },
    indianSalwar: {
      title: "Teal Salwar with Mustard Dupatta",
      short: "Teal salwar · mustard dupatta",
      description: "A complete figure wearing a teal salwar kameez with matching trousers and bright mustard dupatta.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Classic salwar kameez",
      fabric: "Teal woven suit with contrasting dupatta",
      craft: "Contrasting dupatta styling",
      occasion: "Festive / cultural",
      facts: "1.5 MB · 19,902 triangles · 3 textures · CC0 1.0",
      source: "https://mint.gg/free-3d-models/indian-woman-in-salwar-kameez",
      src: "https://cdn.mint.gg/owned-artifacts/5f92455cdd064c7f987a47f94917f7309090839b1d6b63fb33b9d688e9382078",
      preview: "https://mint.gg/free-3d-models/indian-woman-in-salwar-kameez.webp",
      alt: "3D woman in teal salwar kameez and mustard dupatta"
    },
    lehengaForm: {
      title: "Red Bridal Lehenga — Garment Study",
      short: "Red blouse · flared skirt",
      description: "The garment itself, displayed on a white mannequin torso: fitted blouse, full flared lehenga and draped dupatta.",
      type: "garment", typeLabel: "Garment on display form",
      silhouette: "Fitted blouse + full lehenga",
      fabric: "Red bridal fabric with soft sheen",
      craft: "Gold-toned borders on hem, sleeves and dupatta",
      occasion: "Bridal construction reference",
      facts: "2.3 MB · 19,486 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/red-bridal-lehenga",
      src: "https://cdn.mint.gg/owned-artifacts/d3f98ce84f8eb1fbc0864452f105366eb7f0323a294b819ee2800ed5d7b941b6",
      preview: "https://mint.gg/free-3d-models/red-bridal-lehenga.webp",
      alt: "Red bridal lehenga garment on a white mannequin torso"
    },
    anarkali: {
      title: "Emerald Anarkali — Garment Study",
      short: "Emerald flare · gold hem",
      description: "Long green Anarkali on a white mannequin torso, with fitted embroidered bodice, flared skirt and sheer dupatta.",
      type: "garment", typeLabel: "Garment on display form",
      silhouette: "Fitted bodice + circular flared skirt",
      fabric: "Emerald green soft-finish fabric",
      craft: "Gold patterned hem and dupatta trim",
      occasion: "Festive / wedding guest",
      facts: "2.8 MB · 19,510 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/indian-anarkali-dress",
      src: "https://cdn.mint.gg/owned-artifacts/d4fdce6071073dfa385ea961687f951ec8e72d707bdbd168238758af2e2d10f8",
      preview: "https://mint.gg/free-3d-models/indian-anarkali-dress.webp",
      alt: "Emerald green Anarkali garment on a white mannequin torso"
    },
    cottonKurti: {
      title: "Mustard Cotton Kurti — Garment Study",
      short: "Mustard cotton · geometric borders",
      description: "Long mustard cotton kurti on a mannequin torso with three-quarter sleeves and a side slit.",
      type: "garment", typeLabel: "Garment on display form",
      silhouette: "Straight long kurti",
      fabric: "Cotton / lawn-style daily fabric",
      craft: "Geometric embroidered neck, cuffs and hem borders",
      occasion: "Everyday / summer",
      facts: "2.3 MB · 19,488 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/womens-cotton-kurti",
      src: "https://cdn.mint.gg/owned-artifacts/9f21a2ba0cf10ac564bc763e5fd132734a819fa1a8a92c85391d565fb4665988",
      preview: "https://mint.gg/free-3d-models/womens-cotton-kurti.webp",
      alt: "Mustard cotton kurti garment displayed on a white mannequin torso"
    },
    abayaForm: {
      title: "Charcoal Batwing Abaya — Garment Study",
      short: "Charcoal · wide flowing sleeves",
      description: "An empty garment mesh showing a loose, floor-length batwing abaya with round neckline and soft folds.",
      type: "garment", typeLabel: "Garment only · no body",
      silhouette: "Floor-length batwing cut",
      fabric: "Dark charcoal matte fabric",
      craft: "Clean neckline and wide sleeves",
      occasion: "Modest / abaya construction reference",
      facts: "1.1 MB · 18,856 triangles · CC0 1.0",
      source: "https://mint.gg/free-3d-models/black-abaya",
      src: "https://cdn.mint.gg/owned-artifacts/4e606beab9d362d2e168044ae719814c7a24a24eb2efe9a469495f15ca1cadca",
      preview: "https://mint.gg/free-3d-models/black-abaya.webp",
      alt: "Empty charcoal batwing abaya garment mesh"
    },
    hijabForm: {
      title: "Teal Hijab — Accessory Study",
      short: "Teal headscarf · soft folds",
      description: "A separate hijab accessory displayed on a bust form, for drape and shape reference.",
      type: "accessory", typeLabel: "Accessory on bust",
      silhouette: "Headscarf / hijab wrap",
      fabric: "Teal fabric with soft folded drape",
      craft: "Face opening and shoulder fall",
      occasion: "Hijab styling reference",
      facts: "1.3 MB · 19,452 triangles · 3 textures · CC0 1.0",
      source: "https://mint.gg/free-3d-models/hijab-headscarf",
      src: "https://cdn.mint.gg/owned-artifacts/73dd1c4255916bf16d90063248dd644d175dbda7be87f25e4be9f2ba6c2b1136",
      preview: "https://mint.gg/free-3d-models/hijab-headscarf.webp",
      alt: "Teal hijab headscarf displayed on a bust form"
    },
    bollywoodDancer: {
      title: "Fuchsia Lehenga Dance Pose",
      short: "Pink lehenga · gold border",
      description: "A complete figure in a deep pink lehenga with a cropped embroidered blouse, wide gold hem and flowing dupatta. The raised-arm dance pose is a single static display pose.",
      type: "character", typeLabel: "Complete 3D character · static pose",
      silhouette: "Cropped blouse + full flared lehenga",
      fabric: "Fuchsia silk-look skirt with sheer flowing dupatta",
      craft: "Wide gold hem, embroidered blouse and bangle details",
      occasion: "Mehndi / sangeet inspiration",
      facts: "2.3 MB · 19,120 triangles · 3 textures · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/bollywood-dancer",
      src: "https://cdn.mint.gg/owned-artifacts/642aeb257c9aa8ccd1d20eedee500f6aac82e8815dd7c1f641aaa092af0514a2",
      preview: "https://mint.gg/free-3d-models/bollywood-dancer.webp",
      alt: "Static 3D character in fuchsia lehenga with gold border and raised-arm dance pose"
    },
    traditionalSari: {
      title: "Ruby Red Traditional Sari",
      short: "Red sari · broad gold border",
      description: "A complete dressed figure wearing a deep red sari with broad gold edging, matching blouse and a long braid.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Draped sari + fitted short-sleeve blouse",
      fabric: "Deep red sari with gold woven-looking border",
      craft: "Wide gold pallu edge and matching blouse accents",
      occasion: "Traditional / formal inspiration",
      facts: "1.8 MB · 18,896 triangles · 3 textures · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/woman-in-traditional-sari",
      src: "https://cdn.mint.gg/owned-artifacts/6056a767de1fea74534778be696637a8c2b0c7ec2c7bccd2ec3b4152da38de92",
      preview: "https://mint.gg/free-3d-models/woman-in-traditional-sari.webp",
      alt: "Complete 3D character in a deep red sari with wide gold border"
    },
    maharani: {
      title: "Royal Purple Maharani Lehenga",
      short: "Purple lehenga · royal gold",
      description: "A complete royal character in a purple lehenga with elaborate gold embroidery, crown, sheer veil and jewellery.",
      type: "character", typeLabel: "Complete 3D character",
      silhouette: "Full lehenga + fitted ornate bodice",
      fabric: "Purple velvet/silk-look bridal fabric with veil",
      craft: "Gold ornamental bodice and lehenga hem with jewellery",
      occasion: "Royal / bridal inspiration",
      facts: "3.0 MB · 19,048 triangles · 3 textures · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/indian-maharani-queen",
      src: "https://cdn.mint.gg/owned-artifacts/4db55ab719816ad3283ab4950073269e503d0890af5881215328577744557f2b",
      preview: "https://mint.gg/free-3d-models/indian-maharani-queen.webp",
      alt: "Complete royal character in purple lehenga with gold embroidery and crown"
    }
  };

  const DESIGNS = [
    { id:"mehndi-emerald", name:"Mehndi Emerald Peshwas", category:"Festive", palette:["#0e6654","#b48a43","#f1e1b8"], fabric:"Raw silk base with a sheer organza dupatta.", silhouette:"Long flared peshwas with fitted bodice and gathered panels.", embroidery:"Dense dabka and gota-inspired neckline, sleeve edges and broad daman border.", dupatta:"Four-sided organza border with small scattered motifs.", trouser:"Straight raw-silk trouser.", finish:"Antique gold, emerald and warm ivory.", note:"Keep the bodice detail concentrated; let the skirt flare stay readable from a distance." },
    { id:"ivory-nikah", name:"Ivory Nikkah Gharara", category:"Bridal", palette:["#eee3ca","#c9ad73","#9b8167"], fabric:"Ivory silk with soft net dupatta.", silhouette:"Short fitted kurti with a paneled wide gharara and knee-level flare join.", embroidery:"Zardozi-inspired neck, hem, gharara panels and scalloped border.", dupatta:"Ivory net with pearl edging and small corner motifs.", trouser:"Gharara with visible gathers at the knee seam.", finish:"Ivory, champagne gold and muted rose.", note:"The gharara seam and flare are signature construction features; preserve them in the pattern." },
    { id:"velvet-burgundy", name:"Burgundy Velvet Formal", category:"Formal", palette:["#581d35","#b58b49","#ead9bd"], fabric:"Deep burgundy velvet shirt with chiffon dupatta.", silhouette:"Long straight shirt with side slits and slim straight trouser.", embroidery:"Antique-gold zari neckline, cuffs and daman; small motifs spaced across the front.", dupatta:"Light chiffon with a narrow border so the velvet remains the focus.", trouser:"Straight trouser in matching matte fabric.", finish:"Burgundy, antique gold and champagne.", note:"Use a restrained motif repeat on the front to avoid visual clutter." },
    { id:"lilac-peshwas", name:"Pastel Lilac Peshwas", category:"Festive", palette:["#b9a0d6","#eee1ef","#b99a63"], fabric:"Lilac organza overlay over a soft silk lining.", silhouette:"Ankle-length peshwas with a fitted waist and layered flare.", embroidery:"Resham floral vines, pearl clusters and a delicate neckline.", dupatta:"Light lilac organza with floral corner embroidery.", trouser:"Narrow straight trouser in matching silk.", finish:"Lilac, pearl white and pale champagne.", note:"Keep embroidery fine and airy; avoid making the sheer overlay look heavy." },
    { id:"teal-lawn", name:"Teal Lawn Day Suit", category:"Everyday", palette:["#0f6c68","#e7d6b9","#d6a85c"], fabric:"Breathable cotton lawn with a light chiffon dupatta.", silhouette:"Straight mid-calf kameez with side slits and relaxed shalwar.", embroidery:"Small neckline stitchwork and a printed or embroidered daman strip.", dupatta:"Lightweight two-tone chiffon with narrow edge finishing.", trouser:"Relaxed tapered shalwar.", finish:"Deep teal, sand and muted ochre.", note:"A daily-wear suit should feel light: keep border width and embellishment low." },
    { id:"rose-sharara", name:"Rose Pink Sharara", category:"Wedding Guest", palette:["#d98da0","#f5d9dd","#ae8b4d"], fabric:"Rose chiffon shirt over silk lining; net dupatta.", silhouette:"Short kameez with a two-tier flared sharara.", embroidery:"Mirror-inspired accents, resham flowers and a scalloped shirt hem.", dupatta:"Soft net with small motifs and a four-side edge.", trouser:"Sharara with two flared panels and a clean join.", finish:"Rose pink, blush and antique gold.", note:"Keep the two sharara flare tiers distinct; do not flatten them into a straight trouser." },
    { id:"mustard-kurti", name:"Mustard Cotton Kurti", category:"Everyday", palette:["#d2a33d","#a44e35","#f4e3b6"], fabric:"Cotton or lawn with a breathable matte finish.", silhouette:"Straight long kurti with three-quarter sleeves and side slits.", embroidery:"Geometric thread borders at neckline, cuffs and hem.", dupatta:"Optional light cotton voile in cream or rust.", trouser:"Straight cotton trouser or tulip shalwar.", finish:"Mustard, rust and warm cream.", note:"Use the hem border as the main design anchor and keep the body mostly open." },
    { id:"royal-anarkali", name:"Royal Green Anarkali", category:"Wedding Guest", palette:["#0e6b48","#d9b768","#e8dfc9"], fabric:"Silk-look green fabric with sheer dupatta.", silhouette:"Fitted upper bodice with a full circular Anarkali flare.", embroidery:"Gold patterned hem, cuff detail and narrow bodice motifs.", dupatta:"Pale green sheer dupatta with gold edge.", trouser:"Slim churidar-style trouser.", finish:"Emerald, antique gold and pale sage.", note:"The skirt volume and hem border are the key visual features." },
    { id:"seafoam-gharara", name:"Seafoam Gharara Set", category:"Formal", palette:["#92bdb1","#f4e9d7","#b18b50"], fabric:"Seafoam organza shirt over raw-silk lining.", silhouette:"Short shirt with a paneled gharara and high flare seam.", embroidery:"Gold addawork-inspired floral panels and daman border.", dupatta:"Sheer organza with scalloped edge.", trouser:"Wide gharara with vertical panel lines.", finish:"Seafoam, ivory and soft gold.", note:"Use vertical embroidery panels to lengthen the gharara without hiding the flare." },
    { id:"peach-pishwas", name:"Peach Chiffon Pishwas", category:"Festive", palette:["#e5a78f","#f8e2d4","#b9946b"], fabric:"Peach chiffon over a smooth satin lining.", silhouette:"Fitted waist and long gathered pishwas skirt.", embroidery:"Scalloped floral daman, light sleeve motifs and a narrow neck border.", dupatta:"Peach net with corner motifs and a fine edge.", trouser:"Straight matching trouser.", finish:"Peach, warm ivory and brushed champagne.", note:"Keep the chiffon light and transparent over the lining; use low-density motifs." },
    { id:"maroon-lehenga", name:"Maroon Bridal Lehenga", category:"Bridal", palette:["#651c32","#c49a50","#ead9c3"], fabric:"Raw silk or velvet lehenga with net dupatta.", silhouette:"Fitted choli, full circular lehenga and draped dupatta.", embroidery:"Zari floral jaal on skirt panels, broad hem border and embellished blouse neckline.", dupatta:"Net with heavy two-side border and lighter center.", trouser:"No separate trouser; lehenga skirt is the lower garment.", finish:"Maroon, antique gold and champagne.", note:"Keep the hem embroidery heavier than the upper skirt to create a balanced bridal silhouette." },
    { id:"black-abaya", name:"Black Abaya with Gold Edge", category:"Modest", palette:["#20252a","#bb9a59","#d9d3c7"], fabric:"Matte nida-style outer fabric with a smooth drape.", silhouette:"Floor-length open abaya with wide sleeves and a modest inner layer.", embroidery:"Tonal front piping with restrained gold cuff and sleeve-edge accents.", dupatta:"Matching black chiffon or modal hijab.", trouser:"Straight modest trouser underneath.", finish:"Charcoal black, antique gold and soft stone.", note:"The abaya should read as an outer layer; keep the sleeve opening and front fall clear." },
    { id:"indigo-festive", name:"Indigo Festive Suit", category:"Formal", palette:["#233b73","#d6b56a","#f2e9d7"], fabric:"Indigo silk-blend shirt with organza dupatta.", silhouette:"Long straight shirt with side slits and relaxed palazzo trouser.", embroidery:"Gold and ivory resham neckline, sleeve cuffs and a vertical front panel.", dupatta:"Indigo organza with a fine metallic edge.", trouser:"Wide palazzo with a clean hem.", finish:"Indigo, warm ivory and brushed gold.", note:"Use the front vertical panel to create length; let the dupatta remain sheer." },

  {
    "id": "dusty-rose-angrakha",
    "name": "Dusty Rose Gota Angrakha",
    "category": "Wedding Guest",
    "palette": [
      "#c88991",
      "#d5b168",
      "#f0dfd7"
    ],
    "fabric": "Dusty rose raw silk with a light organza dupatta.",
    "silhouette": "Cross-over angrakha front with side ties and straight trouser.",
    "embroidery": "Gota-patti floral appliqué focused on the diagonal overlap, cuffs and daman.",
    "dupatta": "Rose organza with narrow gota kinari and corner motifs.",
    "trouser": "Straight raw-silk trouser with a slim hem.",
    "finish": "Dusty rose, antique gold and pearl blush.",
    "note": "Keep the wrap overlap secure with inner ties and a modest inner panel; the diagonal line is the signature."
  },
  {
    "id": "sapphire-chikankari",
    "name": "Sapphire Chikankari Kurta Set",
    "category": "Day Formal",
    "palette": [
      "#315a89",
      "#e7e3d6",
      "#b8a16a"
    ],
    "fabric": "Light cotton voile or lawn with breathable lining.",
    "silhouette": "Straight mid-calf kurta with side slits and tapered trouser.",
    "embroidery": "Fine tonal floral chikankari concentrated at neckline, sleeves and front sprigs.",
    "dupatta": "Soft ivory voile with delicate scalloped edge.",
    "trouser": "Slim straight cotton trouser.",
    "finish": "Sapphire blue, ivory and muted champagne.",
    "note": "Keep stitchwork airy and low-relief; use negative space so delicate white-on-blue detailing stays visible."
  },
  {
    "id": "phulkari-cotton",
    "name": "Punjab Phulkari Dupatta Suit",
    "category": "Cultural Festive",
    "palette": [
      "#b83d48",
      "#f0b64f",
      "#2e5f57"
    ],
    "fabric": "Hand-spun cotton or khaddar base with a soft cotton dupatta.",
    "silhouette": "Relaxed straight kameez with side slits and comfortable shalwar.",
    "embroidery": "Bright silk-floss geometric and floral phulkari motifs placed mainly on the dupatta.",
    "dupatta": "Statement phulkari odhni with dense counted-thread patterning.",
    "trouser": "Relaxed Punjabi shalwar with gathered ankle.",
    "finish": "Crimson, marigold, bottle green and natural cotton.",
    "note": "Let the dupatta carry the dense embroidery; keep the shirt restrained so the handwork remains the focal point."
  },
  {
    "id": "sindhi-sheesha",
    "name": "Sindhi Sheesha Mirrorwork Set",
    "category": "Regional Festive",
    "palette": [
      "#a72d42",
      "#e7a63e",
      "#1f6c60"
    ],
    "fabric": "Cotton-silk or lightweight raw silk with a breathable lining.",
    "silhouette": "Hip-length embroidered tunic with a wide sharara.",
    "embroidery": "Small framed mirror-work motifs with dense multicolour thread around the neckline, cuffs and hem.",
    "dupatta": "Plain warm-cream dupatta with a narrow mirror-work edge.",
    "trouser": "Two-panel sharara with a clear flare seam.",
    "finish": "Deep red, turquoise, marigold and warm ivory.",
    "note": "Space mirrors evenly and secure each one with stitched frames; avoid hard embellishment where fabric must bend."
  },
  {
    "id": "multani-tilla-farshi",
    "name": "Multani Tilla Farshi Shalwar",
    "category": "Formal",
    "palette": [
      "#174f55",
      "#c9a35d",
      "#efe2c8"
    ],
    "fabric": "Deep teal jamawar-style shirt with soft silk farshi shalwar.",
    "silhouette": "Short-to-mid kameez with a dramatic wide farshi shalwar spread.",
    "embroidery": "Fine tilla metallic outlines along neckline, sleeve cuffs and shirt hem; restrained motifs on the lower panel.",
    "dupatta": "Sheer ivory organza with teal and gold four-side border.",
    "trouser": "Wide farshi shalwar with generous volume and a clean floor-skimming drape.",
    "finish": "Deep teal, aged gold and ivory.",
    "note": "Preserve generous lower-leg width and enough fabric volume for the farshi spread; do not cut it like a narrow straight trouser."
  },
  {
    "id": "ivory-mukesh-peshwas",
    "name": "Ivory Mukesh Nikkah Peshwas",
    "category": "Bridal",
    "palette": [
      "#efe5d2",
      "#c7a96a",
      "#d6c0b3"
    ],
    "fabric": "Ivory chiffon or organza overlay over silk lining.",
    "silhouette": "Fitted waist with multi-panel ankle-length peshwas flare.",
    "embroidery": "Light mukesh/badla shimmer with delicate floral resham at bodice and hem.",
    "dupatta": "Ivory net with a fine pearl and mukaish edge.",
    "trouser": "Straight ivory trouser with a soft narrow hem.",
    "finish": "Ivory, champagne and muted rose.",
    "note": "Distribute shimmer lightly and retain visible gaps between motifs for a soft nikkah finish."
  },
  {
    "id": "plum-velvet-peshwas",
    "name": "Plum Velvet Royal Peshwas",
    "category": "Winter Formal",
    "palette": [
      "#482342",
      "#b18a51",
      "#dfd1c2"
    ],
    "fabric": "Plum velvet bodice and skirt panels with a lighter chiffon dupatta.",
    "silhouette": "Long fitted upper bodice with a wide gathered peshwas skirt.",
    "embroidery": "Dabka and tilla accents around neckline, cuffs and hem border; sparse central motifs.",
    "dupatta": "Soft mauve chiffon with a thin velvet-and-gold edge.",
    "trouser": "Slim straight trouser in matching plum.",
    "finish": "Royal plum, antique gold and muted mauve.",
    "note": "Limit raised metallic work to high-impact borders because velvet and dense embellishment add weight."
  },
  {
    "id": "ajrak-heritage",
    "name": "Sindhi Ajrak Print Kurta Set",
    "category": "Everyday Heritage",
    "palette": [
      "#173e52",
      "#a83a36",
      "#f0e2c9"
    ],
    "fabric": "Breathable cotton or lawn with a matte block-print finish.",
    "silhouette": "Straight kurta with side slits and a relaxed straight shalwar.",
    "embroidery": "Minimal tonal stitchwork; let the ajrak-inspired repeating block-print geometry carry the surface design.",
    "dupatta": "Matching or contrast ajrak-inspired cotton dupatta with a narrow border.",
    "trouser": "Relaxed cotton shalwar with soft gathers.",
    "finish": "Indigo, madder red, cream and charcoal.",
    "note": "Keep repeat scale consistent across panels and align borders at side seams; avoid random scattered motifs."
  },
  {
    "id": "sozni-winter",
    "name": "Kashmiri Sozni Shawl Set",
    "category": "Winter Formal",
    "palette": [
      "#263e5b",
      "#c2a16b",
      "#e9e0ce"
    ],
    "fabric": "Warm wool-blend or pashmina-style shawl with a smooth silk kurta.",
    "silhouette": "Straight long kurta with narrow trouser and a generous shoulder shawl.",
    "embroidery": "Fine needle-work floral vines along shawl corners and a slim edge border.",
    "dupatta": "Statement shawl with restrained sozni-inspired needlework and open central field.",
    "trouser": "Straight narrow trouser.",
    "finish": "Midnight blue, warm ivory and muted gold.",
    "note": "Keep the shawl pattern fine and continuous; the central field should remain quiet so the border can frame the wearer."
  },
  {
    "id": "seafoam-angrakha",
    "name": "Seafoam Organza Angrakha Sharara",
    "category": "Mehndi",
    "palette": [
      "#8abeb0",
      "#e6c981",
      "#f5e8d9"
    ],
    "fabric": "Seafoam organza over a soft silk lining.",
    "silhouette": "Angrakha wrap shirt with side ties and a two-tier flared sharara.",
    "embroidery": "Gota patti vines on the cross-over neckline, sleeve ends and scalloped daman.",
    "dupatta": "Sheer seafoam organza with a fine scalloped gold border.",
    "trouser": "Two-tier sharara with clear knee join and lower flare.",
    "finish": "Seafoam, soft gold and ivory.",
    "note": "Keep the wrap seam visible and maintain two separate sharara flare sections; those construction lines define the outfit."
  },
  {
    "id": "champagne-tissue-lehenga",
    "name": "Champagne Tissue Bridal Lehenga",
    "category": "Bridal",
    "palette": [
      "#d8c29b",
      "#a9824a",
      "#f4e9d5"
    ],
    "fabric": "Champagne tissue or silk tissue lehenga with a structured silk blouse.",
    "silhouette": "Fitted blouse with a full circular lehenga and long draped dupatta.",
    "embroidery": "Gold zari jaal on skirt panels, denser hem border, and delicate blouse neckline work.",
    "dupatta": "Light champagne net with a heavier two-side border and small corner motifs.",
    "trouser": "No separate trouser; full lehenga skirt is the lower garment.",
    "finish": "Champagne, antique gold and warm ivory.",
    "note": "Keep the blouse comparatively clean and move the heaviest embroidery toward the lower skirt border to balance circular volume."
  },
  {
    "id": "black-tilla-abaya",
    "name": "Black Tilla Modest Abaya Set",
    "category": "Modest Formal",
    "palette": [
      "#171c22",
      "#a98952",
      "#d6d0c4"
    ],
    "fabric": "Matte nida-style abaya with a soft modal hijab.",
    "silhouette": "Open-front floor-length abaya with broad sleeves over a simple inner dress.",
    "embroidery": "Fine tonal tilla lines and minimal metallic edging at cuffs and front opening.",
    "dupatta": "Matching modal hijab with a clean wrapped fall.",
    "trouser": "Simple straight inner trouser under the inner dress.",
    "finish": "Black, soft charcoal and aged gold.",
    "note": "Prioritise coverage, sleeve mobility and a clean outer drape; metallic work should remain narrow and light."
  }

  ];

  const state = {
    viewerPromise: null, currentId: "pakistani", loadedSrc: "", generation: 0, timeout: 0,
    objectUrls: Object.create(null), prefetch: Object.create(null),
    favorites: readJSON(FAVORITES_KEY, []), history: readJSON(HISTORY_KEY, []),
    activeFilter: "all", search: "", activeDesign: DESIGNS[0].id
  };
  const $ = id => document.getElementById(id);
  const offlineModelKey = id => new Request(new URL("/offline-models/guriya-" + id + ".glb", location.origin).href);

  async function trimModelCache(cache, keepRequest) {
    try {
      const keys = await cache.keys();
      const records = [];
      for (const request of keys) {
        const response = await cache.match(request);
        const headerSize = Number(response?.headers?.get("content-length") || 0);
        const bytes = headerSize || (response ? (await response.clone().blob()).size : 0);
        records.push({ request, bytes });
      }
      let totalBytes = records.reduce((sum, item) => sum + item.bytes, 0);
      let remaining = records.length;
      for (const item of records) {
        if (totalBytes <= MAX_MODEL_CACHE_BYTES && remaining <= MAX_MODEL_CACHE_ENTRIES) break;
        if (item.request.url === keepRequest.url) continue;
        if (await cache.delete(item.request)) {
          totalBytes -= item.bytes;
          remaining -= 1;
        }
      }
    } catch (error) {
      console.warn("Guriya cache cleanup skipped:", error);
    }
  }

  function releaseUnusedModelUrls(keepId) {
    const viewer = $("guriyaLookViewer");
    const activeUrl = viewer?.getAttribute("src") || "";
    Object.entries(state.objectUrls).forEach(([id, url]) => {
      if (id === keepId || url === activeUrl) return;
      URL.revokeObjectURL(url);
      delete state.objectUrls[id];
    });
  }

  function readJSON(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key) || "null"); return value == null ? fallback : value; }
    catch (_) { return fallback; }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { setStatus("Browser storage full hai; favourites/history save nahi ho sakay.", "warning"); return false; }
  }
  function setStatus(message, kind = "info") {
    const node = $("guriyaLookStatus");
    if (!node) return;
    node.textContent = message;
    node.dataset.state = kind;
  }
  function setPoster(model, message) {
    const poster = $("guriyaLookPoster");
    const image = $("guriyaLookPosterImage");
    if (image) {
      image.src = model?.preview || "";
      image.alt = model?.alt || "3D outfit preview";
    }
    const text = $("guriyaLookPosterText");
    if (text) text.textContent = message;
    if (poster) poster.style.display = "grid";
  }

  async function fetchModelUrl(id) {
    if (state.objectUrls[id]) return state.objectUrls[id];
    if (state.prefetch[id]) return state.prefetch[id];
    const model = MODELS[id];
    if (!model) throw new Error("Unknown Guriya outfit.");
    state.prefetch[id] = (async () => {
      try {
        if ("caches" in window) {
          const cache = await caches.open(MODEL_CACHE);
          let cached = await cache.match(offlineModelKey(id));
          if (!cached) {
            const legacy = await caches.open(LEGACY_MODEL_CACHE);
            cached = await legacy.match(offlineModelKey(id));
            if (cached) {
              try {
                const migratedKey = offlineModelKey(id);
                await cache.put(migratedKey, cached.clone());
                await trimModelCache(cache, migratedKey);
              } catch (_) {}
            }
          }
          if (cached) {
            const url = URL.createObjectURL(await cached.blob());
            state.objectUrls[id] = url;
            return url;
          }
        }
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 20000);
        let response;
        try {
          response = await fetch(model.src, { mode: "cors", credentials: "omit", cache: "force-cache", signal: controller.signal });
        } finally { window.clearTimeout(timeout); }
        if (!response.ok || response.type === "opaque") throw new Error("Model CDN response readable nahi tha.");
        if ("caches" in window) {
          try {
            const cache = await caches.open(MODEL_CACHE);
            const cacheKey = offlineModelKey(id);
            await cache.put(cacheKey, response.clone());
            await trimModelCache(cache, cacheKey);
          } catch (cacheError) {
            console.warn("Guriya model persistent cache unavailable:", cacheError);
          }
        }
        const url = URL.createObjectURL(await response.blob());
        state.objectUrls[id] = url;
        return url;
      } catch (error) {
        if (error?.name === "AbortError") throw new Error("Model download slow ho gaya. Retry ya faster connection use karo.");
        throw error;
      } finally { delete state.prefetch[id]; }
    })();
    return state.prefetch[id];
  }

  function injectViewer(url) {
    return new Promise((resolve, reject) => {
      if (customElements.get("model-viewer")) { resolve(); return; }
      const script = document.createElement("script");
      script.type = "module";
      script.src = url;
      script.crossOrigin = "anonymous";
      const timer = window.setTimeout(() => { script.remove(); reject(new Error("3D viewer CDN timeout")); }, 15000);
      script.onload = () => { window.clearTimeout(timer); resolve(); };
      script.onerror = () => { window.clearTimeout(timer); script.remove(); reject(new Error("3D viewer CDN unavailable")); };
      document.head.appendChild(script);
    });
  }
  async function ensureViewer() {
    if (customElements.get("model-viewer")) return;
    if (!state.viewerPromise) {
      state.viewerPromise = (async () => {
        try {
          await injectViewer("https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js");
        } catch (primaryError) {
          console.warn("Primary model-viewer CDN failed; trying fallback.", primaryError);
          await injectViewer("https://unpkg.com/@google/model-viewer@4.4.0/dist/model-viewer.min.js");
        }
        await customElements.whenDefined("model-viewer");
      })().catch(error => { state.viewerPromise = null; throw error; });
    }
    await state.viewerPromise;
  }

  function typeIcon(type) {
    return type === "character" ? "👗" : type === "accessory" ? "🧕" : "🪡";
  }
  function modelMatches(id, model, filter, query) {
    const text = (model.title + " " + model.short + " " + model.description + " " + model.occasion + " " + model.silhouette).toLowerCase();
    const matchesSearch = !query || text.includes(query);
    const matchesFilter = filter === "all" || (filter === "favorites" ? state.favorites.includes(id) : filter === "rigged" ? model.rigged === true : model.type === filter);
    return matchesSearch && matchesFilter;
  }
  function renderModels() {
    const grid = $("guriyaModelGrid");
    if (!grid) return;
    const rows = Object.entries(MODELS).filter(([id,model]) => modelMatches(id, model, state.activeFilter, state.search));
    grid.innerHTML = rows.map(([id, model]) => {
      const favorite = state.favorites.includes(id);
      const selected = state.currentId === id;
      return '<article class="guriya-model-tile' + (selected ? ' is-selected' : '') + '">' +
        '<button class="guriya-model-open" type="button" data-guriya-look="' + id + '" aria-pressed="' + selected + '">' +
          '<span class="guriya-model-image"><img src="' + model.preview + '" alt="' + model.alt + '" loading="lazy" decoding="async"><span class="guriya-model-kind">' + typeIcon(model.type) + ' ' + model.typeLabel + '</span></span>' +
          '<span class="guriya-model-copy"><strong>' + model.title + '</strong><small>' + model.short + '</small><em>' + model.facts + '</em></span>' +
        '</button>' +
        '<button class="guriya-model-heart' + (favorite ? ' is-favorite' : '') + '" type="button" data-guriya-favorite="' + id + '" aria-label="' + (favorite ? 'Remove favorite' : 'Add favorite') + '" aria-pressed="' + favorite + '">' + (favorite ? '♥' : '♡') + '</button>' +
      '</article>';
    }).join("");
    if (!rows.length) grid.innerHTML = '<div class="guriya-empty-state">Is filter mein koi outfit match nahi hua. Search badal kar dekho.</div>';
    grid.querySelectorAll("[data-guriya-look]").forEach(button => button.addEventListener("click", () => loadLook(button.dataset.guriyaLook)));
    grid.querySelectorAll("[data-guriya-favorite]").forEach(button => button.addEventListener("click", () => toggleFavorite(button.dataset.guriyaFavorite)));
    grid.querySelectorAll(".guriya-model-image img").forEach(image => {
      image.addEventListener("error", () => image.closest(".guriya-model-image")?.classList.add("image-unavailable"), { once:true });
    });
    const count = $("guriyaModelCount");
    if (count) count.textContent = rows.length + " real 3D assets";
    document.querySelectorAll("[data-guriya-filter]").forEach(button => {
      const active = button.dataset.guriyaFilter === state.activeFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function toggleFavorite(id) {
    if (!MODELS[id]) return;
    state.favorites = state.favorites.includes(id) ? state.favorites.filter(x => x !== id) : [...state.favorites, id];
    saveJSON(FAVORITES_KEY, state.favorites);
    renderModels();
  }

  function rememberLook(id) {
    state.history = [id, ...state.history.filter(x => x !== id)].slice(0, 8);
    saveJSON(HISTORY_KEY, state.history);
  }

  function updateLookInfo(id) {
    const model = MODELS[id];
    if (!model) return;
    const set = (name, value) => { const el = $(name); if (el) el.textContent = value || "—"; };
    set("guriyaLookTitle", model.title);
    set("guriyaLookFacts", model.facts);
    set("guriyaLookType", model.typeLabel);
    set("guriyaLookSilhouette", model.silhouette);
    set("guriyaLookFabric", model.fabric);
    set("guriyaLookCraft", model.craft);
    set("guriyaLookOccasion", model.occasion);
    set("guriyaLookDescription", model.description);
    const source = $("guriyaLookSource");
    if (source) { source.href = model.source; source.textContent = "Original model + CC0 licence ↗"; }
    const favorite = $("guriyaCurrentFavorite");
    if (favorite) {
      const isFav = state.favorites.includes(id);
      favorite.textContent = isFav ? "♥ Saved look" : "♡ Save look";
      favorite.setAttribute("aria-pressed", String(isFav));
    }
  }

  function frameModel(preset = "full") {
    const viewer = $("guriyaLookViewer");
    if (!viewer?.model || typeof viewer.getDimensions !== "function") return false;
    const size = viewer.getDimensions();
    const center = viewer.getBoundingBoxCenter?.();
    if (!size || !center) return false;
    const width = Math.max(0.001, Number(size.x));
    const height = Math.max(0.001, Number(size.y));
    const depth = Math.max(0.001, Number(size.z));
    const aspect = Math.max(0.45, (viewer.clientWidth || 1) / Math.max(1, viewer.clientHeight || 1));
    const framing = {
      full: { fraction: 1, offset: 0, fov: 34, padding: 1.18 },
      upper: { fraction: 0.58, offset: 0.20, fov: 30, padding: 1.16 },
      face: { fraction: 0.23, offset: 0.37, fov: 26, padding: 1.18 }
    }[preset] || { fraction: 1, offset: 0, fov: 34, padding: 1.18 };
    const targetY = Number(center.y) + height * framing.offset;
    const target = [Number(center.x), targetY, Number(center.z)];
    const targetHeight = height * framing.fraction;
    const fitDimension = Math.max(targetHeight, width / aspect, depth / aspect);
    const radius = Math.max(0.05, (fitDimension / (2 * Math.tan((framing.fov * Math.PI / 180) / 2))) * framing.padding);
    viewer.cameraTarget = target.map(value => value.toFixed(4) + "m").join(" ");
    viewer.cameraOrbit = "35deg 75deg " + radius.toFixed(3) + "m";
    viewer.fieldOfView = framing.fov + "deg";
    viewer.jumpCameraToGoal?.();
    document.querySelectorAll("[data-guriya-framing]").forEach(button => {
      button.classList.toggle("active", button.dataset.guriyaFraming === preset);
      button.setAttribute("aria-pressed", String(button.dataset.guriyaFraming === preset));
    });
    return true;
  }

  function setCamera(preset) {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    const angles = { front:"0deg 75deg", threeQuarter:"35deg 75deg", side:"90deg 75deg", back:"180deg 75deg" };
    const angle = angles[preset] || angles.threeQuarter;
    const radius = viewer.getCameraOrbit?.()?.radius;
    viewer.cameraOrbit = angle + " " + (Number.isFinite(radius) ? radius + "m" : "auto");
    viewer.jumpCameraToGoal?.();
    document.querySelectorAll("[data-guriya-camera]").forEach(button => {
      button.classList.toggle("active", button.dataset.guriyaCamera === preset);
    });
    updateZoomLabel();
  }

  const LIGHTING_PRESETS = {
    soft: { exposure:"1.05", shadow:"0.9", label:"Soft studio" },
    editorial: { exposure:"1.25", shadow:"1.1", label:"Editorial" },
    bright: { exposure:"1.45", shadow:"0.65", label:"Bright showroom" },
    cinema: { exposure:"0.82", shadow:"1.25", label:"Cinematic" }
  };
  const STAGE_PRESETS = {
    pearl: "radial-gradient(circle at 50% 22%, #ffffff 0%, #f4eff0 58%, #ddd5dc 100%)",
    midnight: "radial-gradient(circle at 50% 22%, #39415a 0%, #171d2d 58%, #090d18 100%)",
    warm: "radial-gradient(circle at 50% 22%, #fff0d8 0%, #e8cdb0 58%, #b88c70 100%)"
  };
  let zoomLevel = 30;

  function updateZoomLabel() {
    const label = document.querySelector('[data-guriya-zoom="reset"]');
    if (label) label.textContent = Math.round(30 / zoomLevel * 100) + "%";
  }
  function adjustZoom(direction) {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    if (direction === "reset") zoomLevel = 30;
    else zoomLevel = Math.max(18, Math.min(45, zoomLevel + (direction === "in" ? -3 : 3)));
    viewer.fieldOfView = zoomLevel + "deg";
    viewer.jumpCameraToGoal?.();
    updateZoomLabel();
  }
  function applyLighting(preset) {
    const viewer = $("guriyaLookViewer");
    const setting = LIGHTING_PRESETS[preset] || LIGHTING_PRESETS.soft;
    if (!viewer) return;
    viewer.exposure = setting.exposure;
    viewer.shadowIntensity = setting.shadow;
    const select = $("guriyaLighting");
    if (select && select.value !== preset) select.value = preset;
    try { localStorage.setItem("emmo_guriya_lighting", preset); } catch (_) {}
  }
  function applyStage(stage) {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    viewer.style.background = STAGE_PRESETS[stage] || STAGE_PRESETS.pearl;
    document.querySelectorAll("[data-guriya-stage]").forEach(button => {
      button.classList.toggle("active", button.dataset.guriyaStage === stage);
      button.setAttribute("aria-pressed", String(button.dataset.guriyaStage === stage));
    });
    try { localStorage.setItem("emmo_guriya_stage", stage); } catch (_) {}
  }
  async function toggleFullscreen() {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await (viewer.requestFullscreen ? viewer.requestFullscreen() : viewer.parentElement.requestFullscreen());
    } catch (error) {
      setStatus("Fullscreen is device/browser par available nahi.", "warning");
    }
  }

  async function loadLook(id, force = false) {
    const model = MODELS[id];
    const viewer = $("guriyaLookViewer");
    if (!model || !viewer) return;
    state.currentId = id;
    const generation = ++state.generation;
    updateLookInfo(id);
    renderModels();
    rememberLook(id);
    setPoster(model, "3D model load ho raha hai…");

    if (!force && state.loadedSrc === model.src && viewer.dataset.loadedLook === id) {
      setStatus("Ready — drag, rotate aur zoom karo.", "success");
      return;
    }

    setStatus("3D model download / cache check ho raha hai…", "info");
    try {
      await ensureViewer();
      if (generation !== state.generation) return;
      let modelUrl;
      try {
        modelUrl = await fetchModelUrl(id);
      } catch (cacheError) {
        console.warn("Using direct model source fallback:", cacheError);
        modelUrl = model.src;
      }
      if (generation !== state.generation) return;

      window.clearTimeout(state.timeout);
      const onLoad = () => {
        if (generation !== state.generation) return;
        window.clearTimeout(state.timeout);
        releaseUnusedModelUrls(id);
        state.loadedSrc = model.src;
        const poster = $("guriyaLookPoster");
        if (poster) poster.style.display = "none";
        setStatus("3D ready · " + model.typeLabel + " · CC0 1.0 · drag/pinch to explore.", "success");
        frameModel("full");
        setCamera("threeQuarter");
        refreshMaterialLab();
        updateAnimationControls(Array.from(viewer.availableAnimations || []));
      };
      const onError = async () => {
        if (generation !== state.generation) return;
        window.clearTimeout(state.timeout);
        state.loadedSrc = "";
        if (modelUrl !== model.src) {
          const directFailure = () => {
            if (generation !== state.generation) return;
            setPoster(model, "Model open nahi hua. Connection ya source availability check karo.");
            setStatus("Cached aur original dono source load nahi huay. Retry dabao.", "error");
          };
          viewer.addEventListener("error", directFailure, { once:true });
          try {
            viewer.src = model.src;
            setStatus("Cached file failed; original source se retry kar rahe hain…", "warning");
            return;
          } catch (_) { directFailure(); return; }
        }
        setPoster(model, "Model open nahi hua. Connection ya source availability check karo.");
        setStatus("3D file load nahi hui. Retry dabao ya source link kholo.", "error");
      };
      viewer.addEventListener("load", onLoad, { once:true });
      viewer.addEventListener("error", onError, { once:true });
      viewer.alt = model.alt;
      viewer.autoplay = false;
      updateAnimationControls([]);
      viewer.removeAttribute("src");
      viewer.dataset.loadedLook = "";
      viewer.src = modelUrl;
      viewer.dataset.loadedLook = id;
      state.timeout = window.setTimeout(() => {
        if (generation !== state.generation || state.loadedSrc === model.src) return;
        setPoster(model, "Model abhi load ho raha hai. Retry ya source link available hai.");
        setStatus("Model response slow hai. Internet/CORS/CDN check karo.", "warning");
      }, 30000);
    } catch (error) {
      console.error("Guriya 3D load error:", error);
      if (generation !== state.generation) return;
      setPoster(model, "3D viewer connect nahi hua. Internet connection check karo.");
      setStatus("3D viewer CDN load nahi hui. Page refresh karke retry karo.", "error");
    }
  }

  const RIGGED_DEMO = {
    src: "/assets/guriya/wardrobe/suit.glb",
    source: "https://quaternius.com/packs/ultimatemodularwomen.html",
    title: "Quaternius Suit · 62-bone rig test"
  };
  function updateAnimationControls(clips = []) {
    const select = $("guriyaAnimationSelect");
    const play = $("guriyaAnimationPlay");
    const pause = $("guriyaAnimationPause");
    const status = $("guriyaAnimationStatus");
    const speed = $("guriyaAnimationSpeed");
    const mode = $("guriyaAnimationMode");
    const seek = $("guriyaAnimationSeek");
    const seekOutput = $("guriyaAnimationSeekOutput");
    const restart = $("guriyaAnimationRestart");
    if (!select) return;
    select.replaceChildren();
    if (!clips.length) {
      const option = document.createElement("option");
      option.textContent = "No animation clips in this model";
      select.append(option);
      select.disabled = true;
      if (play) play.disabled = true;
      if (pause) pause.disabled = true;
      if (status) status.textContent = "Selected GLB mein embedded skeletal animation clips nahi mile.";
      [speed, mode, seek, restart].forEach(control => { if (control) control.disabled = true; });
      return;
    }
    clips.forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      select.append(option);
    });
    select.disabled = false;
    if (play) play.disabled = false;
    if (pause) pause.disabled = false;
    [speed, mode, seek, restart].forEach(control => { if (control) control.disabled = false; });
    let storedSpeed = 1;
    try { storedSpeed = Number(localStorage.getItem(ANIMATION_SPEED_KEY) || "1"); } catch (_) {}
    if (speed) speed.value = String([0.5, 0.75, 1, 1.25, 1.5, 2].includes(storedSpeed) ? storedSpeed : 1);
    if (mode && !mode.value) mode.value = "loop";
    const preferred = clips.find(name => /idle/i.test(name)) || clips.find(name => /walk/i.test(name)) || clips[0];
    select.value = preferred;
    const viewer = $("guriyaLookViewer");
    if (viewer) {
      viewer.animationName = preferred;
      viewer.autoplay = false;
      viewer.timeScale = speed ? Number(speed.value) : storedSpeed;
    }
    if (seek) seek.value = "0";
    if (seekOutput) seekOutput.textContent = "0%";
    if (status) status.textContent = clips.length + " embedded animation clip(s) found: " + clips.slice(0, 5).join(", ") + (clips.length > 5 ? "…" : "");
  }
  async function loadRiggedDemo() {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    const generation = ++state.generation;
    setStatus("CC0 rigged demo download ho raha hai…", "info");
    const poster = $("guriyaLookPoster");
    if (poster) poster.style.display = "grid";
    const posterText = $("guriyaLookPosterText");
    if (posterText) posterText.textContent = "Rigged animation demo load ho raha hai…";
    try {
      await ensureViewer();
      if (generation !== state.generation) return;
      viewer.autoplay = false;
      viewer.removeAttribute("src");
      viewer.addEventListener("load", () => {
        if (generation !== state.generation) return;
        if (poster) poster.style.display = "none";
        const clips = Array.from(viewer.availableAnimations || []);
        updateAnimationControls(clips);
        $("guriyaLookTitle").textContent = RIGGED_DEMO.title;
        $("guriyaLookType").textContent = "Rigged humanoid · CC0 1.0 · " + clips.length + " detected clips";
        $("guriyaLookSource").href = RIGGED_DEMO.source;
        $("guriyaLookSource").textContent = "Original rigged model + CC0 licence ↗";
        setStatus("Rigged demo ready · " + clips.length + " animation clips detected.", "success");
        if (clips.length) {
          viewer.autoplay = true;
          viewer.play();
          startAnimationTimelineSync();
        }
      }, { once: true });
      viewer.addEventListener("error", () => {
        if (generation !== state.generation) return;
        setStatus("Rigged demo load nahi hua. Source page se GLB download karke retry karo.", "error");
        const status = $("guriyaAnimationStatus");
        if (status) status.textContent = "Direct GLB source unavailable. Original download page open karo.";
      }, { once: true });
      viewer.src = RIGGED_DEMO.src;
    } catch (error) {
      console.error("Guriya rigged demo error:", error);
      if (generation === state.generation) setStatus("3D viewer load nahi hua. Page refresh karke retry karo.", "error");
    }
  }
  function playNamedAnimation(kind) {
    const viewer = $("guriyaLookViewer");
    const clips = Array.from(viewer?.availableAnimations || []);
    const patterns = { idle: /idle|stand|breath/i, walk: /walk/i, run: /run|jog/i, dance: /dance|twirl|spin/i };
    const match = clips.find(name => patterns[kind]?.test(name));
    const status = $("guriyaAnimationStatus");
    if (!viewer || !match) { if (status) status.textContent = "No " + kind + " clip. Available: " + clips.join(", "); return; }
    const select = $("guriyaAnimationSelect");
    if (select) select.value = match;
    playSelectedAnimation();
    if (status) status.textContent = "Playing " + kind.toUpperCase() + ": " + match;
  }
  function toggleFaceCamera() {
    const viewer = $("guriyaLookViewer"); if (!viewer) return;
    const zoom = viewer.dataset.faceZoomed !== "true"; viewer.dataset.faceZoomed = String(zoom);
    viewer.cameraTarget = zoom ? "0m 1.45m 0m" : "0m 1m 0m";
    viewer.cameraOrbit = zoom ? "0deg 75deg 1.15m" : "35deg 75deg auto";
    viewer.fieldOfView = zoom ? "24deg" : "30deg";
    const button = $("guriyaFaceCameraToggle");
    if (button) { button.textContent = zoom ? "↩ Full body" : "🔍 Face close-up"; button.setAttribute("aria-pressed", String(zoom)); }
  }

  function stopAnimationTimelineSync() {
    if (animationTimelineFrame) window.cancelAnimationFrame(animationTimelineFrame);
    animationTimelineFrame = 0;
  }
  function syncAnimationTimeline() {
    const viewer = $("guriyaLookViewer");
    const seek = $("guriyaAnimationSeek");
    if (!viewer || !seek || viewer.paused) {
      stopAnimationTimelineSync();
      return;
    }
    const duration = Number(viewer.duration);
    if (Number.isFinite(duration) && duration > 0) {
      const ratio = Math.min(1, Math.max(0, Number(viewer.currentTime || 0) / duration));
      seek.value = String(Math.round(ratio * 1000));
      const output = $("guriyaAnimationSeekOutput");
      if (output) output.textContent = Math.round(ratio * 100) + "%";
    }
    animationTimelineFrame = window.requestAnimationFrame(syncAnimationTimeline);
  }
  function startAnimationTimelineSync() {
    stopAnimationTimelineSync();
    animationTimelineFrame = window.requestAnimationFrame(syncAnimationTimeline);
  }
  function selectedAnimationOptions() {
    const mode = $("guriyaAnimationMode")?.value || "loop";
    if (mode === "once") return { repetitions: 1 };
    if (mode === "pingpong") return { pingpong: true };
    return {};
  }
  async function playSelectedAnimation() {
    const viewer = $("guriyaLookViewer");
    const name = $("guriyaAnimationSelect")?.value;
    if (!viewer || !name || !viewer.availableAnimations?.length) return;
    stopAnimationTimelineSync();
    viewer.autoplay = false;
    viewer.animationName = name;
    const speed = Number($("guriyaAnimationSpeed")?.value || "1");
    viewer.timeScale = Number.isFinite(speed) ? speed : 1;
    if (viewer.updateComplete) await viewer.updateComplete;
    const mode = $("guriyaAnimationMode")?.value || "loop";
    if (mode === "once") {
      viewer.addEventListener("finished", () => {
        const status = $("guriyaAnimationStatus");
        stopAnimationTimelineSync();
      if (status) status.textContent = "Clip complete · " + name;
      }, { once: true });
    }
    viewer.play(selectedAnimationOptions());
    startAnimationTimelineSync();
    const status = $("guriyaAnimationStatus");
    if (status) status.textContent = "Playing " + name + " · " + viewer.timeScale + "× · " + mode;
  }
  function applyAnimationSpeed() {
    const viewer = $("guriyaLookViewer");
    const control = $("guriyaAnimationSpeed");
    if (!viewer || !control) return;
    const value = Number(control.value);
    if (!Number.isFinite(value)) return;
    viewer.timeScale = value;
    try { localStorage.setItem(ANIMATION_SPEED_KEY, String(value)); } catch (_) {}
    const status = $("guriyaAnimationStatus");
    if (status) status.textContent = "Animation speed set to " + value + "×.";
  }
  function seekAnimation() {
    const viewer = $("guriyaLookViewer");
    const control = $("guriyaAnimationSeek");
    if (!viewer || !control || !Number.isFinite(viewer.duration) || viewer.duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, Number(control.value) / 1000));
    viewer.currentTime = viewer.duration * ratio;
    const output = $("guriyaAnimationSeekOutput");
    if (output) output.textContent = Math.round(ratio * 100) + "%";
  }
  function restartAnimation() {
    const viewer = $("guriyaLookViewer");
    if (!viewer || !viewer.availableAnimations?.length) return;
    viewer.currentTime = 0;
    const seek = $("guriyaAnimationSeek");
    const output = $("guriyaAnimationSeekOutput");
    if (seek) seek.value = "0";
    if (output) output.textContent = "0%";
    playSelectedAnimation();
  }
  function pauseSelectedAnimation() {
    const viewer = $("guriyaLookViewer");
    if (viewer) viewer.pause();
    stopAnimationTimelineSync();
  }

  // Material Lab: recolours one actual GLB material at a time. It never
  // pretends that a static garment mesh has been fitted to a different body.
  let materialSnapshots = new WeakMap();
  let activeMaterials = [];
  function refreshMaterialLab() {
    const viewer = $("guriyaLookViewer");
    const select = $("guriyaMaterialSelect");
    const color = $("guriyaMaterialColor");
    const status = $("guriyaMaterialStatus");
    if (!viewer || !select) return;
    const materials = viewer.model?.materials || [];
    activeMaterials = materials.map((material, index) => {
      const pbr = material.pbrMetallicRoughness;
      if (pbr && !materialSnapshots.has(material)) {
        const factor = pbr.baseColorFactor;
        materialSnapshots.set(material, Array.isArray(factor) ? [...factor] : [1,1,1,1]);
      }
      return { material, index, name: material.name || ("Material " + (index + 1)) };
    }).filter(entry => !!entry.material.pbrMetallicRoughness);
    select.replaceChildren();
    if (!activeMaterials.length) {
      const option = document.createElement("option");
      option.textContent = "No editable materials";
      select.append(option);
      select.disabled = true;
      if (color) color.disabled = true;
      if (status) status.textContent = "Is GLB mein editable PBR material expose nahi hua.";
      return;
    }
    select.disabled = false;
    if (color) color.disabled = false;
    activeMaterials.forEach((entry, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = entry.name;
      select.append(option);
    });
    const suggested = activeMaterials.findIndex(entry => /cloth|fabric|dress|garment|shirt|skirt|trouser|scarf|suit|textile|abaya|kameez/i.test(entry.name));
    select.value = String(suggested >= 0 ? suggested : 0);
    if (status) status.textContent = activeMaterials.length + " editable material(s). Select a surface, then choose a colour.";
  }
  function recolorSelectedMaterial(hex) {
    const select = $("guriyaMaterialSelect");
    const entry = activeMaterials[Number(select?.value)];
    if (!entry || !/^#[0-9a-f]{6}$/i.test(hex)) return;
    const rgb = [1,3,5].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
    const pbr = entry.material.pbrMetallicRoughness;
    pbr.setBaseColorFactor?.([rgb[0], rgb[1], rgb[2], 1]);
    if (!pbr.setBaseColorFactor) pbr.baseColorFactor = [rgb[0], rgb[1], rgb[2], 1];
    const status = $("guriyaMaterialStatus");
    if (status) status.textContent = entry.name + " recoloured. Original model file remains unchanged.";
  }
  function resetSelectedMaterial() {
    const select = $("guriyaMaterialSelect");
    const entry = activeMaterials[Number(select?.value)];
    if (!entry) return;
    const original = materialSnapshots.get(entry.material);
    if (original) {
      const pbr = entry.material.pbrMetallicRoughness;
      pbr.setBaseColorFactor?.([...original]);
      if (!pbr.setBaseColorFactor) pbr.baseColorFactor = [...original];
      const status = $("guriyaMaterialStatus");
      if (status) status.textContent = entry.name + " restored to its original GLB colour.";
    }
  }

  function renderDesigns() {
    const grid = $("guriyaDesignGrid");
    if (!grid) return;
    grid.innerHTML = DESIGNS.map(design => {
      const active = state.activeDesign === design.id;
      return '<button class="guriya-design-card' + (active ? ' is-selected' : '') + '" type="button" data-guriya-design="' + design.id + '">' +
        '<span class="guriya-design-colors">' + design.palette.map(color => '<i style="--swatch:' + color + '"></i>').join("") + '</span>' +
        '<span class="guriya-design-card-copy"><strong>' + design.name + '</strong><small>' + design.category + '</small><em>' + design.fabric + '</em></span>' +
      '</button>';
    }).join("");
    grid.querySelectorAll("[data-guriya-design]").forEach(button => button.addEventListener("click", () => selectDesign(button.dataset.guriyaDesign)));
    selectDesign(state.activeDesign, false);
  }

  function selectDesign(id, scroll = true) {
    const design = DESIGNS.find(x => x.id === id);
    if (!design) return;
    state.activeDesign = id;
    const set = (name, value) => { const el = $(name); if (el) el.textContent = value; };
    set("guriyaDesignTitle", design.name);
    set("guriyaDesignCategory", design.category + " · design brief");
    set("guriyaDesignFabric", design.fabric);
    set("guriyaDesignSilhouette", design.silhouette);
    set("guriyaDesignEmbroidery", design.embroidery);
    set("guriyaDesignDupatta", design.dupatta);
    set("guriyaDesignTrouser", design.trouser);
    set("guriyaDesignFinish", design.finish);
    set("guriyaDesignNote", design.note);
    const palette = $("guriyaDesignPalette");
    if (palette) palette.innerHTML = design.palette.map(color => '<span style="--swatch:' + color + '" title="' + color + '"></span>').join("");
    document.querySelectorAll("[data-guriya-design]").forEach(button => button.classList.toggle("is-selected", button.dataset.guriyaDesign === id));
    if (scroll) $("guriyaDesignDetail")?.scrollIntoView({ behavior:"smooth", block:"nearest" });
  }

  function buildDesignBrief() {
    const design = DESIGNS.find(x => x.id === state.activeDesign);
    if (!design) return "";
    return [
      "EMMO GURIYA COUTURE DESIGN BRIEF",
      design.name,
      "Category: " + design.category,
      "Fabric: " + design.fabric,
      "Silhouette: " + design.silhouette,
      "Embroidery: " + design.embroidery,
      "Dupatta: " + design.dupatta,
      "Lower garment: " + design.trouser,
      "Palette: " + design.finish,
      "Construction note: " + design.note,
      "",
      "This is a design brief/inspiration, not a fitted or rigged 3D garment asset."
    ].join("\n");
  }

  function wireControls() {
    document.querySelectorAll("[data-guriya-filter]").forEach(button => {
      button.addEventListener("click", () => {
        state.activeFilter = button.dataset.guriyaFilter;
        renderModels();
      });
    });
    $("guriyaModelSearch")?.addEventListener("input", event => {
      state.search = event.target.value.trim().toLowerCase();
      renderModels();
    });
    $("guriyaCurrentFavorite")?.addEventListener("click", () => toggleFavorite(state.currentId));
    $("guriyaLookRetry")?.addEventListener("click", () => loadLook(state.currentId, true));
    document.querySelectorAll("[data-guriya-camera]").forEach(button => {
      button.addEventListener("click", () => setCamera(button.dataset.guriyaCamera));
    });
    document.querySelectorAll("[data-guriya-zoom]").forEach(button => {
      button.addEventListener("click", () => adjustZoom(button.dataset.guriyaZoom));
    });
    document.querySelectorAll("[data-guriya-stage]").forEach(button => {
      button.addEventListener("click", () => applyStage(button.dataset.guriyaStage));
    });
    $("guriyaLighting")?.addEventListener("change", event => applyLighting(event.target.value));
    $("guriyaFullscreen")?.addEventListener("click", toggleFullscreen);
    document.querySelectorAll("[data-guriya-ref-load]").forEach(button => {
      button.addEventListener("click", async () => {
        const viewer = document.getElementById(button.dataset.guriyaRefLoad);
        if (!viewer) return;
        button.disabled = true;
        button.textContent = "Loading 3D viewer…";
        const onLoaded = () => {
          button.disabled = true;
          button.textContent = "Loaded · drag to rotate";
          const status = button.parentElement?.querySelector("[data-guriya-ref-status]");
          if (status) status.textContent = "3D model loaded. Drag to rotate; pinch to zoom.";
        };
        const onFailed = () => {
          button.disabled = false;
          button.textContent = "Retry 3D preview";
          const status = button.parentElement?.querySelector("[data-guriya-ref-status]");
          if (status) status.textContent = "Preview could not load. Check connection and retry.";
        };
        viewer.addEventListener("load", onLoaded, { once: true });
        viewer.addEventListener("error", onFailed, { once: true });
        try {
          await ensureViewer();
          viewer.setAttribute("loading", "eager");
          viewer.setAttribute("reveal", "auto");
          button.textContent = "Downloading model…";
          const status = button.parentElement?.querySelector("[data-guriya-ref-status]");
          if (status) status.textContent = "Downloading the selected preview from its publisher CDN…";
        } catch (error) {
          console.warn("Reference model viewer failed:", error);
          button.disabled = false;
          button.textContent = "Retry 3D preview";
          const status = button.parentElement?.querySelector("[data-guriya-ref-status]");
          if (status) status.textContent = "3D viewer library could not load. Retry when online.";
        }
      });
    });
    $("guriyaRiggedDemoLoad")?.addEventListener("click", loadRiggedDemo);
    $("guriyaAnimationSelect")?.addEventListener("change", playSelectedAnimation);
    $("guriyaAnimationPlay")?.addEventListener("click", playSelectedAnimation);
    $("guriyaAnimationPause")?.addEventListener("click", pauseSelectedAnimation);
    $("guriyaAnimationSpeed")?.addEventListener("change", applyAnimationSpeed);
    $("guriyaAnimationMode")?.addEventListener("change", () => {
      const status = $("guriyaAnimationStatus");
      if (status) status.textContent = "Playback mode: " + $("guriyaAnimationMode").value + ". Press Play to apply.";
    });
    $("guriyaAnimationSeek")?.addEventListener("input", seekAnimation);
    $("guriyaAnimationRestart")?.addEventListener("click", restartAnimation);
    $("guriyaFaceCameraToggle")?.addEventListener("click", toggleFaceCamera);
    document.querySelectorAll("[data-guriya-framing]").forEach(button => {
      button.addEventListener("click", () => frameModel(button.dataset.guriyaFraming));
    });
    window.addEventListener("pagehide", stopAnimationTimelineSync, { once: true });
    document.querySelectorAll("[data-guriya-motion]").forEach(button => button.addEventListener("click", () => playNamedAnimation(button.dataset.guriyaMotion)));
    $("guriyaMaterialColor")?.addEventListener("input", event => recolorSelectedMaterial(event.target.value));
    $("guriyaMaterialReset")?.addEventListener("click", resetSelectedMaterial);
    document.querySelectorAll("[data-guriya-material-color]").forEach(button => {
      button.addEventListener("click", () => {
        const color = button.dataset.guriyaMaterialColor;
        const picker = $("guriyaMaterialColor");
        if (picker) picker.value = color;
        recolorSelectedMaterial(color);
      });
    });
    const spin = $("guriyaAutoRotate");
    spin?.addEventListener("change", () => {
      const viewer = $("guriyaLookViewer");
      if (viewer) {
        if (spin.checked) viewer.setAttribute("auto-rotate", "");
        else viewer.removeAttribute("auto-rotate");
      }
    });
    $("guriyaCopyDesign")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildDesignBrief());
        setStatus("Design brief clipboard mein copy ho gaya.", "success");
      } catch (_) { setStatus("Clipboard unavailable. Design brief ko manually select karo.", "warning"); }
    });
    $("guriyaDownloadDesign")?.addEventListener("click", () => {
      const blob = new Blob([buildDesignBrief()], { type:"text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "emmo-" + state.activeDesign + "-design-brief.txt";
      document.body.appendChild(link); link.click(); link.remove();
      URL.revokeObjectURL(url);
    });
    document.querySelectorAll(".guriya-model-grid img").forEach(image => {
      image.addEventListener("error", () => { image.closest(".guriya-model-image")?.classList.add("image-unavailable"); }, { once:true });
    });
  }

  window.loadGuriyaLook = loadLook;
  window.frameGuriyaModel = frameModel;
  window.loadGuriyaLookGallery = function () {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    if (!viewer.dataset.loadedLook || !viewer.model) loadLook(state.currentId || "pakistani");
  };
  window.EMMO_GURIYA_COUTURE = Object.freeze({
    models: Object.keys(MODELS).length,
    designBriefs: DESIGNS.length,
    version: "2.4.0",
    getModel: id => MODELS[id] ? { ...MODELS[id] } : null,
    getDesignBrief: id => {
      const design = DESIGNS.find(x => x.id === id);
      return design ? { ...design, palette: [...design.palette] } : null;
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    renderModels();
    renderDesigns();
    wireControls();
    applyLighting(localStorage.getItem("emmo_guriya_lighting") || "soft");
    applyStage(localStorage.getItem("emmo_guriya_stage") || "pearl");
    // Keep the main app light: load model-viewer and the first GLB only after
    // the user opens a look. All remaining GLBs stay strictly on demand.
  });
})();
