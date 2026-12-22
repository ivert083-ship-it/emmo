import { HttpError } from "./http.mjs";
import { cloudflareAiConfigured, generateCloudflareChat, generateCloudflareImage, CLOUDFLARE_TEXT_MODEL, CLOUDFLARE_IMAGE_MODEL } from "./cloudflare-ai.mjs";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_REVISION = "2026-05-20";

export const DEFAULT_TEXT_MODEL = "gemini-3.1-flash-lite";
export const DEFAULT_IMAGE_MODEL = "gemini-nano-banana-3";

const TEXT_MODELS = new Set([
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash"
]);
const IMAGE_MODELS = new Set([
  "gemini-3.1-flash-lite-image",
  "gemini-3.1-flash-image",
  "gemini-nano-banana-3"
]);
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const RETRYABLE_WITH_BACKUP_KEY = new Set([400, 401, 403, 404, 408, 429, 500, 502, 503, 504]);

function getApiKeys() {
  const singles = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_BACKUP,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4
  ].map(value => (value || "").trim()).filter(Boolean);
  const listed = String(process.env.GEMINI_API_KEYS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);
  return [...new Set([...singles, ...listed])];
}

function keyLabel(index) {
  if (index === 0) return "primary";
  if (index === 1) return "backup";
  return `key${index + 1}`;
}

function safeString(value, maxLength, label) {
  if (typeof value !== "string") throw new HttpError(400, `${label} must be text.`);
  const clean = value.trim();
  if (!clean) throw new HttpError(400, `${label} is required.`);
  if (clean.length > maxLength) throw new HttpError(413, `${label} is too long.`);
  return clean;
}

function cleanImage(image) {
  if (!image) return null;
  const mimeType = String(image.mimeType || "").toLowerCase();
  const base64 = String(image.base64 || "").replace(/\s/g, "");
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    throw new HttpError(400, "Image type must be JPG, PNG or WebP.");
  }
  if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new HttpError(400, "Attached image data is invalid. Please re-upload it.");
  }
  // Keep provider requests within a conservative Netlify payload budget.
  if (base64.length > 5_650_000) {
    throw new HttpError(413, "Image is larger than the supported 4 MB upload limit.");
  }
  return { type: "image", mime_type: mimeType, data: base64 };
}

function statusMessage(status, detail) {
  const text = String(detail || "").slice(0, 500);
  if (status === 401) return "Google did not accept this Gemini API key. Create a fresh key in Google AI Studio and replace GEMINI_API_KEY in your hosting environment.";
  if (status === 403) return "Google blocked this key or project permissions. Unrestricted Gemini API keys stopped working on 19 June 2026. Create a fresh Google AI Studio key (Gemini API restricted by default), or restrict a Cloud Console key to the Generative Language API, then redeploy.";
  if (status === 404) return "The selected Gemini model is unavailable for this Google project. Try another model from the selector.";
  if (status === 429) return "This Google project has reached its quota or rate limit. The backup key was also tried (when configured). Check AI Studio usage and limits.";
  if (status >= 500) return "Google Gemini is temporarily unavailable. Please retry shortly.";
  return text || `Gemini returned HTTP ${status}.`;
}

async function callProvider(apiKey, body) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 54_000);
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
        "Api-Revision": API_REVISION
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const raw = await response.text();
    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { rawText: raw.slice(0, 500) }; }
    if (!response.ok) {
      const providerMessage = data?.error?.message || data?.message || data?.rawText;
      const err = new Error(statusMessage(response.status, providerMessage));
      err.providerStatus = response.status;
      err.providerMessage = String(providerMessage || "").slice(0, 500);
      throw err;
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = new Error("Google Gemini request timed out. Try again with a shorter prompt or smaller image.");
      timeoutError.providerStatus = 408;
      throw timeoutError;
    }
    if (error instanceof TypeError) {
      const networkError = new Error("Could not connect to Google Gemini. Check the serverless function logs and network status.");
      networkError.providerStatus = 503;
      throw networkError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function callWithKeyFallback(body) {
  const keys = getApiKeys();
  if (!keys.length) {
    throw new HttpError(503, "Gemini is not configured. Add GEMINI_API_KEY in your hosting provider's environment variables; optionally add GEMINI_API_KEY_BACKUP, GEMINI_API_KEY_3 and GEMINI_API_KEY_4 (or a comma-separated GEMINI_API_KEYS list) for extra Google AI Studio projects.");
  }
  let lastError;
  for (let index = 0; index < keys.length; index += 1) {
    try {
      return { data: await callProvider(keys[index], body), keyIndex: index };
    } catch (error) {
      lastError = error;
      const canTryBackup = index < keys.length - 1 && RETRYABLE_WITH_BACKUP_KEY.has(error.providerStatus);
      if (!canTryBackup) break;
      console.warn(`Gemini key ${keyLabel(index)} attempt failed with HTTP ${error.providerStatus}; trying the next configured key.`);
    }
  }
  const status = lastError?.providerStatus || 502;
  throw new HttpError(status >= 400 && status <= 599 ? status : 502, lastError?.message || "Gemini request failed.", {
    providerStatus: status,
    note: "No API key or raw credential is returned to the browser. Check serverless function logs for details."
  });
}

function outputBlocks(data) {
  const result = [];
  for (const step of data?.steps || []) {
    if (step?.type !== "model_output") continue;
    for (const item of step?.content || []) result.push(item);
  }
  return result;
}

export function extractText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  return outputBlocks(data)
    .filter(item => item?.type === "text" && typeof item.text === "string")
    .map(item => item.text)
    .join("\n")
    .trim();
}

function modelTextFallbacks(requested) {
  // Automatic model substitution is reserved for 404/model-unavailable errors;
  // quota errors try the second user-supplied Google project, not a pricier model.
  return [...new Set([requested, DEFAULT_TEXT_MODEL, "gemini-3.1-flash-lite"].filter(name => TEXT_MODELS.has(name)))];
}

function modelImageFallbacks(requested) {
  return [...new Set([requested, DEFAULT_IMAGE_MODEL, "gemini-3.1-flash-image", "gemini-3.1-flash-lite-image"].filter(name => IMAGE_MODELS.has(name)))];
}

async function runModelFallback(models, buildBody) {
  let lastError;
  for (let index = 0; index < models.length; index += 1) {
    try {
      const { data, keyIndex } = await callWithKeyFallback(buildBody(models[index]));
      return { data, modelUsed: models[index], keyIndex };
    } catch (error) {
      lastError = error;
      // Only a missing model should trigger model substitution. Quota / auth errors
      // are not retried against alternate models which might have different prices.
      if (error.status !== 404 || index === models.length - 1) break;
      console.warn(`Gemini model ${models[index]} was unavailable; trying the next configured model.`);
    }
  }
  throw lastError || new HttpError(502, "Gemini request failed.");
}

export async function generateChat(body) {
  const requestedModel = TEXT_MODELS.has(body.model) ? body.model : DEFAULT_TEXT_MODEL;
  const message = safeString(body.message, 7000, "Message");
  const systemInstruction = typeof body.systemInstruction === "string"
    ? body.systemInstruction.slice(0, 14_000)
    : "You are a helpful, accurate, general-purpose AI assistant.";
  const history = Array.isArray(body.history) ? body.history.slice(-10).map(entry => {
    const role = entry?.role === "model" ? "Assistant" : "User";
    const text = typeof entry?.text === "string" ? entry.text.slice(0, 2500) : "";
    return text ? `${role}: ${text}` : "";
  }).filter(Boolean) : [];
  const imageBlock = cleanImage(body.image);
  const input = [];
  if (history.length) input.push({ type: "text", text: `Recent conversation context:\n${history.join("\n\n")}` });
  if (imageBlock) input.push(imageBlock);
  input.push({ type: "text", text: message });

  const models = modelTextFallbacks(requestedModel);
  try {
    const result = await runModelFallback(models, model => ({
      model,
      system_instruction: systemInstruction,
      input,
      store: false,
      generation_config: { max_output_tokens: 4096, thinking_level: "low" }
    }));
    const text = extractText(result.data);
    if (!text) throw new HttpError(502, "Gemini returned no text output. Please retry the message.");
    return { text, modelUsed: result.modelUsed, keyUsed: keyLabel(result.keyIndex), provider: "gemini" };
  } catch (geminiError) {
    // The Cloudflare text model cannot inspect uploaded pictures; do not silently discard image context.
    if (!imageBlock && cloudflareAiConfigured()) {
      try { return await generateCloudflareChat({ message, history, systemInstruction }); }
      catch (backupError) { console.warn("Cloudflare text backup also failed."); }
    }
    throw geminiError;
  }
}

export async function generateImage(body) {
  const requestedModel = IMAGE_MODELS.has(body.model) ? body.model : DEFAULT_IMAGE_MODEL;
  const prompt = safeString(body.prompt, 5000, "Image prompt");
  const imageBlock = cleanImage(body.image);
  const input = [];
  if (imageBlock) input.push(imageBlock);
  input.push({ type: "text", text: prompt });

  const models = modelImageFallbacks(requestedModel);
  try {
    const result = await runModelFallback(models, model => ({ model, input, store: false }));
    const blocks = outputBlocks(result.data);
    const generated = (typeof result.data?.output_image?.data === "string" && result.data.output_image.data.length > 100)
      ? result.data.output_image
      : blocks.find(item => item?.type === "image" && typeof item.data === "string" && item.data.length > 100);
    if (!generated) throw new HttpError(502, "Gemini did not return an image.");
    const text = blocks.filter(item => item?.type === "text" && typeof item.text === "string").map(item => item.text).join("\n").trim();
    return {
      image: { mimeType: generated.mime_type || generated.mimeType || "image/png", data: generated.data },
      text, modelUsed: result.modelUsed, keyUsed: keyLabel(result.keyIndex), provider: "gemini"
    };
  } catch (geminiError) {
    // FLUX Schnell is a text-to-image fallback, not an image-editing model.
    if (!imageBlock && cloudflareAiConfigured()) {
      try { return await generateCloudflareImage({ prompt }); }
      catch (backupError) { console.warn("Cloudflare image backup also failed."); }
    }
    throw geminiError;
  }
}

export async function testGeminiConnection() {
  // Har text model ko order se try karo taake connection test sirf is liye fail na ho
  // ke ek model Google par temporarily down ho. Not-configured error foran rethrow.
  const testOrder = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", DEFAULT_TEXT_MODEL];
  const problems = [];
  for (const model of testOrder) {
    try {
      const result = await callWithKeyFallback({
        model,
        input: "Reply with exactly: EMMO AI connection OK",
        store: false,
        generation_config: { max_output_tokens: 24, thinking_level: "low" }
      });
      if (!extractText(result.data)) {
        problems.push(`${model}: Google ne test request par text nahi diya.`);
        continue;
      }
      return { ok: true, configured: true, provider: "Google Gemini", modelUsed: model,
        keyUsed: keyLabel(result.keyIndex), message: `Google Gemini se real API response receive ho gaya (model: ${model}).` };
    } catch (error) {
      if (error.status === 503 && /not configured/i.test(error.message) && !cloudflareAiConfigured()) throw error;
      problems.push(`${model}: ${error.message}`);
    }
  }
  if (cloudflareAiConfigured()) {
    try {
      const backup = await generateCloudflareChat({ message: "Reply with exactly: EMMO AI connection OK" });
      return { ok: true, configured: true, provider: "Cloudflare Workers AI", modelUsed: backup.modelUsed,
        keyUsed: "Cloudflare backup", message: "Backup AI is connected and responding." };
    } catch (_) {
      problems.push("Cloudflare backup: connection failed.");
    }
  }
  throw new HttpError(502, `Connection test har AI provider par fail hua. ${problems.join(" | ")}`);
}

export function geminiHealth() {
  const keys = getApiKeys();
  const backupConfigured = cloudflareAiConfigured();
  return {
    configured: keys.length > 0 || backupConfigured,
    geminiConfigured: keys.length > 0,
    availableKeys: keys.length,
    textModel: DEFAULT_TEXT_MODEL,
    imageModel: DEFAULT_IMAGE_MODEL,
    backupConfigured,
    backupTextModel: CLOUDFLARE_TEXT_MODEL,
    backupImageModel: CLOUDFLARE_IMAGE_MODEL,
    apiRevision: API_REVISION
  };
}
