# Documentation index

This index is the entry point for the 31 existing documents in `docs/`. The subject-specific research notes are retained for traceability; they are not independent release approvals. Where documents overlap, follow the current-status pages listed first.

## Release and repository operations

- [Release report](RELEASE_REPORT.md) — latest evidence, pass/fail state and NO-GO blockers.
- [Owner release checklist](OWNER_RELEASE_CHECKLIST.md) — owner-side acceptance and operational steps.
- [Branch triage](BRANCH_TRIAGE.md) — one disposition for each of the 54 legacy branches. No branch deletion is authorized before archive verification.

## AI, security and provider setup

- [AI rate limits](AI_RATE_LIMITS.md) — shared Upstash request protection and production environment requirements.
- [Secret response](SECRET_RESPONSE.md) — rotation and incident handling.
- [AI diagnostics](AI_DIAGNOSTICS.md) — status/error interpretation.
- [AI setup](AI_SETUP.md) and [AI connection troubleshooting](AI_CONNECTION_TROUBLESHOOTING.md) — provider configuration and troubleshooting.

## Guriya: current source of truth

Read these in order:

1. [Guriya wardrobe status](GURIYA_WARDROBE_STATUS.md) — one-page current capability/release summary.
2. [Rig inspection evidence](GURIYA_RIG_INSPECTION.md) — actual Blender 5.3.0 run and artefact.
3. [Rig pipeline](GURIYA_RIG_PIPELINE.md) — candidate boundaries, Blender tools and acceptance gates.
4. [Single-avatar look builder](GURIYA_SINGLE_AVATAR_LOOK_BUILDER.md) — what the current UI changes and what it does not change.
5. [3D fitting pipeline](GURIYA_3D_FITTING_PIPELINE.md) — weight-transfer workflow and visual checks.
6. [Wearable GLB release gate](GURIYA_WEARABLE_GLB_RELEASE_GATE.md) and [wardrobe final release gate](GURIYA_WARDROBE_FINAL_RELEASE_GATE.md) — promotion requirements.

## Guriya: retained research and feature notes

These are background/specialist references; they do not override the status page or inspection evidence:

- [Canonical avatar audit](GURIYA_CANONICAL_AVATAR_AUDIT.md)
- [Uploaded asset inventory](GURIYA_UPLOADED_ASSET_INVENTORY.md)
- [External asset research, second pass](GURIYA_EXTERNAL_ASSET_RESEARCH_2.md)
- [External rig acquisition record](GURIYA_EXTERNAL_RIG_ACQUISITION_2026-12-22.md)
- [Pakistani asset research](GURIYA_PAKISTANI_ASSET_RESEARCH.md)
- [Pakistani garment starters](GURIYA_PAKISTANI_GARMENT_STARTERS.md)
- [Rigged Pakistani wardrobe phase 2](GURIYA_RIGGED_PAKISTANI_WARDROBE_PHASE2.md)
- [Wardrobe asset pipeline](GURIYA_WARDROBE_ASSET_PIPELINE.md)
- [Base-layer prototype builder](GURIYA_BASE_LAYER_PROTOTYPE_BUILDER.md)
- [Couture library](GURIYA_COUTURE_LIBRARY.md)
- [Guriya Ghar](GURIYA_GHAR.md)
- [Studio major update, 21 December](GURIYA_STUDIO_MAJOR_UPDATE_2026-12-21.md)

## Games, offline, painting and other setup

- [Offline Reply Vault](OFFLINE_VAULT.md) — scope and measured audit procedure.
- [Painting Studio](PAINTING_STUDIO.md) — current layered-canvas implementation, local save/export behavior and test coverage.
- [Arcade and model sources](ARCADE_AND_MODEL_SOURCES.md) — game and asset origin notes.
- [Roman Urdu setup guide](SETUP-ROMAN-URDU.md)
- [Roman Urdu Vercel setup guide](VERCEL-DEPLOY-ROMAN-URDU.md)
- [Work log](WORKLOG.md) — chronological notes, not the release authority.

## Document authority

- `RELEASE_REPORT.md` is the release decision authority.
- `GURIYA_WARDROBE_STATUS.md` is the current Guriya capability/status authority.
- `GURIYA_RIG_INSPECTION.md` is the measured source-inspection evidence authority.
- Historical research notes preserve context and source links; update the status pages rather than copying claims between every research note.
