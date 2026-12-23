# Branch triage

## Method

Compared all 54 legacy branch trees against `main` at `9d53bfbd9be1ede7f89d2d32cfd33836840eeb94` by recursively comparing tracked paths, Git blob SHAs and file modes. Commit distance was not used as a merge criterion. Nothing was bulk-merged. The working branch is `testing`; this ledger does not authorize deleting any ref.

Every legacy branch below has exactly one disposition:

- **PORTED** — selected files or an explicitly adapted equivalent are now on `testing`; this does not mean every file from that branch was accepted.
- **SUPERSEDED** — main already contains the effective change or a newer implementation; no branch content needs merging.
- **REJECTED** — unsafe, unverified, noncanonical, or incompatible content was not imported.

## One-line disposition per legacy branch

| Disposition | Branch | File-level decision |
|---|---|---|
| SUPERSEDED | `advanced-guriya-fashion-reliability` | Current Guriya Studio/arcade modules and current tests supersede the old broad Fashion Doll edits; no isolated release-safe file retained. |
| SUPERSEDED | `cleanup/root-archives-and-branch-triage` | Recursive tree comparison found no unique file content against main; the root cleanup is already present. |
| SUPERSEDED | `deploy/vercel-fast-production` | Main already contains the current Vercel adapter and API handlers; the branch carries an older adapter/Gemini configuration. |
| SUPERSEDED | `deploy/vercel-production` | Main already contains api/chat, api/image, api/health and the shared adapter; no older deployment files copied. |
| SUPERSEDED | `docs/ai-guide-readme-section` | Current README and AI setup/troubleshooting docs supersede this README-only wording. |
| SUPERSEDED | `docs/deploy-retrigger-v60` | Older Guriya Ghar deployment notes are superseded by the current app and release docs. |
| SUPERSEDED | `docs/deploy-test-2` | Duplicate/older Guriya Ghar deployment notes; current source docs are authoritative. |
| SUPERSEDED | `docs/final-release-report` | No unique implementation file; its report was stale and has been replaced with current evidence. |
| PORTED | `docs/guriya-rig-inspection-evidence` | Updated docs/GURIYA_RIG_INSPECTION.md with current Blender 5.3.0 run 51306253938 and artifact 17651092957. |
| SUPERSEDED | `docs/release-readiness-readme` | Main already has OWNER_RELEASE_CHECKLIST.md and current README/release docs; no duplicate checklist imported. |
| SUPERSEDED | `docs/release-readiness-readme-final` | Same release-readiness content is already represented by main's owner checklist and release report. |
| SUPERSEDED | `feat/ai-multi-key-offline-variety` | Main already has multi-key Gemini fallback and the offline response vault; its preferred-model IDs remain NOT VERIFIED and were not copied. |
| REJECTED | `feat/cloudflare-workers-ai-fallback` | Adds a second provider path without verified live Cloudflare credentials/model responses; not safe to combine with current Gemini routing. |
| REJECTED | `feat/emmo-cloudflare-ai-fallback` | Duplicate unverified Cloudflare provider fallback; no live provider proof or need to replace current API routing. |
| SUPERSEDED | `feat/emmo-major-polish-dec22` | Its sweeping HD Studio/open-games/painting changes are superseded by current main modules; no discrete tested delta retained. |
| SUPERSEDED | `feat/emmo-paint-studio-brush-engine` | Main already has the multilayer PNG engine and artwork persistence tests; no wholesale painting UI replacement. |
| PORTED | `feat/guriya-asset-acquisition-dec22` | Adapted docs/GURIYA_EXTERNAL_RIG_ACQUISITION_2026-12-22.md and source-assets/guriya/candidates/manifest.json; no candidate binary promoted. |
| PORTED | `feat/guriya-blender-main-inspection` | Updated .github/workflows/guriya-blender-inspection.yml for main/testing and added tests/guriya-blender-workflow.test.mjs. |
| REJECTED | `feat/guriya-live-3d-beauty-bridge` | beauty-state.js and face-profiles.json lack screenshot proof on the real Guriya face; not ported or claimed. |
| PORTED | `feat/guriya-rig-pack-tools` | Ported the candidate licence/source note and rig research record; did NOT port the 12.9 MB GLB, wardrobe runtime JS/CSS or claim fitted outfits because the module depends on jsDelivr/missing panel markup and lacks required visual proof. |
| PORTED | `feat/guriya-rigged-wardrobe-qa` | Ported tools/blender/build_guriya_canonical_rig.py as an experimental new-project-rig candidate tool; docs state it does not recover the original Guriya rig. |
| REJECTED | `feat/guriya-secret-arcade-expansion` | Fabric SVGs/look presets are not wired to a tested live fabric control in current main; P6 acceptance condition is unmet. |
| SUPERSEDED | `feature/guriya-couture-wardrobe` | Current Guriya UI and wardrobe research supersede the old couture UI edits; no independent verified modular garment was added. |
| REJECTED | `feature/guriya-rigged-pakistani-wardrobe-phase2` | Garment fitting scripts depend on an unverified canonical skeleton and have no per-outfit visual/body-intersection approval. |
| SUPERSEDED | `feature/instant-guriya-offline-arcade` | Main already includes the offline response fallback and local arcade/game shell; the older broad UI copy was not needed. |
| PORTED | `feature/mobile-playwright-pixel-qa` | Adapted .github/workflows/mobile-visual-qa.yml and added playwright.mobile.config.mjs so tests/browser is actually discovered on main/testing. |
| SUPERSEDED | `feature/painting-real-layers-guriya-qa` | The multilayer PNG engine and layer persistence code are already in main; its content is not duplicated. |
| SUPERSEDED | `feature/painting-real-layers-qa-recheck` | Same effective painting changes as the prior QA branch; current main already contains the engine and tests. |
| SUPERSEDED | `feature/real-guriya-3d-gallery` | Older gallery implementation is superseded by current Guriya Studio; it also removes older wardrobe modules rather than adding verified same-avatar garments. |
| SUPERSEDED | `fix/ai-model-discovery-diagnostics-dec22` | Main already queries models.list at runtime and includes AI diagnostics; the live catalog check is separately recorded NOT VERIFIED until a key is provided. |
| SUPERSEDED | `fix/ai-online-detection` | Current app already handles navigator-offline state and explicit offline replies; no duplicate app.js patch copied. |
| SUPERSEDED | `fix/game-iframe-security-headers` | Main already has SAMEORIGIN plus frame-ancestors 'self'; the security change is present. |
| PORTED | `fix/open-games-same-origin-frames` | Adapted tools/audit-offline-vault.mjs to the real build() API and added docs/OFFLINE_VAULT.md plus its measured API test. Authored docs/PAINTING_STUDIO.md and tests/painting-studio-integration.test.mjs for current main, retaining its multilayer engine; the branch’s older canvas-only rewrite/test was not copied. |
| PORTED | `fix/vendor-model-viewer-local` | Ported licensed local font assets/CSS and their licences; wired index.html/styles.css/sw.js and tests/offline-font-assets.test.mjs. All 15 gallery model refs and the 3 inline reference cards are marked online-only with no unsupported CC0 claim. model-viewer itself was already vendored in main. |
| SUPERSEDED | `fix/vercel-header-patterns` | Main already has the current iframe/security headers; older Vercel/header configuration was not copied. |
| SUPERSEDED | `guriya-3d-mobile-pinch-controls` | Current model-viewer touch controls already provide mobile orbit/zoom; the branch's separate wardrobe runtime was not imported. |
| SUPERSEDED | `guriya-ghar-feature` | The current Guriya Ghar/HD Studio shell is already in main; no unique tested source was needed. |
| SUPERSEDED | `guriya-ghar-v60` | Main already contains the later Guriya HD Studio and motion modules; older page/UI changes were not copied. |
| SUPERSEDED | `guriya-hd-studio-v3` | Its HD Studio page/data/motion modules are already represented in main; older duplicate bundle was not imported. |
| REJECTED | `guriya-procedural-3d-outfit-studio` | Procedural wardrobe runtime uses external Three.js and lacks proof that its garments are skinned and visually fitted to the canonical avatar. |
| SUPERSEDED | `integrate/best-of-branch-audit-2026-12-23` | Recursive tree comparison is identical to main with zero changed paths; no merge needed. |
| PORTED | `release/integration` | Selected candidate acquisition document and noncanonical candidate manifest are now in testing; no old broad release/UI bundle copied. |
| PORTED | `research/guriya-base-variant-comparison` | Ported tools/blender/compare_guriya_base_variants.py plus the noncanonical candidate ledger/docs; Blender execution remains NOT VERIFIED here. |
| PORTED | `research/guriya-grab3d-rig-inspection` | Ported updated external-rig acquisition notes and candidate manifest; Grab3D GLB remains research-only and absent from runtime. |
| PORTED | `security/shared-ai-rate-limits` | Ported netlify/functions/_shared/rate-limit.mjs, common handler wiring, Retry-After, tests, docs/AI_RATE_LIMITS.md, docs/SECRET_RESPONSE.md and .github/workflows/gitleaks.yml. |
| PORTED | `security/shared-ai-rate-limits-integration` | Ported the shared AI limiter/security workflow and selected candidate research ledger/docs; did not take its unrelated app.js/UI rewrite. |
| SUPERSEDED | `test/playwright-release-gates` | The selected release-smoke suite came from `test/playwright-release-gates-release`; this earlier variant is duplicate/superseded, so it was not independently ported. |
| SUPERSEDED | `test/playwright-release-gates-final` | Duplicate/older release-gate variant; the release branch copy was selected and adapted instead. |
| SUPERSEDED | `test/playwright-release-gates-integration` | Older integration variant changes additional runtime files; the smaller release smoke suite is the chosen gate. |
| PORTED | `test/playwright-release-gates-release` | Ported tests/e2e/release-smoke.release.spec.mjs and playwright.config.mjs, then added explicit UI assertions for 401/403/404/429/500/503. |
| SUPERSEDED | `test/playwright-release-gates-staging` | Staging-specific duplicate of the release suite; one current release suite is maintained. |
| REJECTED | `vip-adult-fashion-wardrobe` | Older alternate fashion-doll changes do not prove same-avatar skinned garments and would replace current UI code. |
| REJECTED | `vip-fashion-basewear-main-sync` | Basewear changes lack verified canonical-rig/garment screenshots and risk regressing the current Guriya Studio. |
| REJECTED | `work/default-project` | Separate legacy APEX project (about 633 files); GitHub compare reports no common ancestor with main, so it is not merged. |

## Explicit release boundaries

- P1 rig-pack runtime and 12.9 MB Grab3D GLB remain excluded. The wardrobe JS imports Three.js from jsDelivr and expects markup absent from current main; no required outfit screenshots/body-intersection review exists. Keep `fittedWearables` at 0.
- P5 real Gemini `models.list` is **NOT VERIFIED** because neither repository Actions secret was available to the check workflow.
- P6 fabric textures/look presets are not imported without a wired and tested live fabric control.
- P7 makeup-to-3D face profiles are not imported without screenshots on the real Guriya face.
- P9 `work/default-project` remains separate and excluded.
- No branches have been deleted. The required mirror/bundle archive and verification must precede deletion.
