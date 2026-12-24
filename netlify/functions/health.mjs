import { jsonResponse, methodGuard, errorResponse, HttpError } from "./_shared/http.mjs";
import { authorizeDiagnostics, geminiHealth, geminiImageFreeQuotaEnabled, runGeminiDiagnostics } from "./_shared/gemini.mjs";
import { cloudflareHealth } from "./_shared/cloudflare.mjs";
import { rateLimitHealth } from "./_shared/rate-limit.mjs";

export default async function healthHandler(request) {
  try {
    methodGuard(request, "GET");
    const url = new URL(request.url);
    if (url.searchParams.get("deep") === "1") {
      const access = authorizeDiagnostics(request);
      if (!access.ok) throw new HttpError(access.status, access.message, { category: "diagnostics_locked" });
      return jsonResponse(200, {
        ...geminiHealth(),
        geminiImageFreeQuotaEnabled: geminiImageFreeQuotaEnabled(),
        deep: await runGeminiDiagnostics(),
        cloudflare: cloudflareHealth(),
        rateLimit: rateLimitHealth()
      });
    }
    return jsonResponse(200, geminiHealth());
  } catch (error) {
    return errorResponse(error);
  }
}

export const config = { path: "/api/health", method: "GET" };
