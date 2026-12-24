import { jsonResponse, readJson, methodGuard, errorResponse } from "./_shared/http.mjs";
import { generateChat } from "./_shared/gemini.mjs";
import { generateCloudflareChat } from "./_shared/cloudflare.mjs";
import { enforceAiRequest } from "./_shared/rate-limit.mjs";

export default async function chatHandler(request) {
  try {
    methodGuard(request, "POST");
    await enforceAiRequest(request, "chat");
    const body = await readJson(request);
    const deadline = Date.now() + 20_000;

    try {
      const result = await generateChat(body, {
        deadline: deadline - 4_000,
        attemptTimeoutMs: 2_000,
        catalogTimeoutMs: 1_200
      });
      return jsonResponse(200, result);
    } catch (geminiError) {
      console.warn("Gemini chat fallback exhausted; switching to Cloudflare Workers AI:", String(geminiError?.message || geminiError).slice(0, 240));
    }

    try {
      const result = await generateCloudflareChat({
        message: body.message,
        systemInstruction: body.systemInstruction,
        history: body.history,
        timeoutMs: 4_000,
        deadline
      });
      return jsonResponse(200, result);
    } catch (cloudflareError) {
      console.error("All live chat providers failed; client Offline Reply Vault will answer:", String(cloudflareError?.message || cloudflareError).slice(0, 240));
      return jsonResponse(200, { offline: true });
    }
  } catch (error) {
    // Validation, throttling and routing errors are logged privately. The chat UI
    // also replaces any non-2xx response with the local Reply Vault, never an error card.
    console.error("Chat request rejected before provider fallback:", String(error?.message || error).slice(0, 240));
    return errorResponse(error);
  }
}

export const config = { path: "/api/chat", method: "POST" };
