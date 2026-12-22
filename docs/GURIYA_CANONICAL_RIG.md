# Guriya canonical rig — measured facts (not assumptions)

Measured on 22 Dec 2026 with `tools/inspect_glb.py` on the files that are in `main` today. Re-run the tool to reproduce.

## Status
| Candidate | Source / licence | Joints | Clips | Verified as Guriya? |
|---|---|---|---|---|
| Quaternius variants (adventurer, casual, formal, medieval, punk, scifi, soldier, suit, witch, worker) in `public/assets/guriya/wardrobe/` | CC0 | **62** (identical hierarchy in all 10) | **24** (Idle, Walk, Run, Wave, Kick, Roll …) | No. Technical test bodies only. |
| female-adult-12 (`wardrobe/research/`) | MIT (publisher-declared) | **80** (`Bip01 …`, incl. face bones) | **0** | No. Research reference only. |
| Grab3D Woman Base (rigged Walk/Run) in `source-assets/guriya/woman-base-character/woman-base-character-rigged.glb` | CC0 (publisher-declared) | **24** | **2** (`run`, `walk`) | Technical inspection and headless prototype QA passed; not final visual-release approved. |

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

## Current verification boundary

- Grab3D's rigged Walk/Run GLB is now present, inspected and headless-tested under `source-assets/guriya/woman-base-character/`.
- Chromium/SwiftShader rendered the real GLB and all 14 prototype outfits successfully; the automated browser report and screenshots are recorded below and in `reports/grab3d/browser-qa.json`.
- Still not finally approved: body/garment intersections, skin poke-through at joints, dupatta and hem motion during Walk/Run, face/body appearance approval, and real-phone performance.
- No outfit is marked `verified-release`; `fittedWearables` remains 0 until human visual review and device checks are recorded.

## Next steps

1. Review the saved browser screenshots against the character for cloth/body intersections, basewear coverage and skirt/hem shape.
2. Correct any visible problem in the reference geometry/weights, then rerun both the headless and Chromium workflows.
3. After human approval, port the tested implementation into the live Guriya studio without replacing existing app files, then run the full app suite and mobile-device checks.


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

The rigged Grab3D GLB is now committed under source-assets and its exact inspection and headless QA are recorded below. It is a real rigged candidate for the wardrobe pipeline, but the model itself is not automatically promoted as Guriya’s final appearance. Browser visual QA, body intersections, dupatta/hem motion and phone performance remain open.



## Grab3D Woman Base — acquired and inspected

Official publisher page: https://grab3d.com/models/characters/woman-base-character/  
Rigged Walk/Run GLB: https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.glb  
Publisher-declared licence: **CC0 1.0**. The publisher lists a distinct rigged Walk/Run model separately from the static model.

Acquired on 22 Dec 2026 through GitHub Actions workflow [50974410456](https://github.com/ivert083-ship-it/emmo/actions/runs/50974410456) and committed at source-assets/guriya/woman-base-character/woman-base-character-rigged.glb.

The same 12,902,608-byte GLB is mirrored for the user-opened wardrobe panel at `public/assets/guriya/woman-base-character-rigged.glb`. Git tree verification on the current branch showed an identical blob SHA for source and preview: `ac71d9525a2e81ef9a37734a33d501dd0b63d202`. The 12.9 MB asset is not part of the PWA install precache; it is requested only when the user opens Rigged Wearable Wardrobe, then the service worker may cache that fetched response.

| Measurement | Observed result |
|---|---:|
| GLB file size | 12,902,608 bytes (12.90 MB) |
| Generator | glTF-Transform v4.5.1 |
| Skins | 1 |
| Joints | **24** |
| Animation clips | **2** (run, walk) |
| Animation channels | 72 per clip |
| Skinned mesh primitives | 1; JOINTS_0 and WEIGHTS_0 present |
| Triangles | 300,000 |
| Embedded textures | 3 |
| Materials | 1 (Material_0) |
| Local position bounds | x [-0.4518, 0.4518], y [0.0000, 1.6800], z [-0.1513, 0.1513] |
| Armature node scale | 0.01 on x/y/z |

### Measured joint hierarchy

Hips > Spine02 > Spine01 > Spine > neck > Head; hips branch to LeftUpLeg > LeftLeg > LeftFoot > LeftToeBase and right equivalents. Spine branches into LeftShoulder > LeftArm > LeftForeArm > LeftHand and right equivalents. The skin also contains head_end and headfront child nodes under Head.

The complete source-space translations, rotations, scales, parent names, mesh attributes and animation channel counts are recorded in reports/grab3d/woman-base-character-rigged-inspection.json. The armature has a 0.01 node scale; do not read its source-space translation numbers as metres without applying the node transform.

### Real-rig headless wardrobe QA

Run: node tools/qa/headless-wardrobe-qa.mjs source-assets/guriya/woman-base-character/woman-base-character-rigged.glb

Workflow: [50974410456](https://github.com/ivert083-ship-it/emmo/actions/runs/50974410456).

- GLB load passed: 24 bones and two animation clips detected.
- All 14 prototype recipes generated successfully: basewear (0 generated overlay parts; uses the baked source outfit), shalwar (28), peshwas (28), gharara (28), sharara (28), lehenga (23), maxi (21), skirt/blouse (22), jeans (25), hoodie (27), nightwear (27), abaya (27), kurti (27), and winter (28).
- All eight pose-control mappings resolved: Left/Right arm, Left/Right forearm, Left/Right upper leg, Head, and Waist (Spine01). Hips, Feet, Hands and Neck were also detected.
- Follow-the-body samples: left arm 90° median error 2.9 cm (100% within 5 cm); right leg 40° 1.3 cm (96%); left elbow 90° 1.3 cm (100%); waist twist 30° 0.5 cm (100%).
- Head turn mapped to Head, but the sampler found zero comparable moved body vertices. Its deformation check is **INCONCLUSIVE**, not a measured pass.

The exact console output is in reports/grab3d/woman-base-character-rigged-wardrobe-qa.txt; the acquisition record is in reports/grab3d/acquisition-status.txt.

### Basewear correction — use the source mesh, do not add a duplicate shell

The Grab3D candidate is a single skinned mesh whose base outfit is already baked into the source geometry. The previous prototype generated an additional white torso shell, leggings and sleeves on top of that base outfit. Screenshots showed this duplicate layer was not clean: source shorts could show through around the hips and the doubled geometry looked bulky.

The current runtime and reference QA now treat `basewear` as the original Grab3D source outfit with **zero generated overlay meshes**. Other Pakistani outfit styles are generated as outer layers on that same avatar. This avoids duplicating the source garment, but it also means there is not yet a separately removable, independently modeled permanent innerwear mesh. The source outfit remains part of the skinned body mesh itself.

The geometry follow-up also widened the body-surface sample around the hip/torso cross-sections, reduced generated sleeve and trouser radii, tightened lower-leg offsets, narrowed the side-drape dupatta ribbon and moved its front-surface sampling closer to the body. These are prototype-fit improvements only; screenshot review still shows areas that need further manual refinement.

### Chromium browser visual QA — automated PASS

Workflow: [50975406330](https://github.com/ivert083-ship-it/emmo/actions/runs/50975406330), using Playwright Chromium with SwiftShader software WebGL. The harness is now wired to test the same `public/assets/guriya-3d-wardrobe.js` runtime that the Guriya tab loads, including panel open/close and single-viewer switching.

- The actual source GLB rendered to a non-blank 758 × 918 canvas.
- Canvas evidence: 931 colour buckets, 28,375 non-background pixel samples, 159,986-byte initial canvas screenshot.
- **14/14** styles returned a successful generated-mesh status in the browser.
- All eight pose-control mappings resolved; Hips, Feet, Hands and Neck were also detected.
- Walk and Run clips were selected and played; screenshots were captured for both.
- Browser console errors: **0**.
- Saved screenshots: `loaded-avatar.png`, `basewear.png`, `shalwar.png`, `lehenga.png`, `abaya.png`, `animation-walk.png`, and `animation-run.png`.

Machine-readable report: `reports/grab3d/browser-qa.json`. Human-readable summary: `reports/grab3d/browser-qa-console.txt`. Screenshot bundle: [guriya-grab3d-browser-visual-qa artifact](https://github.com/ivert083-ship-it/emmo/actions/runs/50975406330/artifacts/17512920921).

This proves the prototype renders and responds to the tested outfit/animation controls in Chromium. It does **not** prove that every cloth surface is free from body intersections or poke-through; screenshots still need human review, and phone/GPU performance must be checked on real devices.

### What these results do and do not establish

The new GLB is an inspected, skinned and animated technical base candidate; it is no longer a missing-file blocker. Headless QA proves the procedural generators can create weighted meshes and that the key pose mappings resolve on this real skeleton. The numerical follow-the-body tests are useful regression signals, not proof of collision-free clothing.

Still outstanding before release: browser-rendered visual review, face/body appearance approval, close-up checks for garment coverage and poke-through, duplicate body layer assessment, realistic dupatta/hem behaviour through Walk and Run, and real phone performance. Do not promote any of the generated styles to verified-release; fittedWearables stays 0 until those visual checks are recorded.

## Existing source-artifact verification

The Blender inspection workflow completed on 22 Dec 2026 in run [50970851584](https://github.com/ivert083-ship-it/emmo/actions/runs/50970851584).

The repository's `source-assets/guriya/woman-base-character/woman-base-character.blend` was Zstandard-validated and decompressed to 32,619,282 bytes, then opened in Blender 5.3.0. The measured scene contains one object, `woman-base-character`, of type MESH (166,130 vertices and 305,702 polygons). It has no vertex groups, no armature modifiers, zero weighted vertices, zero armature objects, and zero actions. This Blender source therefore cannot provide the canonical skinned body or animation clips.

The same workflow downloaded a 233,344-byte response from the Innerscene candidate URL, but the GLB contained a single node named `BULK DOWNLOADS ARE NOT ALLOWED. INNERSCENE.COM/TOOLS/LIBRARY. REF EA062-075E0`, with zero skins and zero animations. It is a publisher anti-download response, not a usable character asset, and was rejected.

The uploaded static Blend is still not the rigged source; the separate official Grab3D rigged download is now stored alongside it under the woman-base-character source folder.


## Source-skin weight transfer — Grab3D deformation regression

Validated on 22 Dec 2026 in GitHub Actions run [50980266845](https://github.com/ivert083-ship-it/emmo/actions/runs/50980266845), commit `9772984c33b31cee1c8e6753e388b176e84c8ad8`.

Generated wardrobe vertices now transfer their four-component skin influences from nearby vertices on the original Grab3D skinned mesh. The sampler stores the source `JOINTS_0` / `WEIGHTS_0` values in a 5 cm spatial grid, then inverse-distance blends the closest source influences for each procedural clothing vertex. The source GLB itself is not modified. This replaces generic nearest-bone guesses for garment shells with measured source-skin weights.

The real 24-bone Grab3D headless run again generated all 14 outfit prototypes and resolved all eight pose-control mappings. Its updated follow-the-body results were:

| Pose check | Samples | Median error | Within 5 cm |
|---|---:|---:|---:|
| Left arm 90° | 187 | 1.6 cm | 100% |
| Right leg 40° | 214 | 0.8 cm | 100% |
| Left elbow 90° | 180 | 1.6 cm | 100% |
| Waist twist 30° | 417 | 0.8 cm | 100% |
| Head turn 40° | 0 | Inconclusive | Inconclusive |

These are automated vertex-following regression signals; the measurement is still noisy near joints and does not prove cloth/body collision freedom. The browser screenshot run for this weight-transfer revision is separate and must be inspected before any garment is promoted.

**Release gate remains closed:** `fittedWearables` stays 0; all 14 generated styles remain prototypes; visual body coverage, knee/hip poke-through, dupatta behaviour in motion, and real-phone GPU performance still require review.


## Permanent basewear — measured source geometry split

Validated on 22 Dec 2026 in Grab3D workflow [50982345469](https://github.com/ivert083-ship-it/emmo/actions/runs/50982345469).

The original Grab3D skinned body is now split by skin influence rather than covered with approximate generated cylinders:
- **1** permanent full-coverage underlayer mesh created from the original source body geometry.
- **134,686 triangles** moved to the opaque basewear layer (torso, shoulders, arms, hips and legs).
- **165,314 triangles** remain on the original source mesh (head, neck, hands and feet regions).
- Both outputs share the original vertex attributes, UVs, JOINTS_0 and WEIGHTS_0; only the index buffers are separated. The basewear therefore uses the exact original surface and skin deformation instead of a separately guessed shell.
- The split is enabled only when all nine identifying Grab3D joints are present. Quaternius technical rigs keep their original baked clothing unchanged.

The same run rechecked 14 outfit prototypes and pose mappings. Source-weight follow checks: left arm 90° median 0.7 cm (100% within 5 cm); right leg 40° median 0.8 cm (100%); left elbow 90° median 0.6 cm (100%); waist twist 30° median 0.3 cm (100%). Head turn remains inconclusive (zero comparable moved vertices).

This is an exact-source basewear construction and a strong deformation regression result, not proof that every outer garment is free of visual intersections. The latest Chromium render must still be visually reviewed; `fittedWearables` remains 0 until that review and device checks are complete.
