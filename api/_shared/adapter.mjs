import { Buffer } from "node:buffer";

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
          if (size > 5_900_000) {
            res.statusCode = 413;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.setHeader("Cache-Control", "no-store");
            res.end(JSON.stringify({ error: true, message: "Request is too large. Reduce the attached image size." }));
            return;
          }
          chunks.push(part);
        }
        const raw = Buffer.concat(chunks);
        if (raw.length) body = raw;
      }
      if (body?.length > 5_900_000) {
        res.statusCode = 413;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(JSON.stringify({ error: true, message: "Request is too large. Reduce the attached image size." }));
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
    const payload = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Length", String(payload.length));
    res.end(method === "HEAD" ? undefined : payload);
  } catch (error) {
    console.error("Vercel API adapter error:", error?.message || error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: true, message: "Server error. Please try again." }));
    }
  }
}
