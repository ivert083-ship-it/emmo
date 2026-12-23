# EMMO release report

**Audit date:** 2026-12-23  
**Base audited:** `main` at `9d53bfbd9be1ede7f89d2d32cfd33836840eeb94`  
**Integration under test:** `testing` at the commit containing this report  
**Release decision:** **NO-GO**

This report records evidence generated during the current branch audit. Work on `testing` has not yet been merged to `main`. Passing structural/unit checks do not equal visual wardrobe approval or external-provider verification.

## Evidence-backed status

| Area | Status | Evidence and output | Remaining gate |
|---|---|---|---|
| Unit tests and syntax/release checks | **VERIFIED — PASS** | GitHub Actions run [51307513753](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513753), job `Unit tests and release checks`: `# tests 161`, `# pass 161`, `# fail 0`. The job also completed `npm run check`, `npm run guriya:audit`, and `npm run offline:audit`. | The dependent browser release-gate job is still pending/running at the time of this report. |
| Desktop + 390×844 + offline menu release smoke | **NOT VERIFIED — RUNNING** | Same run [51307513753](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513753), job `Browser release gate (desktop, 390x844 mobile, offline)`. | Require completed green result before release. |
| Existing mobile artwork / Guriya QA | **VERIFIED — PASS** | Run [51307513354](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513354): `3 passed (16.6s)`; screenshot/trace artifact [17651337247](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513354/artifacts/17651337247). | This is not the same as the broader full-menu release suite. |
| Full-history Gitleaks | **VERIFIED — PASS** | Run [51307513299](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513299) completed successfully. Two historical browser local-storage-key false positives are suppressed by exact fingerprints in `.gitleaksignore`; no broad path allowlist was added. | Continue running on every main/testing update. |
| Original Guriya Blender source | **VERIFIED — NOT RIGGED** | Blender 5.3.0 run [51307513426](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513426), artifact [17652475800](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513426/artifacts/17652475800). The compressed source passed Zstandard validation, decoded to 32,619,282 bytes, and opened. Report: 1 mesh, 166,130 vertices, 305,702 polygons, 0 vertex groups, 0 weighted vertices, 0 armatures, 0 actions. | Original uploaded source cannot act as a skinned clothing-fit base. |
| External InnerScene rig acquisition attempt | **VERIFIED — REJECTED** | Same Blender run downloaded a 225,568-byte response. Its only node is a bulk-download-denial message; report has `skinCount: 0`, `animationCount: 0`. The workflow rejected it; this optional acquisition step is allowed to fail without failing the inventory run. | Do not use this response as a character rig. |
| Existing local Quaternius character GLBs | **VERIFIED — STRUCTURAL ONLY** | Blender inventory in artifact [17652475800](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513426/artifacts/17652475800): ten complete character GLBs each report 1 skin, 62 joints and 24 animation clips. | The scan does not show that their outfits are independent interchangeable garment meshes or fit one canonical Guriya body. |
| Canonical Guriya rig / Pakistani wearable fits | **NOT VERIFIED** | The uploaded Blender source is unweighted; the Grab3D rig record on a legacy branch is a separate external base and its binary is not included on `testing`. No outfit-by-outfit idle/walk/run front/side visual evidence exists. | Keep `fittedWearables = 0`. Obtain a legally usable compatible body/rig, optimize and revalidate the candidate under 4 MiB, then review every outfit visually and on device. |
| Shared AI rate limiting | **VERIFIED — CODE/TESTS; PRODUCTION STORAGE NOT CONFIGURED HERE** | `netlify/functions/_shared/rate-limit.mjs` uses atomic Upstash Redis Lua checks for hourly, per-IP daily and global daily limits. Common Netlify handlers are reused by Vercel adapters and Render. Tests cover 503 fail-closed, 429/Retry-After, hashed IP keys and local development fallback. | Owner must set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in each production environment. No live production Redis credentials were available for an end-to-end provider test. |
| Gemini model IDs | **NOT VERIFIED** | Real `GET /v1beta/models` check [51307222353](https://github.com/ivert083-ship-it/emmo/actions/runs/51307222353) completed with output `status: NOT VERIFIED`: neither `GEMINI_API_KEY` nor `GEMINI_API_KEY_BACKUP` was available as an Actions secret. | Add the two GitHub Actions secrets (do not commit their values) and rerun `Verify Gemini model catalog`. Until then, do not claim the preferred IDs are current or available. |
| AI error display | **VERIFIED — UI CONTRACT AND BROWSER ASSERTIONS ADDED** | Chat UI classifies 401/403 as key rejected, 404 as model unavailable, 429 as quota reached, timeout/network/provider errors separately. Error details remain visible with Retry and Use offline reply instead actions; no offline answer is silently passed off as live AI. The E2E suite asserts mocked 401/403/404/429/500/503 states. | Broader browser release gate must finish green. |
| Local font/offline dependencies | **VERIFIED — LOCAL FONTS; PARTIAL EXTERNAL MODEL CATALOGUE** | Google Fonts and jsDelivr font links were removed from the root HTML. Licensed Amiri, Fredoka, Outfit and Plus Jakarta Sans WOFF2 assets are local and listed in the service-worker shell cache. | Fifteen Mint-hosted model/poster references remain external and are explicitly labelled **online-only**, not promised to work offline. |
| Fabric texture presets | **REJECTED / NOT PORTED** | The branch's SVG textures/look presets are not wired to a live fabric control in the current UI with a passing test. | Port only with a real control, save/apply semantics and browser test. |
| Makeup-to-3D bridge | **REJECTED / NOT PORTED** | Face profiles and beauty state have no screenshot proof on the actual selected 3D face. | Port only after real-face before/after screenshots and state persistence tests. |
| Offline Reply Vault | **VERIFIED — MEASURED API SAMPLE** | `npm run offline:audit` in the passing unit/release job sampled 500 outputs for each of 7 current routes: 3,500 total outputs and 70 unique topic/reply hashes. The tool exercises the real `EMMO_OFFLINE_RESPONSES.build()` API and documents that this is not exhaustive grammar enumeration or a local LLM. | Treat measurements as a sample of the current deterministic composer, not as a unique-response catalogue or factual AI engine. |
| Branch triage | **VERIFIED — 54 LEGACY REFS REVIEWED** | `docs/BRANCH_TRIAGE.md` has one row for every legacy branch: 15 PORTED, 30 SUPERSEDED, 9 REJECTED. `work/default-project` has no common ancestor with `main` and is excluded. | Branch deletion remains blocked until the required mirror/bundle archive is created and verified. |
| Branch count | **VERIFIED — 56 REFS AT LAST CHECK** | GitHub branch listing contained `main`, `testing`, and 54 legacy branches. | Do not delete any branch before archive verification, merge, green main CI and triage completion. |
| Current `main` contents | **NOT YET MERGED** | The audited `main` SHA remains `9d53bfbd9be1ede7f89d2d32cfd33836840eeb94`. The safe ports/evidence above are on `testing`. | Merge the reviewed testing commit only after all required CI jobs pass. |

## Branch policy and retained safety limits

No branch was bulk-merged. All changes were authored on the single allowed `testing` branch. The P1 runtime wardrobe files and 12.9 MB historical Grab3D asset were not promoted: the source branch's wardrobe module imports Three.js from jsDelivr, expects UI markup not present in current `main`, and lacks the requested outfit-by-outfit visual proof. The candidate remains a noncanonical research reference; `fittedWearables` stays at zero.

The fabric presets and makeup-to-3D bridge were not imported because the user-specified live-control and real-face screenshot acceptance criteria have not been met. The unrelated `work/default-project` repository tree was not merged.

## Owner actions required before GO

1. Set Upstash REST URL/token in the actual production environments and verify both the accepted request and deliberate 429/503 behaviors.
2. Add GitHub Actions secrets `GEMINI_API_KEY` and `GEMINI_API_KEY_BACKUP`, then rerun the real model-catalog workflow. Keep its result **NOT VERIFIED** until it lists the actual model IDs and supported methods.
3. Complete the compatible rig/outfit pipeline: preserve the model licence, reduce to at most 4 MiB without changing skin weights or clips, and capture idle/walk/run front/side screenshots for every outfit. Keep fitted wearable count zero until the visual review passes.
4. Wait for the desktop/mobile/offline release-gate job in run [51307513753](https://github.com/ivert083-ship-it/emmo/actions/runs/51307513753) to complete green, then re-run CI on the final testing commit.
5. Create and verify the required mirror/bundle archive before deleting any legacy branch. No branch has been deleted during this audit.

## Final decision

**NO-GO.** Several changes and test suites have passed, but the full browser release gate is not complete at report time; production Upstash storage is not configured/verified here; Gemini model IDs are **NOT VERIFIED** due missing Actions secrets; and the requested visual canonical-rig wardrobe proof is still absent.
