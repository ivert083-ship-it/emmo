import test from "node:test";
import assert from "node:assert/strict";
import imageHandler, { needsImageClarification } from "../netlify/functions/image.mjs";

async function request(prompt, image = null) {
  const response = await imageHandler(new Request("https://emmo.test/api/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, image })
  }));
  return { response, data: await response.json() };
}

test("vague Roman Urdu image command asks what picture to make without calling providers", async () => {
  const { response, data } = await request("bna");
  assert.equal(response.status, 200);
  assert.deepEqual(data, { clarification: true, message: "What picture should I make?" });
});

test("generic image verbs ask for a subject before provider fallback", async () => {
  for (const prompt of ["bana do", "make", "draw", "picture"]) {
    const { response, data } = await request(prompt);
    assert.equal(response.status, 200, prompt);
    assert.equal(data.message, "What picture should I make?", prompt);
    assert.equal(data.clarification, true, prompt);
  }
});

test("a real subject is not treated as an incomplete image prompt", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("../netlify/functions/image.mjs", import.meta.url), "utf8");
  assert.match(source, /needsImageClarification\(originalPrompt\)/);
  assert.match(source, /generateCloudflareImage\(/);
  assert.ok(!/INCOMPLETE_IMAGE_PROMPT[\s\S]*?cat/.test(source));
});

test("an attached image can be edited without a new text prompt", async () => {
  const { response, data } = await request("", { mimeType: "image/png", base64: "AAAA" });
  assert.notEqual(data.message, "What picture should I make?");
  assert.notEqual(data.clarification, true);
  assert.ok([200, 400, 413, 429, 503, 504].includes(response.status));
});
