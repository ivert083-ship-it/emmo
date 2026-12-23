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


## Phase 0 — Integration synchronization
- PR #43 merged: current `main` was synchronized into `release/integration` at merge commit `b2694b5f593bb35fe56caa75959fe9a1d87e40b6`.
- PR #45 merged: verified Guriya rig inspection report is now in `docs/GURIYA_RIG_INSPECTION.md`.
- The integration CI workflow is configured to run for pull requests targeting `release/integration`.

## Phase 4 — Playwright release gate
- Original browser run #51260399574: Node checks and Guriya structural audit passed; browser suite failed 18 tests / 2 passed.
- Verified root cause from screenshot and DOM snapshot: Snake fullscreen overlay was automatically opened on DOMContentLoaded by `window.selectArcadeGame("snake", false)`, covering the navigation. Removed this startup call.
- Added regression coverage proving the overlay starts closed, opens only after selecting Snake, and closes with Back.
- Mobile drawer state and independent sidebar scrolling fixes remain included.
- Superseded PRs #38 and #41 were closed after their relevant browser/app changes were ported; no unique Playwright changes were intentionally dropped.
- Current staging branch: `test/playwright-release-gates-integration`; active PR #46. Browser and Netlify preview verification are NOT VERIFIED until exact-head CI completes.
- Browser evidence from the failed run: https://github.com/ivert083-ship-it/emmo/actions/runs/51260399574/artifacts/17633290337.

## Phase 7 — Deployment and live verification blockers
- VERIFIED: Vercel production deployment `dpl_HKsoeGheLFJjhRqzZzrDQvBkPsXB` is READY but serves commit `4c31e5e810a29de977e968e6a573aaa2ae9729e6`, behind current main `5cd951b7eafe1b0961205a71c7b29a9deeaac943`.
- VERIFIED: PR preview Vercel status reports the daily deployment build-rate limit. No new preview for the current staging head is available.
- NOT VERIFIED: live `curl -I` headers. The execution container cannot resolve `emmobablii.vercel.app` (curl exit 6, Could not resolve host); no headers are fabricated.
- Final release remains NO-GO until the latest main commit has a READY Vercel production deployment and live browser/offline/header checks pass.

## Phase 4 — Mobile navigation regression root cause
- VERIFIED: Browser run https://github.com/ivert083-ship-it/emmo/actions/runs/51262597744 completed with 19 failures / 3 passes. The page snapshot showed the EMMO home screen with the sidebar closed; every section/chat/offline failure stemmed from the mobile drawer never opening.
- VERIFIED: CSS inspection found a later mobile rule `.top-controls>.btn-glass{display:none}` that also hid the `.mobile-menu-btn.btn-glass`, overriding the earlier mobile display rule.
- Fix: changed the hide selector to `.top-controls>.btn-glass:not(.mobile-menu-btn){display:none}`, preserving the hamburger/menu button while still hiding the other top controls on narrow screens.
- Regression: added a mobile-only Playwright test that asserts the menu button is visible and opens `#appSidebar`. The prior Snake auto-open fix remains in place.
- Fresh exact-head CI/browser run required; no browser pass is claimed yet.

## Phase 4 — Explicit nested sidebar scrolling
- VERIFIED: The d346 browser artifact shows desktop sidebar entries below the first visible group clipped at the bottom, while mobile had the menu control hidden. The CSS menu-control fix addresses mobile opening; the test helper also needed to scroll the actual nested sidebar containers.
- Fix: scope tab locators to `#appSidebar`, walk the target's scrollable ancestors, and adjust their scrollTop before clicking. This avoids relying on browser auto-scroll when the menu is nested in sticky/fixed overflow containers.
- Regression: the complete section smoke test iterates through every tab, including items below the initial viewport. Exact-head Playwright result pending.

## Phase 4 — Additional browser test corrections
- VERIFIED: Run #51265196997: 5 tests passed, 18 failed. The mobile menu visibility test passed on mobile; the drawer now opens. The remaining main-menu failure included a strict-mode duplicate because AI Settings exists in both the header and sidebar.
- Fix: scope AI Settings to the page banner and scope section navigation to the sidebar.
- Fix: the local arcade test now selects Snake from the visible `#gameQuickNav [data-game-select="snake"]` picker; the legacy `#snakeGameCard` is intentionally hidden by the one-active-game design.
- Remaining real release blocker: browser console shows `Guriya 3D load error: 3D viewer CDN unavailable` in both online chat smoke and offline Guriya shell tests. Model-viewer is still CDN-hosted; Phase 3 must vendor it locally before the zero-console-error browser gate can pass.
