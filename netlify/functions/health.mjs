import { jsonResponse, methodGuard, errorResponse } from "./_shared/http.mjs";
import { geminiHealth } from "./_shared/gemini.mjs";

export default async function healthHandler(request) {
  try {
    methodGuard(request, "GET");
    return jsonResponse(200, geminiHealth());
  } catch (error) {
    return errorResponse(error);
  }
}

export const config = { path: "/api/health", method: "GET" };
