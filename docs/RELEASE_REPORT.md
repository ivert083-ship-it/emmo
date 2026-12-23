# EMMO Release Report

**Audit date:** 2026-12-23  
**Release decision:** **NO-GO**

The repository has received several verified fixes, but the latest `main` commit does not yet have a verified current Vercel production deployment, live HTTP headers, or completed browser/offline certification. The report distinguishes merged fixes from open PR work.

## Issue status

| Area | Status | Evidence | Remaining risk |
|---|---|---|---|
| Main-menu navigation and mobile menu | PARTLY | [PR #41](https://github.com/ivert083-ship-it/emmo/pull/41) adds Playwright navigation coverage and fixes the missing mobile sidebar toggle; the top-level navigation handlers are checked for browser reachability. | PR #41 browser job is pending; not yet merged. |
| Games and iframe loading | PARTLY | [PR #34](https://github.com/ivert083-ship-it/emmo/pull/34) merged SAMEORIGIN and report-only frame-ancestors headers for Vercel, Netlify and Render. Its CI passed. | Every one of the 14 game pages has not yet been verified on mobile/offline. |
| AI model discovery and provider failover | NOT FIXED | [PR #30](https://github.com/ivert083-ship-it/emmo/pull/30) remains open and targets the major-polish branch. | Main still requires verified current model discovery, request-shape validation and real backup-key failover. |
| Offline Reply Vault | PARTLY | The local reply fallback exists in `public/assets/offline-responses.js`. | The requested measured distinct-output counts, duplicate-rate test, gzip size and offline state-machine certification have not been run. |
| Painting Studio | PARTLY | Existing static tests and painting engine assets are present; [PR #26](https://github.com/ivert083-ship-it/emmo/pull/26) and [PR #29](https://github.com/ivert083-ship-it/emmo/pull/29) remain open. | Pixel-level mouse/touch tests for every tool, undo/redo, fill, export and autosave have not passed. |
| Guriya 3D models | NOT FIXED | Main's `public/assets/guriya-studio.js` contains 15 remote model URL references and 10 unique local wardrobe GLBs. The local GLBs are below 4 MiB, but the library is not fully local. | 20/20 local model load, licence review, offline loading, whole-body camera framing and timeout/retry behavior are not certified. |
| Wardrobe material mapping | NOT FIXED | `public/assets/guriya/wardrobe/` contains the local GLBs and manifest. | `material-map.json` is absent; no per-model bright-colour material map evidence or reliable apply/reset/save workflow has been verified. |
| Makeup on the real 3D face | PARTLY | [PR #31](https://github.com/ivert083-ship-it/emmo/pull/31) and [PR #32](https://github.com/ivert083-ship-it/emmo/pull/32) remain open. | The shared real-3D makeup state and before/after screenshots across three models are not verified. SVG remains an illustration path, not proof of real-model makeup. |
| Security and AI cost protection | PARTLY | [PR #35](https://github.com/ivert083-ship-it/emmo/pull/35) adds shared Upstash limits, optional family PIN, fail-closed behavior and full-history Gitleaks. Its CI and Gitleaks scan passed. | PR is not merged because production requires owner-created Upstash REST URL/token. Full CSP enforcement and local model-viewer vendoring are not complete. |
| Vercel/Netlify/Render deployment | PARTLY | [PR #33](https://github.com/ivert083-ship-it/emmo/pull/33) merged the dynamic cache test fix and fast Vercel build. [Main CI](https://github.com/ivert083-ship-it/emmo/actions/runs/51254436691) passed. | The latest observed Vercel production deployment is READY for commit `4c31...`, which is behind current main `3fc0955`. Newer Vercel deployments are rate-limited for 24 hours. |
| Live response headers | NOT VERIFIED | Repository configuration has Cache-Control rules and the merged SAMEORIGIN/report-only frame policy. | No real `curl -I` response was captured for `/`, Snake, `casual.glb` or `/api/health`. Outbound DNS from this execution environment failed, and the Vercel deployment limit prevents a fresh deployment check. |
| Repository cleanup | FIXED | [PR #36](https://github.com/ivert083-ship-it/emmo/pull/36) merged. Root archives, duplicate authoring/model binaries and duplicate root PDFs were removed. Canonical source assets and public story PDFs remain; `.gitignore` includes `*.zip`. | Remote stale branches have not been deleted; exact owner command is in `docs/BRANCH_TRIAGE.md`. |
| README and owner documentation | FIXED | [PR #39](https://github.com/ivert083-ship-it/emmo/pull/39) merged the architecture/deploy/test/offline README rewrite and `docs/OWNER_RELEASE_CHECKLIST.md`. | Update the docs again after the pending AI and Playwright PRs merge. |
| Branch inventory and triage | PARTLY | `docs/BRANCH_TRIAGE.md` inventories 43 branches and provides delete commands. | Current branch count has grown to 43; refresh the inventory and delete confirmed stale refs. |
| Playwright and offline certification | PARTLY | [PR #41](https://github.com/ivert083-ship-it/emmo/pull/41) adds desktop 1366×768 and mobile 390×844 projects, all 19 main sections plus AI Settings, Guriya Studio, AI mocks, keyboard focus and offline reload checks. | The latest browser and remote Netlify preview jobs are pending. Vercel preview and production runs have not been completed. |

## Deployment evidence

- Latest main CI: [run 51254436691](https://github.com/ivert083-ship-it/emmo/actions/runs/51254436691) — completed successfully.
- Build/cache fix: [PR #33](https://github.com/ivert083-ship-it/emmo/pull/33) — merged.
- Game iframe header fix: [PR #34](https://github.com/ivert083-ship-it/emmo/pull/34) — merged.
- Repository cleanup: [PR #36](https://github.com/ivert083-ship-it/emmo/pull/36) — merged.
- README/checklist: [PR #39](https://github.com/ivert083-ship-it/emmo/pull/39) — merged.
- AI security: [PR #35](https://github.com/ivert083-ship-it/emmo/pull/35) — open; Gitleaks scan passed on its PR commit.
- Playwright release gates: [PR #41](https://github.com/ivert083-ship-it/emmo/pull/41) — open; browser jobs pending.
- Production URL: https://emmobablii.vercel.app

## Owner actions blocking GO

1. Create Upstash Redis and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel Preview and Production (and Netlify/Render if used); do not paste credentials into chat.
2. Wait for Vercel's deployment rate limit to clear or resolve the account quota, then deploy the exact latest main commit.
3. Run the Playwright suite against that Vercel preview and production URL.
4. Capture real `curl -I` headers for the four required production paths.
5. Review `docs/BRANCH_TRIAGE.md`, delete confirmed stale branches using its command, and enable main branch protection with required CI and Playwright checks.

## Final decision

**NO-GO.** Merged cleanup, documentation, build and iframe-header fixes are verified, but security configuration, the Playwright browser/offline suite, current-main Vercel deployment, live headers, AI provider behavior, painting tools, wardrobe mapping and full local Guriya model coverage remain incomplete or unverified.
