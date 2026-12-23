import { jsonResponse, readJson, methodGuard, errorResponse } from "./_shared/http.mjs";
import { generateImage } from "./_shared/gemini.mjs";
import { enforceAiRequest } from "./_shared/rate-limit.mjs";

export default async function imageHandler(request) {
  try {
    methodGuard(request, "POST");
    await enforceAiRequest(request, "image");
    const body = await readJson(request);
    const result = await generateImage(body);
    return jsonResponse(200, result);
  } catch (error) {
    return errorResponse(error);
  }
}

export const config = {
  path: "/api/image",
  method: "POST",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
