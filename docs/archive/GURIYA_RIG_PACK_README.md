# Rig pack — what is in here and how to use it
- `tools/inspect_glb.py` — dependency-free GLB inspector (joints + parents, animations, meshes, bounds).
- `tools/qa/headless-wardrobe-qa.mjs` — runs the 3D wardrobe on a real GLB in Node (needs `npm i --no-save three@0.170.0`), fits all 14 styles, scans the rig, and measures whether garment vertices follow the body.
- `reference/guriya-3d-wardrobe.reference.js` — reference implementation (procedural, rig-weighted garments, accessories, fabric textures, designer presets, pose sliders, rig scan) with the five bug fixes listed in `docs/GURIYA_CANONICAL_RIG.md`. It is written against an older base; port it, do not overwrite main's files. Its loader URL points to the Grab3D download — replace with the committed local GLB.
- `docs/GURIYA_CANONICAL_RIG.md` — measured facts about the rigs in the repo and the open items.
Rules: do not claim a garment is verified without visual QA; do not claim Grab3D bone data until inspected.
