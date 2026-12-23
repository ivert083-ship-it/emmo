# Guriya live 3D beauty bridge — implementation and face-profile audit

## Implemented in this branch
- A same-origin localStorage bridge (public/assets/guriya/beauty-state.js) stores active model identity/source and HD makeup state.
- Guriya Ghar publishes its selected model using the original URL, not a page-local blob URL.
- HD Beauty Studio loads that same model in a real model-viewer stage and attempts a head close-up using viewer bounds. If no model is selected or the 3D component cannot load, the existing SVG remains and is labelled Illustration preview.
- Makeup state is shared between pages. The SVG remains an illustration renderer and is not represented as painted 3D makeup.

## Rendering decision — gated on binary inspection
All ten local Quaternius GLB binaries have now been structurally inspected. Each has a named head mesh (Adventurer_Head, Casual_Head, Formad_Head, Medieval_Head, Punk_Head, SciFi_Head, Soldier_Head, Suit_Head, Witch_Head, Worker_Head), a Head joint, TEXCOORD_0 UVs on the head primitives, and an untextured Skin material. The Skin material is also used by body geometry. This supports a better candidate than a floating decal: duplicate/isolate the Skin material for the head mesh at GLB-preparation time, create a 1024px-or-smaller base-colour canvas texture and composite makeup into visually verified face UV islands. Preserve the original flat skin colour outside the makeup pixels. The face UV islands have not yet been visually mapped, and no head-only material-isolated GLBs or screenshot evidence exist, so the renderer remains disabled. A bone-attached decal is only a fallback if UV island mapping proves unsuitable.

Fifteen other catalogue entries have remote source URLs. The user reports photo-like face textures, but the UV layout, baseColor texture slot, face UV islands and texture origin have not been inspected. Intended route: clone the baseColor texture to a canvas, composite makeup only inside verified face UV islands, create a model-viewer texture and assign it only to verified skin material(s).

## Face profile status
No model is marked makeup-ready by this change. The ten Quaternius binaries were structurally parsed (GLB JSON chunks, mesh/material references, UV accessor presence and skin joints), but no human-reviewed UV-island screenshots have been produced. Do not fill guessed UV rectangles or screenshot paths. The 15 remote models still require their own binary inspection. Each profile must include GLB checksum/source, head mesh and bone names, UV face-island bounds or decal transform, skin-only material assignment, and evidence screenshots under docs/screenshots/face-profiles/<modelId>/.

Until evidence exists, report each model as: 3D face view available; 3D makeup unsupported pending profile inspection. This is an honest limitation, not a claim that lipstick, blush or eyeshadow has been applied to the GLB.

## Current catalogue inventory
25 declared IDs: ten local Quaternius rigged variants (riggedAdventurer, riggedCasual, riggedFormal, riggedMedieval, riggedPunk, riggedScifi, riggedSoldier, riggedSuit, riggedWitch, riggedWorker) and fifteen other catalogue entries (pakistani, teal, bridal, embroidered, abaya, hijabWoman, indianSalwar, lehengaForm, anarkali, cottonKurti, abayaForm, hijabForm, bollywoodDancer, traditionalSari, maharani). Do not infer that all latter entries are realistic human heads or have usable face UVs from their titles.

When a verified renderer is added: cap textures at 1024px, reuse canvases/textures, debounce to at most one redraw per animation frame, avoid full GLB reloads for makeup changes, dispose replaced GPU textures, and compare identical camera, lighting and face crops.