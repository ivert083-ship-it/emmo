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


## Phase 0 — Staging synchronization
- PR #43 merged: `main` was synchronized into `release/integration` at merge commit `b2694b5f593bb35fe56caa75959fe9a1d87e40b6`.
- Merged PR #34 is included in the synchronized mainline; its same-origin iframe header test passed in GitHub Actions run `51252422263`.
- The staging CI workflow now includes `release/integration` as a pull-request target.

## Phase 4 — Staging-based browser gate repair
- Original PR #41 browser run `51256435925`: Node syntax/tests/Guriya audit passed; browser job failed with 18 failures and 2 passes due to the sidebar/drawer navigation interaction.
- The navigation helper now checks the actual mobile drawer open state and scrolls the chosen section into view. The sidebar's long menu has a bounded independent scroll area.
- Changes were ported onto a branch created from the synchronized `release/integration` base to avoid the 7-commit divergence of the original PR #41 branch.
- Branch: `test/playwright-release-gates-staging`.
- Verification: NOT VERIFIED on the staging-based branch until its PR CI and browser suite finish. Vercel deployments for the preview branch are still subject to the observed daily deployment rate limit.

- CI wiring: ported the browser-release gate into the staging PR workflow and changed the Netlify remote job to target PR #44. The required local desktop/mobile suite runs first; remote Netlify coverage runs only after it passes.

- Duplicate triage: older PR #38 and the diverged original PR #41 were closed as superseded after their relevant Playwright and app changes were ported to staging PR #44. No unique browser-suite changes were intentionally dropped.
- Active integration PR: #44 only. Await exact-head CI/browser results before merge.

## Phase 2.5 — Real Blender rig inspection evidence
- VERIFIED: Blender 5.3.0 opened the uploaded Zstandard-compressed source after successful validation/decompression (32,619,282-byte .blend).
- VERIFIED: The original scene contains one 166,130-vertex mesh, zero armatures, zero vertex groups, zero armature modifiers, zero weighted vertices and zero animation actions. Its matching GLB has zero skins and zero animations.
- VERIFIED: The attempted InnerScene download returned a publisher placeholder mesh with zero skins and zero animations; the workflow rejected it rather than adding it to the app.
- VERIFIED: The current wardrobe scan found ten skinned/animated character GLBs with 62 joints and 24 animations each, one 80-joint unanimated research GLB, and the unrigged original base.
- NOT VERIFIED: The ten animated character models are not certified as modular garment geometry or interchangeable on one canonical avatar.
- Evidence: workflow run https://github.com/ivert083-ship-it/emmo/actions/runs/51260399602; artifact https://github.com/ivert083-ship-it/emmo/actions/runs/51260399602/artifacts/17631194070; report `docs/GURIYA_RIG_INSPECTION.md`.
