import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

let playwright;
try { playwright = await import("playwright"); } catch { /* Installed by CI browser step. */ }

test("offline chat answers immediately, labels vault replies, then returns to AI online", { skip: !playwright }, async () => {
  const port = 18766;
  const server = spawn(process.execPath, ["server.mjs"], { env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
  let browser;
  try {
    const origin = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt++) {
      try { const response = await fetch(origin + "/"); if (response.ok) { ready = true; break; } } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    assert.ok(ready, "local app server did not start");
    browser = await playwright.chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    let chatCalls = 0;
    await page.route("**/api/health", route => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ configured: true, availableKeys: 1 }) }));
    await page.route("**/api/chat", route => { chatCalls++; return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ text: "AI provider is back online. This is a live AI response." }) }); });
    await page.goto(origin + "/index.html");
    await page.evaluate(() => goToStudioTab("chatTab"));
    await page.waitForFunction(() => Boolean(window.EMMO_OFFLINE_RESPONSES), undefined, { timeout: 5000 });
    await context.setOffline(true);
    await page.waitForFunction(() => document.querySelector("#chatConnectivityBadge")?.textContent === "Offline vault active");
    const prompts = [
      ["hello Emmo", /hello|help|salam/i],
      ["tell me a joke please", /joke|funny|homework|focus|😂|🤣/i],
      ["I feel sad and anxious today", /pause|trusted|feeling|dil/i],
      ["help me study science for my exam", /question|concept|study|qadam/i],
      ["my website has an API error", /error|reproduce|tech|qadam/i],
      ["share a dua and Islamic reminder", /narmi|akhlaq|islamic|dua/i],
      ["help me with the Tetris game level", /objective|controls|game|practice/i],
      ["I need a very long explanation about how to plan my next study session with small steps and practical timing", /question|concept|qadam|study/i],
      ["", /type a question|choose a topic/i],
      ["generate image of a cat with pastel flowers", /images need an internet connection|offline mode|image/i]
    ];
    const answers = [];
    for (const [prompt, expected] of prompts) {
      const before = await page.locator("#chatMessages .msg-row.ai").count();
      await page.locator("#chatInput").fill(prompt);
      const started = Date.now();
      await page.locator("#sendBtn").click();
      await page.waitForFunction(previous => document.querySelectorAll("#chatMessages .msg-row.ai").length > previous, before);
      const elapsed = Date.now() - started;
      const row = page.locator("#chatMessages .msg-row.ai").last();
      const answer = await row.locator(".msg-bubble").innerText();
      assert.match(answer, expected, `Irrelevant offline answer for: ${prompt}`);
      assert.match(answer, /Offline vault|offline/i, `Missing offline provenance for: ${prompt}`);
      assert.ok(elapsed < 300, `Offline reply took ${elapsed}ms for: ${prompt}`);
      answers.push(answer);
    }
    assert.equal(new Set(answers).size, answers.length, "offline test answers should not duplicate");
    assert.equal(chatCalls, 0, "offline messages must not call /api/chat");
    await context.setOffline(false);
    await page.waitForFunction(() => document.querySelector("#chatConnectivityBadge")?.textContent === "AI online");
    await page.locator("#chatInput").fill("Please answer with AI now");
    const aiRequest = page.waitForRequest(request => request.url().endsWith("/api/chat") && request.method() === "POST");
    await page.locator("#sendBtn").click();
    await aiRequest;
    await page.waitForFunction(() => document.querySelector("#chatMessages")?.innerText.includes("AI provider is back online"));
    assert.equal(chatCalls, 1, "the first message after reconnect must call /api/chat");
    assert.match(await page.locator("#chatConnectivityBadge").innerText(), /AI online/);
    await context.close();
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
});
