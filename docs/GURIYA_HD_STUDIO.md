# Guriya HD Beauty Studio v3

Guriya ka Ghar ka naya procedural HD dress-up studio: full makeup kit, 22 HD Pakistani suits, jewellery, hijab, hairstyles aur photoshoot backgrounds — sab kuch browser mein locally render hota hai, bina kisi external image, model file ya API ke.

## Kya naya hai

- **HD Beauty Studio page:** `/guriya-hd-studio.html` — standalone page jo main app ke andar full-screen iframe overlay ke zariye khulta hai (launcher card `dollTab` ke hero ke neeche, `app-tools.js` se inject hota hai).
- **Layered SVG doll:** 13 render layers (stage, hijab back, hair back, body, face, makeup, outfit bottom, dupatta back, outfit top, dupatta front, jewellery, hair front, hijab front). Har layer independently re-render hoti hai.
- **Makeup kit (full studio):**
  - 6 Pakistani/South Asian skin tones (Kashmiri Ivory se Caramel Dusky tak) — poori body, face aur shading update hoti hai.
  - 24 lipstick shades (matte / satin / velvet / gloss finishes, bridal reds se nudes tak).
  - 10 eyeshadow looks (lid + crease + shimmer), 6 eyeliner styles (wing, cat-eye, double-wing, kajal smoky…), 4 brow styles, 8 blushes, 4 highlighters, 3 mascara levels.
  - 16 nail polish shades with manicure preview, 8 bindi shapes (dot, gem, star, teardrop, crescent…).
- **22 HD Pakistani suits** (4 categories):
  - Bridal: Rani Zardozi Lehenga, Ivory Nikah Gharara, Maroon Velvet Peshwas, Champagne Tissue Anarkali, Emerald Bridal Sharara.
  - Festive: Rose Gulabo Anarkali, Fuchsia Dance Sharara, Seafoam Gharara, Indigo Frosted Frock, Plum Velvet Peshwas, Haldi Angarkha, Peach Nikhaar Pishwas.
  - Casual: Teal Lawn Suit, Mint Kurti, Indigo Denim Kurti, Peach Day Pishwas, Phulkari Cotton Kurti, Chocolate Ajrak Lawn Suit.
  - Modest: Black Tilla Abaya, Charcoal Embroidered Abaya, Sapphire Chikankari Abaya, Pearl Nikah Abaya.
- **8 embroidery engines** (SVG patterns): zardozi scroll, tilla bars, gota strips, phulkari cross-stitch, mirror sheesha, chikankari shadow-work, bandhani dots, ajrak block-print.
- **Fabric finishes:** silk highlight, velvet vignette, chiffon/organza softness — har suit ke data mein set.
- **Jewellery:** 6 jhumka sets, 5 maang tikkas, 7 necklaces (pearl/zardozi/emerald/ruby choker + rani haar), 7 bangle stacks, 4 nose pins. Hijab on hone par tikka/jhumka automatically hide ho jate hain.
- **Hair & hijab:** 8 hairstyles, 6 hair colours, 7 hijab colours + 3 drape styles. Head-drape dupatta wale suits (nikah gharara, abayas) dupatta ko hijab ki tarah render karte hain.
- **Photoshoot:** 8 stage backgrounds (Pearl Studio, Midnight Velvet, Rose Mehndi Night, Marigold Eid, Emerald Royal, Blush Boudoir, Ajrak Print, Golden Stage) + PNG export (840x1520).
- **Look system:** Random Look generator, Reset, aur "Save Look" — 12 tak named looks `localStorage` (`emmo_hd_looks_v3`) mein, sirf current device par.
- **Motion engine (`hd-motion.js`, v1):** doll ko zinda karne ke liye 13 movements:
  - *Idle life:* halki saans (4.6s cycle), auto-blink (har 2.6–5.8s, ~160ms, kabhi kabhi double-blink), sar ka subtle sway (hair follow-through ke saath, overlapping-action principle), dupatta flow, jhumka ka ear-pivot swing, necklace bob, tikka sway, bindi glint, aur stage sparkles (7 random stars).
  - *Interactive taps:* Salam (arm shoulder-pivot par wave), Ghoomo (poora doll twirl), Hanso (giggle nod + blush pop + double blink), Aankh jhapkao (foran blink).
  - Photoshoot tab mein Motion On/Off chip (saved look ke saath persist hota hai) + interactive movement buttons. `prefers-reduced-motion` par saare loops band.
  - Technique: sirf CSS keyframes + SVG transforms (`transform-box: view-box`, data-attribute pivots) — koi external library, koi image nahi. Blink ke liye skin-tone eyelids eye-clip ke andar slide hoti hain.

## Files

| File | Kaam |
| --- | --- |
| `public/guriya-hd-studio.html` | Studio page shell + apna CSS (self-contained) |
| `public/assets/guriya/hd-data.js` | Saara catalogue data (skin tones, makeup, 22 suits, jewellery…) |
| `public/assets/guriya/hd-svg.js` | SVG helpers, doll base, face/makeup/hair/hijab renderers, eyelid + arm hooks |
| `public/assets/guriya/hd-wardrobe.js` | Outfit silhouettes, embroidery patterns, jewellery renderer, jhumka/tikka/necklace hooks |
| `public/assets/guriya/hd-motion.js` | Motion engine — idle loops, blink scheduler, wave/giggle/twirl taps, sparkles |
| `public/assets/guriya/hd-studio.js` | UI tabs, state, saved looks, random, PNG export, motion on/off |
| `public/assets/app-tools.js` | Launcher card + full-screen iframe overlay (Escape/Close se band) |
| `tests/guriya-hd-studio.test.mjs` | Catalogue counts, markers, motion wiring aur movement lab ke asserts |

## Integration

- `app-tools.js` `dollTab` ke andar "HD Beauty Studio — Studio kholo" card inject karta hai; click par `/guriya-hd-studio.html` full-screen overlay (iframe) mein khulta hai. Iframe ke andar "← Wapas" button `postMessage` se overlay band karata hai; standalone kholne par `/index.html` par wapas.
- Service worker (`sw.js`) cache v53 mein studio page + paanch asset files precache hain — studio offline bhi chalta hai.
- `package.json` ka `check` script ab paanch nayi JS files ka `node --check` bhi chalata hai.

## Capability boundary (honest claims)

- Ye studio **procedural 2D SVG artwork** hai — yeh real 3D rigged model, cloth simulation ya skin-weight clothing nahi hai, aur kabhi bhi aisa claim nahi karta. 3D GLB viewer (`guriya-studio.js`) apni jagah maujood hai.
- Looks device-local hain (`localStorage`); koi account, cloud sync ya network request nahi.
- Koi third-party artwork bundle nahi kiya gaya; saara artwork code se generate hota hai.

## Future real-3D pipeline (agar baad mein GLB wardrobe add karna ho)

Research ke mutabiq CC0-safe sources jahan se chhote GLB assets (clothing studies, accessories) download kar ke `public/assets/guriya/models/` mein daale ja sakte hain:

- **Poly Haven** — CC0 models/textures/HDRIs (polyhaven.com)
- **ambientCG** — CC0 materials/models (ambientcg.com)
- **Kenney** — CC0 game asset packs (kenney.nl)
- **Quaternius** — CC0 character/prop packs (quaternius.com) — pack ke andar wali licence file follow karein
- **Sketchfab** — "Downloadable + CC0" filter (har model ki licence individually verify karein)
- **BlendKit (formerly BlenderKit)** — Royalty Free / CC0, Blender add-on ke zariye (blendkit.com)

Har download ke baad: licence file asset ke saath rakhein, file size mobile budget (<2 MB/model) mein rakhein, aur `guriya-studio.js` ke model manifest mein register karein.

## Movement sources (3D studio, v2.5)

Rigged movement/motion system ki poori catalogue aur sources: [GURIYA_MOTION_SYSTEM.md](GURIYA_MOTION_SYSTEM.md).
