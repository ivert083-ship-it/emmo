# Guriya Pakistani Wardrobe — External Asset Research

Research date: 2026-12-18

This file records candidate source assets and the limits of what they can safely
contribute to the Guriya project. A reference model is not automatically a
wearable mesh, and a static full-character GLB is not a rigged outfit.

## Verified reference candidates

### Pakistani Woman in Shalwar Kameez — Mint

- Source page: https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez
- Direct GLB asset URL exposed by the source page:
  https://cdn.mint.gg/owned-artifacts/4f023028fd1ff0acc6d0ca85ce2055dd652da29319b2425e6f7f0f01ed8f4edd
- License: CC0 1.0 Universal, according to the source page.
- File facts published by source: 1,398,016 bytes, 19,636 triangles, one mesh,
  one material and three embedded textures.
- Source explicitly says this is a static mesh with no bones, skin weights or
  animation clips.
- Use in this project: visual/cultural silhouette reference only until the
  model is inspected and separated into garment components. Do not use it as
  Guriya's avatar or mark it as a skinned wearable.

### Pakistani Man in Shalwar Kameez — Mint

- Source page: https://mint.gg/free-3d-models/pakistani-man-in-shalwar-kameez
- License: CC0 1.0 Universal, according to the source page.
- File facts published by source: 1,851,248 bytes, 19,292 triangles, one mesh,
  one material and three embedded textures.
- Source explicitly says the file is static and has no bones, skin weights or
  animation clips.
- Use in this project: male cultural reference only; not suitable as a Guriya
  female garment or canonical avatar.

### Kurta Shalwar base mesh — TurboSquid

- Source page: https://www.turbosquid.com/3d-models/3d-kurta-shalwar-1454560
- Source describes a UV-mapped and textured Kurta/Qameez plus Shalwar base mesh
  and says it does not include a character.
- Listed formats: 3ds Max, OBJ, FBX and Marvelous Designer.
- Published topology: 172,592 polygons and 179,277 vertices.
- License shown: TurboSquid Standard License. Review the current license and
  redistribution permissions before downloading or committing any files.
- Use in this project: possible tailoring study only; not a freely redistributable
  binary and not verified for the Guriya body.

## Download and repository policy

Do not scrape gated downloads, bypass a creator's terms, or commit a binary
unless the actual file has been obtained and its license permits the intended
use. Record the source URL, license, file hash, measured file size, triangle
count, texture sizes and rig status for every committed third-party asset.

The repository's GitHub text-file actions cannot upload arbitrary binary files
through the UTF-8 file endpoint. A GLB must be added through a binary-capable
Git workflow after downloading it from its official source. The direct Mint
GLB URL above is recorded for manual/automated retrieval by a permitted
binary-capable workflow; this change does not claim that the GLB itself was
copied into the repository.

## Why the four final garments remain blocked

The Mint Pakistani woman and man files are complete static characters, not
separate garment meshes. Their source pages explicitly state they contain no
bones, skin weights or animation clips. The TurboSquid Kurta/Shalwar mesh is a
male garment base and its Standard License needs review before redistribution.
None of these sources proves compatibility with the original Guriya skeleton.

The final Kameez, Shalwar, Gharara and Sharara must still be fitted to the
canonical Guriya body, separated as independent meshes, skinned to the exact
joint hierarchy, inspected for clipping, and tested with Idle, Walk, Run, Dance
and Twirl. Keep these milestones pending until the evidence exists.

## Research links

- https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez
- https://mint.gg/free-3d-models/pakistani-man-in-shalwar-kameez
- https://www.turbosquid.com/3d-models/3d-kurta-shalwar-1454560
- https://sketchfab.com/3d-models/shalwar-kameez-7bb79397467c46ddb2180a98191f88ed
- https://sketchfab.com/3d-models/punjabi-a-traditional-cloth-for-men-ee6d72e74761486ea8feabe4540d7d04

Sketchfab pages are listed as further research leads only; check the license and
download availability on each source page before use.


### Woman Base Mesh — Grab3D (alternate rig candidate only)

- Source: https://grab3d.com/models/characters/woman-base-character/
- Download page exposes a separate rigged GLB variant (published size about 12 MB) with Walk and Run clips.
- License: CC0 1.0, according to the publisher.
- The publisher describes the base as a neutral A-pose female character intended for custom outfit work.
- Use in this project: a technically useful alternate-rig evaluation candidate if the original Guriya source cannot be recovered. It is **not** the original Guriya model, and its skeleton/rest pose/scale have not been inspected against Guriya.
- The binary could not be retrieved through the available repository connection in this run, so no GLB is claimed as committed. The source and download URL are catalogued for a permitted binary-capable download workflow.

The Guriya runtime now bounds its Cache Storage model library to 100 MiB / 32
entries and releases unused in-memory object URLs after a replacement model
finishes loading. Automated browser/device cache and memory QA is still
required; this does not complete the missing wearable garment exports.
