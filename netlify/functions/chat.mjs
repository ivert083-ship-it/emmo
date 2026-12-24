import { jsonResponse, readJson, methodGuard, errorResponse } from "./_shared/http.mjs";
import { generateChat, streamGeminiChat } from "./_shared/gemini.mjs";
import { generateCloudflareChat, streamCloudflareChat } from "./_shared/cloudflare.mjs";
import { enforceAiRequest } from "./_shared/rate-limit.mjs";

function chatEventStream(body) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const emit = event => {
        try { controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)); }
        catch { /* Client disconnected; stop sending provider tokens. */ }
      };
      const run = async () => {
        const deadline = Date.now() + 20_000;
        try {
          const result = await streamGeminiChat(body, emit, {
            deadline: deadline - 4_000,
            attemptTimeoutMs: 2_000,
            catalogTimeoutMs: 1_200
          });
          emit({ type: "done", provider: "gemini" });
          console.info("Chat stream completed through Gemini.");
          return result;
        } catch (geminiError) {
          console.warn("Gemini chat stream exhausted; switching to Cloudflare:", String(geminiError?.message || geminiError).slice(0, 240));
          emit({ type: "reset" });
        }

        try {
          const result = await streamCloudflareChat({
            message: body.message,
            systemInstruction: body.systemInstruction,
            history: body.history,
            timeoutMs: 3_500,
            deadline
          }, emit);
          emit({ type: "done", provider: "cloudflare" });
          console.info("Chat stream completed through Cloudflare.");
          return result;
        } catch (cloudflareError) {
          console.error("All live chat streams failed; Offline Reply Vault will answer:", String(cloudflareError?.message || cloudflareError).slice(0, 240));
          emit({ type: "reset" });
          emit({ type: "offline" });
        }
      };
      run().catch(error => {
        console.error("Chat stream wrapper failed:", String(error?.message || error).slice(0, 240));
        emit({ type: "reset" });
        emit({ type: "offline" });
      }).finally(() => controller.close());
    }
  });
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export default async function chatHandler(request) {
  try {
    methodGuard(request, "POST");
    await enforceAiRequest(request, "chat");
    const body = await readJson(request);
    if (body.stream === true) return chatEventStream(body);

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
        timeoutMs: 3_500,
        deadline
      });
      return jsonResponse(200, result);
    } catch (cloudflareError) {
      console.error("All live chat providers failed; client Offline Reply Vault will answer:", String(cloudflareError?.message || cloudflareError).slice(0, 240));
      return jsonResponse(200, { offline: true });
    }
  } catch (error) {
    console.error("Chat request rejected before provider fallback:", String(error?.message || error).slice(0, 240));
    return errorResponse(error);
  }
}

export const config = { path: "/api/chat", method: "POST" };
