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

## Phase 3 — Self-hosted 3D viewer and fonts
- VERIFIED: Pinned `@google/model-viewer@4.4.0` was vendored from npm into `public/assets/vendor/model-viewer/model-viewer.min.js` (1,069,272 bytes; SHA-256 `18b2e711035aa4705ee281530a55dc2338ff05eed3d70ae16d54105282a75ed5`); upstream license copied alongside.
- VERIFIED: `@fontsource/amiri`, `fredoka`, `outfit`, and `plus-jakarta-sans` are self-hosted at pinned version 5.3.1, with their CSS, WOFF/WOFF2 files, and upstream licenses.
- Change: both Guriya studios now load model-viewer from the same-origin vendor path; external jsDelivr/unpkg model-viewer fallbacks removed. Google Fonts link/preconnect removed and replaced with local font CSS.
- Change: service-worker cache bumped to `emmo-family-world-v63-local-model-viewer-fonts-r1`; local model-viewer JS and font CSS added to the shell precache. Font files are same-origin and runtime-cached on first online load.
- NOT VERIFIED: exact-head Playwright/offline run until PR CI completes. CSP Report-Only/enforcement and shared Upstash rate limits remain separate Phase 3 tasks.

## Phase 3 — Same-origin model-viewer and offline fonts
- VERIFIED: GitHub Actions vendor workflow completed successfully on commit `237171517450b00b1f9db06d5070288ac81beac5`.
- VERIFIED: `@google/model-viewer@4.4.0` bundle is 1,069,272 bytes, SHA-256 `18b2e711035aa4705ee281530a55dc2338ff05eed3d70ae16d54105282a75ed5`; upstream license is present.
- VERIFIED: Amiri (static) and variable Fredoka, Outfit, Plus Jakarta Sans are vendored at Fontsource 5.3.1. Selected WOFF2 faces: Amiri 3, Fredoka 2, Outfit 2, Plus Jakarta Sans 2. Each family includes its upstream license.
- Change: Guriya studios load the local model-viewer bundle; Google Fonts and jsDelivr/unpkg model-viewer runtime links are removed. PWA shell precaches local model-viewer JS and local font CSS; CACHE_NAME is v63.
- NOT VERIFIED: full browser/offline release gate until the vendor PR is merged into integration and tested with the Playwright suite. CSP and Upstash rate limiting remain outstanding.

- NOT VERIFIED: Vercel preview for this PR is blocked before a build by the platform's `build-rate-limit` status (check URL: https://vercel.com/ahmad5-dbff?upgradeToPro=build-rate-limit). This is not a source-code build failure; no preview READY state or deployment log is available. Owner unblock: open the Vercel check link and wait for quota reset or resolve the account's build-rate limit. Do not treat the preview as deployed.
