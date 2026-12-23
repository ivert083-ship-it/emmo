# EMMO — Emmo Ki Pyari Duniya

A family-safe personal PWA for chat, learning, memories, duas, stories, painting, mini-games and the Guriya studio.

> Release status: work is still in progress. A successful static test suite or a READY deployment does not certify every browser interaction, offline path, AI provider or 3D model.

## Architecture

| Path | Responsibility |
|---|---|
| `public/` | Static web application, PWA manifest, service worker, games, stories, PDFs and studio pages. |
| `public/assets/` | Front-end modules and styles for chat, offline replies, painting, games, Islamic content and Guriya. |
| `public/sw.js` | Same-origin application shell and selected game/story asset precache; runtime cache fallback for same-origin GET requests. |
| `api/` | Vercel serverless entry points. The adapter forwards requests to shared handlers under `netlify/functions/`. |
| `netlify/functions/` | Shared chat, image and health handlers plus Gemini/Cloudflare provider logic. |
| `server.mjs` | Node HTTP server used by Render and local development. It serves `public/` and forwards API requests to the shared handlers. |
| `tests/` | Node built-in test suite for API contracts, static wiring, PWA assets, games, painting and Guriya structure. |
| `tools/` | Guriya model validation and asset inspection tools. |
| `docs/` | Setup, AI, Guriya, release and owner documentation. |

The three hosting targets share the same AI handler code, but environment variables and hosting-level headers must be configured independently.

## Requirements

- Node.js 22.x
- Git
- A modern browser

## Local development

```bash
npm install
npm run dev
```

The Node server listens on port `10000` by default. Override it with `PORT` if required.

## Commands

```bash
npm run check
npm test
npm run guriya:audit
npm run vercel-build
```

- `npm run check`: syntax-checks the JavaScript entry points and shared modules.
- `npm test`: runs the Node built-in test suite.
- `npm run guriya:audit`: runs the structural Guriya asset/release audit.
- `npm run vercel-build`: runs the fast syntax-check gate only. The full test suite belongs in GitHub Actions, not the static Vercel build step.

A complete Playwright desktop/mobile and offline certification suite is not yet part of the verified main-branch release gate.

## Deployment

### Vercel

The repository's `vercel.json` is authoritative:

- Framework preset: Other / `framework: null`
- Install command: `npm install --omit=dev --no-audit --no-fund`
- Build command: `npm run vercel-build`
- Output directory: `public`
- Serverless functions: `api/**/*.mjs`

Connect `ivert083-ship-it/emmo`, use `main` as the production branch, and set the environment variables listed below in both **Preview** and **Production**. Redeploy after changing environment variables.

### Netlify

The repository's `netlify.toml` configures:

- Publish directory: `public`
- Functions directory: `netlify/functions`
- Node.js: `22`
- Node bundler: `esbuild`

Connect the repository and add the same provider credentials to the relevant Netlify deploy contexts. Check deploy-preview and production separately.

### Render

Use the committed `render.yaml` blueprint:

- Runtime: Node
- Build command: `npm install --omit=dev && npm run check && npm test`
- Start command: `npm start`
- Health check: `/healthz`
- Port: supplied by Render through `PORT`

Set secrets in Render's Environment settings; never add real credentials to this repository.

## Environment variables

The placeholder file `.env.example` is the reference list. Common settings:

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Primary Google AI Studio key. |
| `GEMINI_API_KEY_BACKUP` | Backup Google AI Studio key. |
| `GEMINI_API_KEY_3`, `GEMINI_API_KEY_4` | Optional additional keys. |
| `GEMINI_API_KEYS` | Optional comma-separated key list. |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Workers AI token. |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account identifier. |
| `CLOUDFLARE_TEXT_MODEL` | Optional Workers AI text model override. |
| `R2_ENDPOINT` | Cloudflare R2 S3-compatible endpoint. |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 S3 credentials. |
| `R2_BUCKET_NAME` | R2 bucket name. |
| `R2_PUBLIC_URL` | Optional public media domain. |

Shared Upstash rate-limit variables and optional `FAMILY_PIN` are being introduced in [PR #35](https://github.com/ivert083-ship-it/emmo/pull/35). They are not active on main until that PR is merged and the owner configures the credentials. Do not enable production fail-closed enforcement without first setting the Upstash REST URL and token in every active hosting environment.

Never commit a real API key, R2 credential, Upstash token or family PIN. If a key was exposed, rotate it at the provider before relying on repository cleanup.

## Offline capabilities

The service worker precaches the application shell and selected same-origin assets, including local mini-games, story resources, dua/Islamic modules and the Guriya HD Studio shell.

Offline mode does **not** provide live AI chat, AI image generation, remote model downloads, remote fonts or external content updates. The local Reply Vault can provide fallback text, but it is not a live AI response. Remote Guriya model references are not guaranteed to be available offline.

A complete first-load → service-worker-ready → browser-offline → all-sections test has not yet been certified.

## Verified vs experimental

### Verified by repository/CI evidence

- Node syntax checks and automated static tests have passed on recorded CI runs.
- The Guriya structural audit has passed on recorded CI runs.
- The PWA cache-version tests now read the active `CACHE_NAME` dynamically.
- Vercel's build command runs the fast syntax-check gate; GitHub Actions runs the full Node suite.
- Same-origin iframe headers were corrected in Vercel, Netlify and Render configuration in merged PR #34.

Evidence: [main CI run for the build/cache fix](https://github.com/ivert083-ship-it/emmo/actions/runs/51252352584), [PR #34](https://github.com/ivert083-ship-it/emmo/pull/34).

### Experimental or not yet release-certified

- Live Gemini model discovery/diagnostics and complete provider failover: PR #30 is still open.
- Shared Upstash rate limiting and optional family PIN: PR #35 is open and requires owner credentials.
- Full Playwright smoke suite and offline certification: not yet verified.
- Painting Studio tools: static tests exist; pixel-level desktop and touch tests are still required.
- Guriya live 3D makeup synchronization: PRs #31/#32 remain open.
- All 20 Guriya models loading locally and offline: not certified; remote model dependencies remain.
- Interchangeable garment geometry: do not treat catalogue entries or visual previews as proof of rigged clothing geometry.
- Production HTTP response headers for every required path: verify against the exact live deployment before release.

## Release references

- [Repository](https://github.com/ivert083-ship-it/emmo)
- [Branch triage](docs/BRANCH_TRIAGE.md)
- [Worklog](docs/WORKLOG.md)
- [AI setup](docs/AI_SETUP.md)
- [Guriya release gate](docs/GURIYA_WARDROBE_FINAL_RELEASE_GATE.md)
- [Secret response procedure](docs/SECRET_RESPONSE.md)

The production GO decision must be based on the latest main commit, a READY production deployment, successful CI and browser tests, offline checks, and live HTTP header measurements. Do not infer GO from a successful build alone.
