# Vercel deployment (Roman Urdu)

## Project settings

- Git repository: `ivert083-ship-it/emmo`
- Production branch: `main`
- Framework preset: **Other**
- Root directory: `./`
- Build command: leave empty / use the repository's Vercel setting
- Output directory: `public`
- Install command: `npm install --omit=dev`
- Node.js runtime: **22.x** (pinned in `package.json`)

The app is a static frontend plus three Vercel Node.js Functions. The API adapters call the existing shared Gemini handlers, so the Netlify and Render deployments remain supported.

## Environment variables

In Vercel → Project → Settings → Environment Variables, add:

- `GEMINI_API_KEY` — a newly rotated Google AI Studio API key.
- `GEMINI_API_KEY_BACKUP` — optional second project key.

Select **Production**, and also Preview/Development only if you want those environments to call Gemini. Save, then redeploy. Never put API keys in `public/`, HTML, JavaScript, GitHub commits, or a public URL. Any key previously pasted into chat or committed to source must be revoked and replaced.

## Deploy

1. Open https://vercel.com/new and import `ivert083-ship-it/emmo`.
2. Select `main` as the Production Branch.
3. Confirm Framework Preset = Other and Root Directory = `./`.
4. Confirm Output Directory = `public`; keep Build Command empty.
5. Add the two environment variables above.
6. Click Deploy. Later pushes to `main` can trigger production deployments automatically.

## Verify after deployment

- Open `https://YOUR-VERCEL-DOMAIN/api/health`. It should return JSON showing whether Gemini is configured and the available model names; it never returns the API key.
- Open the site and test normal pages, a short AI chat, and image generation.
- Test the Guriya 3D studio on desktop and mobile. Its external GLB model and Three.js loader still need a working network connection and may depend on the upstream model host's availability/CORS policy.

## Important limits

- Vercel Functions use the Node.js 22 runtime and a 60-second maximum duration for chat/image routes. The Gemini provider request has a shorter internal timeout. Vercel's serverless request payload limit may be lower than the app's general upload limit, so very large image uploads may need to be reduced.
- API secrets must be configured separately for Production, Preview and Development environments as required.
- The app has no visitor login or global usage/billing cap. Do not share the public AI endpoint widely until authentication or stronger global quota controls are added.
- Netlify and Render configuration files are intentionally retained; this Vercel setup does not remove those deployment options.
