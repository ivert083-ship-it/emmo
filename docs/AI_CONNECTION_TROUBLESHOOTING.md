# EMMO AI key and connection troubleshooting

## Real provider test
- GET /api/health only reports whether server-side environment variables exist. It does not validate them.
- POST /api/test sends a small real text request to Google Gemini. The response identifies the successful key slot, never the key itself.
- Image generation now reads native Interactions API output_image/image content rather than relying on the older response_format request shape.

## Vercel setup
1. Open the Vercel project which serves the EMMO domain.
2. Open Settings -> Environment Variables.
3. Create a fresh key at https://aistudio.google.com/apikey and set GEMINI_API_KEY.
4. Enable Production; also enable Preview if testing preview deployments.
5. Save and redeploy so the functions receive the updated value.
6. In EMMO Settings press Test Google Connection.

Optionally set GEMINI_API_KEY_BACKUP from a different Google project. Two keys in the same project do not make a second quota pool. Never paste a private key into chat, browser inputs, source code or committed .env files.

## Google API key restrictions
Unrestricted Gemini API keys stopped being accepted from 19 June 2026. A fresh AI Studio key is restricted to the Gemini API by default. A key created manually in Google Cloud Console should be API-restricted to the Generative Language API.

## Common errors
- 503 missing key: check the exact Vercel project and Production/Preview target, then redeploy.
- 401: invalid, revoked or malformed key; create a fresh AI Studio key.
- 403: API restriction, project permissions or API access; use a fresh AI Studio key or correct the API restriction.
- 404: model not available to this Google project; server tries a model fallback for missing-model errors.
- 429: project quota or rate limit. A backup is only useful if it belongs to another project with available quota.
- 5xx / timeout: inspect Vercel Function logs and AI Studio usage.

GitHub CI cannot read or set Vercel secrets. A passing code test does not prove the deployed key works; the actual POST test needs to pass on the deployed site.

## Cloudflare Workers AI fallback and R2 storage
- Chat requests try the configured Gemini models and Google key rotation first. If Gemini fails, the server attempts Cloudflare Workers AI using `CLOUDFLARE_TEXT_MODEL` (default `@cf/meta/llama-3.2-3b-instruct`), then the smaller `@cf/meta/llama-3.2-1b-instruct` fallback.
- Image requests try Gemini first, then Cloudflare FLUX.1 [schnell] (`@cf/black-forest-labs/flux-1-schnell`). Workers AI shares Cloudflare's daily free Neurons allocation; requests can stop working after the daily allocation is exhausted.
- Workers AI needs `CLOUDFLARE_API_TOKEN` with Workers AI Read and Edit permissions, plus `CLOUDFLARE_ACCOUNT_ID`. Do not use an R2 S3 secret as the Workers AI token.
- Generated Gemini and FLUX images are uploaded server-side to R2 when all four R2 settings exist: `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME`. Optional `R2_PUBLIC_URL` provides a public custom-domain URL for stored images.
- The current Vercel environment inventory has the three R2 connection values but no `R2_BUCKET_NAME`. Add the exact existing bucket name in Vercel, then redeploy. The app deliberately does not guess a bucket name.
- GET `/api/health` reports provider configuration and whether R2 settings are complete. POST `/api/test` checks Gemini and Cloudflare Workers AI independently. It does not perform an R2 write test.
