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

## Phase 4 — Playwright browser and offline release gates
- Branch: `test/playwright-release-gates`
- Status: IMPLEMENTED — awaiting CI execution.
- Added Playwright desktop 1366x768 and mobile 390x844 projects.
- Added navigation smoke coverage for all 19 data-tab sections plus AI Settings, keyboard focus, browser console errors, uncaught page errors and failed network requests.
- Added a separate Guriya HD Studio page test.
- Added mocked chat/image endpoints for success and chat failure classes 401/403/404/429/500/503.
- Added first-load/service-worker/offline reload coverage for all main sections, local Snake/2048 pages and Guriya Studio shell.
- CI installs pinned Playwright, installs Chromium and uploads traces/screenshots/report.
- Verification: NOT VERIFIED until the GitHub Actions browser job completes. Remote preview/production execution remains a separate release gate.
