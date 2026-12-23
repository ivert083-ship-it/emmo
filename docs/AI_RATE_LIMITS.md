# Shared AI request protection

Every `/api/chat` and `/api/image` request passes through one shared limiter before the request body is parsed or sent to Gemini. The enforcement function is imported by the Netlify handlers; Vercel's `api/chat.mjs` and `api/image.mjs` adapters call those same handlers, and the Render `server.mjs` also delegates to them. There is no separate per-process production limiter.

## Production storage

Production requires both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. The URL must use HTTPS. Each request runs one atomic Redis Lua `EVAL` that checks and increments the per-IP hourly, per-IP daily, and global daily counters as one operation. IP addresses are SHA-256 hashed before being used in Redis key names.

If credentials are missing, the service is unreachable, or the response is invalid in production, the endpoint fails closed with HTTP 503. It never falls back to per-instance memory in production. In local development only, a process-local fallback makes the endpoints usable without Redis; that fallback is not shared between instances and is not a production control.

## Defaults

| Endpoint | Per IP / hour | Per IP / day | Global / day |
|---|---:|---:|---:|
| Chat | 20 | 150 | 1,500 |
| Image | 6 | 20 | 150 |

Override the values with `CHAT_IP_HOURLY_LIMIT`, `CHAT_IP_DAILY_LIMIT`, `CHAT_GLOBAL_DAILY_LIMIT`, `IMAGE_IP_HOURLY_LIMIT`, `IMAGE_IP_DAILY_LIMIT`, and `IMAGE_GLOBAL_DAILY_LIMIT`. Windows use UTC fixed hours and UTC calendar days. A rejected request returns HTTP 429, a safe user-facing message, a `Retry-After` response header, and a scope label. Storage failures in production return 503, not an unprotected request.

## Owner setup

1. Create an Upstash Redis database and copy its HTTPS REST URL and REST token.
2. Add the two values to Vercel, Netlify, and Render production environments wherever those services are deployed. Do not commit credentials or paste them into chat.
3. Set the optional limit overrides only when there is a deliberate usage policy.
4. Run `npm test`, then verify one valid AI request, one deliberate over-limit response (429 with Retry-After), and the fail-closed 503 behavior with a staging-only test configuration.
5. Rotate any credential that appears in a Gitleaks result; a clean scan does not replace provider-side credential rotation.
