# Vercel deployment — Roman Urdu quick guide

Yeh repo Vercel ke liye root se ready hai. **Purani app ki files dobara kisi nested folder mein upload na karein**: poori app ka frontend `public/` mein hai, aur Gemini ke secure server routes `api/` mein hain. Existing Netlify aur Render files compatibility ke liye repo mein rehengi.

## Vercel project settings

- Repository: `ivert083-ship-it/emmo`
- Production branch: `main`
- Framework preset: **Other** (Vercel `vercel.json` uses `framework: null`; Vercel docs define this as Other)
- Root directory: **./** (repo root)
- Build command: `npm run vercel-build` (vercel.json se auto-read)
- Output directory: `public` (vercel.json se auto-read)
- Install command: `npm install --omit=dev --no-audit --no-fund` (vercel.json se auto-read)
- Node.js: **22.x** (`package.json` mein pinned)

Vercel build automatically JavaScript syntax checks aur automated tests chalata hai. Tests fail hon to deployment ko production par publish nahi karna chahiye.

## Deploy karne ke steps

1. https://vercel.com/new kholo.
2. **Import Git Repository** se `ivert083-ship-it/emmo` select karo.
3. Root Directory `./` hi rakho — `public` ko root directory mat banao.
4. Framework **Other** rakho. Build/Install/Output settings ko override na karo; repo ka `vercel.json` inhein set karta hai.
5. Environment Variables add karo (neeche names diye hain).
6. **Deploy** dabao. Aage `main` par successful push se Vercel automatic production deployment karega.

## Environment variables — zaroori

Vercel Dashboard → Project → **Settings → Environment Variables**:

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio ka naya primary API key |
| `GEMINI_API_KEY_BACKUP` | Doosre Google AI Studio project ka optional backup key |

Environment mein **Production** select karo. Preview/Development mein bhi AI test karna ho to un environments ko bhi select karo. Save karne ke baad **Redeploy** zaroor karo.

API key sirf Vercel Environment Variables mein rakho. Chat, GitHub, HTML, `public/`, ya JavaScript file mein key paste mat karna. Pehle kisi chat ya public code mein share hui key ko revoke karke nayi key banao.

## Deployment ke baad testing

Apne domain ke saath yeh URLs kholo:

- `https://YOUR-DOMAIN.vercel.app/` — home page
- `https://YOUR-DOMAIN.vercel.app/api/health` — backend health/config status; key kabhi return nahi hoti
- `https://YOUR-DOMAIN.vercel.app/manifest.webmanifest` — PWA manifest

Phir AI Chat ka short prompt aur image generation separately test karo. Guriya 3D studio ko desktop aur mobile par check karo. External 3D model host / CDN ki availability aur CORS policy app ke control se bahar ho sakti hai.

## Fast loading aur cache settings

- Frontend static files Vercel CDN se serve hote hain.
- JS/CSS/images/models ko short CDN cache + stale-while-revalidate diya gaya hai.
- HTML, manifest aur service worker revalidate hote hain taake naya app version users ko mil sake.
- `/api/*` responses cache nahi hotay.
- PWA service worker AI API requests ko cache nahi karta.
- Koi extra frontend framework ya heavy build dependency install nahi hoti.

## Image upload limit

Vercel serverless request payload limit ki wajah se bohat bari base64 image request reject ho sakti hai. Image upload par HTTP 413 aaye to chhoti/compressed JPG ya WebP image use karo. Normal text chat is limit se affect nahi honi chahiye.

## Common errors aur hal

- **GEMINI_API_KEY missing / Gemini is not configured:** Vercel → Settings → Environment Variables mein exact spelling ke saath `GEMINI_API_KEY` add karo; phir Redeploy.
- **401 / 403:** key invalid, revoked, ya project permission issue. AI Studio se nayi key banao aur Vercel variable update karo.
- **429 quota:** Google project ki quota/rate limit khatam. Optional backup key ko doosre Google project se set karo; usage/billing Google AI Studio mein check karo.
- **404 model unavailable:** selected model us Google project ke liye available nahi. AI settings mein supported model select karo.
- **404 page:** Root Directory `./` aur Output Directory `public` confirm karo; `public` ko root directory set na karo.
- **Build failed:** Vercel → Deployments → failed deployment → Build Logs kholo. Build command `npm run vercel-build`, Node 22.x, aur branch `main` verify karo.
- **AI route 500:** Vercel → Functions/Runtime Logs mein `/api/chat` ya `/api/image` ki log details dekho. API key ki value kisi ko share na karo.
- **3D model load nahi hota:** browser console/network mein external GLB/CDN request check karo; Vercel deployment successful hone ke bawajood upstream model host unavailable ya CORS-blocked ho sakta hai.

## Security aur limits

- AI keys server-side hi rehti hain; browser ko key return nahi hoti.
- API endpoints par no-store caching aur security headers configured hain.
- App mein abhi visitor login ya global usage/billing cap nahi hai. Public link share karne par visitors configured Gemini quota use kar sakte hain. Public launch se pehle authentication ya global quota layer add karna behtar hoga.
- Netlify aur Render deployment configs remove nahi kiye gaye; Vercel setup unhein break nahi karta.
