import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

let playwright;
try { playwright = await import("playwright"); } catch { /* Installed by CI browser step. */ }

test("all open-source games render inside the app iframe and remain available offline", { skip: !playwright }, async () => {
  const port = 18765;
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
    const gameErrors = [];
    const externalGameRequests = [];
    page.on("console", message => {
      if (message.type() === "error" && message.location().url.includes("/free-games/")) gameErrors.push(message.text());
    });
    page.on("pageerror", error => gameErrors.push(error.message));
    page.on("request", request => {
      if (request.frame() && request.frame().url().includes("/free-games/") && new URL(request.url()).origin !== origin) externalGameRequests.push(request.url());
    });
    await page.goto(origin + "/index.html");
    await page.evaluate(() => {
      document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
      document.querySelector("#openGamesTab").classList.add("active");
      document.querySelector("#openGamesTab").style.display = "block";
    });
    await page.waitForSelector("#offlineGameGrid [data-game]");
    await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) throw new Error("Service workers are unavailable");
      await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      await new Promise(resolve => setTimeout(resolve, 1000));
    });
    const gameIds = ["snake","tetris","bubble-shooter","doodle-jump","pac-man","frogger","asteroids","breakout","maze","flappy-bird","space-invaders","whack-a-mole"];
    for (const id of gameIds) {
      await page.locator(`#offlineGameGrid [data-game="${id}"]`).click();
      const frame = page.frameLocator("#offlineGamePlayer iframe");
      await frame.locator("body").waitFor({ state: "visible", timeout: 10000 });
      const hasRoot = await frame.locator("canvas, body > *, #game, .game, .game-container").count();
      assert.ok(hasRoot > 0, `${id} has no canvas or game root`);
      await frame.locator("body").tap({ position: { x: 30, y: 30 } }).catch(() => {});
      await page.locator("#fullscreenOfflineGame").click();
      await page.keyboard.press("Escape").catch(() => {});
      await page.locator("#closeOfflineGame").click();
      assert.deepEqual(gameErrors, [], `${id} emitted browser errors`);
      assert.deepEqual(externalGameRequests, [], `${id} requested an external dependency`);
      assert.equal(await page.locator("#offlineGamePlayer").isVisible(), false);
    }
    const classic = page.frameLocator("#openGamesTab iframe.open-source-game-frame");
    await classic.locator("body").waitFor({ state: "visible" });
    assert.ok(await classic.locator("canvas, #game-container, .game-container, body > *").count() > 0, "2048 has no game root");
    await context.setOffline(true);
    await page.reload();
    await page.evaluate(() => {
      document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
      document.querySelector("#openGamesTab").classList.add("active");
      document.querySelector("#openGamesTab").style.display = "block";
    });
    for (const id of gameIds) {
      await page.locator(`#offlineGameGrid [data-game="${id}"]`).click();
      const frame = page.frameLocator("#offlineGamePlayer iframe");
      await frame.locator("body").waitFor({ state: "visible", timeout: 10000 });
      assert.ok(await frame.locator("canvas, body > *, #game, .game, .game-container").count() > 0, `${id} failed offline`);
      await page.locator("#closeOfflineGame").click();
    }
    assert.deepEqual(gameErrors, [], "offline games emitted browser errors");
    const offline2048 = page.frameLocator("#openGamesTab iframe.open-source-game-frame");
    await offline2048.locator("body").waitFor({ state: "visible", timeout: 10000 });
    assert.ok(await offline2048.locator("canvas, #game-container, .game-container, body > *").count() > 0, "2048 failed offline");
    await offline2048.locator("body").tap({ position: { x: 120, y: 120 } }).catch(() => {});
    assert.deepEqual(gameErrors, [], "offline games emitted browser errors");
    assert.deepEqual(externalGameRequests, [], "offline games requested external dependencies");
    await context.close();

    const desktop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const desktopPage = await desktop.newPage();
    await desktopPage.goto(origin + "/index.html");
    await desktopPage.evaluate(() => {
      document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
      document.querySelector("#openGamesTab").classList.add("active");
      document.querySelector("#openGamesTab").style.display = "block";
    });
    for (const id of gameIds) {
      await desktopPage.locator(`#offlineGameGrid [data-game="${id}"]`).click();
      const desktopFrame = desktopPage.frameLocator("#offlineGamePlayer iframe");
      await desktopFrame.locator("body").waitFor({ state: "visible", timeout: 10000 });
      assert.ok(await desktopFrame.locator("canvas, body > *, #game, .game, .game-container").count() > 0, `${id} failed at desktop viewport`);
      await desktopPage.locator("#closeOfflineGame").click();
    }
    await desktop.close();
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
});
