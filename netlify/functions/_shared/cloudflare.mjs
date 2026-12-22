import { createHash, createHmac, randomUUID } from "node:crypto";
import { HttpError } from "./http.mjs";

const CF_API = "https://api.cloudflare.com/client/v4";
const DEFAULT_TEXT_MODEL = "@cf/meta/llama-3.2-3b-instruct";
const TEXT_FALLBACK_MODEL = "@cf/meta/llama-3.2-1b-instruct";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";

function config() {
  return {
    token: (process.env.CLOUDFLARE_API_TOKEN || "").trim(),
    accountId: (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim(),
    endpoint: (process.env.R2_ENDPOINT || "").trim(),
    accessKey: (process.env.R2_ACCESS_KEY_ID || "").trim(),
    secretKey: (process.env.R2_SECRET_ACCESS_KEY || "").trim(),
    bucket: (process.env.R2_BUCKET_NAME || process.env.R2_BUCKET || "").trim(),
    publicUrl: (process.env.R2_PUBLIC_URL || "").trim().replace(/\/$/, "")
  };
}
const sha256 = value => createHash("sha256").update(value).digest("hex");
const hmac = (key, value, encoding) => createHmac("sha256", key).update(value).digest(encoding);

async function cloudflareRun(model, input, timeoutMs = 50_000) {
  const { token, accountId } = config();
  if (!token || !accountId) throw new HttpError(503, "Cloudflare Workers AI is not configured. Check CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in Vercel.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${CF_API}/accounts/${encodeURIComponent(accountId)}/ai/run/${encodeURIComponent(model).replace(/%2F/gi, "/").replace(/%40/gi, "@")}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: controller.signal
    });
    const raw = await response.text();
    let data;
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { raw }; }
    if (!response.ok || data?.success === false) {
      const message = data?.errors?.map(x => x.message).filter(Boolean).join("; ") || data?.error?.message || `Cloudflare AI returned HTTP ${response.status}`;
      const error = new Error(message.slice(0, 500));
      error.providerStatus = response.status;
      throw error;
    }
    return data?.result ?? data;
  } catch (error) {
    if (error.name === "AbortError") throw new HttpError(504, "Cloudflare Workers AI timed out. Please try again.");
    if (error instanceof TypeError) throw new HttpError(503, "Could not connect to Cloudflare Workers AI. Check the Vercel function logs.");
    throw error;
  } finally { clearTimeout(timer); }
}

export async function generateCloudflareChat({ message, systemInstruction, history = [] }) {
  const historyItems = Array.isArray(history) ? history : [];
  const messages = [
    { role: "system", content: String(systemInstruction || "You are EMMO, a helpful and accurate assistant. Reply in the user's language and style. Avoid repetitive templates; answer the exact request directly. If unsure, say so.").slice(0, 12000) },
    ...historyItems.slice(-8).map(item => ({ role: item?.role === "model" || item?.role === "assistant" ? "assistant" : "user", content: String(item?.text || "").slice(0, 1800) })).filter(item => item.content),
    { role: "user", content: String(message || "").slice(0, 7000) }
  ];
  let last;
  for (const model of [process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL, TEXT_FALLBACK_MODEL]) {
    try {
      const result = await cloudflareRun(model, { messages, max_tokens: 1800, temperature: 0.72, top_p: 0.92, repetition_penalty: 1.08, frequency_penalty: 0.25, presence_penalty: 0.15 });
      const text = String(result?.response || result?.output_text || result?.choices?.[0]?.message?.content || "").trim();
      if (!text) throw new Error("Cloudflare model returned an empty response.");
      return { text, provider: "Cloudflare Workers AI", modelUsed: model };
    } catch (error) { last = error; if ([400, 401, 403].includes(error.providerStatus || error.status)) break; }
  }
  throw new HttpError(last?.status || last?.providerStatus || 502, `Gemini and Cloudflare AI both failed. Cloudflare: ${String(last?.message || "unknown error").slice(0, 260)}`);
}

function toBase64(value) {
  if (typeof value === "string") return value;
  if (value instanceof ArrayBuffer) return Buffer.from(value).toString("base64");
  if (ArrayBuffer.isView(value)) return Buffer.from(value.buffer, value.byteOffset, value.byteLength).toString("base64");
  return "";
}

export async function generateCloudflareImage({ prompt }) {
  const result = await cloudflareRun(IMAGE_MODEL, { prompt: String(prompt || "").slice(0, 2048), steps: 4 });
  const base64 = toBase64(result?.image || result?.data || result);
  if (!base64 || base64.length < 100) throw new HttpError(502, "Cloudflare FLUX did not return a usable image.");
  const image = { mimeType: "image/jpeg", data: base64 };
  const storage = await storeImageInR2(image).catch(error => {
    console.warn("R2 image storage failed:", error?.message || error);
    return { saved: false, reason: String(error?.message || "R2 upload failed").slice(0, 180) };
  });
  return { image, text: "", provider: "Cloudflare Workers AI", modelUsed: IMAGE_MODEL, storage };
}

async function hmacBuffer(key, value) {
  return createHmac("sha256", key).update(value).digest();
}
export async function storeImageInR2(image) {
  const c = config();
  if (!c.endpoint || !c.accessKey || !c.secretKey || !c.bucket) {
    return { saved: false, reason: "R2 needs R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME." };
  }
  const endpoint = new URL(c.endpoint);
  if (endpoint.protocol !== "https:") throw new Error("R2_ENDPOINT must use HTTPS.");
  const bytes = Buffer.from(image.data, "base64");
  if (!bytes.length || bytes.length > 12 * 1024 * 1024) throw new Error("Generated image is empty or exceeds the 12 MB storage limit.");
  const mimeType = ["image/png", "image/webp", "image/jpeg"].includes(image.mimeType) ? image.mimeType : "image/jpeg";
  const extension = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const key = `generated/${new Date().toISOString().slice(0,10)}/${randomUUID()}.${extension}`;
  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  const canonicalUri = `${endpoint.pathname.replace(/\/$/, "")}/${encodeURIComponent(c.bucket)}/${encodedKey}`.replace(/^$/, "/");
  const url = new URL(endpoint.origin + canonicalUri);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0,8);
  const payloadHash = sha256(bytes);
  const headers = {
    "content-type": mimeType,
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate
  };
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalHeaders = `content-type:${mimeType}\nhost:${url.host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const canonicalRequest = ["PUT", url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${date}/auto/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const kDate = await hmacBuffer(Buffer.from("AWS4" + c.secretKey), date);
  const kRegion = await hmacBuffer(kDate, "auto");
  const kService = await hmacBuffer(kRegion, "s3");
  const kSigning = await hmacBuffer(kService, "aws4_request");
  const signature = hmac(kSigning, stringToSign, "hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${c.accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const response = await fetch(url, { method: "PUT", headers: { ...headers, Authorization: authorization }, body: bytes });
  if (!response.ok) throw new Error(`R2 returned HTTP ${response.status}`);
  return { saved: true, key, mimeType, ...(c.publicUrl ? { url: `${c.publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}` } : {}) };
}

export async function testCloudflareConnection() {
  const c = config();
  const configured = Boolean(c.token && c.accountId);
  const r2Configured = Boolean(c.endpoint && c.accessKey && c.secretKey && c.bucket);
  if (!configured) return { configured: false, ok: false, message: "Workers AI credentials missing." };
  const result = await cloudflareRun(process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL, {
    messages: [{ role: "user", content: "Reply with exactly: EMMO CLOUDFLARE OK" }],
    max_tokens: 24,
    temperature: 0
  }, 25_000);
  return {
    configured: true, ok: Boolean(result?.response),
    provider: "Cloudflare Workers AI",
    model: process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL,
    r2: { configured: r2Configured, publicUrlConfigured: Boolean(c.publicUrl), bucketNameConfigured: Boolean(c.bucket) },
    message: "Cloudflare Workers AI ne live test response diya."
  };
}

export function cloudflareHealth() {
  const c = config();
  return {
    configured: Boolean(c.token && c.accountId),
    textModel: process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL,
    imageModel: IMAGE_MODEL,
    r2: {
      configured: Boolean(c.endpoint && c.accessKey && c.secretKey && c.bucket),
      endpointConfigured: Boolean(c.endpoint),
      accessKeyConfigured: Boolean(c.accessKey),
      secretKeyConfigured: Boolean(c.secretKey),
      bucketNameConfigured: Boolean(c.bucket),
      publicUrlConfigured: Boolean(c.publicUrl)
    }
  };
}
