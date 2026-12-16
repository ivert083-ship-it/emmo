# Security checklist

- Never add real provider keys to HTML, JavaScript, CSS, Markdown, or Git commits.
- Revoke keys previously pasted into chats or public repositories; create replacement keys.
- Keep `GEMINI_API_KEY` and `GEMINI_API_KEY_BACKUP` only in Netlify's Environment Variables interface, with Functions scope.
- After changing secrets, trigger a new deploy.
- Watch Netlify Function logs and Google AI Studio usage/quota dashboards.
- The public app has no user authentication or persistent rate-limit database. Do not publish it broadly without considering abuse of your API quota; add authentication/rate limiting before production-scale public use.


Netlify Functions apply per-IP/domain throttles: chat 20 requests per minute and image generation 5 requests per minute. These are per-visitor controls, not a global spend cap. The public site should not be widely shared without authentication or an additional usage-control strategy. Incoming photo uploads are capped at 4 MB to stay within Netlify buffered function payload limits.
