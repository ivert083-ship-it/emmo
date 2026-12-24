import { Buffer } from "node:buffer";

// Keep below Vercel's serverless request-body ceiling. Base64 images should
// be resized/compressed by the client before they are sent to this endpoint.
const MAX_REQUEST_BYTES = 4_200_000;
const TOO_LARGE = "Request is too large for this deployment. Reduce the attached image size and try again.";

function rejectLargeRequest(res) {
  res.statusCode = 413;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ error: true, message: TOO_LARGE }));
}

export async function runNetlifyHandler(req, res, handler) {
  try {
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers || {})) {
      if (value === undefined || ["connection", "content-length", "host", "transfer-encoding"].includes(name.toLowerCase())) continue;
      headers.set(name, Array.isArray(value) ? value.join(", ") : String(value));
    }

    const method = String(req.method || "GET").toUpperCase();
    let body;
    if (!["GET", "HEAD"].includes(method)) {
      if (req.body !== undefined) {
        const parsed = req.body;
        body = Buffer.from(Buffer.isBuffer(parsed) ? parsed : typeof parsed === "string" ? parsed : JSON.stringify(parsed));
      } else {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          size += part.length;
          if (size > MAX_REQUEST_BYTES) {
            rejectLargeRequest(res);
            return;
          }
          chunks.push(part);
        }
        const raw = Buffer.concat(chunks);
        if (raw.length) body = raw;
      }
      if (body?.length > MAX_REQUEST_BYTES) {
        rejectLargeRequest(res);
        return;
      }
    }

    const host = req.headers?.host || "localhost";
    const url = new URL(req.url || "/", `https://${host}`);
    const request = new Request(url, {
      method,
      headers,
      ...(body ? { body, duplex: "half" } : {})
    });
    const response = await handler(request);
    res.statusCode = response.status;
    for (const [name, value] of response.headers.entries()) {
      if (!["transfer-encoding", "content-length"].includes(name.toLowerCase())) res.setHeader(name, value);
    }
    if (method === "HEAD") {
      res.end();
      return;
    }

    // Pipe Web Response chunks as they arrive. Buffering arrayBuffer() here
    // prevented both Gemini Interactions and Workers AI SSE from reaching chat.
    if (response.body) {
      const reader = response.body.getReader();
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value?.length && !res.write(Buffer.from(value))) {
            await new Promise(resolve => res.once("drain", resolve));
          }
        }
      } finally {
        reader.releaseLock();
      }
      res.end();
      return;
    }
    res.end();
  } catch (error) {
    console.error("Vercel API adapter error:", error?.message || error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: true, message: "Server error. Please try again." }));
    } else {
      res.end();
    }
  }
}
