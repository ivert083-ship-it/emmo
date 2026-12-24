import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });

test("deployed Vercel preview serves the one-doll Guriya and Painting assets", async ({ page }) => {
  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  if (response?.status() === 401) {
    test.skip(true, "Vercel preview is access-protected (HTTP 401); GitHub deploy status is READY.");
    return;
  }
  expect(response?.status()).toBe(200);
  await expect(page.locator("#emmoPaintCanvas")).toHaveCount(1);
  await expect(page.locator("#guriya3DCanvas")).toHaveCount(1);
  await expect(page.locator('.mobile-menu-btn')).toBeVisible();
  await page.locator('.mobile-menu-btn').click();
  await page.locator('.nav-tab[data-tab="dollTab"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState?.loaded === true), { timeout: 60_000 }).toBe(true);

  const criticalAssets = [
    "/assets/painting-layer-engine.mjs",
    "/assets/painting-studio.js",
    "/assets/guriya-house.css",
    "/assets/guriya-house-loader.js",
    "/assets/guriya-3d-wardrobe.bundle.js",
    "/assets/guriya/woman-base-character-rigged.glb",
    "/sw.js"
  ];
  for (const path of criticalAssets) {
    const asset = await page.request.get(path);
    expect(asset.status(), path + " should be deployed").toBe(200);
    if (path.endsWith(".glb")) {
      const bytes = new Uint8Array(await asset.body());
      expect(bytes.length).toBeGreaterThan(12_000_000);
      expect(String.fromCharCode(...bytes.slice(0, 4))).toBe("glTF");
    }
  }
});
