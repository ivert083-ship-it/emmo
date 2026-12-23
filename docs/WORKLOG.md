# Release Integration Worklog

## Phase 0 — Integration branch
- Branch: `release/integration`
- Status: IN PROGRESS
- Evidence: branch created from `main`.
- Limitation: the execution environment cannot resolve `github.com` for a local clone, so local npm commands and browser execution are unavailable here. GitHub API repository edits and CI evidence remain available.
- Open PRs require individual diff review and green checks before integration. No PR has been merged into this branch by this worklog entry.

## Phase 1 — Vercel build stability
- Status: IN PROGRESS
- Finding: `vercel-build` currently runs the entire test suite, and multiple tests hard-code the service-worker cache version.
- Intended change: derive cache-version assertions from `public/sw.js` through a shared test helper; make Vercel's build command run syntax checks only, leaving the full suite in GitHub Actions.
- Verification: NOT VERIFIED locally; require PR CI and Vercel preview.

## Remaining phases
- Phase 2: NOT VERIFIED
- Phase 3: NOT VERIFIED
- Phase 4: NOT VERIFIED
- Phase 5: NOT VERIFIED
- Phase 6: NOT VERIFIED
- Phase 7: NOT VERIFIED
