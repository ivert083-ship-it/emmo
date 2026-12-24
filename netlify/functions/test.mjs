import { jsonResponse, methodGuard, errorResponse, HttpError } from "./_shared/http.mjs";
import { authorizeDiagnostics, runGeminiDiagnostics, geminiHealth, geminiImageFreeQuotaEnabled } from "./_shared/gemini.mjs";
import { cloudflareHealth } from "./_shared/cloudflare.mjs";
import { rateLimitHealth } from "./_shared/rate-limit.mjs";

export default async function testHandler(request) {
  try {
    methodGuard(request, "POST");
    const access = authorizeDiagnostics(request);
    if (!access.ok) throw new HttpError(access.status, access.message, { category: "diagnostics_locked" });
    return jsonResponse(200, {
      ok: true,
      gemini: geminiHealth(),
      geminiImageFreeQuotaEnabled: geminiImageFreeQuotaEnabled(),
      deep: await runGeminiDiagnostics(),
      cloudflare: cloudflareHealth(),
      rateLimit: rateLimitHealth()
    });
  } catch (error) {
    console.error("Protected AI diagnostics test failed:", String(error?.message || error).slice(0, 240));
    return errorResponse(error);
  }
}

export const config = { path: "/api/test", method: "POST", maxDuration: 60 };
