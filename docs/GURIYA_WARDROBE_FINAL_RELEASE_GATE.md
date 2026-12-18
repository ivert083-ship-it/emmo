# Guriya wardrobe — final release gate

This is the production hand-off checklist. A rigged character demo is not the same as interchangeable clothing.

## Repository contents
- Ten lightweight local Quaternius CC0 full-body character variants with a shared 62-bone rig and embedded animation clips. They test the viewer and animation pipeline; they are not separate Pakistani garments.
- Three publisher-hosted CC0 Pakistani outfit references. They are complete static dressed models, not separate garment meshes.
- A fail-closed manifest containing named Pakistani clothing slots that remain blocked until fitted GLBs exist.
- A structural audit command: `npm run guriya:audit`.

## Audit command
```bash
npm run guriya:audit
```

It checks local GLB headers, declared lengths, manifest byte counts, the 4 MiB per-model ceiling, skins, animation clips, external-reference metadata and wearable-slot release evidence. A structural pass does not prove visual fit, canonical skeleton match or deformation quality.

## Production garment acceptance
1. Confirm the original Guriya body source, ownership and license.
2. Record exact bone names, parent hierarchy, rest pose, scale and coordinate system.
3. Create each garment as its own mesh; never ship a dressed full-body character as a wearable.
4. Bind to the verified canonical skeleton; validate JOINTS_0 / WEIGHTS_0, finite non-negative weights and normalized sums.
5. Check body/garment intersections from front, back, both sides and three-quarter views.
6. Test Idle, Walk, Run, Dance and Twirl; inspect shoulders, elbows, wrists, hips, knees, ankles, hems and dupatta.
7. Create LODs and compressed textures; keep each mobile GLB under 4 MiB unless an exception is approved.
8. Test real devices for first-open latency, memory, touch orbit, retry and repeated outfit switching.
9. Record source URL, exact license, attribution, file hash, byte count, triangle count and QA evidence.
10. Only then mark a slot `verified-release`.

## Current blockers
- The canonical Guriya body/24-bone source is not identified in the repository inventory.
- The uploaded woman-base-character GLB is a static mesh without skin or animations; its Blender source still needs inspection in Blender.
- No separate Pakistani garments have passed canonical-rig fitting and motion QA.
- Browser/mobile visual QA is not recorded.

Do not clear these blockers by changing labels or substituting another character skeleton. The original Guriya and interchangeable wardrobe remain the acceptance target.
