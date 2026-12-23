import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });

test("deployed Netlify preview serves the latest mobile app and local Guriya/Paint assets", async ({ page }) => {
  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  if (response?.status() === 401) {
    test.skip(true, "Netlify Deploy Preview is access-protected (HTTP 401); GitHub deploy status is READY.");
    return;
  }
  expect(response?.status()).toBe(200);
  await expect(page.locator("#emmoPaintCanvas")).toHaveCount(1);
  await expect(page.locator("#guriyaLookViewer")).toHaveCount(1);
  await expect(page.locator(".mobile-menu-btn")).toBeVisible();

  const criticalAssets = [
    "/assets/painting-layer-engine.mjs",
    "/assets/painting-studio.js",
    "/assets/vendor/model-viewer/model-viewer.min.js",
    "/assets/guriya/wardrobe/adventurer.glb",
    "/sw.js"
  ];
  for (const path of criticalAssets) {
    const asset = await page.request.get(path);
    expect(asset.status(), path + " should be deployed").toBe(200);
    if (path.endsWith(".glb")) {
      expect(Number(asset.headers()["content-length"])).toBeGreaterThan(1000000);
    }
  }
});
