import { HttpError } from "./http.mjs";

const API_ROOT = "https://api.cloudflare.com/client/v4/accounts";
export const CLOUDFLARE_TEXT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const CLOUDFLARE_IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";

export function cloudflareAiConfigured() {
  return Boolean(process.env.CLOUDFLARE_API_TOKEN?.trim() && process.env.CLOUDFLARE_ACCOUNT_ID?.trim());
}

function credentials() {
  const token = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
  const accountId = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  if (!token || !accountId) throw new HttpError(503, "Backup AI is not ready yet.");
  return { token, accountId };
}

async function run(model, input, timeoutMs = 25000) {
  const { token, accountId } = credentials();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_ROOT}/${encodeURIComponent(accountId)}/ai/run/${model}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: controller.signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload?.success === false || payload?.errors?.length) {
      const error = new Error("Cloudflare AI request failed.");
      error.providerStatus = response.status || 502;
      throw error;
    }
    return payload?.result ?? payload;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeout = new Error("Cloudflare AI request timed out.");
      timeout.providerStatus = 408;
      throw timeout;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateCloudflareChat({ message, history = [], systemInstruction = "" }) {
  if (!cloudflareAiConfigured()) throw new HttpError(503, "Backup AI is not configured.");
  const transcript = [
    systemInstruction ? `Instructions: ${String(systemInstruction).slice(0, 5000)}` : "",
    ...history.slice(-8).map(item => `${item?.role === "model" ? "Assistant" : "User"}: ${String(item?.text || "").slice(0, 1200)}`),
    `User: ${String(message || "").slice(0, 7000)}`,
    "Assistant:"
  ].filter(Boolean).join("\n\n");
  const result = await run(CLOUDFLARE_TEXT_MODEL, { prompt: transcript, max_tokens: 2048, temperature: 0.65 });
  const text = typeof result?.response === "string" ? result.response.trim()
    : typeof result?.output_text === "string" ? result.output_text.trim() : "";
  if (!text) throw new HttpError(502, "Backup AI did not return a text reply.");
  return { text, modelUsed: CLOUDFLARE_TEXT_MODEL, keyUsed: "Cloudflare backup", provider: "cloudflare" };
}

export async function generateCloudflareImage({ prompt }) {
  if (!cloudflareAiConfigured()) throw new HttpError(503, "Backup AI is not configured.");
  const result = await run(CLOUDFLARE_IMAGE_MODEL, { prompt: String(prompt || "").slice(0, 2048), steps: 4 }, 55000);
  const data = result?.image || result?.data || result?.output_image?.data;
  if (typeof data !== "string" || data.length < 100) throw new HttpError(502, "Backup image model did not return an image.");
  return {
    image: { mimeType: "image/jpeg", data }, text: "",
    modelUsed: CLOUDFLARE_IMAGE_MODEL, keyUsed: "Cloudflare backup", provider: "cloudflare"
  };
}
