# Emmo & Ahmad AI Studio — Roman Urdu Setup Guide

Ye project sirf `index.html` nahi hai. Is mein frontend, Gemini backend aur Netlify configuration sab alag files mein hain. **Project ko ZIP se extract karke tamam files ek sath upload karni hain.**

## 1) Sab se pehle API keys secure karein

Aap ne dono Google AI Studio API keys chat mein paste ki thin. Is wajah se dono ko exposed samjhein:

1. Google AI Studio ki API Keys screen kholein: <https://aistudio.google.com/app/apikey>
2. Dono purani keys ko revoke/delete karein.
3. Fresh primary key banayein.
4. Doosre Google account mein bhi fresh backup key banayein.
5. Nayi keys kisi ko chat, screenshot, GitHub ya `index.html` mein na bhejein.

**Important:** Is project ZIP mein aapki purani ya nayi koi real API key nahi rakhi gayi. Ye jaan boojh kar hai, taa-ke GitHub par key leak na ho.

## 2) GitHub repository mein project upload karein

1. ZIP download karke Windows par `Extract All` karein.
2. Extracted `emmo-ai-studio` folder kholein.
3. Is folder ke andar `public`, `netlify`, `netlify.toml`, `package.json`, `README.md` waghera nazar aayenge.
4. GitHub par apna repository kholein: <https://github.com/ivert083-ship-it/emmo>
5. `Add file` → `Upload files` par click karein.
6. `emmo-ai-studio` folder ke **andar ka poora content** upload karein. Sirf `index.html` upload na karein aur double nested folder na banayein.
7. Commit message likhein, misal: `Add Emmo AI Studio v2`, phir `Commit changes` karein.

Repository ka root structure is tarah hona chahiye:

```text
emmo/
├── public/
│   ├── index.html
│   ├── assets/
│   ├── manifest.webmanifest
│   └── sw.js
├── netlify/
│   └── functions/
├── netlify.toml
├── package.json
├── .env.example
├── README.md
└── SECURITY.md
```

## 3) Netlify par deploy karein

1. <https://app.netlify.com/> open karein.
2. `Add new site` → `Import an existing project` select karein.
3. GitHub connect karein aur `ivert083-ship-it/emmo` repository select karein.
4. Netlify ko `netlify.toml` mil jayega. Settings ye honi chahiye:
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
   - Build command: blank reh sakta hai
   - Production branch: `main`
5. Pehli deployment complete hone dein. Agar environment variables baad mein add karein to dobara deploy zaroor karein.

## 4) Dono fresh API keys Netlify mein set karein

Netlify site ke andar:

1. `Site configuration` → `Environment variables` kholein.
2. `Add a variable` karein:
   - Key/name: `GEMINI_API_KEY`
   - Value: fresh primary Google AI Studio key
3. Doosra variable add karein:
   - Key/name: `GEMINI_API_KEY_BACKUP`
   - Value: fresh second Google account ki key
4. Jahan scope ka option ho, variable ko **Functions** ke liye available rakhein.
5. Values ko `netlify.toml`, `public/`, GitHub ya frontend code mein kabhi na likhein.
6. Save ke baad `Deploys` mein ja kar fresh deploy trigger karein.

Backup key ka faida: primary account par quota/rate-limit ya authentication problem aaye to server doosri key se koshish karta hai. Dono keys alag Google projects/accounts ki hon to behtar hai. Backup bhi fail ho to app error dikhayegi; fake AI image ya random response nahi banayegi.

## 5) Live app ko test karein

1. Apni Netlify site open karein.
2. Header mein `API & Models` click karein.
3. `Test Connection` click karein. Status configured ho to backend keys read kar raha hai.
4. Chat mein pehle simple prompt bhejein: `Assalam o Alaikum, 2 + 2 kitna hota hai?`.
5. Phir Image Mode on karke likhein: `Create a cute pastel 3D cat with a pink ribbon.`.
6. Apni JPG/PNG/WebP image (maximum 4 MB) upload karke Nano Banana mode mein editing ka prompt dein.
7. Image result aane par `Download` ya `Save to Vault` use kar sakte hain.

`/api/health` sirf configuration status batata hai. Ye Google quota ko kharch kiye baghair actual model response ki guarantee nahi deta. Pehli real chat aur image request alag alag test karein.

## 6) Models ka selection

- Chat default: `gemini-3.5-flash-lite` — low latency aur cost-conscious default.
- Chat alternatives: `gemini-3.1-flash-lite`, `gemini-3.8-flash`.
- Image default: `gemini-3.1-flash-lite-image` — Nano Banana 2 Lite, fast / cost-conscious.
- Image alternatives: `gemini-3.1-flash-image` aur `gemini-nano-banana-3`.

Free-tier availability, quota aur image generation billing Google ke account/project par depend karti hai. Kisi API key ya model se unlimited free service guaranteed nahi hoti. Higher image model select karne se pehle current pricing check karein.

## 7) Local test / developer commands

Node.js 20+ install ho. Project root mein terminal kholein:

```bash
npm run check
npm test
npx netlify-cli dev
```

Local Functions test karne ke liye project root mein `.env` banayein, `.env.example` ke variable names use karein, aur usmein fresh keys khud paste karein. `.env` Git ignore mein hai; phir bhi use GitHub par upload na karein.

## 8) Is version mein kya hai?

- General-purpose Gemini AI chat, Roman Urdu + English language matching
- Emmo / Ahmad family context, sirf jab visitor Emmo / Ahmad ya family context mention kare
- 16 reusable AI skills: tutor, translator, coder, researcher, writer, planner, etc.
- 24 existing embedded gallery images
- Four visual themes
- Browser voice input (supported browsers only)
- Local photo editor: filters, frames, sticker text, emoji, download
- Real Gemini Nano Banana image generation and image editing endpoint
- Dua library with Qur'anic references and clearly labelled personal duas
- PWA manifest and offline static shell
- Netlify secure functions, two-key fallback, payload checks, per-IP throttling aur automated tests

## 9) Privacy aur public website ka khayal

- Chat history is browser session tak limited hai; provider interaction storage request par off hai.
- Kisi bhi visitor ke paas public website link ho to woh configured AI quota use kar sakta hai. Netlify per-IP limit chat ke liye 20 requests/minute aur image ke liye 5 requests/minute hai; ye poori website ke liye shared spending cap nahi. Public link ko widely share karne se pehle login ya strong access protection add karwana behtar hoga.
- Internet ke baghair static gallery/photo editor ka kuch hissa chal sakta hai; Gemini chat/image generation ke liye online backend zaroori hai.
