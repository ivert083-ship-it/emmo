export class HttpError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export function jsonResponse(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cross-Origin-Resource-Policy": "same-origin",
      ...extraHeaders
    }
  });
}

export async function readJson(request, maxBytes = 5_900_000) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new HttpError(413, "Request is too large. Reduce the attached image size.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    throw new HttpError(413, "Request is too large. Reduce the attached image size.");
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

export function methodGuard(request, expected = "POST") {
  if (request.method !== expected) {
    throw new HttpError(405, `${expected} method required.`);
  }
}

export function errorResponse(error) {
  if (error instanceof HttpError) {
    const retryAfter = Number(error.details?.retryAfter || 0);
    return jsonResponse(error.status, { error: true, message: error.message, ...(error.details ? { details: error.details } : {}) }, retryAfter > 0 ? { "Retry-After": String(retryAfter) } : {});
  }
  console.error("Emmo Studio function error:", error?.message || error);
  return jsonResponse(500, { error: true, message: "Unexpected server error. Please try again." });
}
