# Guriya Ghar — Dream House (hd-house.js)

Guriya HD Beauty Studio v3 ab ek **fully interactive dollhouse** ke saath aata hai:
"Guriya Ghar" button header par tap karo aur HD doll stage ek professional cutaway
ghar me badal jata hai — pure procedural SVG/CSS, zero external assets, offline-ready.

## Kya hai isme (5 living areas)

| Area | Furniture / interactions |
| --- | --- |
| **Sona Ghar (Bedroom)** | Bistar par tap → Guriya let jati hai, Zzz bubbles + lamp khud jal jata hai. Lamp tap → glow on/off. Wall clock, rug, window. |
| **Salon & Spa** | Mirror tap → Studio ka Wardrobe tab khulta hai. Dress stand par current suit ka colour swatch. Bath tub tap → bubbles + duck. Perfume bottles. |
| **Rasoi (Kitchen)** | Stove tap → flame + steam (Pakao). Fridge tap → door khulta hai + snack heart. Shelf jars. |
| **Baithak (Living)** | Sofa, TV tap → screen glow + static. Billi tap → heart (tail sway ambient). Bookshelf. |
| **Bagicha (Garden)** | Jhoola tap → Guriya jhoole par sawar. Phool tap → flowers bloom + butterfly udta hai. Tree, bird, fence. |

## Kaise chalta hai

- **Kamre me bhejna**: kisi kamre ki deewar/floor par tap karo ya upar diye gaye
  5 direct room buttons use karo — mini Guriya walk animation (leg swing) ke saath
  0.9s me us kamre me chali jati hai.
- **Accessible controls**: furniture actions keyboard par Enter/Space se bhi trigger
  hote hain; unke button labels, pressed state aur live feedback screen readers ke
  liye available hain. Har activity ka status live announce hota hai.
- **Mini Guriya ka look**: HD Studio ka current suit + skin + hijab colour live sync
  hota hai (`lookSummary()` → `EMMO_HD_HOUSE.setLook()`). Studio me naya suit pehno,
  ghar ki Guriya usi palette mein update hoti hai, including while the house is open.
- **Din / Raat**: UI chip se toggle. Raat me sky gradient crossfade, sun → moon,
  stars twinkle, windows warm glow, garden me fireflies.
- **Reset / ← Studio** chips bhi UI bar me hain.
- **State persist**: kamra + din/raat `localStorage` key `emmo_hd_house_v1` me save.
- **Reduced motion**: `prefers-reduced-motion` par saari ambient animations band,
  doll instant teleport — functionality intact.

## Files

- `public/assets/guriya/hd-house.js` — engine (rooms, painters, actions, CSS keyframes)
- `public/guriya-hd-studio.html` — `#hdHouse` button + engine script tag
- `public/assets/guriya/hd-studio.js` — `lookSummary()` + Ghar button wiring + motion pause
- `public/sw.js` — cache `emmo-family-world-v61` + precache hd-house.js
- `tests/guriya-house.test.mjs` — rooms/actions/look-sync/cache assertions
- `package.json` — `npm run check` me hd-house.js added

## Design notes

- Keyframes `hh-` prefix — motion engine (`hd-` prefix) se koi clash nahi.
- House apna SVG overlay `#hdStage` ke andar inject karta hai; studio ka doll SVG
  untouched rehta hai (PNG export ab bhi studio doll ko capture karta hai).
- Har interaction visible feedback deta hai (steam, bubbles, hearts, Zzz, bloom) —
  dollhouse game conventions ke mutabiq.

## Deployment

- Vercel project `emmobablii` is repo ke `main` branch se auto-deploy hota hai.
- Build command: `npm run vercel-build` (= `npm run check && npm test`), Node 22.
- Agar latest merge ke baad deploy trigger na ho to Vercel dashboard se manual
  redeploy karo, ya GitHub App connection reconnect karo.
- Git reconnect ke baad pehla push hi pehla deploy trigger karta hai — yeh line
  wahi reconnect-test deploy hai.
- Production deploy bhi isi tarah har `main` merge par khud build hota hai.
