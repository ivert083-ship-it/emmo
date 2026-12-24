import test from "node:test";
import assert from "node:assert/strict";
import { generateChat, generateImage, imageFromInteraction, runGeminiDiagnostics } from "../netlify/functions/_shared/gemini.mjs";

const MODEL_LIST = {
  models: [
    { name: "models/gemini-3.5-flash-lite", baseModelId: "gemini-3.5-flash-lite", supportedGenerationMethods: ["generateContent"] },
    { name: "models/gemini-3.1-flash-lite", baseModelId: "gemini-3.1-flash-lite", supportedGenerationMethods: ["generateContent"] },
    { name: "models/gemini-3.8-flash", baseModelId: "gemini-3.8-flash", supportedGenerationMethods: ["generateContent"] },
    { name: "models/gemini-nano-banana-3", baseModelId: "gemini-nano-banana-3", supportedGenerationMethods: ["generateContent"] }
  ]
};

function okText(text = "Mock Gemini answer") {
  return new Response(JSON.stringify({ output_text: text, status: "completed" }), {
    status: 200, headers: { "content-type": "application/json" }
  });
}

function setKeys(primary = "unit-primary-key-0001", backup = "") {
  process.env.GEMINI_API_KEY = primary;
  if (backup) process.env.GEMINI_API_KEY_BACKUP = backup;
  else delete process.env.GEMINI_API_KEY_BACKUP;
  delete process.env.GEMINI_API_KEY_3;
  delete process.env.GEMINI_API_KEY_4;
  delete process.env.GEMINI_API_KEYS;
}

function requestBody() {
  return { message: "Say hello", systemInstruction: "Be helpful." };
}

function installFetch(handler) {
  globalThis.fetch = async (url, options = {}) => {
    const parsed = new URL(String(url));
    if (parsed.pathname.endsWith("/models")) return new Response(JSON.stringify(MODEL_LIST), { status: 200 });
    return handler(parsed, options);
  };
}

test("parent diagnostics confirms the listed models and probes real streamed text", async () => {
  setKeys("diagnostic-primary-unique", "diagnostic-backup-unique");
  process.env.EMMO_GEMINI_IMAGE_FREE_QUOTA = "false";
  let streamRequests = 0;
  installFetch((_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.stream, true);
    streamRequests += 1;
    return new Response(
      'event: step.delta\\ndata: {"event_type":"step.delta","delta":{"type":"text","text":"OK"}}\\n\\n',
      { status: 200, headers: { "content-type": "text/event-stream" } }
    );
  });
  const report = await runGeminiDiagnostics();
  assert.equal(report.summary.keysPresent, 2);
  assert.equal(report.summary.keysValid, true);
  assert.equal(report.summary.textModelsAvailable, true);
  assert.equal(report.summary.textWorks, true);
  assert.equal(report.summary.imageModelsAvailable, true);
  assert.equal(report.summary.imageWorks, false);
  assert.equal(streamRequests, 2);
  for (const key of report.keys.filter(item => item.present)) {
    assert.equal(key.textModels[0], "gemini-3.5-flash-lite");
    assert.equal(key.textTest.ok, true);
    assert.equal(key.imageModels[0], "gemini-nano-banana-3");
    assert.match(key.imageTest.error, /free quota/i);
  }
});

test("text requests use the documented stateless Interactions contract", async () => {
  setKeys("interaction-contract-primary");
  let captured;
  installFetch((url, options) => {
    captured = { url, headers: options.headers, body: JSON.parse(options.body) };
    return okText("Interactions contract works.");
  });
  const result = await generateChat(requestBody());
  assert.equal(result.text, "Interactions contract works.");
  assert.equal(captured.url.pathname, "/v1beta/interactions");
  assert.equal(captured.headers["Api-Revision"], undefined);
  assert.equal(captured.body.model, "gemini-3.5-flash-lite");
  assert.equal(captured.body.store, false);
  assert.equal(captured.body.system_instruction, "Be helpful.");
  assert.equal(captured.body.generation_config.max_output_tokens, 4096);
  assert.ok(Array.isArray(captured.body.input));
  assert.equal(captured.body.input[0].type, "text");
});

test("404 model falls through to the next listed generateContent model", async () => {
  setKeys("404-primary-unique");
  const calls = [];
  installFetch((_url, options) => {
    const model = JSON.parse(options.body).model;
    calls.push(model);
    if (model === "gemini-3.5-flash-lite") {
      return new Response(JSON.stringify({ error: { code: 404, message: "Model not found" } }), { status: 404 });
    }
    return okText("Fallback model answered.");
  });
  const result = await generateChat(requestBody());
  assert.equal(result.modelUsed, "gemini-3.1-flash-lite");
  assert.equal(result.text, "Fallback model answered.");
  assert.deepEqual(calls, ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
});

test("backup key is tried only after the primary key's model fallback chain is exhausted", async () => {
  setKeys("model-chain-primary-unique", "model-chain-backup-unique");
  const calls = [];
  installFetch((_url, options) => {
    const key = options.headers["x-goog-api-key"];
    const model = JSON.parse(options.body).model;
    calls.push({ model, key });
    if (key === "model-chain-primary-unique") {
      return new Response(JSON.stringify({ error: { code: 404, message: "Model not found for this project." } }), { status: 404 });
    }
    return okText("Backup model answered.");
  });
  const result = await generateChat(requestBody());
  assert.equal(result.keyUsed, "backup");
  assert.equal(result.modelUsed, "gemini-3.5-flash-lite");
  assert.deepEqual(calls.map(call => [call.key, call.model]), [
    ["model-chain-primary-unique", "gemini-3.5-flash-lite"],
    ["model-chain-primary-unique", "gemini-3.1-flash-lite"],
    ["model-chain-primary-unique", "gemini-3.8-flash"],
    ["model-chain-backup-unique", "gemini-3.5-flash-lite"]
  ]);
});

for (const [status, label] of [[401, "unauthorized"], [403, "forbidden"], [429, "quota"], [503, "server error"]]) {
  test(`${status} ${label} tries the backup project key`, async () => {
    setKeys(`primary-${status}-unique`, `backup-${status}-unique`);
    installFetch((url, options) => {
      if (options.headers["x-goog-api-key"] === `primary-${status}-unique`) {
        return new Response(JSON.stringify({ error: { code: status, message: `Synthetic HTTP ${status}` } }), { status });
      }
      return okText("Backup project answered.");
    });
    const result = await generateChat(requestBody());
    assert.equal(result.keyUsed, "backup");
    assert.equal(result.text, "Backup project answered.");
  });
}

test("non-JSON 403 responses still trigger backup-key failover", async () => {
  setKeys("html-403-primary-unique", "html-403-backup-unique");
  installFetch((_url, options) => {
    if (options.headers["x-goog-api-key"] === "html-403-primary-unique") {
      return new Response("<html>Forbidden</html>", { status: 403, headers: { "content-type": "text/html" } });
    }
    return okText("Backup handled non-JSON 403.");
  });
  const result = await generateChat(requestBody());
  assert.equal(result.keyUsed, "backup");
  assert.equal(result.text, "Backup handled non-JSON 403.");
});

test("timeout is classified as timed_out", async () => {
  setKeys("timeout-primary-unique");
  installFetch((_url, options) => {
    if (options.signal) {
      const error = new Error("Synthetic abort");
      error.name = "AbortError";
      throw error;
    }
  });
  await assert.rejects(generateChat(requestBody()), error => {
    assert.equal(error.status, 408);
    assert.equal(error.details.category, "timed_out");
    return true;
  });
});

test("malformed provider JSON is reported as a provider error", async () => {
  setKeys("malformed-primary-unique");
  installFetch(() => new Response("{not-json", { status: 200 }));
  await assert.rejects(generateChat(requestBody()), error => {
    assert.equal(error.status, 502);
    assert.equal(error.details.category, "provider_error");
    assert.match(error.message, /malformed JSON/i);
    return true;
  });
});

test("image generation requests image output and parses the Interactions response", async () => {
  setKeys("image-contract-primary");
  let captured;
  installFetch((_url, options) => {
    captured = { headers: options.headers, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      output_text: "Generated an image.",
      output_image: { data: "C".repeat(180), mime_type: "image/png" },
      status: "completed"
    }), { status: 200 });
  });
  const result = await generateImage({ prompt: "A blue flower", model: "gemini-nano-banana-3" });
  assert.equal(result.modelUsed, "gemini-nano-banana-3");
  assert.equal(result.image.mimeType, "image/png");
  assert.equal(result.image.data.length, 180);
  assert.equal(captured.body.response_format.type, "image");
  assert.equal(captured.body.store, false);
  assert.equal(captured.body.input[0].type, "text");
  assert.equal(captured.headers["Api-Revision"], undefined);
});

test("Nano Banana parser extracts the documented output_image block", () => {
  const image = imageFromInteraction({ output_image: { data: "A".repeat(160), mime_type: "image/png" } });
  assert.equal(image.mimeType, "image/png");
  assert.equal(image.data.length, 160);
});

test("Nano Banana parser supports interleaved model_output image blocks", () => {
  const image = imageFromInteraction({
    steps: [{ type: "model_output", content: [{ type: "image", data: "B".repeat(160), mime_type: "image/webp" }] }]
  });
  assert.equal(image.mimeType, "image/webp");
  assert.equal(image.data.length, 160);
});

test("Nano Banana parser rejects successful responses without image data", () => {
  assert.equal(imageFromInteraction({ output_text: "I cannot create that image." }), null);
});
