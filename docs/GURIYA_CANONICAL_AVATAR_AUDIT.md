# Canonical Guriya Avatar Asset Audit

Audit date: 2026-12-18
Repository: ivert083-ship-it/emmo
Inspected ref: main

## Result

The repository inventory contains ten local Quaternius Ultimate Modular Women GLBs in public/assets/guriya/wardrobe:
- adventurer.glb
- casual.glb
- formal.glb
- medieval.glb
- punk.glb
- scifi.glb
- soldier.glb
- suit.glb
- witch.glb
- worker.glb

The current Guriya Studio code describes these as complete dressed character variants sharing the Quaternius CharacterArmature (62 bones) and 24 animation clips. They are useful animation and modular-character references, but are not a verified canonical Guriya body mesh.

The Studio also references a Mint Pakistani Woman in Shalwar Kameez GLB and a Mint Women's Salwar Kameez GLB from remote CDN URLs. Mint's own file facts state that the Pakistani woman file is one static mesh, one material, three textures, with no skeleton, skin weights or animation clips. The women's salwar-kameez file is likewise a static combined one-mesh GLB. These are cultural/shape references, not wearable items on Guriya.

## Blocking dependency

No standalone canonical Guriya base-body GLB was found in the repository's tracked GLB/GLTF/FBX/Blend/OBJ asset inventory. The exact Guriya skeleton hierarchy and rest pose are therefore not verified from a source asset in this repository.

Do not use a Quaternius full-character GLB or a Mint static dressed-character GLB as a silent substitute. Doing so risks changing Guriya's appearance, skeleton, proportions, and animation compatibility.

## Next required source asset

Add the original Guriya body-only GLB (or an editable Blender file containing the canonical body and armature) to the project asset pipeline. It must include:
- the body mesh in a documented neutral rest pose;
- the canonical armature and exact bone names/hierarchy;
- applied transforms and known unit scale;
- a clear body mesh object name;
- a license/ownership record allowing derivative clothing assets.

Once present, run the Pakistani starter generator against that exact file, then refine each garment and test it with the same skeleton and animations used by the live Guriya viewer.

## Related research

- [Pakistani Woman in Shalwar Kameez — Mint](https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez): CC0 static combined GLB; source page explicitly says no bones or animation.
- [Women's Salwar Kameez — Mint](https://mint.gg/free-3d-models/womens-salwar-kameez): CC0 static combined GLB.
- [Quaternius Ultimate Modular Women](https://quaternius.com/packs/ultimatemodularwomen.html): source for the ten full-character variants already in the repository.
