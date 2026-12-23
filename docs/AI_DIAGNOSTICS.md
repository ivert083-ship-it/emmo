# EMMO Gemini AI Connection and Diagnostics

This guide covers the live model discovery implementation, protected diagnostics, API request shapes, Vercel environment setup and tests. Never paste a Gemini API key into chat, screenshots, source code or the browser.

## 1. Vercel environment variables

Open Vercel Dashboard → EMMO project → Settings → Environment Variables.

Add all of the following for BOTH Production and Preview:

- GEMINI_API_KEY — primary Google AI Studio key.
- GEMINI_API_KEY_BACKUP — backup key from a different Google Cloud project.
- AI_DIAGNOSTICS_SECRET — a private passphrase used only to unlock deep diagnostics.

Development scope is optional. Save the variables, open Deployments and redeploy the Preview deployment and Production deployment. Environment variables are injected into new deployments; changing a value does not update an already-running deployment.

Do not put secrets in vercel.json, netlify.toml, public assets, GitHub, or the chat.

## 2. Create two keys from two different projects

1. Open https://aistudio.google.com/apikey.
2. Create or select a first Google Cloud project and create an API key. Store it only as GEMINI_API_KEY in Vercel.
3. Use the project selector to create/select a second, independent Google Cloud project.
4. Create another API key in that second project. Store it only as GEMINI_API_KEY_BACKUP.
5. Ensure the Gemini API / Generative Language API is enabled in both projects.
6. For server-side requests, do not use HTTP-referrer or source-IP application restrictions that would block Vercel server calls. If API restrictions are enabled, allow the Generative Language API.
7. Keep the projects separate: two keys from one project do not create two independent quotas.

## 3. Protected deep diagnostics

The normal endpoint /api/health only reports whether environment keys are present. It does not prove that Google accepts them.

Set AI_DIAGNOSTICS_SECRET in Vercel. Then open the Preview deployment URL with:

curl -H "x-emmo-diagnostics-secret: YOUR_AI_DIAGNOSTICS_SECRET" "https://YOUR-PREVIEW-DOMAIN/api/health?deep=1"

The alternative protected POST endpoint is /api/test?deep=1&secret=YOUR_AI_DIAGNOSTICS_SECRET.

The secret is not a Gemini key. Send it in the x-emmo-diagnostics-secret request header (not in a URL, browser history or referrer). Without the header, deep diagnostics returns 403. If no diagnostics secret is configured, it returns 503.

The report shows, for each configured key:
- presence, character length and last two characters only; never the complete key;
- models.list HTTP status and a sanitized provider error;
- text models returned by that project's model catalog that advertise generateContent;
- image/Nano Banana model IDs returned by that project's model catalog;
- a tiny live text generation test with model, status and latency;
- a tiny live image generation test with model, status and latency.

Image diagnostics creates a real small image and can consume provider quota. Only the owner or maintainer should run deep diagnostics.

How to read the results:
- modelsList.status = 200 means the key can list the model catalog; it does not prove inference access.
- textTest.ok = true means a real text generation call succeeded.
- imageTest.ok = true means a real image call returned image bytes.
- 401/403 means key, API restriction, project permission or project eligibility problem.
- 404 means the requested model is not callable for that project; runtime tries another listed model.
- 429 means quota/rate limit.
- 5xx means temporary provider/server failure; the backup key is attempted.
- availableKeys = 0 means the deployment does not have the environment variables; set scopes and redeploy.

## 4. API contract and model selection

Google's current API reference recommends the Interactions API as the standard API for new Gemini applications. EMMO uses the documented Interactions REST contract for BOTH text chat and Nano Banana image generation/editing:

- Request: POST https://generativelanguage.googleapis.com/v1beta/interactions
- Headers: x-goog-api-key and Content-Type: application/json. The current REST examples do not require the legacy Api-Revision header.
- Text body: model, system_instruction, input and generation_config.
- Image body: model, input blocks (image first when editing, then text), and response_format: { type: "image" } so the provider is explicitly asked to return image data.
- Requests set store: false; conversation history needed by the chat is included in the current input rather than stored by Google.
- Text response parser reads output_text and falls back to steps[].content[type=text].text.
- Image response parser reads output_image.data and also supports steps[].content[type=image] blocks.

Model discovery uses GET https://generativelanguage.googleapis.com/v1beta/models for each key. The supportedGenerationMethods array is used as a generic text-generation capability hint (generateContent); the actual generation request is sent through Interactions. A model is only attempted if that project's own models.list response returns it. The Interactions response is then checked at runtime; 404/model-not-found moves to the next listed model.

### Model IDs and verification

The code no longer treats a hard-coded list as proof of availability. Each Google key gets its own models.list catalog, cached in the server process for 10 minutes. Deep diagnostics forces a fresh catalog.

Text ranking hints are gemini-3.8-flash, gemini-3.5-flash-lite, then gemini-3.1-flash-lite. A text model is only eligible if the key's own model list returns it and supportedGenerationMethods includes generateContent. If those are unavailable, other listed generateContent models are ranked as fallback.

Image ranking hints follow Google's Nano Banana documentation: gemini-nano-banana-3, gemini-nano-banana-2.1, gemini-3.1-flash-image, gemini-3.1-flash-lite-image, gemini-3-pro-image and gemini-2.5-flash-image. An image model is only eligible if the key's own model list returns that model ID. A live Interactions image request is the final access test. The list of hints is not a guarantee that a model is enabled for every Google project.

Official references:
- Interactions API (recommended standard API): https://ai.google.dev/api/interactions
- Models API: https://ai.google.dev/api/models
- Nano Banana image generation/editing: https://ai.google.dev/gemini-api/docs/image-generation

## 5. Backup-key and model fallback rules

- HTTP 401, 403, 429 and 5xx can move to the next configured Google key.
- A model-not-found response tries the next model before switching keys for that same model.
- The app logs only the key label (primary/backup), model ID, status and latency. It never logs API key values.
- Quota failures do not silently switch to a different model unless the error is specifically model-not-found.

## 6. Chat error and offline behavior

If the browser is online and a live API request fails, the chat shows an English status chip with the real category: AI not configured, Key rejected, Model unavailable, Quota reached, Network offline, Timed out or AI service error. It provides Retry and Use offline reply instead actions.

The Offline Reply Vault is used automatically only when the browser reports navigator.onLine = false, or after the visitor explicitly chooses Use offline reply instead. Offline replies are labelled as local prepared responses and are not represented as live AI output.

Uploaded photos are resized and compressed in the browser before sending. The target is below 2.7 MB so the JSON/base64 payload remains below the 4.2 MB Vercel adapter limit.

Image mode displays ON/OFF state. When ON, the send button says Generate image. If the provider returns HTTP 200 without image data, the app shows an explicit error rather than pretending an image was created.

## 7. Tests

Run the focused AI unit tests and syntax checks (this is also the Vercel deployment gate):

    npm run test:ai
    npm run check

The focused mocked-fetch unit suite covers model 404 fallback, 401/403/429/5xx backup-key failover, timeout, malformed JSON, the Interactions request contract and Nano Banana response parsing. The broader repository suite remains available with npm test; it currently contains unrelated legacy assertions and is not the Vercel deployment gate.

The Playwright UI tests cover a mocked /api/chat quota failure (visible error chip, Retry and offline-choice buttons, no automatic offline answer) and a mocked successful live answer. To run them locally:

    npm install --no-save @playwright/test
    npx playwright install chromium
    npm run dev

In a second terminal:

    PLAYWRIGHT_BASE_URL=http://127.0.0.1:10000 npx playwright test tests/e2e/ai-chat.spec.mjs

## 8. Troubleshooting

- If keys are present but models.list returns 401/403, rotate the key and inspect project/API restrictions.
- If models.list succeeds but textTest fails, check the sanitized provider error, AI Studio project eligibility, API enablement and Rate Limits.
- If text works but image fails, inspect imageTest; image models can have separate access/quota.
- If health reports zero keys after a Vercel update, confirm Production and Preview scopes and redeploy both.
- Never paste an API key into ChatGPT to debug it. A sanitized deep diagnostic report is enough.


## Current official Google API references
- Interactions API REST example: https://ai.google.dev/gemini-api/docs/get-started (POST /v1beta/interactions with x-goog-api-key, Content-Type, and a JSON body containing model and input).
- Models API reference: https://ai.google.dev/api/models (GET /v1beta/models; model metadata includes baseModelId and supportedGenerationMethods).
