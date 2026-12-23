import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test.beforeEach(async () => { await mkdir("artifacts", { recursive: true }); });

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });

async function openSection(page, tabId) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    if (document.body.classList.contains("arcade-play-active")) window.closeArcadePlay?.();
    document.getElementById("arcadePlayOverlay")?.classList.remove("is-open");
    document.getElementById("arcadePlayOverlay")?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("arcade-play-active", "arcade-fullscreen");
  });
  const menu = page.locator(".mobile-menu-btn");
  await expect(menu).toBeVisible();
  await menu.click();
  const link = page.locator('.nav-tab[data-tab="' + tabId + '"]');
  await expect(link).toBeVisible();
  await link.click();
  await expect(page.locator("#" + tabId)).toHaveClass(/active/);
}

test("390x844 navigation and Painting Studio drawing survive reload with real PNG pixels", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await openSection(page, "paintingStudioTab");
  const canvas = page.locator("#emmoPaintCanvas");
  await expect(canvas).toBeVisible();
  await expect(page.locator("#paintLayerCount")).toContainText("1");

  const drawAt = async (fraction, color) => {
    await page.locator("#paintColor").evaluate((el, value) => {
      el.value = value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, color);
    const rect = await canvas.boundingBox();
    const x = rect.x + rect.width * fraction;
    const y = rect.y + rect.height * 0.5;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 1, y + 1, { steps: 2 });
    await page.mouse.up();
  };

  await drawAt(0.25, "#ff0000");
  await page.locator("#paintAddLayer").click();
  await expect(page.locator("#paintLayerCount")).toContainText("2");
  await drawAt(0.75, "#0000ff");
  await page.locator('[data-layer-action="opacity"]').nth(1).evaluate(el => {
    el.value = "50";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });

  const readPixels = () => page.evaluate(() => {
    const canvas = document.querySelector("#emmoPaintCanvas");
    const ctx = canvas.getContext("2d");
    const sample = (fraction) => {
      const x = Math.round(canvas.width * fraction);
      const y = Math.round(canvas.height * 0.5);
      return Array.from(ctx.getImageData(x, y, 1, 1).data);
    };
    return { red: sample(0.25), blue: sample(0.75) };
  });
  const beforeReload = await readPixels();
  expect(beforeReload.red[0]).toBeGreaterThan(180);
  expect(beforeReload.red[3]).toBeGreaterThan(220);
  expect(beforeReload.blue[2]).toBeGreaterThan(150);
  expect(beforeReload.blue[3]).toBeGreaterThan(80);
  expect(beforeReload.blue[3]).toBeLessThan(190);

  await page.reload();
  await openSection(page, "paintingStudioTab");
  await expect.poll(readPixels).toEqual(beforeReload);
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#paintSave").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/Emmo-Painting-.*\.png$/);
  await page.screenshot({ path: "artifacts/mobile-painting-390x844.png", fullPage: true });
});

test("Guriya local outfit retry loads a model and camera targets the full body on mobile", async ({ page }) => {
  await page.goto("/");
  await openSection(page, "dollTab");
  const viewer = page.locator("#guriyaLookViewer");
  await expect(viewer).toBeVisible();
  await page.locator("#guriyaLookRetry").click();
  await page.waitForFunction(() => {
    const el = document.querySelector("#guriyaLookViewer");
    return !!el && el.modelIsVisible === true && typeof el.getDimensions === "function";
  }, null, { timeout: 45000 });

  const metrics = await viewer.evaluate(el => {
    const dimensions = el.getDimensions();
    const center = el.getBoundingBoxCenter();
    const target = el.getCameraTarget();
    const orbit = el.getCameraOrbit();
    return {
      width: dimensions.x, height: dimensions.y, depth: dimensions.z,
      centerY: center.y, targetY: target.y,
      radius: orbit.radius, fieldOfView: el.getFieldOfView(),
      source: el.getAttribute("src")
    };
  });
  expect(metrics.height).toBeGreaterThan(1);
  expect(metrics.width).toBeGreaterThan(0.2);
  expect(metrics.radius).toBeGreaterThan(0);
  expect(Math.abs(metrics.targetY - metrics.centerY)).toBeLessThan(metrics.height * 0.3);
  await page.screenshot({ path: "artifacts/guriya-full-body-mobile-390x844.png", fullPage: true });
});
