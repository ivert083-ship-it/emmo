import { test, expect } from "@playwright/test";

const sections = [
  ["homeTab", "Ghar"],
  ["chatTab", "Baat Cheet"],
  ["skillsTab", "Seekho aur Karo"],
  ["responsesTab", "Jawabat ki Library"],
  ["galleryTab", "Yaadein aur Stickers"],
  ["editorTab", "Tasveer ka Corner"],
  ["islamicCompanionTab", "Islamic Companion"],
  ["paintingStudioTab", "Painting Studio"],
  ["openGamesTab", "Open-source Games"],
  ["duaTab", "Duaen"],
  ["tasbeehTab", "Tasbeeh Counter"],
  ["calendarTab", "Calendar"],
  ["dollTab", "Guriya ka Ghar"],
  ["gamesTab", "Choti Games"],
  ["loveNotesTab", "Ahmad ke Paigham"],
  ["memoriesTab", "Yaadon ka Sandook"],
  ["moodTab", "Aaj ka Mood"],
  ["storiesTab", "Udaas Dil & Kahani Ghar"],
  ["aboutTab", "Madad"]
];

function watchBrowser(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const onlineOnlyFailures = [];
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("requestfailed", request => {
    if (/^https:\/\/(?:cdn\.)?mint\.gg\//i.test(request.url())) {
      onlineOnlyFailures.push({ url: request.url(), error: request.failure()?.errorText || "request failed" });
      return;
    }
    failedRequests.push({
      url: request.url(),
      error: request.failure()?.errorText || "request failed"
    });
  });
  return { consoleErrors, pageErrors, failedRequests, onlineOnlyFailures };
}

async function mockAi(page, status = 200) {
  await page.route("**/api/chat", route => route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(status === 200
      ? { text: "PLAYWRIGHT MOCK RESPONSE", provider: "mock", modelUsed: "mock-model" }
      : { error: true, message: `Mock AI failure ${status}`, details: { code: "MOCK_FAILURE" } })
  }));
  await page.route("**/api/image", route => route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(status === 200
      ? { image: { mimeType: "image/png", data: "aGVsbG8=" }, provider: "mock" }
      : { error: true, message: `Mock image failure ${status}`, details: { code: "MOCK_FAILURE" } })
  }));
}

async function openSection(page, id) {
  const navButton = page.locator(`.nav-tabs button[data-tab="${id}"]`);
  const menuButton = page.locator(".mobile-menu-btn");
  const sidebar = page.locator("#appSidebar");

  // A transformed-offscreen mobile sidebar still reports its descendants as visible.
  // Check the actual open state instead of relying on isVisible() for the nav item.
  if (await menuButton.isVisible() && !(await sidebar.evaluate(element => element.classList.contains("open")))) {
    await menuButton.click();
    await expect(sidebar).toHaveClass(/open/);
  }

  // The desktop sidebar and mobile drawer each have their own scroll container.
  await navButton.scrollIntoViewIfNeeded();
  await navButton.click();
  await expect(page.locator(`#${id}`)).toBeVisible();
}

async function openAiSettings(page) {
  const button = page.getByRole("button", { name: /AI Settings/ });
  await button.click();
  await expect(page.locator("#settingsModal")).toBeVisible();
  await page.locator("#settingsModal button").first().click();
  await expect(page.locator("#settingsModal")).toBeHidden();
}

test("all main-menu sections open, show content and remain keyboard reachable", async ({ page }) => {
  test.setTimeout(90_000);
  const watched = watchBrowser(page);
  await mockAi(page);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#homeTab")).toBeVisible();
  await page.waitForFunction(() => typeof window.goToStudioTab === "function" && typeof window.toggleAppMenu === "function");
  const menuButton = page.locator(".mobile-menu-btn");
  if (await menuButton.isVisible()) {
    await menuButton.click();
    await expect(page.locator("#appSidebar")).toHaveClass(/open/);
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await menuButton.click();
    await expect(page.locator("#appSidebar")).not.toHaveClass(/open/);
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  }

  for (const [id] of sections) await openSection(page, id);
  await openAiSettings(page);

  let focusedVisible = 0;
  for (let index = 0; index < 16; index++) {
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    if (await focused.count()) {
      await expect(focused).toBeVisible();
      focusedVisible++;
    }
  }
  expect(focusedVisible).toBeGreaterThan(0);
  expect(watched.consoleErrors, "browser console errors").toEqual([]);
  expect(watched.pageErrors, "uncaught page errors").toEqual([]);
  expect(watched.failedRequests, "failed network requests (AI endpoints are mocked)").toEqual([]);
});


test("Painting Studio draws pixels, restores undo/redo, manages layers and exports PNG", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const watched = watchBrowser(page);
  await mockAi(page);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await openSection(page, "paintingStudioTab");

  const canvas = page.locator("#emmoPaintCanvas");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();

  const pixelCount = () => canvas.evaluate(element => {
    const context = element.getContext("2d");
    const pixels = context.getImageData(0, 0, element.width, element.height).data;
    let count = 0;
    for (let index = 3; index < pixels.length; index += 4) {
      if (pixels[index] > 0) count += 1;
    }
    return count;
  });

  expect(await pixelCount()).toBe(0);
  await page.screenshot({ path: testInfo.outputPath("painting-studio-before.png"), fullPage: true });

  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  const startX = bounds.x + bounds.width * 0.24;
  const startY = bounds.y + bounds.height * 0.3;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 90, startY + 42, { steps: 8 });
  await page.mouse.up();

  await expect.poll(pixelCount, { timeout: 5_000 }).toBeGreaterThan(0);
  await expect(page.locator("#paintUndo")).toBeEnabled();
  await page.screenshot({ path: testInfo.outputPath("painting-studio-after-brush.png"), fullPage: true });

  await page.locator("#paintUndo").click();
  await expect.poll(pixelCount, { timeout: 5_000 }).toBe(0);
  await expect(page.locator("#paintRedo")).toBeEnabled();
  await page.locator("#paintRedo").click();
  await expect.poll(pixelCount, { timeout: 5_000 }).toBeGreaterThan(0);

  await page.locator("#paintAddLayer").click();
  await expect(page.locator("#paintLayerCount")).toHaveText("2 layers");
  await page.locator("#paintDuplicateLayer").click();
  await expect(page.locator("#paintLayerCount")).toHaveText("3 layers");

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#paintSave").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^Emmo-Painting-.*\.png$/);

  expect(watched.consoleErrors).toEqual([]);
  expect(watched.pageErrors).toEqual([]);
  expect(watched.failedRequests).toEqual([]);
});

test("Guriya HD Beauty Studio page loads its local interface", async ({ page }) => {
  const watched = watchBrowser(page);
  await mockAi(page);
  await page.goto("/guriya-hd-studio.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("header h1")).toContainText("Guriya HD Beauty Studio");
  await expect(page.locator(".stage svg")).toBeVisible();
  await expect(page.locator(".panel")).toBeVisible();
  expect(watched.consoleErrors).toEqual([]);
  expect(watched.pageErrors).toEqual([]);
  expect(watched.failedRequests).toEqual([]);
});

for (const status of [200, 401, 403, 404, 429, 500, 503]) {
  test(`chat client handles mocked AI response status ${status}`, async ({ page }) => {
    const watched = watchBrowser(page);
    await mockAi(page, status);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await openSection(page, "chatTab");
    await page.locator("#chatInput").fill("Please answer this release smoke test.");
    await page.locator("#sendBtn").click();
    await expect(page.locator("#chatMessages")).not.toBeEmpty({ timeout: 15_000 });
    if (status === 200) {
      await expect(page.locator("#chatMessages")).toContainText("PLAYWRIGHT MOCK RESPONSE");
    } else {
      const expectedTitle = ({
        401: "Key rejected",
        403: "Key rejected",
        404: "Model unavailable",
        429: "Quota reached",
        500: "AI service error",
        503: "AI service error"
      })[status];
      const error = page.locator("#chatMessages .ai-error-chip");
      await expect(error).toBeVisible();
      await expect(error).toContainText(expectedTitle);
      await expect(error).toContainText(`Mock AI failure ${status}`);
      await expect(page.locator("#chatMessages .ai-error-actions button").nth(0)).toHaveText("Retry");
      await expect(page.locator("#chatMessages .ai-error-actions button").nth(1)).toHaveText("Use offline reply instead");
      await expect(page.locator("#chatMessages")).not.toContainText("Local prepared response");
    }
    expect(watched.consoleErrors).toEqual([]);
    expect(watched.pageErrors).toEqual([]);
    expect(watched.failedRequests).toEqual([]);
  });
}

test("offline reload keeps all sections, local games and Guriya Studio shell available", async ({ page, context }) => {
  test.setTimeout(120_000);
  const watched = watchBrowser(page);
  await mockAi(page);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return Boolean(registration?.active);
  }, null, { timeout: 20_000 });
  await page.reload();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), null, { timeout: 10_000 });
  await expect(page.locator("#homeTab")).toBeVisible();

  // Visit each lazy section once while online so same-origin assets enter the runtime cache.
  for (const [id] of sections) await openSection(page, id);
  await page.goto("/guriya-hd-studio.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".stage svg")).toBeVisible();

  await context.setOffline(true);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#homeTab")).toBeVisible();
  for (const [id] of sections) await openSection(page, id);

  await page.goto("/free-games/extra/snake.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("body")).toBeVisible();
  await page.goto("/free-games/2048/index.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("body")).toBeVisible();
  await page.goto("/guriya-hd-studio.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".stage svg")).toBeVisible();

  expect(watched.consoleErrors, "offline console errors").toEqual([]);
  expect(watched.pageErrors, "offline uncaught errors").toEqual([]);
  expect(watched.failedRequests, "offline failed requests").toEqual([]);
});
