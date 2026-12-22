import { jsonResponse, methodGuard, errorResponse, HttpError } from "./_shared/http.mjs";
import { authorizeDiagnostics, runGeminiDiagnostics, testGeminiConnection } from "./_shared/gemini.mjs";

export default async function testHandler(request) {
  try {
    methodGuard(request, "POST");
    const url = new URL(request.url);
    if (url.searchParams.get("deep") === "1") {
      const access = authorizeDiagnostics(url);
      if (!access.ok) throw new HttpError(access.status, access.message, { category: "diagnostics_locked" });
      return jsonResponse(200, { ok: true, deep: await runGeminiDiagnostics() });
    }
    return jsonResponse(200, await testGeminiConnection());
  } catch (error) {
    return errorResponse(error);
  }
}

export const config = { path: "/api/test", method: "POST", rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] } };
