# Guriya Motion & Movement System — sources, licences aur catalogue

Guriya ke 3D models aur 2D HD doll, dono ke liye motion system. Har movement aik alag button/playable clip hai — "aik aik movement" principle. Yeh doc web research ke sources, licence notes aur poori movement catalogue record karta hai (research date: 2026-12-18).

## 1. 3D rigged models — real skeletal movements

### Local Quaternius collection (already in repo, CC0-1.0)

- **Pack:** Quaternius "Ultimate Modular Women" — 10 characters (Adventurer, Casual, Formal, Medieval, Punk, Sci-Fi, Soldier, Suit, Witch, Worker), har ek 62-bone `CharacterArmature` + **24 embedded clips** share karti hai.
- **Source:** https://quaternius.com/packs/ultimatemodularwomen.html — pack page confirm karta hai: "10 Different characters with 24 animations!" licence **CC0 1.0**. Local files `public/assets/guriya/wardrobe/*.glb` (repo mein already committed, ~1.5–1.8 MB each) + `LICENSE-CC0.txt` + `manifest.json`.
- **Asli clip names** GLB files se extract kiye gaye (glTF JSON chunk parse) — yehi names `model-viewer` ka `availableAnimations` runtime par report karta hai:

| Clip (exact name) | Movement button label (Roman Urdu) |
| --- | --- |
| Idle | Aaram (Idle) |
| Idle_Neutral | Neutral khari |
| Idle_Sword | Talwar ke saath aaram |
| Idle_Gun | Gun ke saath aaram |
| Idle_Gun_Pointing | Gun point karna |
| Idle_Gun_Shoot | Aim aur shoot |
| Wave | Salam karna (Wave) |
| Interact | Cheez uthana (Interact) |
| Walk | Chalna |
| Run | Daurna |
| Run_Back | Peche daurna |
| Run_Left | Left side daurna |
| Run_Right | Right side daurna |
| Roll | Zameen par roll |
| Kick_Left | Laat — left |
| Kick_Right | Laat — right |
| Punch_Left | Punch — left |
| Punch_Right | Punch — right |
| Sword_Slash | Talwar slash |
| Gun_Shoot | Bandook chalana |
| Run_Shoot | Daur kar shoot |
| HitRecieve | Chot khana 1 |
| HitRecieve_2 | Chot khana 2 |
| Death | Gir jaana (Death) |

### Web-sourced rigged samples (naye, runtime CDN stream + device cache)

Yeh models repo mein binary nahi hain — `guriya-studio.js` unhe pehli load par CDN se stream karta hai aur `Cache Storage` (`emmo-guriya-models-v2`) mein cache kar leta hai (offline ke liye). Dono URLs `curl -sIL` se verify kiye: HTTP 200 + `access-control-allow-origin: *` (CORS-safe).

| Model id | Source | Clips (verified from GLB) | Rig | Size | Licence |
| --- | --- | --- | --- | --- | --- |
| `animatedFox` | Khronos glTF-Sample-Models — https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Fox/glTF-Binary/Fox.glb | Survey, Walk, Run | 24 joints, 1 skinned mesh | 0.16 MB | Model **CC0** (PixelMannen); rigging/animation **CC-BY 4.0** (@tomkranis); glTF conversion AsoboStudio & scurest |
| `animatedSoldier` | three.js examples — https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Soldier.glb | Idle, Walk, Run, TPose | 49 joints, 2 skinned meshes | 2.2 MB | MIT-licensed three.js repo asset (mrdoob/three.js) |
| `animatedCesiumMan` | Khronos glTF-Sample-Models — https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/CesiumMan/glTF-Binary/CesiumMan.glb | 1 looping walk clip (unnamed → "Chalna (walk cycle)") | 19 joints | 0.5 MB | **CC-BY 4.0** — donated by Cesium for glTF testing (attribution note model facts mein hai) |

### One-by-one movement player (naya)

`guriya-studio.js` v2.5 ka movement lab:

- **`MOVEMENT_LABELS`** — har clip ka friendly Roman Urdu label (upar wali table).
- **`MOVEMENT_PLAY_ORDER`** — playback order: aaram → salam → interact → chalna → daurna (4 directions) → roll → laat/punch (4) → talwar/gun combat → chot/death → Survey → TPose.
- **Movement grid** (`#guriyaMovementGrid`) — rigged model load hote hi har clip apna button banata hai; tap = wohi single movement play (`viewer.animationName = clip; viewer.play()`), active button highlight hota hai.
- **"Sab movements aik aik karke"** (`playAllMovements`) — poori list sequentially, har movement ~3.4s, live progress "Movement 3/24 — Chalna", end par "Poori movement list mukammal". **Stop** chain cancel karta hai.
- Dropdown (`guriyaAnimationSelect`) + Play/Pause purane controls bhi maujood hain (compatibility).

## 2. 2D HD doll motion engine (`hd-motion.js`)

Procedural SVG doll ke 13 movements (sab CSS keyframes + SVG transforms, koi library nahi):

**Idle (Motion On par hamesha chalte hain):**
1. Breathing — body/outfit scale cycle ~4.6s (calm breathing rate par based).
2. Auto blink — random 2.6–5.8s interval, ~160ms lid slide, 18% double-blink chance.
3. Head sway — 7.5s subtle rotate, pivot neck (210,208).
4. Hair follow-through — sway ke saath -0.55s delay (overlapping action).
5. Dupatta flow — 6.3s rotate/translate, shoulder pivot.
6. Jhumka swing — ear pivot (data-ox/oy), 2.7s.
7. Necklace bob — 4.6s.
8. Tikka sway — 3.4s.
9. Bindi glint — opacity/scale pulse 3.2s.
10. Stage sparkles — 7 random stars, staggered twinkle.

**Interactive (Photoshoot tab buttons):**
11. Salam karo (Wave) — right arm shoulder-pivot wave, 3 cycles.
12. Ghoomo (Twirl) — poora doll rotate, 1.9s.
13. Hanso (Giggle) — head nod ×4 + blush pop + double blink.
14. Aankh jhapkao (Blink) — foran ek blink.

`prefers-reduced-motion` respect hota hai; Motion On/Off chip saved look ke saath persist hota hai.

## 3. Reference research notes

- Blink timing: natural human blink interval ~2–10s, duration ~100–400ms (eye-research syntheses) → engine 2.6–5.8s / 160ms use karta hai.
- Breathing: resting adults ~12–18 breaths/min → 4.6s calm cycle.
- Secondary motion: hair/dupatta/jhumka ki chhoti, delayed amplitude — Disney 12 principles ka follow-through/overlapping action.
- Easing: organic loops ke liye sine-style `cubic-bezier(0.45, 0, 0.55, 1)`.
- Quaternius pack page (CC0 confirm), Khronos Fox README (CC0 + CC-BY 4.0 attribution), KhronosGroupArchives CesiumMan README (CC-BY 4.0), mrdoob/three.js repo (MIT) — sab 2026-12-18 ko fetch/verify kiye gaye.
- Codelove "Female Adult 03" (MIT, 10 clips) mila tha lekin direct GLB URL verify nahi ho saka (page timeout) — is liye include nahi kiya. Jab URL verify ho jaye, isi pattern (`animatedX` entry + facts mein licence) se add karein.
