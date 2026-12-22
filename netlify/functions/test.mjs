import { jsonResponse, methodGuard, errorResponse } from "./_shared/http.mjs";
import { testGeminiConnection } from "./_shared/gemini.mjs";
import { testCloudflareConnection, cloudflareHealth } from "./_shared/cloudflare.mjs";
export default async function testHandler(request) {
  try {
    methodGuard(request,"POST");
    const checks = { gemini: null, cloudflare: null };
    try { checks.gemini = await testGeminiConnection(); } catch (error) { checks.gemini = { ok: false, message: error.message }; }
    try { checks.cloudflare = await testCloudflareConnection(); } catch (error) { checks.cloudflare = { ok: false, configured: cloudflareHealth().configured, message: error.message, r2: cloudflareHealth().r2 }; }
    const ok = Boolean(checks.gemini?.ok || checks.cloudflare?.ok);
    return jsonResponse(ok ? 200 : 502, { ok, providers: checks, message: ok ? "At least one live AI provider is responding." : "Both AI providers failed their connection checks." });
  }
  catch(error) { return errorResponse(error); }
}
export const config={path:"/api/test",method:"POST",rateLimit:{windowLimit:5,windowSize:60,aggregateBy:["ip","domain"]}};
