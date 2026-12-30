import { createHash, timingSafeEqual } from "node:crypto";
import { HttpError } from "./http.mjs";
import { consumeEventStream } from "./sse.mjs";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const API_REVISION = "v1beta";
const INTERACTIONS_URL = BASE + "/interactions";
const CACHE_TTL = 10 * 60 * 1000;
const REQUEST_TIMEOUT = 8_000;
const IMAGE_REQUEST_TIMEOUT = 10_000;
const DIAGNOSTIC_TIMEOUT = 8_000;
const DIAGNOSTIC_IMAGE_TIMEOUT = 10_000;
const MODEL_CACHE = new Map();
const GEMINI_MODEL_COOLDOWN = new Map();
const GEMINI_QUOTA_COOLDOWN_MS = 60_000;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const TEXT_PREFERENCE = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"];
const IMAGE_PREFERENCE = ["gemini-nano-banana-3"];
export const DEFAULT_TEXT_MODEL = TEXT_PREFERENCE[0];
export const DEFAULT_IMAGE_MODEL = IMAGE_PREFERENCE[0];

function apiKeyEntries() {
  const values = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_BACKUP,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4
  ];
  const entries = values.map((value, index) => ({ key: cleanEnvKey(value), index })).filter(item => item.key);
  const listed = String(process.env.GEMINI_API_KEYS || "").split(",").map(cleanEnvKey).filter(Boolean);
  for (let i = 0; i < listed.length; i += 1) entries.push({ key: listed[i], index: i + 4 });
  const seen = new Set();
  return entries.filter(item => {
    if (seen.has(item.key)) return false;
    seen.add(item.key);
    return true;
  });
}

function apiKeys() {
  return apiKeyEntries().map(item => item.key);
}

function cleanEnvKey(value) {
  let key = String(value || "").trim();
  if (key.length >= 2 && ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'")))) {
    key = key.slice(1, -1).trim();
  }
  return key;
}

function keyLabel(index) {
  return index === 0 ? "primary" : index === 1 ? "backup" : `key${index + 1}`;
}

function keyFingerprint(key) {
  return createHash("sha256").update(key).digest("hex");
}

function geminiCooldownKey(key, modelId) {
  return `${keyFingerprint(key)}:${modelId}`;
}

function isGeminiModelCoolingDown(key, modelId) {
  const expiresAt = GEMINI_MODEL_COOLDOWN.get(geminiCooldownKey(key, modelId)) || 0;
  if (expiresAt <= Date.now()) {
    GEMINI_MODEL_COOLDOWN.delete(geminiCooldownKey(key, modelId));
    return false;
  }
  return true;
}

function rememberGeminiQuota(key, modelId, error) {
  const status = error?.details?.providerStatus || error?.status || 0;
  if (status === 429 || /quota|resource.?exhausted|rate.?limit/i.test(String(error?.message || ""))) {
    GEMINI_MODEL_COOLDOWN.set(geminiCooldownKey(key, modelId), Date.now() + GEMINI_QUOTA_COOLDOWN_MS);
    console.warn(`Gemini quota cooldown key model=${modelId} seconds=60`);
  }
}

function keySummary(key, index) {
  // Keep key material entirely server-side, including even a short suffix.
  return { label: keyLabel(index), present: Boolean(key) };
}

function sanitize(value, keys = []) {
  let text = String(value || "Unknown provider error");
  for (const key of keys) if (key) text = text.split(key).join("[redacted]");
  text = text.replace(/([?&](?:key|api_key)=)[^&\s]+/gi, "$1[redacted]");
  text = text.replace(/AIza[\w-]{20,}/g, "[redacted]");
  return text.replace(/[\r\n\t]+/g, " ").slice(0, 240);
}

function classify(status, message = "") {
  const lower = String(message).toLowerCase();
  if (status === 429 || /quota|resource_exhausted|rate.?limit/i.test(lower)) return "quota_reached";
  if (status === 404 || /model.+(not found|not available|does not exist|not supported|does not support)|(?:interactions|api).+(?:does not support|not support).+model/i.test(lower)) return "model_unavailable";
  if (status === 401 || status === 403 || /api.?key.+(not valid|invalid|expired)|invalid api.?key|key is invalid/i.test(lower)) return "key_rejected";
  if (status === 408 || /timeout|timed out|abort/i.test(lower)) return "timed_out";
  if (status === 503 && /not configured/i.test(lower)) return "not_configured";
  if (status === 0 || /fetch failed|network|offline|enotfound|econnreset/i.test(lower)) return "network_offline";
  return "provider_error";
}

function providerError(status, message, keys = []) {
  const safe = sanitize(message, keys);
  return new HttpError(status >= 400 && status <= 599 ? status : 502, safe, {
    category: classify(status, safe),
    providerStatus: status
  });
}

function safeText(value, max, label) {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `${label} is required.`);
  if (value.length > max) throw new HttpError(413, `${label} is too long.`);
  return value.trim();
}

function cleanImage(image) {
  if (!image) return null;
  const mimeType = String(image.mimeType || "").toLowerCase();
  const base64 = String(image.base64 || "").replace(/\s/g, "");
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) throw new HttpError(400, "Image type must be JPG, PNG or WebP.");
  if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new HttpError(400, "Attached image data is invalid. Please upload it again.");
  }
  // 4.2 MB is the Vercel adapter body ceiling; leave room for JSON/base64 overhead.
  if (base64.length > 3_850_000) throw new HttpError(413, "Image is too large. Compress it below 2.8 MB before uploading.");
  return { type: "image", mime_type: mimeType, data: base64 };
}

async function fetchJson(url, key, options = {}) {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || REQUEST_TIMEOUT;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const response = await fetch(url, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      signal: controller.signal
    });
    const raw = await response.text();
    let data;
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      if (!response.ok) {
        throw providerError(response.status, raw || `Google Gemini returned HTTP ${response.status} with a non-JSON error body.`, [key]);
      }
      throw providerError(502, "Google returned malformed JSON.", [key]);
    }
    if (!response.ok) {
      const detail = data?.error?.message || data?.message || `Google Gemini returned HTTP ${response.status}.`;
      throw providerError(response.status, detail, [key]);
    }
    return { data, status: response.status, latencyMs: Date.now() - started };
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new HttpError(408, "Google Gemini request timed out. Please retry.", { category: "timed_out", providerStatus: 408 });
    }
    if (error instanceof TypeError) {
      throw new HttpError(503, "Could not reach Google Gemini. Check the server connection and retry.", { category: "network_offline", providerStatus: 0 });
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeModel(model) {
  const id = String(model?.baseModelId || model?.name || "").replace(/^models\//, "");
  return {
    id,
    name: String(model?.name || (id ? `models/${id}` : "")),
    displayName: String(model?.displayName || id),
    methods: Array.isArray(model?.supportedGenerationMethods) ? model.supportedGenerationMethods : [],
    description: String(model?.description || "")
  };
}

async function fetchModelCatalog(key, options = {}) {
  const cacheKey = keyFingerprint(key);
  const cached = MODEL_CACHE.get(cacheKey);
  if (!options.force && cached && Date.now() - cached.at < CACHE_TTL) return cached.models;

  const models = [];
  let pageToken = "";
  for (let page = 0; page < 4; page += 1) {
    const url = new URL(BASE + "/models");
    url.searchParams.set("pageSize", "100");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const result = await fetchJson(url.toString(), key, { timeoutMs: options.timeoutMs });
    for (const item of result.data?.models || []) {
      const model = normalizeModel(item);
      if (model.id) models.push(model);
    }
    pageToken = result.data?.nextPageToken || "";
    if (!pageToken) break;
  }
  MODEL_CACHE.set(cacheKey, { at: Date.now(), models });
  return models;
}

async function catalogsForKeys(keys, options = {}) {
  return Promise.all(keys.map(async (key, keyIndex) => {
    try {
      return { keyIndex, models: await fetchModelCatalog(key, options), error: null };
    } catch (error) {
      return { keyIndex, models: [], error };
    }
  }));
}

function rankModels(models, type, requested = "") {
  const preferred = type === "image" ? IMAGE_PREFERENCE : TEXT_PREFERENCE;
  const candidates = models.filter(model => type === "image"
    ? /image|nano-banana/i.test(model.id)
    : model.methods.includes("generateContent") && !/image|nano-banana/i.test(model.id));
  const unique = [...new Map(candidates.map(model => [model.id, model])).values()];
  return unique.sort((a, b) => {
    if (requested && (a.id === requested || b.id === requested)) return a.id === requested ? -1 : 1;
    const ai = preferred.indexOf(a.id), bi = preferred.indexOf(b.id);
    if (ai >= 0 || bi >= 0) return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    const score = model => {
      const id = model.id.toLowerCase();
      return (id.includes("flash") ? 0 : 20) + (id.includes("lite") ? 2 : 0) + (id.includes("preview") ? 10 : 0);
    };
    return score(a) - score(b) || a.id.localeCompare(b.id);
  });
}

function modelOrder(catalogs, type, requested = "") {
  const merged = new Map();
  for (const catalog of catalogs) {
    for (const model of catalog.models) {
      const previous = merged.get(model.id);
      merged.set(model.id, previous ? {
        ...previous,
        methods: [...new Set([...previous.methods, ...model.methods])],
        name: previous.name || model.name
      } : model);
    }
  }
  return rankModels([...merged.values()], type, requested);
}

function canFailoverKey(error) {
  const status = error?.details?.providerStatus || error?.status;
  return status === 401 || status === 403 || status === 429 || status >= 500;
}

function isModelMissing(error) {
  return error?.details?.category === "model_unavailable" || error?.status === 404;
}

function contentText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  return (data?.steps || [])
    .filter(step => step?.type === "model_output")
    .flatMap(step => step?.content || [])
    .filter(part => part?.type === "text" && typeof part?.text === "string")
    .map(part => part.text)
    .join("\n")
    .trim();
}

export function imageFromInteraction(data) {
  if (typeof data?.output_image?.data === "string" && data.output_image.data.length > 100) {
    return { data: data.output_image.data, mimeType: data.output_image.mime_type || data.output_image.mimeType || "image/png" };
  }
  for (const step of data?.steps || []) {
    if (step?.type !== "model_output") continue;
    for (const part of step?.content || []) {
      if (part?.type === "image" && typeof part.data === "string" && part.data.length > 100) {
        return { data: part.data, mimeType: part.mime_type || part.mimeType || "image/png" };
      }
    }
  }
  return null;
}

async function callInteraction(key, body, timeoutMs = REQUEST_TIMEOUT) {
  return fetchJson(INTERACTIONS_URL, key, {
    method: "POST",
    body: { ...body, store: false },
    timeoutMs
  });
}

async function executeWithFallback(type, bodyBuilder, options = {}) {
  const entries = apiKeyEntries().slice(0, 4);
  if (!entries.length) {
    throw new HttpError(503, "Gemini is not configured.", { category: "not_configured" });
  }

  const deadline = Number(options.deadline) || Date.now() + (options.totalTimeoutMs || (type === "image" ? 10_000 : 20_000));
  const catalogTimeoutMs = Math.max(1, Math.min(options.catalogTimeoutMs || 1_500, deadline - Date.now()));
  const catalogs = await catalogsForKeys(entries.map(item => item.key), { timeoutMs: catalogTimeoutMs });
  let lastError = null;

  // Required order: exhaust each configured Gemini key's model chain before moving to the next key.
  for (const catalog of catalogs) {
    const keyEntry = entries[catalog.keyIndex];
    const key = keyEntry.key;
    if (Date.now() >= deadline) break;

    if (catalog.error) {
      lastError = catalog.error;
      const status = catalog.error?.details?.providerStatus || catalog.error?.status || 0;
      console.warn(`Gemini ${type} models.list failed for key=${keyLabel(keyEntry.index)} status=${status}: ${sanitize(catalog.error.message, [key])}`);
      // Invalid/forbidden credentials are skipped; transient catalog failures move to the next key/provider.
      continue;
    }

    const preference = type === "image" ? IMAGE_PREFERENCE : TEXT_PREFERENCE;
    const models = preference
      .map(id => catalog.models.find(model => model.id === id))
      .filter(Boolean)
      .filter(model => type !== "text" || model.methods.includes("generateContent"));

    for (const model of models) {
      if (isGeminiModelCoolingDown(key, model.id)) {
        console.info(`Gemini ${type} skipped cooling model key=${keyLabel(keyEntry.index)} model=${model.id}`);
        continue;
      }
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) break;
      const timeoutMs = Math.max(1, Math.min(options.attemptTimeoutMs || options.timeoutMs || 8_000, 8_000, remainingMs));
      try {
        const response = await callInteraction(key, bodyBuilder(model), timeoutMs);
        const text = type === "text" ? contentText(response.data) : "";
        const image = type === "image" ? imageFromInteraction(response.data) : null;
        if ((type === "text" && !text) || (type === "image" && !image)) {
          throw new HttpError(502, `Gemini ${type} returned an empty result for ${model.id}.`, { category: "provider_error", providerStatus: 502 });
        }
        console.info(`Gemini ${type} succeeded: key=${keyLabel(keyEntry.index)} model=${model.id} latencyMs=${response.latencyMs}`);
        return { data: response.data, modelUsed: model.id, keyUsed: keyLabel(keyEntry.index), latencyMs: response.latencyMs };
      } catch (error) {
        lastError = error;
        const status = error?.details?.providerStatus || error?.status || 0;
        const isAuthFailure = status === 401 || status === 403 || error?.details?.category === "key_rejected";
        rememberGeminiQuota(key, model.id, error);
        console.warn(`Gemini ${type} fallback key=${keyLabel(keyEntry.index)} model=${model.id} status=${status}: ${sanitize(error.message, [key])}`);
        if (isAuthFailure) break; // skip this key completely
        // 404/model-not-found, quota, server errors, timeout and transient network failures
        // all move directly to the next listed model.
      }
    }
  }

  throw lastError || new HttpError(504, `Gemini ${type} fallback budget expired.`, { category: "timed_out", providerStatus: 504 });
}

function geminiDeltaText(event) {
  if (event?.event_type === "step.delta" || event?.type === "step.delta") {
    if (event?.delta?.type === "text" && typeof event.delta.text === "string") return event.delta.text;
    if (typeof event?.delta?.text === "string") return event.delta.text;
  }
  if (event?.event_type === "content.delta" && typeof event?.delta?.text === "string") return event.delta.text;
  return "";
}

async function callInteractionStream(key, body, timeoutMs, onText) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, timeoutMs));
  const started = Date.now();
  try {
    const response = await fetch(INTERACTIONS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ ...body, stream: true, store: false }),
      signal: controller.signal
    });
    let emitted = "";
    await consumeEventStream(response, async event => {
      const chunk = geminiDeltaText(event);
      if (chunk) {
        emitted += chunk;
        onText(chunk);
      }
    });
    return { text: emitted.trim(), latencyMs: Date.now() - started };
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new HttpError(408, "Google Gemini stream timed out.", { category: "timed_out", providerStatus: 408 });
    }
    if (error instanceof TypeError) {
      throw new HttpError(503, "Google Gemini stream network error.", { category: "network_offline", providerStatus: 0 });
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function streamGeminiChat(body, onEvent, options = {}) {
  const entries = apiKeyEntries().slice(0, 4);
  const deadline = Number(options.deadline) || Date.now() + 16_000;
  const catalogs = await catalogsForKeys(entries.map(item => item.key), {
    timeoutMs: Math.max(1, Math.min(options.catalogTimeoutMs || 1_200, deadline - Date.now()))
  });
  let lastError = null;
  for (const catalog of catalogs) {
    const entry = entries[catalog.keyIndex];
    if (Date.now() >= deadline) break;
    if (catalog.error) {
      lastError = catalog.error;
      console.warn(`Gemini stream models.list failed for key=${keyLabel(entry.index)}: ${sanitize(catalog.error.message, [entry.key])}`);
      continue;
    }
    for (const modelId of TEXT_PREFERENCE) {
      const model = catalog.models.find(item => item.id === modelId && item.methods.includes("generateContent"));
      if (!model || Date.now() >= deadline) continue;
      if (isGeminiModelCoolingDown(entry.key, model.id)) {
        console.info(`Gemini stream skipped cooling model key=${keyLabel(entry.index)} model=${model.id}`);
        continue;
      }
      let emitted = false;
      try {
        const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
        const contextualText = [
          ...history.map(item => `${item?.role === "model" ? "Assistant" : "User"}: ${String(item?.text || "").slice(0, 1_800)}`),
          String(body.message || "").slice(0, 7_000)
        ].filter(Boolean).join("\n\n");
        const input = [];
        const image = cleanImage(body.image);
        if (image) input.push({ type: "image", mime_type: image.mime_type, data: image.data });
        input.push({ type: "text", text: contextualText });
        const timeoutMs = Math.min(options.attemptTimeoutMs || 2_000, 8_000, deadline - Date.now());
        const result = await callInteractionStream(entry.key, {
          model: model.id,
          system_instruction: typeof body.systemInstruction === "string" ? body.systemInstruction.slice(0, 14_000) : "You are a helpful, accurate assistant.",
          input,
          generation_config: { max_output_tokens: 1800, temperature: 0.7 }
        }, timeoutMs, chunk => { emitted = true; onEvent({ type: "delta", text: chunk }); });
        if (!result.text) throw new HttpError(502, "Gemini stream returned no text.", { category: "provider_error", providerStatus: 502 });
        console.info(`Gemini stream succeeded: key=${keyLabel(entry.index)} model=${model.id} latencyMs=${result.latencyMs}`);
        return { text: result.text, modelUsed: model.id, keyUsed: keyLabel(entry.index) };
      } catch (error) {
        lastError = error;
        const status = error?.details?.providerStatus || error?.status || 0;
        rememberGeminiQuota(entry.key, model.id, error);
        console.warn(`Gemini stream fallback key=${keyLabel(entry.index)} model=${model.id} status=${status}: ${sanitize(error.message, [entry.key])}`);
        if (emitted) onEvent({ type: "reset" });
        if (status === 401 || status === 403 || error?.details?.category === "key_rejected") break;
      }
    }
  }
  throw lastError || new HttpError(504, "Gemini stream budget expired.", { category: "timed_out", providerStatus: 504 });
}

export async function translateGeminiImagePrompt(prompt, timeoutMs = 1_500) {
  const original = String(prompt || "").trim().slice(0, 1_800);
  if (!original) return "";
  try {
    const translated = await streamGeminiChat({
      message: original,
      history: [],
      systemInstruction: "Rewrite the user's image idea as one short, clear English image-generation prompt. Preserve only their intended subject and style. Do not add text, logos, extra people or new objects. Keep it age-appropriate, fully clothed, non-sexual, non-violent and family-safe. Output only the prompt."
    }, () => {}, {
      deadline: Date.now() + Math.max(1, timeoutMs),
      attemptTimeoutMs: Math.min(900, timeoutMs),
      catalogTimeoutMs: Math.min(450, timeoutMs)
    });
    const value = String(translated.text || "").replace(/^["'“”]+|["'“”]+$/g, "").trim();
    return value ? value.slice(0, 1_800) : original;
  } catch (error) {
    console.warn(`Gemini image prompt translation skipped: ${sanitize(error.message, apiKeys())}`);
    return original;
  }
}

export async function generateChat(body, options = {}) {
  const message = safeText(body.message, 7000, "Message");
  const systemInstruction = typeof body.systemInstruction === "string"
    ? body.systemInstruction.slice(0, 14_000)
    : "You are a helpful, accurate, general-purpose AI assistant.";
  const history = Array.isArray(body.history) ? body.history.slice(-6).map(entry => {
    const role = entry?.role === "model" ? "Assistant" : "User";
    const text = typeof entry?.text === "string" ? entry.text.slice(0, 2500) : "";
    return text ? `${role}: ${text}` : "";
  }).filter(Boolean) : [];
  const image = cleanImage(body.image);
  const contextualText = [
    ...(history.length ? [`Recent conversation context:\n${history.join("\n\n")}`] : []),
    message
  ].join("\n\n");
  const input = [];
  if (image) input.push({ type: "image", mime_type: image.mime_type, data: image.data });
  input.push({ type: "text", text: contextualText });

  const result = await executeWithFallback("text", model => ({
    model: model.id,
    system_instruction: systemInstruction,
    input,
    generation_config: { max_output_tokens: 4096, temperature: 0.7 }
  }), {
    deadline: options.deadline,
    attemptTimeoutMs: options.attemptTimeoutMs || 2_500,
    catalogTimeoutMs: options.catalogTimeoutMs || 1_200
  });
  const text = contentText(result.data);
  if (!text) {
    const reason = result.data?.errors?.[0]?.message || result.data?.status || "empty response";
    throw new HttpError(502, `Gemini returned no text (${reason}). Please retry or rephrase your message.`, { category: "provider_error" });
  }
  return { text, modelUsed: result.modelUsed, keyUsed: result.keyUsed };
}

export function geminiImageFreeQuotaEnabled() {
  return String(process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA || "").toLowerCase() === "true";
}

export async function generateImage(body, options = {}) {
  const prompt = safeText(body.prompt, 5000, "Image prompt");
  const image = cleanImage(body.image);
  const input = [];
  if (image) input.push({ type: "image", mime_type: image.mime_type, data: image.data });
  input.push({ type: "text", text: prompt });
  const result = await executeWithFallback("image", model => ({
    model: model.id,
    input,
    response_format: { type: "image" }
  }), {
    deadline: options.deadline || Date.now() + IMAGE_REQUEST_TIMEOUT,
    attemptTimeoutMs: Math.min(IMAGE_REQUEST_TIMEOUT, options.attemptTimeoutMs || IMAGE_REQUEST_TIMEOUT),
    catalogTimeoutMs: options.catalogTimeoutMs || 1_000
  });
  const generated = imageFromInteraction(result.data);
  if (!generated) {
    throw new HttpError(502, "Google accepted the image request but returned no image data. Try a different prompt or image model.", {
      category: "provider_error",
      finishReason: result.data?.errors?.[0]?.message || result.data?.status || "NO_IMAGE"
    });
  }
  return {
    image: generated,
    text: contentText(result.data),
    modelUsed: result.modelUsed,
    keyUsed: result.keyUsed
  };
}

export async function testGeminiConnection() {
  const result = await executeWithFallback("text", model => ({
    model: model.id,
    input: "Reply with exactly: EMMO AI connection OK",
    generation_config: { max_output_tokens: 24, temperature: 0 }
  }), { timeoutMs: DIAGNOSTIC_TIMEOUT });
  if (!contentText(result.data)) throw new HttpError(502, "Gemini test request returned no text.", { category: "provider_error" });
  return {
    ok: true, configured: true, provider: "Google Gemini", modelUsed: result.modelUsed,
    keyUsed: result.keyUsed, message: "A real Gemini text response was received."
  };
}

async function diagnoseOneKey(key, index) {
  const summary = keySummary(key, index);
  if (!key) return { ...summary, modelsList: { status: null, error: "Key is not configured." }, textModels: [], imageModels: [], textTest: { ok: false, status: null }, imageTest: { ok: false, status: null } };

  let models = [];
  let listStatus = null;
  let listError = null;
  try {
    models = await fetchModelCatalog(key, { force: true, timeoutMs: DIAGNOSTIC_TIMEOUT });
    listStatus = 200;
  } catch (error) {
    listStatus = error?.details?.providerStatus || error?.status || 0;
    listError = sanitize(error.message, [key]);
  }
  const textModels = rankModels(models, "text").map(model => model.id);
  const imageModels = rankModels(models, "image").map(model => model.id);
  const report = {
    ...summary,
    modelsList: { status: listStatus, error: listError },
    textModels,
    imageModels,
    textTest: { ok: false, status: null, latencyMs: null, model: textModels[0] || null, error: null },
    imageTest: { ok: false, status: null, latencyMs: null, model: imageModels[0] || null, error: null }
  };
  if (!listStatus || listStatus !== 200) return report;

  if (textModels[0]) {
    const model = models.find(item => item.id === textModels[0]);
    const started = Date.now();
    try {
      const response = await callInteractionStream(key, {
        model: model.id,
        system_instruction: "You are a diagnostics probe. Reply with exactly OK.",
        input: [{ type: "text", text: "Reply with the single word OK." }],
        // Avoid a too-small output cap that can suppress the model's first text delta.
        generation_config: { max_output_tokens: 128, temperature: 0.2 }
      }, DIAGNOSTIC_TIMEOUT, () => {});
      report.textTest = {
        ok: Boolean(response.text), status: 200,
        latencyMs: Date.now() - started, model: model.id,
        error: response.text ? null : "HTTP 200 stream completed without text."
      };
    } catch (error) {
      report.textTest = { ...report.textTest, status: error?.details?.providerStatus || error?.status || 0, latencyMs: Date.now() - started, error: sanitize(error.message, [key]) };
    }
  } else {
    report.textTest.error = "No model advertising generateContent was listed.";
  }

  if (!geminiImageFreeQuotaEnabled()) {
    report.imageTest.error = "Image test skipped: set EMMO_GEMINI_IMAGE_FREE_QUOTA=true only after confirming free quota.";
  } else if (imageModels[0]) {
    const model = models.find(item => item.id === imageModels[0]);
    const started = Date.now();
    try {
      const response = await callInteraction(key, {
        model: model.id,
        input: [{ type: "text", text: "Create a tiny simple blue circle on a plain white background." }],
        response_format: { type: "image" }
      }, DIAGNOSTIC_IMAGE_TIMEOUT);
      const generated = imageFromInteraction(response.data);
      report.imageTest = {
        ok: Boolean(generated), status: response.status, latencyMs: Date.now() - started,
        model: model.id, error: generated ? null : "HTTP 200 but no image data was returned."
      };
    } catch (error) {
      report.imageTest = { ...report.imageTest, status: error?.details?.providerStatus || error?.status || 0, latencyMs: Date.now() - started, error: sanitize(error.message, [key]) };
    }
  } else {
    report.imageTest.error = "No image-generation model was returned by models.list.";
  }
  return report;
}

export async function runGeminiDiagnostics() {
  const entries = apiKeyEntries();
  const slots = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_BACKUP,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4
  ].map(cleanEnvKey);
  const jobs = [
    ...slots.map((key, index) => ({ key, index })),
    ...entries.filter(item => item.index >= 4).map(item => ({ key: item.key, index: item.index }))
  ];
  const reports = await Promise.all(jobs.map(job => diagnoseOneKey(job.key, job.index)));
  const configured = reports.filter(item => item.present);
  const textWorks = configured.some(item => item.textTest.ok);
  const imageWorks = geminiImageFreeQuotaEnabled() && configured.some(item => item.imageTest.ok);
  const lastError = configured.length
    ? ([...configured].reverse().flatMap(item => [item.imageTest.error, item.textTest.error, item.modelsList.error]).find(Boolean) || null)
    : "No Gemini API keys configured.";
  return {
    checkedAt: new Date().toISOString(),
    cacheTtlSeconds: CACHE_TTL / 1000,
    keys: reports,
    summary: {
      keysPresent: configured.length,
      keysValid: configured.some(item => item.modelsList.status === 200),
      textModelsAvailable: configured.some(item => item.textModels.length > 0),
      imageModelsAvailable: configured.some(item => item.imageModels.length > 0),
      textWorks,
      imageWorks,
      lastError
    }
  };
}

export function authorizeDiagnostics(request) {
  const configuredSecret = String(process.env.AI_DIAGNOSTICS_SECRET || process.env.EMMO_FAMILY_PIN || "").trim();
  const supplied = String(request?.headers?.get?.("x-emmo-diagnostics-secret") || "").trim();
  if (!configuredSecret) return { ok: false, status: 503, message: "Deep diagnostics are disabled. Configure AI_DIAGNOSTICS_SECRET on the server." };
  const a = Buffer.from(configuredSecret);
  const b = Buffer.from(supplied);
  const equal = a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
  return equal ? { ok: true } : { ok: false, status: 403, message: "Diagnostics access denied. Check the diagnostics secret or family PIN." };
}

export function geminiHealth() {
  const keys = apiKeys();
  return {
    configured: keys.length > 0,
    availableKeys: keys.length,
    textModel: TEXT_PREFERENCE[0],
    imageModel: IMAGE_PREFERENCE[0],
    apiRevision: API_REVISION,
    deepDiagnostics: Boolean(process.env.AI_DIAGNOSTICS_SECRET || process.env.EMMO_FAMILY_PIN)
  };
}
