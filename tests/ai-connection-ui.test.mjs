import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("AI diagnostics are parent-only and model/provider selection stays off the child screen", async () => {
  const [app, html, parent, healthApi, healthFn, gemini, cloudflare] = await Promise.all([
    read("public/assets/app.js"),
    read("public/index.html"),
    read("public/parent-ai.html"),
    read("api/health.mjs"),
    read("netlify/functions/health.mjs"),
    read("netlify/functions/_shared/gemini.mjs"),
    read("netlify/functions/_shared/cloudflare.mjs")
  ]);
  assert.doesNotMatch(html, /settingsModal|modelSelect|imageModelSelect|AI Settings|testAIConnection/);
  assert.doesNotMatch(app, /showAiFailure|ai-error-chip|ai-error-actions|Retry/);
  assert.match(app, /localStorage\.setItem\("emmo_model", DEFAULT_CHAT_MODEL\)/);
  assert.match(app, /localStorage\.removeItem\("emmo_image_model"\)/);
  assert.match(parent, /x-emmo-diagnostics-secret/);
  assert.match(parent, /\/api\/health\?deep=1/);
  assert.match(healthApi, /netlify\/functions\/health\.mjs/);
  assert.match(healthFn, /authorizeDiagnostics/);
  assert.match(healthFn, /runGeminiDiagnostics/);
  assert.match(healthFn, /cloudflareHealth/);
  assert.match(gemini, /AI_DIAGNOSTICS_SECRET/);
  assert.match(cloudflare, /cloudflareHealth/);
});
