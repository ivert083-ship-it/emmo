# AI & API Keys — Complete Guide (Gemini)

Yeh guide EMMO app ki AI (Google Gemini) connection, API keys, un ke errors aur offline mode ka mukammal reference hai. Har step Roman Urdu mein asaan alfaaz ke saath likha gaya hai.

---

## 1. Sab se zaroori rule: key sirf server par, browser mein kabhi nahi

- API key **sirf Vercel / Netlify environment variables** mein rakhi jati hai. Code mein, chat mein, screenshot mein ya `index.html` / `app.js` mein kabhi paste nahi karni.
- App ka frontend kabhi bhi seedha Google ko key nahi bhejta. Har request app ke serverless functions (`/api/chat`, `/api/image`, `/api/test`) se guzarti hai aur key ek secure header (`x-goog-api-key`) mein server se Google ko jati hai.
- Agar koi key kabhi chat, repo ya public jagah paste ho jaye to usay **foran Google AI Studio mein revoke/delete** kar ke nayi banao.

---

## 2. Nayi Gemini API key banane ka tareeqa

1. [Google AI Studio](https://aistudio.google.com/apikey) kholo aur Google account se login karo.
2. **Create API key** par click karo — nayi project ke saath banao (har alag project ka apna quota hota hai).
3. Key copy kar ke seedha Vercel environment variables mein rakho (step 3 dekho).
4. **Purani unrestricted keys 19 June 2026 se reject ho chuki hain.** Agar key bohat purani hai ya "unrestricted" thi, to nayi key zaroor banao aur purani revoke kar do.

---

## 3. Supported environment variables (key rotation)

App ab **4 alag key slots + 1 list** support karti hai. Order mein try hoti hain: primary → backup → key3 → key4 → list keys.

| Variable | Zaroori? | Kaam |
|---|---|---|
| `GEMINI_API_KEY` | **Haan (main)** | Pehla Google AI Studio project key |
| `GEMINI_API_KEY_BACKUP` | Optional | Doosre Google project ka key — primary fail ho (quota, 5xx waghera) to yeh try hota hai |
| `GEMINI_API_KEY_3` | Optional | Teesra key (naya slot — ab supported hai) |
| `GEMINI_API_KEY_4` | Optional | Chautha key |
| `GEMINI_API_KEYS` | Optional | Comma-separated list, maslan `key1,key2,key3` — sab list ke keys rotation mein shamil hoti hain |

**Zaroori baat:** ek hi Google project ki do keys se quota double nahi hota. Backup/3rd/4th key **alag Google project** se banao taake har key ka apna free quota ho.

---

## 4. Vercel mein keys add/update karne ke steps

1. [Vercel dashboard](https://vercel.com) → project `emmobablii` kholo.
2. **Settings → Environment Variables** par jao.
3. Naam (`GEMINI_API_KEY`) aur value paste karo. **Production + Preview + Development** teeno scopes select karo.
4. Save karo.
5. **Redeploy zaroori hai!** Environment variables sirf nayi deployment par apply hote hain. Deployments tab mein kisi bhi latest deploy ke aage `⋯` → **Redeploy** karo (ya koi naya merge/push karo). Redeploy ke baghair purani deployment purani env ke saath chalti rehti hai — yeh sab se common wajah hai ke "keys add hain par kaam nahi kar rahi".
6. Netlify par bhi same tareeqa hai (Site configuration → Environment variables → Functions scope → fresh deploy).

---

## 5. Connection test karne ke 3 tareeqay

1. **In-app button:** Settings dialog mein **Test Google Connection** button dabao. Successful par "Google Gemini se real API response receive ho gaya" message aata hai.
2. **Health check:** `https://<your-domain>/api/health` kholo. `configured: true` aur `availableKeys: N` dikhega (kitni keys server ko mil rahi hain). Yeh kabhi key ki value nahi dikhata.
3. **Test endpoint:** `/api/test` se bhi real Gemini call hoti hai.

Agar `availableKeys: 0` aaye to keys deploy ko nahi milin — step 4 ka redeploy yaad se karo.

---

## 6. Error messages ka matlab aur hal

| Google ka response | App ka message | Matlab aur hal |
|---|---|---|
| HTTP 400 | "API key not valid..." | Key ghalat/expired. AI Studio se nayi key banao |
| HTTP 401 | "Google did not accept this Gemini API key..." | Key invalid ya delete ho chuki. Nayi key + redeploy |
| HTTP 403 | "Google blocked this key or project permissions..." | Unrestricted key reject hui ya permissions missing. Nayi AI Studio key banao ya Cloud Console key ko Generative Language API par restrict karo |
| HTTP 404 | "The selected Gemini model is unavailable..." | Yeh model is Google project ke liye available nahi. Model selector se doosra model chuno (app khud fallback karti hai) |
| HTTP 429 | "quota or rate limit" | Is project ka free quota khatam. Backup/3rd key (alag project) add karo, ya thori der baad retry |
| HTTP 5xx | **"Google Gemini is temporarily unavailable. Please retry shortly."** | Google ki service side par temporary masla — key ki galti nahi. Thori der baad retry karo |

**Aapka "temporarily unavailable" error:** iska matlab Google ne 5xx diya, key reject nahi hui. Keys valid hain lekin Google ki service us waqt overload/down thi. Do 3 keys (alag projects) rakho taake ek fail ho to doosri chale.

---

## 7. Offline mode ka system (jab AI available na ho)

AI service down/quota par ho to app khud baat karne ke liye **Offline Reply Vault** use karti hai:

- 7 topics: general, funny, emotion, study, tech, game, islamic — message se auto-detect hota hai.
- **4 reply layouts**: guide, checklist, conversational, direct — har reply ka structure seed-based rotate hota hai, sab ek hi template mein nahi aate.
- **No-repeat guard**: pichle 4 replies ka core text yaad rehta hai; agar wohi line dobara banne lage to next variant pick hota hai.
- Quota/429 error par offline reply saaf batata hai ke "AI service ki request limit hit hai" — koi fake AI answer nahi.
- Yeh replies prepared phrase banks hain, live AI nahi — current facts offline verify nahi ho sakte, aur replies khud yeh disclaimer dete hain.

---

## 8. Security checklist

- [ ] Keys sirf Vercel/Netlify environment variables mein
- [ ] Har key alag Google AI Studio project se
- [ ] Chat/browser/repo mein kabhi paste nahi ki
- [ ] Purani exposed keys AI Studio mein revoke kar din
- [ ] Env change ke baad redeploy kar diya
- [ ] `/api/health` par `availableKeys` check kar liya
