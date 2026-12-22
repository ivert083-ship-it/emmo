import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFile, stat } from "node:fs/promises";
import chatHandler from "./netlify/functions/chat.mjs";
import imageHandler from "./netlify/functions/image.mjs";
import healthHandler from "./netlify/functions/health.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 10000);
const MAX_BODY_BYTES = 5_900_000;
const WINDOW_MS = 60_000;
const limits = new Map();
const MIME = {
  ".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",
  ".mjs":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".webmanifest":"application/manifest+json",
  ".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",
  ".gif":"image/gif",".ico":"image/x-icon",".glb":"model/gltf-binary",".gltf":"model/gltf+json",
  ".mp4":"video/mp4",".webm":"video/webm",".woff2":"font/woff2",".txt":"text/plain; charset=utf-8"
};

export function resolvePublicPath(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath.split("?")[0]); } catch { return null; }
  if (decoded.includes("\\") || decoded.includes("\0")) return null;
  const relative = decoded.replace(/^\/+/, "") || "index.html";
  const resolved = path.resolve(PUBLIC_DIR, relative);
  return resolved === PUBLIC_DIR || resolved.startsWith(PUBLIC_DIR + path.sep) ? resolved : null;
}

export function isRateLimited(key, max, now = Date.now()) {
  const current = limits.get(key);
  if (!current || now - current.start >= WINDOW_MS) {
    limits.set(key, { start: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > max;
}

function securityHeaders(extra = {}) {
  return {
    "X-Content-Type-Options":"nosniff",
    "X-Frame-Options": extra["X-Frame-Options"] || "DENY",
    ...(extra["Content-Security-Policy"] ? {"Content-Security-Policy":extra["Content-Security-Policy"]} : {}),
    "Referrer-Policy":"strict-origin-when-cross-origin",
    "Permissions-Policy":"camera=(), microphone=(self), geolocation=()",
    "Cross-Origin-Opener-Policy":"same-origin",
    ...extra
  };
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, securityHeaders(headers));
  res.end(body);
}

async function handleApi(req, res, pathname) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  const max = pathname === "/api/image" ? 5 : pathname === "/api/chat" ? 20 : Infinity;
  if (Number.isFinite(max) && isRateLimited(pathname + ":" + ip, max)) {
    return send(res, 429, JSON.stringify({ error:true, message:"Too many requests. Please wait a minute and try again." }), {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Retry-After":"60"});
  }
  let raw = [];
  let size = 0;
  try {
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        return send(res, 413, JSON.stringify({error:true,message:"Request is too large. Reduce the attached image size."}), {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
      }
      raw.push(chunk);
    }
    const body = Buffer.concat(raw);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined && !["host","content-length","connection"].includes(key)) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
    }
    if (body.length && !headers.has("content-type")) headers.set("content-type","application/json");
    const request = new Request("http://render.local" + pathname, {
      method:req.method, headers, ...(body.length ? {body} : {})
    });
    const handler = pathname === "/api/chat" ? chatHandler : pathname === "/api/image" ? imageHandler : healthHandler;
    const response = await handler(request);
    const responseBody = Buffer.from(await response.arrayBuffer());
    const responseHeaders = Object.fromEntries(response.headers.entries());
    send(res,response.status,responseBody,responseHeaders);
  } catch (error) {
    console.error("API route failed:",error?.message || error);
    if (!res.headersSent) send(res,500,JSON.stringify({error:true,message:"Server error. Please try again."}),{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
  }
}

async function serveStatic(req,res,pathname) {
  const filePath = resolvePublicPath(pathname);
  if (!filePath) return send(res,403,"Forbidden");
  try {
    let target = filePath;
    let info = await stat(target);
    if (info.isDirectory()) {
      target = path.join(target,"index.html");
      info = await stat(target);
    }
    if (!info.isFile()) return send(res,404,"Not found");
    const data = await readFile(target);
    const ext = path.extname(target).toLowerCase();
    const cache = [".html",".webmanifest"].includes(ext) || path.basename(target) === "sw.js"
      ? "no-cache"
      : "public, max-age=3600";
    const frameHeaders = pathname === "/free-games" || pathname.startsWith("/free-games/")
      ? {"X-Frame-Options":"SAMEORIGIN","Content-Security-Policy":"frame-ancestors 'self'"}
      : {};
    send(res,200,req.method === "HEAD" ? "" : data,{"Content-Type":MIME[ext] || "application/octet-stream","Content-Length":String(data.length),"Cache-Control":cache,...frameHeaders});
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return send(res,404,"Not found");
    console.error("Static file error:",error?.message || error);
    send(res,500,"Server error");
  }
}

export function createServer() {
  return http.createServer(async (req,res) => {
    const pathname = new URL(req.url || "/", "http://localhost").pathname;
    if (pathname === "/healthz" && (req.method === "GET" || req.method === "HEAD")) {
      return send(res,200,JSON.stringify({ok:true,service:"emmo",runtime:"render-node"}),{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
    }
    if (["/api/chat","/api/image","/api/health"].includes(pathname)) {
      if (pathname === "/api/health" && req.method !== "GET") return send(res,405,JSON.stringify({error:true,message:"GET method required."}),{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Allow":"GET"});
      if (pathname !== "/api/health" && req.method !== "POST") return send(res,405,JSON.stringify({error:true,message:"POST method required."}),{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Allow":"POST"});
      return handleApi(req,res,pathname);
    }
    if (!["GET","HEAD"].includes(req.method)) return send(res,405,"Method not allowed",{"Allow":"GET, HEAD"});
    return serveStatic(req,res,pathname);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const server = createServer();
  server.listen(PORT,"0.0.0.0",() => console.log(`Emmo Render server listening on 0.0.0.0:${PORT}`));
  const shutdown = () => server.close(() => process.exit(0));
  process.on("SIGTERM",shutdown);
  process.on("SIGINT",shutdown);
}
