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


## Reproduced rig-pack inspection — Quaternius casual test body only

Run on 22 Dec 2026 in GitHub Actions run [50970963427](https://github.com/ivert083-ship-it/emmo/actions/runs/50970963427), commit `26b35f8075dc846a2eb89c139120e0d878a4cae9`.

This is a reproducible measurement of the existing Quaternius technical test character. It is **not** the Grab3D model and is **not** approved as Guriya's canonical body.

| Measurement | Observed result |
|---|---:|
| Input | `public/assets/guriya/wardrobe/casual.glb` |
| GLB bytes | 1,668,252 |
| Generator | Khronos glTF Blender I/O v1.7.33 |
| Skins | 1 |
| Joints | 62 |
| Animation clips | 24 |
| Triangles | 6,424 |
| Primitive entries | 9; each reports JOINTS_0 and WEIGHTS_0 |
| Textures | 0 |
| Local source-space bounds | x [-0.8251, 0.8251], y [-0.0086, 1.8435], z [-0.0995, 0.2708] |
| Normalised headless scene bounds | x [-0.25, 0.25], y [0.00, 1.72], z [-0.29, 0.29] |

The complete 62-joint list, parent node for each joint, and the GLB's explicit local translation / rotation / scale fields are recorded in `reports/rig-pack-qa/quaternius-casual-rig.json`. Omitted TRS fields remain omitted in the source report; this report does not fabricate transforms or claim to contain world-space matrices.

### Headless wardrobe run

`node tools/qa/headless-wardrobe-qa.mjs public/assets/guriya/wardrobe/casual.glb` completed successfully in the same workflow.

- The test loaded 62 bones and 24 clips.
- All 14 prototype style recipes returned a successful generated-mesh status: basewear, shalwar, peshwas, gharara, sharara, lehenga, maxi, skirt/blouse, jeans, hoodie, nightwear, abaya, kurti, and winter.
- The eight pose-control mappings resolved: Left/Right arm, Left/Right elbow, Left/Right leg, Head, and Waist.
- Additional rig scans found hips, feet, hands, and neck.
- Follow-the-body samples: left arm 90° median 4.9 cm (57% within 5 cm); right leg 40° median 3.5 cm (62%); left elbow 90° median 2.8 cm (80%); waist twist 30° median 0.7 cm (96%).
- Head turn mapped to the Head bone, but the sampler found zero comparable moved body vertices. It is therefore **INCONCLUSIVE**, not a passing deformation measurement.

The exact console output is stored in `reports/rig-pack-qa/quaternius-casual-wardrobe.txt`.

### Release boundary

These results test procedural mesh generation and skeleton-following calculations against a Quaternius character whose clothing is baked into its body meshes. They do not establish garment fit, skin coverage, non-removability of the permanent basewear, lack of poke-through, or mobile visual quality. No procedural style is promoted to a release wearable by this run. `fittedWearables` remains 0.

The rigged Grab3D Woman Base GLB is still absent from this repository. Its bone names, hierarchy, rest pose, animation clips, skin weights, and scale remain **NOT INSPECTED**. Do not copy the Quaternius report into the Grab3D section or identify this test body as Guriya.


## Existing source-artifact verification

The Blender inspection workflow completed on 22 Dec 2026 in run [50970851584](https://github.com/ivert083-ship-it/emmo/actions/runs/50970851584).

The repository's `source-assets/guriya/woman-base-character/woman-base-character.blend` was Zstandard-validated and decompressed to 32,619,282 bytes, then opened in Blender 5.3.0. The measured scene contains one object, `woman-base-character`, of type MESH (166,130 vertices and 305,702 polygons). It has no vertex groups, no armature modifiers, zero weighted vertices, zero armature objects, and zero actions. This Blender source therefore cannot provide the canonical skinned body or animation clips.

The same workflow downloaded a 233,344-byte response from the Innerscene candidate URL, but the GLB contained a single node named `BULK DOWNLOADS ARE NOT ALLOWED. INNERSCENE.COM/TOOLS/LIBRARY. REF EA062-075E0`, with zero skins and zero animations. It is a publisher anti-download response, not a usable character asset, and was rejected.

Neither result provides the missing Grab3D rigged GLB. The rig pack itself contains inspection and prototype code, not that model file.
