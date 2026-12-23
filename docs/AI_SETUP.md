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

## 4. Current Vercel setup and protected diagnostics

**Current authoritative guide:** [AI Diagnostics and Gemini API Setup](AI_DIAGNOSTICS.md). It replaces older setup instructions below this heading.

Vercel Dashboard → EMMO project → Settings → Environment Variables:

- Add GEMINI_API_KEY for BOTH Production and Preview.
- Add GEMINI_API_KEY_BACKUP for BOTH Production and Preview. This must come from a second Google Cloud project.
- Add AI_DIAGNOSTICS_SECRET for BOTH Production and Preview.
- Save, then redeploy Preview and Production. Environment variables are applied only to new deployments.

Never paste Gemini keys into chat, source code, frontend files, screenshots or GitHub. Do not use referrer/IP application restrictions that block server-side Vercel requests.

## 5. Protected diagnostics

Normal endpoint: /api/health

Deep diagnostics (requires AI_DIAGNOSTICS_SECRET):

curl -H "x-emmo-diagnostics-secret: YOUR_AI_DIAGNOSTICS_SECRET" "https://YOUR-PREVIEW-DOMAIN/api/health?deep=1"

The response shows only each key's presence, length and last two characters. It lists each key's live model catalog, runs a tiny text generation and a tiny image generation test, and reports status, latency and sanitized errors. The image test consumes image quota.

## 6. Current API contracts and model discovery

Google's current API reference recommends the Interactions API as the standard API for new Gemini applications. EMMO uses POST /v1beta/interactions for both text and image generation/editing.

Text requests use model, system_instruction, input and generation_config. Responses are parsed from output_text or steps[].content text blocks. Image requests use input content blocks (image first when editing, then text) and response_format: { type: "image" }; responses are parsed from output_image.data or steps[].content image blocks. Requests set store=false.

The models.list endpoint is still used per key to discover project-available models. For text, supportedGenerationMethods containing generateContent is used as a capability hint; the actual generation call is Interactions. Model names are ranking hints only, and every candidate must appear in that key's own models.list response. See AI_DIAGNOSTICS.md for the exact preference order and official Google documentation links.

## 7. Error and offline behavior

Live errors are no longer silently replaced by local responses. When the browser is online, the chat shows the actual English category and offers Retry and Use offline reply instead. Offline Reply Vault is automatic only when the browser reports navigator.onLine = false, or when the visitor explicitly chooses the offline action. Offline replies are labelled as local prepared responses, not live AI.

The backend tries the backup key for 401, 403, 429 and 5xx. For model-not-found errors, it tries the next listed model before switching keys for that same model.

## 8. Tests

Run npm run test:ai and npm run check for mocked-fetch unit tests and syntax checks. Playwright UI tests cover a mocked chat failure and mocked successful answer; see AI_DIAGNOSTICS.md for the install/run commands.

## 9. Security checklist

- [ ] Keys exist only in server-side environment variables.
- [ ] Primary and backup keys belong to different Google projects.
- [ ] Vercel scopes include Production and Preview.
- [ ] AI_DIAGNOSTICS_SECRET is configured and private.
- [ ] Old/exposed keys have been revoked and replaced.
- [ ] Preview and Production were redeployed after environment changes.
- [ ] Protected deep diagnostics confirm actual text and image access.
