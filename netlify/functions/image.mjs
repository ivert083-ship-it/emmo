import { jsonResponse, readJson, methodGuard, errorResponse } from "./_shared/http.mjs";
import { generateImage, geminiImageFreeQuotaEnabled, translateGeminiImagePrompt } from "./_shared/gemini.mjs";
import { generateCloudflareImage } from "./_shared/cloudflare.mjs";
import { enforceAiRequest } from "./_shared/rate-limit.mjs";

const UNSAFE_IMAGE_REQUEST = /(?:\b(?:porn(?:ographic)?|nsfw|nude|nudity|topless|sex(?:ual)?|erotic|fetish|lingerie|underwear|bikini|revealing|gore|graphic violence|mutilat(?:e|ion)|behead(?:ing)?|self.?harm)\b|\b(?:بے لباس|فحش|عریاں|ننگی|ننگا|بغیر کپڑوں کے)\b|(?:be.?libas|bila.?kapray|kapray.?utar|kapre.?utar|nangi|nanga|bina.?kapron))/i;

const INCOMPLETE_IMAGE_PROMPT = /^(?:(?:bna|bana|banao|bana[o]?\s*do|bana\s*de|bana\s*den|make|create|draw|generate|image|picture|photo|pic|tasveer)(?:\s+(?:please|plz|now|karo|kar\s*do|bna\s*do|bana\s*do))?)[.!?\s]*$/i;
export function needsImageClarification(prompt) {
  const value = String(prompt || "").trim();
  return !value || value.length <= 3 || INCOMPLETE_IMAGE_PROMPT.test(value);
}

function familySafePrompt(prompt) {
  const value = String(prompt || "").trim();
  if (!value || UNSAFE_IMAGE_REQUEST.test(value)) return null;
  return `${value}. Family-friendly, age-appropriate, non-sexual and non-violent; no nudity, no graphic content.`.slice(0, 2_048);
}

export default async function imageHandler(request) {
  try {
    methodGuard(request, "POST");
    const body = await readJson(request);
    const originalPrompt = String(body.prompt || "").slice(0, 2_000);
    const sourceImage = body.image && typeof body.image === "object" ? {
      mimeType: body.image.mimeType,
      base64: body.image.base64
    } : null;
    if (!sourceImage && needsImageClarification(originalPrompt)) {
      return jsonResponse(200, { clarification: true, message: "What picture should I make?" });
    }
    await enforceAiRequest(request, "image");
    const safePrompt = familySafePrompt(originalPrompt || "Create a cheerful, polished illustration.");
    if (!safePrompt) return jsonResponse(200, { unavailable: true });

    const deadline = Date.now() + 20_000;

    // Preview-only provider probe: invokes FLUX.1 Schnell exactly once, with no
    // Gemini translation and no second-model fallback. Never enabled in production.
    if (body.providerTest === "flux-schnell" && process.env.VERCEL_ENV === "preview") {
      try {
        const result = await generateCloudflareImage({
          prompt: safePrompt,
          image: null,
          timeoutMs: 8_000,
          deadline,
          onlyModel: true
        });
        return jsonResponse(200, result);
      } catch (error) {
        console.warn(`Isolated FLUX Schnell test failed status=${error.providerStatus || error.status || 0}: ${String(error.message || error).slice(0, 180)}`);
        return jsonResponse(502, {
          error: true,
          provider: "Cloudflare Workers AI",
          model: "@cf/black-forest-labs/flux-1-schnell",
          status: error.providerStatus || error.status || 0,
          message: String(error.message || error).slice(0, 180)
        });
      }
    }

    // Nano Banana is used only when its model appears in models.list and an
    // operator has explicitly confirmed remaining no-bill/free quota on the project.
    if (geminiImageFreeQuotaEnabled()) {
      try {
        const geminiResult = await generateImage({
          prompt: safePrompt,
          image: sourceImage
        }, {
          deadline: Math.min(deadline - 8_000, Date.now() + 10_000),
          attemptTimeoutMs: 4_500,
          catalogTimeoutMs: 1_000
        });
        return jsonResponse(200, geminiResult);
      } catch (geminiError) {
        console.warn("Gemini image quota/model path skipped; switching to Cloudflare FLUX:", String(geminiError?.message || geminiError).slice(0, 220));
      }
    }

    // The fast Gemini text model translates Roman Urdu first; if it cannot,
    // the original request is used unchanged after the family-safety check.
    const translatedPrompt = await translateGeminiImagePrompt(originalPrompt, 1_500);
    const finalPrompt = familySafePrompt(translatedPrompt) || safePrompt;
    try {
      const result = await generateCloudflareImage({
        prompt: finalPrompt,
        image: sourceImage,
        timeoutMs: 8_000,
        deadline
      });
      return jsonResponse(200, result);
    } catch (providerError) {
      console.error("All image providers failed; returning generic unavailable response:", String(providerError?.message || providerError).slice(0, 240));
      return jsonResponse(200, { unavailable: true });
    }
  } catch (error) {
    console.error("Image request rejected before provider fallback:", String(error?.message || error).slice(0, 240));
    return errorResponse(error);
  }
}

export const config = { path: "/api/image", method: "POST" };
