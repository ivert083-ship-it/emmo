import { jsonResponse, readJson, methodGuard, errorResponse, HttpError } from "./_shared/http.mjs";
import { generateChat } from "./_shared/gemini.mjs";
import { enforceAiRequest } from "./_shared/rate-limit.mjs";

export default async function chatHandler(request) {
  try {
    methodGuard(request, "POST");
    await enforceAiRequest(request, "chat");
    const body = await readJson(request);
    const result = await generateChat(body);
    return jsonResponse(200, result);
  } catch (error) {
    return errorResponse(error);
  }
}

export const config = {
  path: "/api/chat",
  method: "POST",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
