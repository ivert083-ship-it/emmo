import { test, expect } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:10000";
test.use({ serviceWorkers: "block" });
test.setTimeout(30000);
test.use({ actionTimeout: 8000, navigationTimeout: 10000 });

async function openApp(page) {
  page.on("pageerror", error => console.log("EMMO PAGEERROR", error.stack || error.message));
  page.on("console", message => { if (message.type() === "error") console.log("EMMO CONSOLE ERROR", message.text()); });
  await page.goto(baseURL, { waitUntil: "commit", timeout: 10000 });
  await page.waitForFunction(() => window.__EMMO_APP_READY__ === true, { timeout: 15000 });
  await page.locator("#chatTab").evaluate(el => {
    document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
    el.classList.add("active");
  });
  await page.locator("#chatInput").waitFor({ state: "visible", timeout: 8000 });
  console.log("EMMO UI runtime", await page.evaluate(() => ({
    ready: window.__EMMO_APP_READY__,
    send: typeof window.handleSend,
    toggle: typeof window.toggleImageMode,
    sendDisabled: document.getElementById("sendBtn")?.disabled
  })));
}

test("chat displays the real quota error and explicit fallback actions", async ({ page }) => {
  await page.route("**/api/chat", route => route.fulfill({
    status: 429,
    contentType: "application/json",
    body: JSON.stringify({ error: true, message: "Google project quota reached.", details: { category: "quota_reached", providerStatus: 429 } })
  }));
  await openApp(page);
  await page.locator("#chatInput").fill("Explain photosynthesis.");
  await page.locator("#sendBtn").evaluate(button => button.click());
  await expect(page.locator(".ai-error-chip")).toContainText("Quota reached");
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Use offline reply instead" })).toBeVisible();
  await expect(page.getByText(/OFFLINE REPLY VAULT/)).toHaveCount(0);
});

test("chat renders a successful mocked live AI answer", async ({ page }) => {
  await page.route("**/api/chat", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ text: "Mock live AI answer.", modelUsed: "gemini-test-model", keyUsed: "primary" })
  }));
  await openApp(page);
  await page.locator("#chatInput").fill("Say hello.");
  console.log("EMMO success test input", await page.locator("#chatInput").inputValue());
  const chatRequest = page.waitForRequest(request => new URL(request.url()).pathname === "/api/chat", { timeout: 8000 });
  await page.locator("#sendBtn").evaluate(button => button.click());
  await chatRequest;
  await expect(page.locator("#chatMessages")).toContainText("Mock live AI answer.");
  await expect(page.locator(".ai-error-chip")).toHaveCount(0);
});

test("Image Mode toggle updates its badge and send action", async ({ page }) => {
  await openApp(page);
  await page.locator("#nanoModePill").evaluate(button => button.click());
  await expect(page.locator("#nanoModePill")).toContainText("ON");
  await expect(page.locator("#headerImgBtn")).toContainText("ON");
  await expect(page.locator("#sendBtn")).toHaveText(/Generate image/i);
  await page.locator("#nanoModePill").evaluate(button => button.click());
  await expect(page.locator("#nanoModePill")).toContainText("OFF");
  await expect(page.locator("#sendBtn")).toHaveText(/Send/i);
});
