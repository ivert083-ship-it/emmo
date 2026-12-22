# Legacy project ZIP review

Review date: 22 Dec 2026. Both archives were scanned on GitHub Actions run [50974410444](https://github.com/ivert083-ship-it/emmo/actions/runs/50974410444). Neither archive was unpacked into the application working tree.

## Outer archive: emmo-final (1).zip

- Compressed size: 3,705,576 bytes.
- Entries: 349; uncompressed bytes: 4,584,506.
- One root folder: emmo/.
- Comparison with the current repository after removing that common root: 72 identical files, 37 different files, 240 paths not present in the current working tree.
- Secret scan: 0 detected secret findings; 3 placeholder-looking Gemini test assignments and 1 variable reference in tests/functions.test.mjs. The values are withheld in the redacted report.
- Unsafe paths: 0; duplicate entries: 0.
- The only model/archive-type candidate reported by the outer scan is the nested Emmo-AI-Studio-Netlify.zip. The outer archive itself does not contain additional GLB, GLTF, BLEND, FBX or OBJ candidates.

Full redacted report: reports/rig-pack-qa/emmo-final-zip-inventory.json.

## Nested archive: Emmo-AI-Studio-Netlify.zip

The nested ZIP was extracted from the outer archive as a ZIP file only, then inventoried without unpacking its source files.

- Compressed size: 539,498 bytes.
- Entries: 21; uncompressed bytes: 811,415.
- One root folder: emmo-ai-studio/.
- Comparison with the current repository after removing that common root: 9 identical files and 12 different files; no paths absent from the current tree.
- Secret scan: 0 detected secret findings; 3 placeholder-looking Gemini test assignments and 1 variable reference in tests/functions.test.mjs.
- Unsafe paths: 0; duplicate entries: 0.
- No GLB, GLTF, BLEND, FBX, OBJ or other separate model source was found inside this nested archive.

Full redacted report: reports/rig-pack-qa/netlify-zip-inventory.json.

## Placement and handling decision

Keep emmo-final (1).zip as a historical source snapshot at the repository root and retain the original nested ZIP as a file inside that archive. Do not copy these older files over current public/, api/, netlify/functions/, or deployment configuration. The file comparisons show meaningful divergence, and the nested package does not supply the missing character model.

The scanner is a defensive inventory and common-pattern detector, not a complete secret audit. No literal secret was detected in these scans, but that is not a guarantee that every possible secret format is absent. Keep real service keys in deployment environment variables, never inside archives or test fixtures.
