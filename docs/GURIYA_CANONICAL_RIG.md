# Guriya canonical rig — measured facts (not assumptions)

Measured on 22 Dec 2026 with `tools/inspect_glb.py` on the files that are in `main` today. Re-run the tool to reproduce.

## Status
| Candidate | Source / licence | Joints | Clips | Verified as Guriya? |
|---|---|---|---|---|
| Quaternius variants (adventurer, casual, formal, medieval, punk, scifi, soldier, suit, witch, worker) in `public/assets/guriya/wardrobe/` | CC0 | **62** (identical hierarchy in all 10) | **24** (Idle, Walk, Run, Wave, Kick, Roll …) | No. Technical test bodies only. |
| female-adult-12 (`wardrobe/research/`) | MIT (publisher-declared) | **80** (`Bip01 …`, incl. face bones) | **0** | No. Research reference only. |
| Grab3D Woman Base (rigged Walk/Run) | CC0 (per publisher page) | **NOT INSPECTED** — file is not in the repo | not inspected | **Pending**. Do not state any bone data until `inspect_glb.py` has been run on the real file. |

The static `woman-base-character.glb` in the repo (13 MB) has no skin and no animation, so it cannot carry garments by itself.

## Quaternius 62-bone rig (measured)
Hierarchy: `CharacterArmature > Root > Body > Hips > Abdomen > Torso > Chest > Neck > Head`; arms `Chest > Shoulder.L > UpperArm.L > LowerArm.L > Wrist.L > fingers`; legs `Body > UpperLeg.L > LowerLeg.L > Foot.L > PT.L` (same with `.R`).
Three.js removes the dot, so runtime names are `UpperArmL`, `LowerLegR`, … — code must not depend on `.L` / `_l`.
- 4 skinned meshes per character (Body, Feet, Head, Legs), 5.9k–8.0k triangles, no textures (flat materials).
- **Clothes are baked into the body meshes.** These models cannot provide a separate permanent basewear layer under garments.
- Character's left side is **+x**, facing +z.
- **Bind pose is a T-pose, but the nodes load in a different pose** (arms down, legs in a stride). Measured on `casual.glb`: the fingertip bone is ~0.58 m away from its bind position; hips/head/feet differ by 2–17 cm. Any garment built around the loaded pose but skinned with the file's inverse-bind matrices lands in the wrong place.

## Bugs found by running real GLBs (fixed in `reference/guriya-3d-wardrobe.reference.js`)
1. **Garment registration:** garments were modelled around the loaded pose but bound to the body skeleton's T-pose inverse matrices. Fix: return to the rest pose captured at load, then bind garments to `new THREE.Skeleton(bones)` (inverse matrices from that pose).
2. **Cross-side skin weights:** a left sleeve/leg could receive weights from right-side bones when bone names have no "left"/"right" word. Fix: side is decided from the bone's x position and the detected left direction.
3. **Left/right fallback was inverted** for rigs whose left side is +x. Fix: `detectLeftSign()` learns it from `…L`/`…R` twin bones.
4. **Waist bone not found** on rigs that name the spine `Abdomen` / `Torso` / `Chest`.
5. The load status said "24-bone" regardless of the model.

## Headless QA result (casual.glb, shalwar style, after the fixes)
Run: `node tools/qa/headless-wardrobe-qa.mjs <glb>`
| Check | Result |
|---|---|
| Load | 62 bones, 24 clips |
| 14 outfit styles | all fitted without error (18–32 skinned parts each) |
| Rig scan | all 8 pose bones mapped (arms, elbows, legs, head, waist) |
| Garment follows body, left arm 90° | median error 4.9 cm, 57 % within 5 cm |
| right leg 40° | median 3.5 cm, 62 % within 5 cm |
| left elbow 90° | median 2.8 cm, 80 % within 5 cm |
| waist twist 30° | median 0.7 cm, 96 % within 5 cm |
Before fix 2: arm median 12 cm (7 % within 5 cm). The numbers are noisy near joints and are **not** a substitute for visual QA.

## What is still NOT verified
- Any Grab3D rig data (file missing).
- Visual fit, body/garment intersections, dupatta and hem behaviour during Walk/Run, phone performance.
- Any claim that a garment is `verified-release`. `fittedWearables` must stay 0 until a garment has visual QA evidence.

## Next steps
1. Put the real rigged Grab3D GLB at `source-assets/guriya/woman-base-character/woman-base-character-rigged.glb`.
2. `python3 tools/inspect_glb.py <that file>` and paste the output below this section.
3. `node tools/qa/headless-wardrobe-qa.mjs <that file>`; fix bone mappings if "MISSING" appears.
4. Decide the canonical body (appearance + compatibility with the studio) and then do basewear, garments and visual QA.
