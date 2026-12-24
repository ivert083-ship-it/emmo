import { createHash, createHmac, randomUUID } from "node:crypto";
import { HttpError } from "./http.mjs";
import { consumeEventStream } from "./sse.mjs";

const CF_API = "https://api.cloudflare.com/client/v4";
const DEFAULT_TEXT_MODEL = "@cf/zai-org/glm-4.7-flash";
const TEXT_FALLBACK_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";
const IMAGE_EDIT_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const MODEL_COOLDOWN = new Map();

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

async function cloudflareRun(model, input, timeoutMs = 8_000) {
  const { token, accountId } = config();
  if (!token || !accountId) throw new HttpError(503, "Cloudflare Workers AI credentials are missing.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, timeoutMs));
  const url = `${CF_API}/accounts/${encodeURIComponent(accountId)}/ai/run/${encodeURIComponent(model).replace(/%2F/gi, "/").replace(/%40/gi, "@")}`;
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const isMultipart = typeof FormData !== "undefined" && input instanceof FormData;
    if (!isMultipart) headers["Content-Type"] = "application/json";
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: isMultipart ? input : JSON.stringify(input),
      signal: controller.signal
    });
    const raw = await response.text();
    let data;
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { raw }; }
    if (!response.ok || data?.success === false) {
      const message = data?.errors?.map(x => x.message).filter(Boolean).join("; ") || data?.error?.message || `Cloudflare AI returned HTTP ${response.status}`;
      const error = new Error(message.slice(0, 500));
      error.providerStatus = response.status;
      error.status = response.status;
      throw error;
    }
    return data?.result ?? data;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeout = new HttpError(504, "Cloudflare Workers AI timed out.", { category: "timed_out", providerStatus: 504 });
      throw timeout;
    }
    if (error instanceof TypeError) {
      const network = new HttpError(503, "Could not connect to Cloudflare Workers AI.", { category: "network_offline", providerStatus: 0 });
      throw network;
    }
    throw error;
  } finally { clearTimeout(timer); }
}

export async function generateCloudflareChat({ message, systemInstruction, history = [], timeoutMs = 2_500, deadline }) {
  const historyItems = Array.isArray(history) ? history : [];
  const messages = [
    { role: "system", content: String(systemInstruction || "You are EMMO, a helpful and accurate assistant. Reply in the user's language and style. Be concise, warm and accurate; answer the latest request.").slice(0, 8_000) },
    ...historyItems.slice(-6).map(item => ({ role: item?.role === "model" || item?.role === "assistant" ? "assistant" : "user", content: String(item?.text || "").slice(0, 1_200) })).filter(item => item.content),
    { role: "user", content: String(message || "").slice(0, 7_000) }
  ];
  const endAt = Number(deadline) || Date.now() + Math.max(1, timeoutMs);
  let last;
  for (const model of [process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL, TEXT_FALLBACK_MODEL]) {
    if (Date.now() >= endAt) break;
    const cooldown = MODEL_COOLDOWN.get(model) || 0;
    if (cooldown > Date.now()) continue;
    try {
      const result = await cloudflareRun(model, {
        messages, max_tokens: 900, temperature: 0.68, top_p: 0.9
      }, Math.min(timeoutMs, endAt - Date.now()));
      const text = String(result?.response || result?.output_text || result?.choices?.[0]?.message?.content || "").trim();
      if (!text) throw new Error("Cloudflare returned an empty chat response.");
      console.info(`Cloudflare chat succeeded: model=${model}`);
      return { text, provider: "Cloudflare Workers AI", modelUsed: model };
    } catch (error) {
      last = error;
      const status = error.providerStatus || error.status || 0;
      console.warn(`Cloudflare chat fallback model=${model} status=${status}: ${String(error.message || error).slice(0, 180)}`);
      if (status === 429 || /quota|neurons|rate.?limit|out of capacity/i.test(String(error.message || ""))) {
        MODEL_COOLDOWN.set(model, Date.now() + 60_000);
      }
      if (status === 401 || status === 403) break;
    }
  }
  throw last || new HttpError(504, "Cloudflare chat fallback budget expired.");
}

function cloudflareDeltaText(event) {
  const choice = event?.choices?.[0];
  if (typeof choice?.delta?.content === "string") return choice.delta.content;
  if (typeof event?.response === "string") return event.response;
  if (typeof event?.delta?.content === "string") return event.delta.content;
  if (typeof event?.delta?.text === "string") return event.delta.text;
  return "";
}

export async function streamCloudflareChat({ message, systemInstruction, history = [], timeoutMs = 3_500, deadline }, onEvent) {
  const { token, accountId } = config();
  if (!token || !accountId) throw new HttpError(503, "Cloudflare Workers AI credentials are missing.");
  const messages = [
    { role: "system", content: String(systemInstruction || "You are EMMO, a helpful and accurate assistant. Reply in the user's language and style. Be concise, warm and accurate.").slice(0, 8_000) },
    ...(Array.isArray(history) ? history.slice(-6) : []).map(item => ({
      role: item?.role === "model" || item?.role === "assistant" ? "assistant" : "user",
      content: String(item?.text || "").slice(0, 1_200)
    })).filter(item => item.content),
    { role: "user", content: String(message || "").slice(0, 7_000) }
  ];
  const endAt = Number(deadline) || Date.now() + timeoutMs;
  let last;
  for (const model of [process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL, TEXT_FALLBACK_MODEL]) {
    if (Date.now() >= endAt) break;
    if ((MODEL_COOLDOWN.get(model) || 0) > Date.now()) continue;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(8_000, timeoutMs, endAt - Date.now()));
    let emitted = false;
    const started = Date.now();
    try {
      const url = `${CF_API}/accounts/${encodeURIComponent(accountId)}/ai/run/${encodeURIComponent(model).replace(/%2F/gi, "/").replace(/%40/gi, "@")}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messages, max_tokens: 900, temperature: 0.68, top_p: 0.9, stream: true }),
        signal: controller.signal
      });
      let text = "";
      await consumeEventStream(response, async event => {
        const chunk = cloudflareDeltaText(event);
        if (chunk) {
          emitted = true;
          text += chunk;
          onEvent({ type: "delta", text: chunk });
        }
      });
      if (!text.trim()) throw new Error("Cloudflare stream returned an empty response.");
      console.info(`Cloudflare stream succeeded: model=${model} latencyMs=${Date.now() - started}`);
      return { text: text.trim(), modelUsed: model };
    } catch (error) {
      last = error;
      const status = error.providerStatus || error.status || 0;
      console.warn(`Cloudflare stream fallback model=${model} status=${status}: ${String(error.message || error).slice(0, 180)}`);
      if (emitted) onEvent({ type: "reset" });
      if (status === 429 || /quota|neurons|rate.?limit|out of capacity/i.test(String(error.message || ""))) {
        MODEL_COOLDOWN.set(model, Date.now() + 60_000);
      }
      if (status === 401 || status === 403) break;
    } finally {
      clearTimeout(timer);
    }
  }
  throw last || new HttpError(504, "Cloudflare stream budget expired.");
}

export async function translateImagePrompt(prompt, timeoutMs = 1_800) {
  const original = String(prompt || "").trim().slice(0, 1_800);
  if (!original) return "A cheerful, family-friendly illustration.";
  try {
    const translated = await generateCloudflareChat({
      message: original,
      systemInstruction: "Rewrite the user's picture idea as one short, clear English image-generation prompt. Preserve the subject and intended style. Do not add new subjects, text, logos, or details. Keep it family-friendly, fully clothed, non-sexual and non-violent. Output only the prompt.",
      timeoutMs
    });
    const value = String(translated.text || "").replace(/^["'“”]+|["'“”]+$/g, "").trim();
    return value ? value.slice(0, 1_800) : original;
  } catch (error) {
    console.warn(`Image prompt translation skipped: ${String(error.message || error).slice(0, 160)}`);
    return original;
  }
}

function toBase64(value) {
  if (typeof value === "string") return value;
  if (value instanceof ArrayBuffer) return Buffer.from(value).toString("base64");
  if (ArrayBuffer.isView(value)) return Buffer.from(value.buffer, value.byteOffset, value.byteLength).toString("base64");
  return "";
}

export async function generateCloudflareImage({ prompt, image: sourceImage = null, timeoutMs = 8_000, deadline, onlyModel = false }) {
  const safePrompt = String(prompt || "").trim().slice(0, 2_048);
  if (!safePrompt) throw new HttpError(400, "An image prompt is required.");
  const endAt = Number(deadline) || Date.now() + Math.max(1, timeoutMs);
  const candidates = sourceImage ? [IMAGE_EDIT_MODEL] : onlyModel ? [IMAGE_MODEL] : [IMAGE_MODEL, IMAGE_EDIT_MODEL];
  let last;
  for (const model of candidates) {
    if (Date.now() >= endAt) break;
    if ((MODEL_COOLDOWN.get(model) || 0) > Date.now()) continue;
    try {
      let input;
      if (model === IMAGE_MODEL) {
        // FLUX.1 Schnell only accepts prompt and steps; Cloudflare documents a
        // default square 1024px output and a maximum of 8 steps.
        input = { prompt: safePrompt, steps: 4 };
      } else {
        // FLUX.2 Klein 4B requires multipart fields and supports image editing.
        const form = new FormData();
        form.append("prompt", safePrompt);
        form.append("width", "1024");
        form.append("height", "1024");
        if (sourceImage?.base64) {
          const bytes = Buffer.from(String(sourceImage.base64), "base64");
          const extension = sourceImage.mimeType === "image/png" ? "png" : sourceImage.mimeType === "image/webp" ? "webp" : "jpg";
          form.append("input_image_0", new Blob([bytes], { type: sourceImage.mimeType || "image/jpeg" }), `reference.${extension}`);
        }
        input = form;
      }
      const result = await cloudflareRun(model, input, Math.min(8_000, endAt - Date.now()));
      const base64 = toBase64(result?.image || result?.data || result);
      if (!base64 || base64.length < 100) throw new Error(`${model} returned no image bytes.`);
      const generated = { mimeType: "image/jpeg", data: base64 };
      console.info(`Cloudflare image succeeded: model=${model}`);
      return { image: generated, text: "", provider: "Cloudflare Workers AI", modelUsed: model };
    } catch (error) {
      last = error;
      const status = error.providerStatus || error.status || 0;
      console.warn(`Cloudflare image fallback model=${model} status=${status}: ${String(error.message || error).slice(0, 180)}`);
      if (status === 429 || /quota|neurons|rate.?limit|out of capacity/i.test(String(error.message || ""))) {
        MODEL_COOLDOWN.set(model, Date.now() + 60_000);
      }
      // FLUX.1 and FLUX.2 are separate model routes. Keep the configured
      // credential error visible to logs, but still attempt Klein 4B as the
      // specified next image provider/model before returning unavailable.
    }
  }
  throw last || new HttpError(504, "Cloudflare image fallback budget expired.");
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
  const result = await generateCloudflareChat({
    message: "Reply with exactly: EMMO CLOUDFLARE OK",
    systemInstruction: "Reply with exactly the requested text and nothing else."
  });
  return {
    configured: true, ok: Boolean(result?.text),
    provider: "Cloudflare Workers AI",
    model: result.modelUsed,
    r2: { configured: r2Configured, publicUrlConfigured: Boolean(c.publicUrl), bucketNameConfigured: Boolean(c.bucket) },
    message: "Cloudflare Workers AI ne live test response diya."
  };
}

export function cloudflareHealth() {
  const c = config();
  return {
    configured: Boolean(c.token && c.accountId),
    textModel: process.env.CLOUDFLARE_TEXT_MODEL || DEFAULT_TEXT_MODEL,
    textFallbackModel: TEXT_FALLBACK_MODEL,
    imageModel: IMAGE_MODEL,
    imageEditModel: IMAGE_EDIT_MODEL,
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
