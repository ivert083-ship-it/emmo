import { readFile } from "node:fs/promises";

const base = "https://generativelanguage.googleapis.com/v1beta";
const source = await readFile(new URL("../netlify/functions/_shared/gemini.mjs", import.meta.url), "utf8");

function preference(name) {
  const match = source.match(new RegExp("const " + name + " = (\\[[\\s\\S]*?\\]);"));
  if (!match) throw new Error("Could not parse " + name + " from gemini.mjs");
  return JSON.parse(match[1]);
}

const textPreferences = preference("TEXT_PREFERENCE");
const imagePreferences = preference("IMAGE_PREFERENCE");
const keys = [
  { label: "primary", value: process.env.GEMINI_API_KEY },
  { label: "backup", value: process.env.GEMINI_API_KEY_BACKUP }
].filter(entry => typeof entry.value === "string" && entry.value.trim());

if (!keys.length) {
  console.log(JSON.stringify({
    status: "NOT VERIFIED",
    reason: "No GEMINI_API_KEY or GEMINI_API_KEY_BACKUP repository secret was available to this workflow.",
    textPreferences,
    imagePreferences
  }, null, 2));
} else {
  const attempts = [];
  let verified = false;
  for (const key of keys) {
    try {
      const models = [];
      let pageToken = "";
      for (let page = 0; page < 10; page += 1) {
        const url = new URL(base + "/models");
        url.searchParams.set("key", key.value);
        url.searchParams.set("pageSize", "1000");
        if (pageToken) url.searchParams.set("pageToken", pageToken);
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20_000);
        let response;
        try {
          response = await fetch(url, { signal: controller.signal });
        } finally {
          clearTimeout(timeout);
        }
        if (!response.ok) throw new Error("models.list HTTP " + response.status);
        const body = await response.json();
        if (!Array.isArray(body.models)) throw new Error("models.list returned no models array");
        models.push(...body.models);
        pageToken = body.nextPageToken || "";
        if (!pageToken) break;
        if (page === 9) throw new Error("models.list pagination exceeded 10 pages");
      }

      const byId = new Map(models.map(model => [
        String(model.baseModelId || model.name || "").replace(/^models\//, ""),
        model
      ]));
      const check = (id, kind) => {
        const model = byId.get(id);
        const methods = Array.isArray(model?.supportedGenerationMethods) ? model.supportedGenerationMethods : [];
        return {
          id,
          listed: Boolean(model),
          supportsGenerateContent: methods.includes("generateContent"),
          generationMethods: methods
        };
      };
      const text = textPreferences.map(id => check(id, "text"));
      const image = imagePreferences.map(id => check(id, "image"));
      console.log(JSON.stringify({
        status: "VERIFIED",
        method: "GET /v1beta/models (models.list)",
        keySource: key.label,
        modelsListed: models.length,
        textPreferences: text,
        imagePreferences: image,
        availableGeminiModelIds: [...byId.keys()].filter(id => /^gemini-/i.test(id)).sort().slice(0, 150)
      }, null, 2));
      verified = true;
      break;
    } catch (error) {
      attempts.push({ keySource: key.label, error: error?.message || "models.list request failed" });
    }
  }
  if (!verified) {
    console.log(JSON.stringify({
      status: "NOT VERIFIED",
      reason: "No configured Google key returned a usable models.list catalog.",
      attempts,
      textPreferences,
      imagePreferences
    }, null, 2));
  }
}
