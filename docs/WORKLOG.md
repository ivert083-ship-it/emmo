# Release Integration Worklog

## Phase 0 — Integration branch
- Branch: `release/integration`
- Status: IN PROGRESS
- Evidence: branch created from `main`.
- Limitation: the execution environment cannot resolve `github.com` for a local clone, so local npm commands and browser execution are unavailable here. GitHub API repository edits and CI evidence remain available.
- Open PRs require individual diff review and green checks before integration. No PR has been merged into this branch by this worklog entry.

## Phase 1 — Vercel build stability
- Status: IMPLEMENTED — awaiting CI/preview verification
- Changes: added `tests/helpers/cache-name.mjs`; updated `studio-expansion`, `pwa-integrity`, and `arcade-vault-deploy` tests to read the active `CACHE_NAME`; changed `vercel-build` to run `npm run check` only.
- Commits: `1425cbc`, `5ddfdc6`, `5726110`, `8df3004`, `b367155` on `release/integration`.
- CI evidence: first PR #33 run failed at test 105 because the helper resolved `../public/sw.js` relative to the caller's root-based reader. The other 118 tests passed. Exact log: https://github.com/ivert083-ship-it/emmo/actions/runs/51251945773.
- Correction: helper now resolves `../../public/sw.js` relative to its own module URL; callers use `readCacheName()` with no path callback. CI workflow now also runs for `release/integration` pushes and PRs.
- Verification: NOT VERIFIED after correction; a new CI run and Vercel preview are pending. Local commands remain unavailable because outbound DNS to GitHub is blocked in the execution container.

## Remaining phases
- Phase 2: NOT VERIFIED
- Phase 3: NOT VERIFIED
- Phase 4: NOT VERIFIED
- Phase 5: NOT VERIFIED
- Phase 6: NOT VERIFIED
- Phase 7: NOT VERIFIED

## Phase 2.1 — Same-origin game iframe headers
- Branch: `fix/game-iframe-security-headers`
- PR: https://github.com/ivert083-ship-it/emmo/pull/34
- Status: IMPLEMENTED — awaiting CI verification.
- Changes: X-Frame-Options is SAMEORIGIN in Vercel, Netlify and Render configurations; added Content-Security-Policy-Report-Only with frame-ancestors 'self'; added a regression test.
- Verification: NOT VERIFIED until PR CI and hosting preview complete.

## Phase 5 — Repository cleanup and branch triage
- Branch: `cleanup/root-archives-and-branch-triage`
- Status: IMPLEMENTED — awaiting CI and PR review.
- Removed root-level ZIP archives, duplicate Blender/GLB assets, unused `medieval.glb`, and duplicate root PDFs. Canonical source-assets copies and the two app-served PDFs under `public/` remain.
- Moved `SETUP-ROMAN-URDU.md` and `VERCEL-DEPLOY-ROMAN-URDU.md` into `docs/`.
- Added `*.zip` and generated build/test output to `.gitignore`.
- Added `docs/BRANCH_TRIAGE.md` covering all 38 branches, including exact owner deletion commands.
- Verification: NOT VERIFIED until CI completes. Branch deletion is NOT PERFORMED because the available GitHub actions do not expose a delete-ref operation.

## Phase 6 — README and owner checklist
- Branch: `docs/release-readiness-readme-final`
- Status: IMPLEMENTED — awaiting CI/PR review.
- Rewrote README with architecture, local setup, Vercel/Netlify/Render deployment, environment variables, test commands, offline boundaries, verified vs experimental status and known limitations.
- Added `docs/OWNER_RELEASE_CHECKLIST.md` with eight manual owner actions.
- Verification: documentation reviewed against current repository configuration; CI pending.

## Phase 7 — Live ship verification
- Branch: `docs/final-release-report`
- Status: BLOCKED — NO-GO.
- Latest main CI on commit `3fc0955` passed: https://github.com/ivert083-ship-it/emmo/actions/runs/51254436691.
- Latest observed Vercel production deployment is READY but is for older commit `4c31...`, behind current main. Current Vercel preview deployments report a 24-hour deployment rate limit.
- Current PR #41 Node tests and Guriya audit passed in run `51256435925`; desktop/mobile browser and Netlify-preview jobs are still running.
- Live `curl -I` for the four required production paths was NOT VERIFIED. Container DNS/network access to the Vercel host failed; no headers are fabricated.
- Added `docs/RELEASE_REPORT.md` with FIXED/PARTLY/NOT FIXED status and evidence links. Final decision: NO-GO until Upstash credentials, current-main Vercel deployment, browser/offline checks and live headers are complete.

## Phase 2.5 — Real Blender rig inspection evidence
- VERIFIED: Blender 5.3.0 opened the uploaded Zstandard-compressed source after successful validation/decompression (32,619,282-byte .blend).
- VERIFIED: The original scene contains one 166,130-vertex mesh, zero armatures, zero vertex groups, zero armature modifiers, zero weighted vertices and zero animation actions. Its matching GLB has zero skins and zero animations.
- VERIFIED: The attempted InnerScene download returned a publisher placeholder mesh with zero skins and zero animations; the workflow rejected it rather than adding it to the app.
- VERIFIED: The current wardrobe scan found ten skinned/animated character GLBs with 62 joints and 24 animations each, one 80-joint unanimated research GLB, and the unrigged original base.
- NOT VERIFIED: The ten animated character models are not certified as modular garment geometry or interchangeable on one canonical avatar.
- Evidence: workflow run https://github.com/ivert083-ship-it/emmo/actions/runs/51260399602; artifact https://github.com/ivert083-ship-it/emmo/actions/runs/51260399602/artifacts/17631194070; report `docs/GURIYA_RIG_INSPECTION.md`.

## Phase 2.5 — Grab3D rigged reference acquisition
- VERIFIED by current source-page inspection: Grab3D advertises a separate rigged Woman Base Mesh GLB (~12 MB) with Walk/Run clips and links a CC0 1.0 family license.
- VERIFIED: the linked family manifest describes the static variant only; it must not be used as metadata for the separate rigged binary.
- Change: Blender inspection workflow now downloads the exact rigged GLB URL, saves the linked license/family manifest, records SHA-256, and inspects the actual binary's skins/joints/animations. Candidate remains noncanonical.
- NOT VERIFIED: binary download and actual rig structure until the new workflow run completes. This cannot be treated as Guriya's original avatar or as modular garment geometry.
- Source: https://grab3d.com/models/characters/woman-base-character/

- VERIFIED: Grab3D rigged binary downloaded successfully in workflow run https://github.com/ivert083-ship-it/emmo/actions/runs/51263412828. It is 12,902,608 bytes, SHA-256 `ea49ef6644dfcaa503b2e009f37b43cf6b2069501201552dc10a5b5ab1fc8bfa`, one mesh/material, one skin, 24 joints, and two clips (`run`, `walk`).
- VERIFIED: Three embedded textures are 2048×2048. It exceeds the 4 MiB model and 1024 px texture budgets, and its 24-joint skeleton does not match the 62-joint wardrobe armature. It remains an artifact-only noncanonical test fixture, not a runtime asset or modular garment source.
- Evidence artifact: https://github.com/ivert083-ship-it/emmo/actions/runs/51263412828/artifacts/17633562397.

## Phase 2.5 — Same-source rig compatibility investigation
- VERIFIED: The original Blender scene mesh and the downloaded rigged GLB mesh both identify as `woman-base-character` and are linked from the same Grab3D model page.
- VERIFIED: Original static mesh has 166,130 vertices; rigged variant has 163,993 vertices, one mesh/material, a 24-joint armature and two animations.
- Change: added `tools/blender/compare_guriya_base_variants.py` and a Blender CI step to normalize height/center and measure sampled nearest-surface distances. This is evidence-only; it does not transfer weights or modify runtime assets.
- NOT VERIFIED: geometry equivalence until the comparison artifact is produced. Canonical promotion remains false pending that result.

- Comparison run #51266030514 successfully decompressed both sources and downloaded the rigged GLB, but the comparison script initially found two Blender mesh objects for the single glTF mesh (multiple primitives/material assignments). The script now joins imported candidate mesh parts before building the nearest-surface comparison; a fresh comparison run is required.

- Comparison run #51267339843 reached the geometry script but Blender's `bpy_prop_collection` does not support Python slice steps. Replaced the sampled-vertex slice with an indexed range loop; the next Blender run must produce the comparison JSON before any geometry claim.

- VERIFIED comparison result from run #51268084740: original dimensions 0.904×0.302×1.680 m; rigged counterpart 0.643×1.032×1.567 m. After height/center alignment, p95 nearest-surface distance is 0.044 m (2.62% of height), p99 is 0.068 m (4.04%); dimension-ratio spread is 2.895. This fails the strict geometry-equivalence thresholds. It may reflect a different rest pose/axis orientation, but that is not proven.
- No weight transfer or canonical promotion. Added headless rendering libraries to CI so front/side comparison screenshots can be generated and reviewed before deciding whether pose alignment can make the same-source rig usable.

- Visual evidence from run #51269242093 confirmed the candidate was imported in an active Run animation pose while the original was neutral. The side-by-side front render shows the candidate mid-run, so the first geometry mismatch was not a fair rest-pose comparison.
- Fix: set `armature.data.pose_position = "REST"` and scene frame 0 before measuring bounds/surface distances and rendering. A new comparison run is required; no weights were transferred.
