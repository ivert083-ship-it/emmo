# Branch Triage

Inventory checked on 2026-12-23. The repository currently has **43 branches**, including `main`.

Status meanings:
- **KEEP** — active release/integration branch or branch used by an open PR.
- **PORT** — inspect and port any unique changes into the newer active PR before deleting the old branch.
- **DELETE** — its PR is merged, its change is already in main, or it is explicitly superseded/rejected.
- **REVIEW** — insufficient evidence to delete safely; owner/maintainer should inspect before deletion.

## Inventory

| Branch | Decision | Evidence / action |
|---|---|---|
| `main` | KEEP | Protected release target; branch protection is not currently enabled. |
| `release/integration` | KEEP | Staging/integration branch; PR #33 has been merged to main. Rebase/refresh from main before next integration cycle. |
| `cleanup/root-archives-and-branch-triage` | DELETE | PR #36 merged; cleanup work is now in main. |
| `security/shared-ai-rate-limits` | KEEP | Active PR #35; requires owner Upstash credentials before production merge. |
| `feat/emmo-major-polish-dec22` | KEEP | Base branch for active PRs #26 and #30. |
| `feat/emmo-paint-studio-brush-engine` | KEEP | Active PR #26. |
| `feat/guriya-asset-acquisition-dec22` | KEEP | Active PR #28. |
| `feat/guriya-blender-main-inspection` | KEEP | Active draft PR #16. |
| `feat/guriya-live-3d-beauty-bridge` | KEEP | Active PRs #31 and #32 share this same head; resolve duplicate PR targeting before merge. |
| `feat/guriya-rig-pack-tools` | KEEP | Active draft PR #21. |
| `feat/guriya-secret-arcade-expansion` | KEEP | Active draft PR #15. |
| `feat/emmo-cloudflare-ai-fallback` | KEEP | Active draft PR #25. |
| `fix/ai-model-discovery-diagnostics-dec22` | KEEP | Active PR #30; currently targets the major-polish branch. |
| `fix/open-games-same-origin-frames` | KEEP | Active draft PR #29. |
| `feat/cloudflare-workers-ai-fallback` | PORT | Older three-commit Cloudflare fallback branch. Compare/port any unique model/fallback tests into PR #25, then delete. |
| `work/default-project` | REVIEW | No common Git ancestor with current main; inspect its owner/purpose before deleting. |
| `docs/release-readiness-readme` | DELETE | PR #37 closed after its documentation changes were recreated on a fresh branch. |
| `docs/release-readiness-readme-final` | DELETE | PR #39 merged. |
| `test/playwright-release-gates` | DELETE | Superseded by fresh PR #41 branch after the initial runner attempt. |
| `test/playwright-release-gates-final` | DELETE | PR #40 closed after re-creating the branch from current main. |
| `test/playwright-release-gates-release` | KEEP | Active PR #41; contains the Playwright suite and discovered mobile-menu fix. |
| `advanced-guriya-fashion-reliability` | DELETE | PR #3 merged. |
| `deploy/vercel-fast-production` | DELETE | PR #7 merged. |
| `deploy/vercel-production` | DELETE | PR #6 merged. |
| `docs/ai-guide-readme-section` | DELETE | PR #23 merged. |
| `docs/deploy-retrigger-v60` | DELETE | PR #18 merged. |
| `docs/deploy-test-2` | DELETE | PRs #19 and #20 merged. |
| `feat/ai-multi-key-offline-variety` | DELETE | PR #22 merged. |
| `feat/guriya-rigged-wardrobe-qa` | DELETE | PR #13 merged. |
| `feature/guriya-couture-wardrobe` | DELETE | PR #11 merged. |
| `feature/guriya-rigged-pakistani-wardrobe-phase2` | DELETE | PR #12 merged. |
| `feature/instant-guriya-offline-arcade` | DELETE | PR #10 merged. |
| `feature/real-guriya-3d-gallery` | DELETE | PR #9 merged. |
| `fix/ai-online-detection` | DELETE | PR #27 was closed unmerged, but its exact API-attempt fix is present in main's `app.js`. |
| `fix/game-iframe-security-headers` | DELETE | PR #34 merged. |
| `fix/vercel-header-patterns` | DELETE | PR #8 merged. |
| `guriya-3d-mobile-pinch-controls` | DELETE | PR #5 merged. |
| `guriya-ghar-feature` | DELETE | Compare against main reports zero ahead commits. |
| `guriya-ghar-v60` | DELETE | PR #17 merged. |
| `guriya-hd-studio-v3` | DELETE | PR #14 closed unmerged; superseded by later Guriya Studio work now in main. |
| `guriya-procedural-3d-outfit-studio` | DELETE | PR #4 merged. |
| `vip-adult-fashion-wardrobe` | DELETE | PR #1 closed unmerged; superseded and not suitable for the current family-safe scope. |
| `vip-fashion-basewear-main-sync` | DELETE | PR #2 merged. |

## Owner deletion command

The connected GitHub actions available to this session can create and update branches but do not expose a branch-delete operation. After reviewing the inventory, run this from a local clone to delete the confirmed merged/superseded branches:

```bash
git push origin --delete \
  advanced-guriya-fashion-reliability \
  deploy/vercel-fast-production \
  deploy/vercel-production \
  docs/ai-guide-readme-section \
  docs/deploy-retrigger-v60 \
  docs/deploy-test-2 \
  feat/ai-multi-key-offline-variety \
  feat/guriya-rigged-wardrobe-qa \
  feature/guriya-couture-wardrobe \
  feature/guriya-rigged-pakistani-wardrobe-phase2 \
  feature/instant-guriya-offline-arcade \
  feature/real-guriya-3d-gallery \
  fix/ai-online-detection \
  fix/game-iframe-security-headers \
  fix/vercel-header-patterns \
  guriya-3d-mobile-pinch-controls \
  guriya-ghar-feature \
  guriya-ghar-v60 \
  guriya-hd-studio-v3 \
  guriya-procedural-3d-outfit-studio \
  vip-adult-fashion-wardrobe \
  vip-fashion-basewear-main-sync \
  cleanup/root-archives-and-branch-triage \
  docs/release-readiness-readme \
  docs/release-readiness-readme-final \
  test/playwright-release-gates \
  test/playwright-release-gates-final
```

Do not delete the KEEP, PORT or REVIEW branches until their PRs/unique changes are resolved. The GitHub branch list showed all 38 branches unprotected; enable protection on `main` with required CI and Playwright checks after the Playwright workflow is added.
