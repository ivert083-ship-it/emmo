import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const RELEASE_MARKER = "basewear-hidden-2026-12-24";
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });
test.setTimeout(90_000);

async function openSection(page, tabId) {
  const menu = page.locator(".mobile-menu-btn");
  if (await menu.isVisible()) await menu.click();
  const tab = page.locator(`.nav-tab[data-tab="${tabId}"]`);
  await tab.scrollIntoViewIfNeeded();
  await tab.click();
}

let productionRelease = { matched: false, httpStatus: "not-checked", marker: "missing" };

async function waitForReleaseMarker(page) {
  const deadline = Date.now() + 6 * 60_000;
  let lastStatus = "no response";
  let lastMarker = "missing";
  while (Date.now() < deadline) {
    const response = await page.goto("/", { waitUntil: "domcontentloaded", timeout: 25_000 }).catch(() => null);
    lastStatus = response?.status() ?? "network error";
    if (response?.status() === 200) {
      lastMarker = await page.locator('meta[name="emmo-release-smoke"]').getAttribute("content").catch(() => null) || "missing";
      if (lastMarker === RELEASE_MARKER) return { matched: true, httpStatus: lastStatus, marker: lastMarker };
    }
    await page.waitForTimeout(10_000);
  }
  return { matched: false, httpStatus: lastStatus, marker: lastMarker };
}

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  try {
    productionRelease = await waitForReleaseMarker(page);
    console.log("PRODUCTION_RELEASE_MATCH " + JSON.stringify(productionRelease));
  } catch (error) {
    productionRelease = { matched: false, error: String(error?.message || error) };
    console.log("PRODUCTION_RELEASE_MATCH " + JSON.stringify(productionRelease));
  } finally {
    await page.close();
  }
}, 7 * 60_000);

test.beforeEach(async ({ page }) => {
  await mkdir("artifacts", { recursive: true });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__EMMO_APP_READY__ === true, null, { timeout: 20_000 });
});

test("production: real chat returns a live reply", async ({ page }, testInfo) => {
  await openSection(page, "chatTab");
  const before = await page.locator("#chatMessages .msg-row.ai").count();
  const started = Date.now();
  const responsePromise = page.waitForResponse(response =>
    response.url().endsWith("/api/chat") && response.request().method() === "POST",
  { timeout: 40_000 });
  await page.locator("#chatInput").fill("In one clear sentence, explain why the sky looks blue.");
  await page.locator("#sendBtn").click();
  const response = await responsePromise;
  await expect.poll(() => page.locator("#chatMessages .msg-row.ai").count()).toBeGreaterThan(before);
  const reply = page.locator("#chatMessages .msg-row.ai").last();
  await expect(reply).toBeVisible();
  const text = await reply.locator(".msg-bubble").innerText();
  const offlineStatusCount = await reply.locator(".chat-message-status").count();
  const result = { releaseMarkerMatched: productionRelease.matched, scenario: "chat", httpStatus: response.status(), elapsedMs: Date.now() - started, offlineFallback: offlineStatusCount > 0, replyLength: text.trim().length };
  console.log("PRODUCTION_SMOKE " + JSON.stringify(result));
  await testInfo.attach("production-chat.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" });
  expect(response.status()).toBe(200);
  expect(text.trim().length).toBeGreaterThan(5);
  expect(offlineStatusCount, "chat must use a live provider, not the Offline Reply Vault").toBe(0);
});

test("production: picture mode returns and renders a real image", async ({ page }, testInfo) => {
  await openSection(page, "chatTab");
  await page.locator("#nanoModePill").click();
  await expect(page.locator("#nanoModePill")).toHaveAttribute("aria-pressed", "true");
  const started = Date.now();
  const responsePromise = page.waitForResponse(response =>
    response.url().endsWith("/api/image") && response.request().method() === "POST",
  { timeout: 35_000 });
  await page.locator("#chatInput").fill("A cheerful orange kitten sitting beside one pink flower, soft watercolor illustration, family friendly.");
  await page.locator("#sendBtn").click();
  const response = await responsePromise;
  const body = await response.json().catch(() => ({}));
  const result = {
    releaseMarkerMatched: productionRelease.matched,
    scenario: "picture",
    httpStatus: response.status(),
    elapsedMs: Date.now() - started,
    provider: body.provider || body.error?.provider || null,
    model: body.model || body.error?.model || null,
    providerStatus: body.status || body.error?.status || null,
    imageReturned: Boolean(body.image?.data)
  };
  console.log("PRODUCTION_SMOKE " + JSON.stringify(result));
  await testInfo.attach("production-picture.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" });
  expect(response.status()).toBe(200);
  expect(body.image?.data, "image API must return actual image bytes").toBeTruthy();
  const image = page.locator("#chatMessages img.chat-img").last();
  await expect(image).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
  await page.screenshot({ path: "artifacts/production-picture.png" });
});

test("production: offline reply appears without a provider request", async ({ page, context }, testInfo) => {
  await openSection(page, "chatTab");
  await context.setOffline(true);
  const started = Date.now();
  try {
    const before = await page.locator("#chatMessages .msg-row.ai").count();
    await page.locator("#chatInput").fill("Offline test: please send a kind short reply.");
    await page.locator("#sendBtn").click();
    await expect.poll(() => page.locator("#chatMessages .msg-row.ai").count()).toBeGreaterThan(before);
    const reply = page.locator("#chatMessages .msg-row.ai").last();
    await expect(reply.locator(".chat-message-status")).toHaveText("◌");
    const text = await reply.locator(".msg-bubble").innerText();
    const result = { releaseMarkerMatched: productionRelease.matched, scenario: "offline", elapsedMs: Date.now() - started, replyLength: text.trim().length, status: "local-vault" };
    console.log("PRODUCTION_SMOKE " + JSON.stringify(result));
    await testInfo.attach("production-offline.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" });
    expect(text.trim().length).toBeGreaterThan(5);
  } finally {
    await context.setOffline(false);
  }
});

test("production: Snake game opens and starts", async ({ page }) => {
  await openSection(page, "gamesTab");
  const play = page.locator("#snakeGameCard .game-actions button.btn-luxury");
  await play.scrollIntoViewIfNeeded();
  await play.click();
  await expect(page.locator("#arcadePlayOverlay")).toHaveClass(/is-open/);
  await expect(page.locator("#snakeCanvas")).toBeVisible();
  await expect(page.locator("#snakeStatus")).toContainText("Chalo!");
  const canvas = await page.locator("#snakeCanvas").evaluate(node => ({ width: node.width, height: node.height }));
  console.log("PRODUCTION_SMOKE " + JSON.stringify({ releaseMarkerMatched: productionRelease.matched, scenario: "snake", started: true, canvas }));
  expect(canvas.width).toBeGreaterThan(0);
  expect(canvas.height).toBeGreaterThan(0);
  await page.screenshot({ path: "artifacts/production-snake.png" });
  await page.evaluate(() => window.closeArcadePlay());
});
