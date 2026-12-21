# Emmo Ki Pyari Duniya

A responsive personal family app for Emmo with duas, messages, memories, calendar, doll dress-up, local games and helpful everyday tools. It keeps the 24 embedded gallery images, four theme palettes, chat UI, voice input, local Canvas editor, context editor, and dua section while moving all Gemini requests behind server-side APIs on Render Node or Netlify Functions.

## What's included

- **General-purpose AI chat** — handles everyday questions, learning, research, writing, translation, coding and more. The Ahmad–Imama (Emmo) family context is added to a request only when the visitor mentions that family context; it is not sent with unrelated questions.
- **Gemini text models** — default `gemini-3.5-flash-lite`; selectable `gemini-3.1-flash-lite` and `gemini-3.8-flash`.
- **Nano Banana image generation/editing** — default `gemini-3.1-flash-lite-image` (Nano Banana 2 Lite), with Nano Banana 2 and Nano Banana 3 choices.
- **Two-key server-side rotation** — `GEMINI_API_KEY` and optional `GEMINI_API_KEY_BACKUP`; credentials stay in Netlify Function environment variables and are sent to Google in a request header, never in a public URL or browser bundle.
- **Model fallback policy** — a backup Google project is tried on authentication, model, quota/rate-limit and temporary service errors. Switching to a different model only happens after a provider `404` (model unavailable), not when the selected model has exhausted quota; this avoids silently switching to a potentially more expensive model.
- **Emmo ki Duniya** — a left-side menu with personal sections and mobile drawer.
- **Pakistan dual calendar** — Gregorian and estimated Hijri dates from December 2026 to December 2027, based on PMD lunar forecast and local moon-sighting updates.
- **Guriya ka Ghar, Choti Games, Tasbeeh, Mood diary** — local features that work without AI requests.
- **Ahmad ke Paigham** and **Yaadon ka Sandook** — personal messages and browser-local memories.
- **AI Skills library** — 32 ready-made workflows for learning, study, coding, translation, writing, research, creative work, career and planning.
- **Dua library** — Qur'anic supplications show Surah references. Personal family duas are labelled as personal wording, not presented as Qur'an or Hadith.
- **PWA shell** — installable manifest and a small offline cache for the static UI. AI requires an active connection and working Render Node API or Netlify Functions.


## 5,000-response playbook vault (v2.1)

The Response Vault provides exactly 5,000 reusable answer frameworks: 25 subject domains × 50 workflows × 4 answer depths (Quick, Practical, Detailed and Expert). A compact `public/assets/response-library.js` generator creates entries on demand; the catalogue is not downloaded as a large JSON file. The UI supports search, domain/depth filters, loading a playbook into chat and automatic matching of up to two relevant playbooks for text questions. These are answer-structure guides, not prewritten factual answers, a factual knowledge base, or sources of citations.

## Important security step before launch

Both API keys that were pasted into the chat must be treated as exposed. **Revoke/delete those keys in Google AI Studio and create fresh replacement keys.** Do not paste the replacement keys into `index.html`, `app.js`, GitHub, or chat.

The previous one-file HTML contained a visible hard-coded API key. This rebuild removes that key and all browser-side direct Gemini API calls. The `GEMINI_API_KEY` / `GEMINI_API_KEY_BACKUP` values are read only by Netlify Functions.

## Deploy to Netlify through GitHub

1. Download and extract the ZIP. Open the `emmo-ai-studio` folder. Keep its structure intact: `public/`, `netlify/`, `netlify.toml`, and `package.json` must remain at the project root.
2. Open the empty GitHub repository `ivert083-ship-it/emmo` and upload **the contents of this folder** (not an extra nested `emmo-ai-studio/emmo-ai-studio` folder). Commit to the `main` branch.
3. In Netlify choose **Add new site → Import an existing project → GitHub**. Authorize Netlify if asked, select `ivert083-ship-it/emmo`, and deploy.
4. Netlify should detect `netlify.toml`. Confirm the publish directory is `public`; the Functions directory is `netlify/functions`; leave the build command blank.
5. In Netlify, open **Site configuration → Environment variables**. Add:
   - `GEMINI_API_KEY` = your newly rotated primary Google AI Studio API key
   - `GEMINI_API_KEY_BACKUP` = your newly rotated second-account API key (optional but recommended for account fallback)
6. Where the Netlify UI offers scopes, make the key available to **Functions**. Do not add the values to `netlify.toml`.
7. Trigger a fresh deploy after saving the environment variables. The app status should say the secure backend is configured. Open the AI Chat and test a short text prompt, then test image generation separately.

### Local testing

Requires Node.js 20+.

```bash
npm test
npm run check
```

To run a local Netlify-compatible server, install/use Netlify CLI and run:

```bash
npx netlify-cli dev
```

For local function testing, create a local `.env` file using the names in `.env.example`, with freshly rotated keys. `.env` is ignored by Git and must never be committed.

## Cost and quota notes

No app can guarantee free access from an API key. Google controls free-tier model availability, image quotas, request limits and region/project eligibility. The model choices here favour efficient Flash-Lite models, but check your own AI Studio Usage and Pricing pages before sharing the site widely. If primary and backup keys both fail, the app displays the provider error; it does not create a fake/stock image or pretend a local Canvas filter was an AI edit.

An image-generation request may be billable depending on the selected model and the Google project. Nano Banana 2 Lite is listed by Google as its fastest, lowest-cost Nano Banana 2 option; Nano Banana 3 is an advanced image model. Check current pricing before selecting higher-tier image models.

## API design

- `GET /api/health` — returns safe status and model names; never returns a key.
- `POST /api/chat` — general text chat, recent text history and optional image understanding.
- `POST /api/image` — true Gemini image generation/editing. The response must contain actual image data or an error is shown.

The backend uses Google's Gemini Interactions API. API keys are sent with the `x-goog-api-key` request header and never put in the URL. Requests use a server-side timeout under Netlify's synchronous function limit, strict model allow-lists, file MIME checks, a 4 MB photo-upload limit and Netlify per-IP throttling (20 chat requests/minute, 5 image requests/minute). The Netlify environment variables are the only place to store the production secrets.

## Privacy and limitations

- The frontend does not include login or multi-user access controls. Anyone with the public link can use the configured AI quota. Per-IP limits reduce casual abuse, but they are not a shared global spend cap; add login or a stronger usage-control layer before broad public sharing.
- Chat history is held only in the current page session; each Gemini Interactions request sets `store: false`, so this app does not ask Google to retain interactions for later retrieval.
- The service worker caches the UI/gallery files only. It deliberately does not cache `/api/*` requests.
- Voice input uses the browser's Web Speech feature and depends on browser support and microphone permission.
- The local photo editor applies Canvas filters, frames, stickers and text without AI. AI edits use the actual Gemini image endpoint.

## Current deployment status

The project is maintained in this GitHub repository. A push to `main` can trigger Netlify deployment when the site is connected. Gemini API keys must be configured as Netlify environment variables.


Calendar estimates must be checked against Central Ruet-e-Hilal Committee announcements. Local game scores, event reminders, saved doll looks, tasbeeh and mood notes stay on the current browser/device unless a future cloud sync is built.


## Game Room upgrade
- Snake: Easy / Normal / Hard, 10-apple and 20-apple missions, five-apple level progression, lives, pause/resume, swipe controls and a local best score.
- Tic-Tac-Toe: Easy / Medium / Expert computer, minimax for Expert, two-player local mode, single round or best-of-three, and win/draw records.
- Ball Bounce: ten-level arcade challenge, three starting lives, three speed modes, stronger brick stages and random power-ups.
- A local leaderboard keeps scores on the current browser/device. No accounts or online competition are used.

## Guriya Couture House — 3D Fashion Library
- The Guriya tab is now a searchable, filterable 3D couture catalogue with **28 real GLB references**: 10 local rigged Quaternius characters (62-bone CharacterArmature, 24 embedded clips each), 3 web-sourced rigged animation samples (Khronos Fox, three.js Soldier, Khronos CesiumMan) and 15 static garment/character studies.
- It includes Pakistani shalwar kameez, teal salwar kameez, red bridal lehenga character, embroidered dress character, black abaya character, woman in hijab, Indian salwar kameez character, fuchsia lehenga dancer in a static pose, red sari character, purple Maharani lehenga character, red bridal lehenga mannequin, green Anarkali mannequin, mustard cotton kurti mannequin, charcoal abaya garment and teal hijab bust.
- **Movement lab (aik aik motion):** every embedded animation clip becomes its own labelled movement button (Idle, Walk, Run, Wave, Punch, Kick, Roll, Sword_Slash and all 24 Quaternius clips, plus Survey/Walk/Run on the Fox, Idle/Walk/Run/TPose on the Soldier). Buttons play that single movement; a "Sab movements aik aik karke" chain plays the full list one by one with a live progress readout, and Stop cancels. The old dropdown/Play/Pause controls remain.
- Catalogue cards use the original Mint GLB rendered preview images. Favourites are saved locally. Search and filters separate full characters, garment-only meshes and accessory studies.
- The viewer has front / three-quarter / side / back camera presets, optional auto-rotate, retry, model facts, fabric/silhouette notes and per-model source/licence links.
- A **25-look Pakistani couture design book** adds fabric, cut/silhouette, embroidery placement, dupatta, shalwar/trouser, palette and construction notes for Peshwas, gharara, sharara, Anarkali, angrakha, phulkari, mirrorwork, tilla, Ajrak, sozni, lawn day suits, kurtis, abayas and bridal looks. Each design brief can be copied or downloaded as a TXT file.
- The first Pakistani GLB and model-viewer runtime are warmed early; the first GLB is preloaded with high fetch priority. Other GLBs download only when selected and are stored in Cache Storage after a successful CORS-readable download. Existing v1 cached models are migrated into v2 when opened.
- **Capability boundary:** the 10 Quaternius characters and 3 web samples are complete rigged characters with real skeletal clips — not fitted Pakistani garment layers. The 15 static studies have no skeleton or clips. No garment skin weights, cloth simulation, automatic fit or body rigging is claimed.
- Detailed source register, licence notes, model facts and future rigged try-on workflow: [docs/GURIYA_COUTURE_LIBRARY.md](docs/GURIYA_COUTURE_LIBRARY.md).


## Guriya HD Beauty Studio v3 — procedural makeup and wardrobe
- A new full-screen **HD Beauty Studio** opens from the Guriya tab ("Studio kholo" launcher card). It runs on `/guriya-hd-studio.html` inside an iframe overlay and is fully procedural — no external images, no model downloads, no API calls, works offline.
- **Full makeup kit:** 6 Pakistani skin tones that repaint the whole doll, 24 lipstick shades (matte/satin/velvet/gloss), 10 eyeshadow looks, 6 eyeliner styles (wing, cat-eye, double-wing, kajal smoky), 4 brow styles, 8 blushes, 4 highlighters, 3 mascara levels, 16 nail polishes with a manicure preview and 8 bindi shapes.
- **22 HD Pakistani suits** in four categories (Bridal, Festive, Casual, Modest): bridal zardozi lehenga, ivory nikah gharara, velvet peshwas, tissue anarkali, emerald sharara, haldi angarkha, lawn suits, kurtis, chikankari abayas and more — each with fabric finish (silk, velvet, chiffon, organza, cotton) and 8 procedural embroidery engines (zardozi, tilla, gota, phulkari, mirror sheesha, chikankari, bandhani, ajrak).
- **Jewellery and modest wear:** 6 jhumka sets, 5 maang tikkas, 7 necklaces including rani haar, 7 bangle stacks, 4 nose pins, 8 hairstyles, 6 hair colours, 7 hijab colours with 3 drape styles. Head-drape dupatta suits render their dupatta as a hijab; tikka/jhumka hide automatically under a hijab.
- **Photoshoot and looks:** 8 stage backgrounds, one-tap PNG export (840x1520), a Random Look generator, and up to 12 named saved looks per device in `localStorage` (`emmo_hd_looks_v3`). No accounts, no network sync.
- The layered SVG doll uses 13 independently re-rendered layers; the service worker (cache v53) precaches the studio page and its five asset files; `npm run check` syntax-checks all new files and `tests/guriya-hd-studio.test.mjs` asserts catalogue counts and wiring.
- **Motion engine (`hd-motion.js`):** 13 movements on the 2D doll. Idle life — calm breathing (~4.6s cycle), auto-blink (random 2.6–5.8s interval, ~160ms), head/body sway with delayed hair follow-through, dupatta flow, jhumka swing from the ear pivot, necklace bob, tikka sway, bindi glint and stage sparkles. Interactive taps — Salam (arm wave from the shoulder), Ghoomo (full-doll twirl), Hanso (giggle nod + blush pop + double blink), Aankh jhapkao (instant blink). Motion On/Off chip persists in the saved look; `prefers-reduced-motion` disables all loops.
- **Capability boundary:** this is procedural 2D SVG artwork, not a rigged 3D model or cloth simulation, and it is never presented as one. The 3D GLB viewer remains a separate feature. Future CC0 GLB sourcing notes: [docs/GURIYA_HD_STUDIO.md](docs/GURIYA_HD_STUDIO.md).


## Offline Replies and Arcade Career
- The offline Reply Vault composes Roman Urdu answers from local phrase banks across general, funny, emotional, study, tech, gaming and Islamic topics. It supports short, detailed and long modes and computes more than 3 million possible combinations; this is prepared text, not a downloadable local AI model or a source of live facts.
- Offline image requests return a transparent text brief instead of pretending an image was generated. Current news, prices, rules, schedules and religious-source verification still require an internet connection and reliable sources.
- Arcade Career stores XP, ranks, daily missions, badges, scores and streak progress in the current browser/device. No account or network sync is used.


## Emmo Arcade v3 — Mobile Game Packs
- Snake has 30 procedural stage configurations, four themed worlds, four colour skins, survival/food missions, bonus fruit, combo scoring and lives.
- Tic-Tac-Toe includes Easy / Medium / Expert play, local two-player, single / Best of 3 / Best of 5 matches, win streaks and badges.
- Ball Bounce has 20 configured levels, armored bricks, moving rails and five locally generated power-ups.
- Mobile play uses a one-game-at-a-time selector, large touch controls, full-screen mode, swipe/drag and auto-pause when the app is backgrounded.
- Sound effects are synthesised locally with Web Audio; optional vibration uses device haptics. No remote audio or image files are required.
- Separate local data packs: Snake 5,311 bytes, Tic-Tac-Toe 1,246 bytes, Ball Bounce 6,142 bytes. Each is below the 2 MB per-game budget. The 2 MB figure is a ceiling, not an instruction to waste mobile data.
- Game settings, badges and records are stored locally in the current browser/device.

## Mobile fullscreen arcade and original 3D models
- Games open in a viewport-filling play layer. Native Fullscreen is attempted where available, with an iOS CSS viewport fallback.
- Canvas/board and controls temporarily move into the play layer and return to their original cards on close.
- Controls stay in a bottom dock with mobile safe-area padding. Snake uses captured pointer swipes; Ball supports captured pointer drag and press-and-hold controls.
- A local game-guide file provides objectives, controls, strategies, stages and researched free asset-source references for all three games.
- Guriya now uses a real-GLB gallery of five fully dressed CC0 static models. Rotate and zoom are supported; no rigged animation or live clothing try-on is claimed.
- See docs/ARCADE_AND_MODEL_SOURCES.md for licences and sources.

## Hidden Treasures mini-game

Emmo now includes an original, offline-friendly hidden-object Canvas game with five scenes, object lists, hint rings, a timer, points and a locally saved best score. It is original game code and does not bundle third-party scene artwork. Research references: [Whimsy Hollow](https://github.com/sonnymay/whimsy-hollow) (MIT game project, 59 hand-painted scenes; use its license notices if any code/assets are later incorporated) and [HumanForge](https://github.com/abdulrehman043/humanforge) (MIT code; CC0 human assets, separate 2D Forge2D avatar system). HiddenIndexEngine was not imported because its current code license is PolyForm Noncommercial and its asset catalogue is CC BY-NC.

## Deploy to Render (GitHub-connected Node web service)

The repository includes `render.yaml` and `server.mjs`. Render runs the same `public/` frontend and the existing Gemini handlers from `netlify/functions/`; this avoids maintaining a second copy of the AI provider logic.

1. Sign in to Render and choose **New → Blueprint**.
2. Connect GitHub account if prompted, then select `ivert083-ship-it/emmo` and branch `main`.
3. Render reads `render.yaml`. Confirm the service name is `emmo-family-world`, runtime is Node, build command is `npm install --omit=dev && npm run check && npm test`, and start command is `npm start`.
4. Before or after the first deploy, open the Render service **Environment** page and add:
   - `GEMINI_API_KEY` — a newly rotated Google AI Studio key.
   - `GEMINI_API_KEY_BACKUP` — optional second project key.
   Keep both values in Render Environment only. Never commit them to GitHub or put them in browser code.
5. Save changes and trigger **Manual Deploy → Deploy latest commit** if needed. Automatic deploys are enabled for later pushes to `main`.
6. Open the generated `onrender.com` URL. Check `/healthz` for server health and `/api/health` for safe Gemini configuration status. Test chat and image generation from the app.

### Render routes and runtime

- `GET /healthz` — Render health-check endpoint; no secrets returned.
- `GET /api/health` — safe Gemini status and model names.
- `POST /api/chat` — existing Gemini chat handler.
- `POST /api/image` — existing Gemini image handler.
- Other paths serve the matching file from `public/`; path traversal outside that directory is rejected.
- API requests are not cached. The Node adapter applies per-IP in-memory limits of 20 chat and 5 image requests per minute, and a 5.9 MB request-body ceiling.
- Node 20+ is required; the Render Blueprint uses the platform-provided `PORT` and binds to `0.0.0.0`.

Render's free web services may sleep after inactivity and take time to wake up. In-memory rate limits reset when the service restarts and are per instance, not a global billing cap. Configure a persistent database/authentication or stronger global quota before sharing the AI publicly at scale.

Netlify deployment remains supported independently through `netlify.toml`; the Render adapter does not remove or replace the Netlify Functions.


## Islamic companion, painting studio and open-source games

- **Islamic Companion:** generates up to 200,000 phrase-combination personal dua wordings. These are explicitly labelled as personal wording, not Qur'an or Hadith. The original Duaen section remains the place for separately referenced Qur'anic duas.
- **Offline Painting Studio:** a lightweight pointer/touch canvas with brush colour and size, eraser, undo, clear and PNG export. Drawings stay in the browser. For advanced layers and effects, the UI links to the upstream miniPaint project; that hosted editor needs an internet connection and is not vendored into this repository.
- **2048:** original MIT-licensed source from `gabrielecirulli/2048` is bundled under `public/free-games/2048/`. Its original MIT notice is preserved in `LICENSE.txt`; storage keys are namespaced for EMMO and the game files are included in the PWA shell cache.
- **Conversation style:** the chat system prompt mirrors the user's language and conversational rhythm, varies phrasing, and offers automatic, detailed and long response depth. Live AI still requires a working backend and configured Gemini API key.

Third-party source links and licences: [2048 (MIT)](https://github.com/gabrielecirulli/2048), [miniPaint (MIT)](https://github.com/viliusle/miniPaint), [Phaser (MIT)](https://github.com/phaserjs/phaser).


## Islamic Companion, Painting Studio and Open Games

- **Islamic Companion:** the local personal-dua composer has 200,000 combinations (20 openings × 20 needs × 25 focus topics × 20 endings). It now adds a longer supportive paragraph to each generated personal dua. Generated wording is clearly labelled as personal wording and is not presented as Qur'an or Hadith text; verified Qur'anic duas remain in the separate Duaen section.
- **Painting Studio:** bundles [Paint Engine](https://github.com/alexandrewillame/paint-engine) v1.0.2 locally under `public/assets/vendor/`. It is MIT licensed; the original license is retained in `public/assets/vendor/PAINT-ENGINE-LICENSE.txt`. Drawing, undo, splatter and PNG export work locally without sending artwork to a server.
- **Open-source games:** the 2048 game is bundled locally under `public/free-games/2048/` with its MIT license. EMMO's own offline Arcade also includes Snake, Tic-Tac-Toe, Ball Bounce, Memory Garden and Hidden Treasures. The app's service worker caches the game files for offline play.


## HD Arcade Collection

EMMO now includes four original, self-contained HD canvas games in `public/assets/hd-arcade.js`:

- **Neon Breakout** — paddle-and-brick arcade game with glow effects, levels and lives.
- **Star Defender** — touch-steered space shooter with waves, particles and score progression.
- **Neon Rush** — lane-based endless traffic dodger with collectible coins and increasing speed.
- **Bubble Pop** — timed reflex game with combos and local best scores.

The HD arcade is built in-house with Canvas 2D; it does not require a game CDN, account, API key or third-party game assets. It includes responsive high-DPI rendering (capped at 2× for mobile performance), touch and keyboard controls, pause/resume, restart, sound preference, reduced background activity when the tab is hidden, and device-local best scores. The app service worker caches the module for offline play. Difficulty and sound preferences are saved locally.

## Story World and Relax Arcade

- **Udaas Dil:** 1,000 locally generated emotional story variations across themes such as sister separation, family, friendship, grief, sacrifice and healing.
- **Kahani Ghar:** 10,000 original cinematic-style story variations across romance, family drama, mystery, adventure, fantasy, thriller and friendship.
- Stories are assembled from original narrative modules into eight chapters with four paragraphs per chapter. These are generated variations, not 11,000 separately hand-authored novels or adaptations of copyrighted books and films.
- **Relax Arcade:** twelve additional offline mini-games, including Zen Doodle, Star Catcher, Color Match, Lights Out, Sliding Tiles, Rock Paper Scissors, Whack-a-Mole, Simon Memory, 2048 Calm, Breathing Garden and Number Garden.
- **AI Settings:** accessible from the header and mobile sidebar. Text and image model choices, backend health status and secure server-side key configuration are shown in one place.
- **PWA integrity checks:** CI parses the service worker, verifies every precache path and checks local script references and install manifest settings. API routes are intentionally excluded from offline caching.

- The Guriya mobile 3D stage uses responsive dynamic viewport sizing and touch-friendly camera, playback and import controls. Static preview models are explicitly labelled; they are not falsely presented as rigged.


## Brain & Reflex Challenge
- Four original offline mini-games: Math Sprint, Word Scramble, Reflex Lab and Pattern Memory.
- Daily mission rotates locally by date; scores, play counts and best records stay in the current browser/device.
- Touch-first controls, keyboard-friendly word entry, accessible status feedback and reduced-motion support.
- No external game engine, remote asset, account, ad network or API request is needed for these games.


## Articulated Guriya Fashion Studio
- The editable full-body fashion avatar now has separate arm, sleeve, leg, trouser-leg and shoe motion groups.
- Independent left/right arm and leg sliders; pose presets include Walk, Twirl, Dance, Wave and Arms-up.
- Pakistani outfits remain wearable on this articulated SVG avatar, with saved looks, colours, dupatta, embroidery and accessories.
- The separate Grab3D GLB model uses its embedded Walk/Run clips. The static Mint GLBs remain static. True skinned 3D clothing fitting is still a future asset/rigging task and is not claimed as complete.


## Mobile and touch support
- A dependency-free mobile input layer adapts hit targets and pressed feedback for coarse pointers, keeps navigation swipe-scrollable, and preserves keyboard focus visibility.
- Canvas games use Pointer Events with pointer capture/cancel handling; Relax Arcade 2048 supports swipe with touch, mouse or pen.
- Touch support research references: [Hammer.js](https://github.com/hammerjs/hammer.js), [Interact.js](https://github.com/taye/interact.js), [Swiper](https://github.com/nolimits4web/swiper), and [nubs](https://github.com/benev-gg/nubs). No third-party runtime dependency was added for these improvements.


## Fullscreen mobile gameplay
- Shared native fullscreen/orientation manager with browser fallback, safe exit and mobile landscape-lock request.
- Fullscreen controls across core arcade, HD Arcade, Relax Arcade, Brain & Reflex Challenge and standalone 2048.
- Pointer-capture cleanup for held touch controls; short-landscape layouts and safe-area padding.
