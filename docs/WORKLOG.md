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

## Phase 4 — Playwright browser and offline release gates
- Branch: `test/playwright-release-gates-release`
- Status: IMPLEMENTED — awaiting CI execution.
- Added Playwright desktop 1366x768 and mobile 390x844 projects.
- Smoke all 19 main content sections plus AI Settings, keyboard focus, console/page errors and failed network requests.
- Added a Guriya HD Studio page test.
- Mocked chat/image APIs and added chat success plus 401/403/404/429/500/503 failure coverage.
- Added online-first/service-worker/offline-reload coverage for all sections, local Snake/2048 pages and Guriya Studio shell.
- CI uses Ubuntu 24.04 (Playwright 1.56.1 does not support the Ubuntu 26.04 runner image) and runs a remote Netlify deploy-preview suite.
- Verification: NOT VERIFIED until the fresh PR's browser and remote-preview jobs complete. Vercel preview is currently rate-limited for 24 hours.

- Additional browser-suite finding: the main `app.js` DOMContentLoaded closure did not export its inline-handler functions to `window`, and `toggleAppMenu` was missing. Added the missing top-level `toggleAppMenu` handler, implemented mobile sidebar open/close behavior with Escape support and ARIA state, and added a Playwright assertion that the existing top-level navigation handlers are globally reachable.
- Bumped service-worker cache from v61 to v62 for the changed app bundle and added `node --check public/assets/app.js` to the required syntax gate.

- CI test run `51256190172` verified app.js syntax but found 10 legacy tests still hard-coded to cache v61. Updated all affected tests (arcade-fashion, challenge-arcade, family-features, gameplay-mobile, guriya-hd-studio, guriya-rigged-outfit-workflow, hidden-object-hd, mobile-arcade and mobile-touch) to import the shared dynamic `CACHE_NAME`. The next CI run must confirm the full Node suite is green before browser tests execute.


## Phase 4 — Playwright failure reproduction and targeted repair
- Evidence: GitHub Actions run https://github.com/ivert083-ship-it/emmo/actions/runs/51256435925.
- VERIFIED: Node syntax, full Node test suite, and Guriya structural audit passed in job `test-and-check`.
- VERIFIED: Browser job failed with 18 tests failing and 2 passing. The repeated actionable failure was Playwright trying to click a navigation button outside the viewport; the helper treated a transformed/closed mobile drawer child as visible and did not open the drawer. The desktop sidebar also had no independent scroll region for its long menu.
- Change: `openSection()` now checks the mobile drawer's actual `.open` state, opens it when needed, scrolls the selected item into view, and then performs a normal click. The sidebar menu now has its own bounded vertical scroll region on desktop and mobile.
- Verification: NOT VERIFIED until the new CI browser run completes. No production or Vercel preview claim is made.
