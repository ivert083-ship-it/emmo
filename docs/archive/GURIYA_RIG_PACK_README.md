# Rig pack — what is in here and how to use it
- `tools/inspect_glb.py` — dependency-free GLB inspector (joints + parents, animations, meshes, bounds).
- `tools/qa/headless-wardrobe-qa.mjs` — runs the 3D wardrobe on a real GLB in Node (needs `npm i --no-save three@0.170.0`), fits all 14 styles, scans the rig, and measures whether garment vertices follow the body.
- `reference/guriya-3d-wardrobe.reference.js` — reference implementation (procedural, rig-weighted garments, accessories, fabric textures, designer presets, pose sliders, rig scan) with the five bug fixes listed in `docs/GURIYA_CANONICAL_RIG.md`. It is written against an older base; port it, do not overwrite main's files. The loader uses the committed local rig URL; keep that source file under source-assets until production approval.
- `docs/GURIYA_CANONICAL_RIG.md` — measured facts about the rigs in the repo and the open items.
Rules: do not claim a garment is verified without visual QA; do not call the Grab3D test candidate the final Guriya appearance without visual and product approval.


The reference module no longer downloads from Grab3D. Its browser loader uses `window.GURIYA_RIG_URL` when the host explicitly supplies a reviewed local URL; otherwise it uses `/assets/guriya/woman-base-character-rigged.glb`. The headless QA reads the exact GLB path passed on the command line. A source file under `source-assets/` is not web-served: copy a validated, redistributable GLB into `public/assets/guriya/` only after QA and licensing review.
