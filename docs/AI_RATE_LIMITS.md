# AI Request Protection

The `/api/chat` and `/api/image` handlers apply the same shared limiter before parsing or forwarding the request. The enforcement lives in `netlify/functions/_shared/rate-limit.mjs`, so Vercel's adapter, Netlify Functions and the Render Node server use the same logic.

## Production storage

Production requires both:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

The limiter sends one atomic Redis `EVAL` operation per AI request. It checks per-IP hourly, per-IP daily and global daily counters before incrementing any counter. IP values are SHA-256 hashed before becoming Redis key components.

If the shared store is missing or unavailable in production, the endpoint fails closed with HTTP 503. It does not silently fall back to per-instance memory limits.

In non-production environments without Upstash credentials, an in-process limiter is used for local development only. It is not suitable for production or multiple server instances.

## Default limits

| Endpoint | Per IP / hour | Per IP / day | Global / day |
|---|---:|---:|---:|
| Chat | 20 | 150 | 1,500 |
| Image | 6 | 20 | 150 |

All limits can be overridden using the variables in `.env.example`. Counters use UTC fixed-hour and UTC calendar-day windows.

Rate-limited requests return HTTP 429, an English message and a `Retry-After` header.

## Optional family PIN

When `FAMILY_PIN` is set, chat and image requests require the `x-family-pin` header. The client asks for the PIN when first required and stores it in browser local storage as `emmo-family-pin`. If a stored PIN is rejected, it is cleared and the user is prompted again.

Leave `FAMILY_PIN` empty to disable the gate.

## Owner setup

1. Create an Upstash Redis database.
2. Copy its HTTPS REST URL and standard REST token.
3. Add both values to Vercel Preview and Production environment variables.
4. Add both values to Netlify and Render if those deployments are used.
5. Redeploy each environment after changing variables.
6. Optionally set `FAMILY_PIN` and the custom limits.
7. Verify the AI endpoints return a normal response and that a deliberately exceeded limit returns 429 with `Retry-After`.

Never put the Upstash token or family PIN in source control, issue comments, screenshots or chat.

Reference: [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi) — command-body format and atomic Lua scripting support.


The Netlify function-level `config.rateLimit` declarations are intentionally omitted from `/api/chat` and `/api/image`: the shared Redis Lua limiter is the single source of truth for Netlify, Vercel and Render. The Vercel and Render adapters invoke these same Netlify handlers.
