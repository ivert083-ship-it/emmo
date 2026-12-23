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
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("requestfailed", request => {
    failedRequests.push({
      url: request.url(),
      error: request.failure()?.errorText || "request failed"
    });
  });
  return { consoleErrors, pageErrors, failedRequests };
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
  await sidebar.evaluate((el, tabId) => {
    const target = el.querySelector(`button[data-tab="${tabId}"]`);
    if (!target) throw new Error(`Missing sidebar tab: ${tabId}`);
    let parent = target.parentElement;
    while (parent && parent !== el) {
      const overflowY = window.getComputedStyle(parent).overflowY;
      if (/(auto|scroll)/.test(overflowY) && parent.scrollHeight > parent.clientHeight) {
        const targetRect = target.getBoundingClientRect();
        const parentRect = parent.getBoundingClientRect();
        if (targetRect.bottom > parentRect.bottom) parent.scrollTop += targetRect.bottom - parentRect.bottom;
        if (targetRect.top < parentRect.top) parent.scrollTop -= parentRect.top - targetRect.top;
      }
      parent = parent.parentElement;
    }
    const targetRect = target.getBoundingClientRect();
    const sidebarRect = el.getBoundingClientRect();
    if (targetRect.bottom > sidebarRect.bottom) el.scrollTop += targetRect.bottom - sidebarRect.bottom;
    if (targetRect.top < sidebarRect.top) el.scrollTop -= sidebarRect.top - targetRect.top;
  }, id);
  await navButton.scrollIntoViewIfNeeded();
  await navButton.click();
  await expect(page.locator(`#${id}`)).toBeVisible();
}

async function openAiSettings(page) {
  const button = page.getByRole("banner").getByRole("button", { name: /AI Settings/ });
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
  await expect(page.locator("#arcadePlayOverlay")).not.toHaveClass(/is-open/);
  await expect(page.locator("#arcadePlayOverlay")).toHaveAttribute("aria-hidden", "true");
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

test("mobile menu control remains visible and opens the sidebar", async ({ page }) => {
  const viewport = page.viewportSize();
  if (!viewport || viewport.width > 860) test.skip();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const menuButton = page.locator(".mobile-menu-btn");
  const sidebar = page.locator("#appSidebar");
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(sidebar).toHaveClass(/open/);
});


test("local arcade stays closed on load and opens only after a game is selected", async ({ page }) => {
  const watched = watchBrowser(page);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await openSection(page, "gamesTab");
  const overlay = page.locator("#arcadePlayOverlay");
  await expect(overlay).not.toHaveClass(/is-open/);
  await page.locator("#gameQuickNav [data-game-select=\"snake\"]").click();
  await expect(overlay).toHaveClass(/is-open/);
  await expect(overlay).toHaveAttribute("aria-hidden", "false");
  await page.locator("#arcadePlayOverlay .arcade-close-button").click();
  await expect(overlay).not.toHaveClass(/is-open/);
  expect(watched.pageErrors).toEqual([]);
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
    if (status === 200) await expect(page.locator("#chatMessages")).toContainText("PLAYWRIGHT MOCK RESPONSE");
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
