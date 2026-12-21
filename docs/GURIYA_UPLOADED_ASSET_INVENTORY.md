# Uploaded 3D source asset inventory

This inventory records the model/source files that were already uploaded to the repository's `main` branch and organizes them on the Guriya wardrobe work branch. The original binaries are preserved byte-for-byte; this change does not convert or relabel a static mesh as a rigged character.

## Guriya-adjacent source package

All three files are stored under `source-assets/guriya/woman-base-character/`:

| File | Size | What is verified | Status |
|---|---:|---|---|
| `woman-base-character.glb` | 13,261,824 bytes | Valid glTF 2.0 container; 1 node, 1 mesh, 1 material, 0 skins, 0 animations | Static mesh reference only |
| `woman-base-character.blend` | 15,728,937 bytes | Preserved Blender source file; scene not inspected in Blender yet | Needs Blender inspection |
| `woman-base-character-obj.zip` | 10,459,811 bytes | ZIP includes OBJ, MTL, four texture images and `LICENSE.txt` | Static geometry/texture source |

### Important correction

The screenshot calls the model option “Rigged Fashion Doll · 12 MB”, but the actual uploaded `woman-base-character.glb` is 12.66 MB and has **no glTF skin and no animation clips**. It is not the rigged demo. The GLB cannot be used to pass the rig/animation gate.

The accompanying `.blend` file begins with the Zstandard magic bytes (`KLUv`), so it is a Zstandard-compressed payload rather than a directly openable Blender file despite its extension. A first Blender CI attempt correctly rejected the compressed wrapper. The inspection workflow now detects this header, decompresses a temporary copy, and then opens that copy in Blender. The actual scene contents remain unverified until that decompression-and-inspection run completes. Do not assume it contains the original Guriya armature until its object list, armature, bone names, hierarchy, rest pose and mesh weights are inspected.

The ZIP's bundled `LICENSE.txt` must be reviewed before redistributing its contents. The package is retained as a source/reference bundle, not exposed as a runtime wardrobe download.

## Separate game source: Ice Skater

Stored under `source-assets/games/ice-skater/`:

- `ice-skater.blend` — 23,137,153 bytes
- `ice-skater-obj.zip` — 15,644,176 bytes

These files are preserved for the skating game and are intentionally kept out of Guriya's wardrobe manifest/runtime.

## Existing rigged runtime characters

The ten Quaternius Ultimate Modular Women GLBs already under `public/assets/guriya/wardrobe/` remain the current rigged animation-test set. Structural inspection of `medieval.glb` confirms a `CharacterArmature` skin with 62 joints and 24 animation clips. This is a different skeleton from the requested original Guriya 24-bone rig; it is an alternate animation test, not a canonical Guriya match.

## Next Blender inspection

Run the scanner against the uploaded Blender source on a machine with Blender installed:

```bash
blender -b source-assets/guriya/woman-base-character/woman-base-character.blend --python tools/blender/inspect_guriya_rig_sources.py
```

The scanner reports scene meshes, armatures, joint names/parents, skins and animation names from GLB sources. If the Blender source contains an armature, export a fresh GLB with skinning and animations enabled, then run the GLB validator and compare its hierarchy with the canonical Guriya rig before fitting clothes.

## License and redistribution

The binary source files are preserved in the repository's source-only folder. Check the bundled license and original source terms before publishing derivatives or moving source files into `public/`. No license is inferred from the filename or screenshot.


## Automated Blender inspection

GitHub Actions workflow `.github/workflows/guriya-blender-inspection.yml` installs Blender and Zstandard, decompresses the source into a temporary report directory (never overwriting the repository source), inspects the Blender scene, attempts to retrieve a publisher-described CC0 163-bone alternate female base candidate, scans the repository GLBs, and uploads JSON evidence as a workflow artifact. The alternate candidate is never promoted to canonical Guriya automatically.


## Blender inspection evidence (2026-12-21)

The Zstandard-wrapped Blender source was successfully decompressed to a temporary CI file and opened with Blender 5.3.0. The resulting scene report is committed at `reports/guriya-blend-inspection.json`.

Measured scene contents:
- One mesh object: `woman-base-character`.
- 166,130 vertices, 471,518 edges and 305,702 polygons.
- Zero armature objects, zero vertex groups, zero Armature modifiers and zero animation actions.
- Therefore the uploaded Blender file is a high-detail static body/modeling reference, **not a rigged avatar** and cannot supply weights for independently wearable animated garments.

The attempted external rigged-base download returned a 237,664-byte publisher anti-bulk-download placeholder: one mesh node, zero skins and zero animations. The permanent measured response is stored in `reports/innerscene-rig-inspection.json`; the acquisition workflow now checks for both a skin and an animation before treating any response as a usable rig candidate. The ten Quaternius models remain alternate 62-joint complete-character animation references only. No candidate inspected in this run qualifies as the canonical Guriya rig.

This is a completed inspection, not a completed wardrobe. Do not run the current procedural starter generator against this static source: it requires an armature and vertex groups and should fail closed. The next valid input is the actual Guriya body-only model with its armature/weights (or an editable rigged Blender scene), plus permission to make derivative garments.
