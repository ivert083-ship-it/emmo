import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { readFile } from "node:fs/promises";
import { runVercelHandler } from "../api/_shared/adapter.mjs";

class FakeVercelResponse extends EventEmitter {
  constructor() {
    super();
    this.statusCode = 0;
    this.headers = {};
    this.headersSent = false;
    this.chunks = [];
    this.ended = false;
  }
  setHeader(name, value) {
    this.headers[String(name).toLowerCase()] = String(value);
  }
  write(chunk) {
    this.headersSent = true;
    this.chunks.push(Buffer.from(chunk));
    return true;
  }
  end(chunk) {
    if (chunk) this.chunks.push(Buffer.from(chunk));
    this.ended = true;
    this.headersSent = true;
    this.emit("finish");
  }
  bodyText() {
    return Buffer.concat(this.chunks).toString("utf8");
  }
}

function fakeRequest({ method = "POST", url = "/api/chat", body, headers = {} } = {}) {
  return {
    method,
    url,
    headers: { host: "emmo.test", "content-type": "application/json", ...headers },
    ...(body === undefined ? {} : { body })
  };
}

test("Vercel adapter forwards SSE chunks before the provider stream finishes", async () => {
  const response = new FakeVercelResponse();
  const writesBeforeProducerFinished = [];
  let producerFinished = false;
  const encoder = new TextEncoder();
  const handler = async request => {
    assert.equal(request.method, "POST");
    assert.equal(new URL(request.url).pathname, "/api/chat");
    assert.deepEqual(await request.json(), { message: "stream me", stream: true });
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"type":"delta","text":"first"}\n\n'));
        setTimeout(() => {
          producerFinished = true;
          controller.enqueue(encoder.encode('data: {"type":"delta","text":"second"}\n\n'));
          controller.close();
        }, 60);
      }
    });
    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no"
      }
    });
  };
  const originalWrite = response.write.bind(response);
  response.write = chunk => {
    writesBeforeProducerFinished.push(producerFinished);
    return originalWrite(chunk);
  };

  await runVercelHandler(
    fakeRequest({ body: JSON.stringify({ message: "stream me", stream: true }) }),
    response,
    handler
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.ended, true);
  assert.ok(response.chunks.length >= 2, "SSE body should arrive in multiple writes");
  assert.equal(writesBeforeProducerFinished[0], false, "first write must happen while provider is still generating");
  assert.match(response.bodyText(), /"text":"first"/);
  assert.match(response.bodyText(), /"text":"second"/);
  assert.equal(response.headers["content-type"], "text/event-stream; charset=utf-8");
  assert.equal(response.headers["x-accel-buffering"], "no");
});

test("Vercel adapter converts GET health responses without buffering errors", async () => {
  const response = new FakeVercelResponse();
  await runVercelHandler(fakeRequest({ method: "GET", url: "/api/health" }), response, async request => {
    assert.equal(request.method, "GET");
    return Response.json({ configured: true, availableKeys: 2 }, { headers: { "Cache-Control": "no-store" } });
  });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.bodyText()), { configured: true, availableKeys: 2 });
});

test("Vercel adapter rejects request bodies before the platform payload ceiling", async () => {
  const response = new FakeVercelResponse();
  let handlerCalled = false;
  await runVercelHandler(fakeRequest({ body: "x".repeat(4_200_001) }), response, async () => {
    handlerCalled = true;
    return Response.json({ shouldNotHappen: true });
  });
  assert.equal(handlerCalled, false);
  assert.equal(response.statusCode, 413);
  assert.equal(JSON.parse(response.bodyText()).error, true);
});

test("Vercel project config keeps 60-second API functions and same-origin game iframe headers", async () => {
  const [configText, chat, image, health, diagnostics, adapter] = await Promise.all([
    readFile(new URL("../vercel.json", import.meta.url), "utf8"),
    readFile(new URL("../api/chat.mjs", import.meta.url), "utf8"),
    readFile(new URL("../api/image.mjs", import.meta.url), "utf8"),
    readFile(new URL("../api/health.mjs", import.meta.url), "utf8"),
    readFile(new URL("../api/test.mjs", import.meta.url), "utf8"),
    readFile(new URL("../api/_shared/adapter.mjs", import.meta.url), "utf8")
  ]);
  const config = JSON.parse(configText);
  assert.equal(config.functions["api/*.mjs"].maxDuration, 60);
  const globalHeaders = config.headers.find(entry => entry.source === "/:path*");
  assert.ok(globalHeaders.headers.some(header => header.key === "X-Frame-Options" && header.value === "SAMEORIGIN"));
  for (const route of [chat, image, health, diagnostics]) {
    assert.match(route, /runVercelHandler/);
    assert.match(route, /maxDuration:\s*60/);
  }
  assert.match(adapter, /response\.body\.getReader\(\)/);
  assert.match(adapter, /res\.write\(Buffer\.from\(value\)\)/);
  const executableAdapter = adapter.replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(executableAdapter, /await\s+response\.(?:arrayBuffer|text)\(\)/);
});

test("Vercel diagnostics API route is PIN-gated before running provider checks", async () => {
  const handler = await readFile(new URL("../netlify/functions/test.mjs", import.meta.url), "utf8");
  assert.match(handler, /authorizeDiagnostics\(request\)/);
  assert.match(handler, /if \(!access\.ok\)/);
  assert.match(handler, /runGeminiDiagnostics/);
  assert.doesNotMatch(handler, /testGeminiConnection\(\)|testCloudflareConnection\(\)/);
});
