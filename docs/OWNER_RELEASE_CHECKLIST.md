# Owner Release Checklist

Use this checklist before announcing a production release.

1. **Rotate exposed credentials.** Revoke any previously shared Google AI Studio keys and replace them in provider dashboards. Rotate Cloudflare/R2 credentials if they were exposed.
2. **Create shared rate-limit storage.** Create an Upstash Redis database and copy its REST URL and standard token. Never paste either value into chat or GitHub.
3. **Configure hosting environment variables.** Set Gemini keys, Cloudflare/R2 values and the two Upstash values in Vercel **Preview and Production**. Also configure Netlify/Render if those hosts are used.
4. **Set optional family protection.** If desired, set `FAMILY_PIN` in the same hosting environments. Leave it unset to disable the PIN prompt.
5. **Redeploy each host.** Redeploy Vercel Preview and Production, and trigger fresh Netlify/Render deploys after changing environment variables.
6. **Check the live service.** Open `/api/health`, then use AI Settings → Connection test when the diagnostics UI from PR #30 is merged. Confirm chat and image requests work without exposing credentials.
7. **Run the manual phone check.** On a real 390px-class phone, open every main section, test a game iframe, draw and export in Painting Studio, and open Guriya Studio. Repeat key screens with airplane mode enabled.
8. **Finish repository housekeeping.** Review `docs/BRANCH_TRIAGE.md`, run its branch-deletion command only after confirming the KEEP/PORT/REVIEW branches, and enable main branch protection with required CI and Playwright checks.

A release is GO only after the latest main commit has a READY production deployment and the required browser, offline and live-header checks have passed.
