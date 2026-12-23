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
