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
  if (tabId === "paintingStudioTab") {
    const gamesArt = page.locator('.nav-tab[data-tab="gamesArtTab"]');
    await expect(gamesArt).toBeVisible();
    await gamesArt.click();
    const painting = page.locator('[data-open="paintingStudioTab"]');
    await expect(painting).toBeVisible();
    await painting.click();
  } else {
    const link = page.locator('.nav-tab[data-tab="' + tabId + '"]');
    await expect(link).toBeVisible();
    await link.click();
  }
  await expect(page.locator("#" + tabId)).toHaveClass(/active/);
}

test("390x844 navigation and Painting Studio artwork survive reload", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await openSection(page, "paintingStudioTab");
  const canvas = page.locator("#emmoPaintCanvas");
  await expect(canvas).toBeVisible();
  await page.waitForFunction(() => document.querySelector("#emmoPaintCanvas")?.dataset.ready === "true");
  await expect(page.locator("#paintLayerCount")).toContainText("1");

  const drawAt = async (fraction, color) => {
    const paletteColor = color === "#ff0000" ? "#ef4444" : "#3b82f6";
    await page.locator('[data-paint-color="' + paletteColor + '"]').click();
    await canvas.scrollIntoViewIfNeeded();
    const rect = await canvas.boundingBox();
    const x = rect.x + rect.width * fraction;
    const y = rect.y + rect.height * 0.5;
    await page.mouse.move(x - 12, y);
    await page.mouse.down();
    await page.mouse.move(x + 12, y + 1, { steps: 8 });
    await page.mouse.up();
  };
  const artworkPixelCount = () => page.evaluate(() => {
    const c = document.querySelector("#emmoPaintCanvas");
    const pixels = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let count = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) count++;
    return count;
  });
  const savedLayerColorCounts = () => page.evaluate(async () => {
    const { PAINT_LAYER_STORAGE_KEY } = await import("/assets/painting-layer-engine.mjs");
    const save = JSON.parse(localStorage.getItem(PAINT_LAYER_STORAGE_KEY));
    return Promise.all(save.layers.map(async layer => {
      const image = new Image();
      image.src = layer.image;
      await image.decode();
      const probe = document.createElement("canvas");
      probe.width = image.width; probe.height = image.height;
      const ctx = probe.getContext("2d");
      ctx.drawImage(image, 0, 0);
      const data = ctx.getImageData(0, 0, probe.width, probe.height).data;
      let red = 0, blue = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 180 && data[i + 1] < 90 && data[i + 2] < 90 && data[i + 3] > 0) red++;
        if (data[i + 2] > 180 && data[i] < 100 && data[i + 2] > data[i + 1] * 1.2 && data[i + 3] > 0) blue++;
      }
      return { red, blue };
    }));
  });

  await drawAt(0.25, "#ff0000");
  await page.locator("#paintAddLayer").click();
  await expect(page.locator("#paintLayerCount")).toContainText("2");
  await drawAt(0.75, "#0000ff");
  await page.locator('[data-layer-action="opacity"]').nth(1).evaluate(el => {
    el.value = "50";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const beforeReload = await artworkPixelCount();
  expect(beforeReload).toBeGreaterThan(0);
  const layerColorsBefore = await savedLayerColorCounts();
  expect(layerColorsBefore).toHaveLength(2);
  expect(layerColorsBefore[0].red).toBeGreaterThan(0);
  expect(layerColorsBefore[1].blue).toBeGreaterThan(0);

  await page.reload();
  await openSection(page, "paintingStudioTab");
  await page.waitForFunction(() => document.querySelector("#emmoPaintCanvas")?.dataset.ready === "true");
  await expect(page.locator("#paintLayerCount")).toContainText("2");
  await expect.poll(artworkPixelCount).toBe(beforeReload);
  await expect.poll(savedLayerColorCounts).toEqual(layerColorsBefore);
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#paintSave").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^Emmo-Painting-\d+\.png$/);
  await page.screenshot({ path: "artifacts/mobile-painting-390x844.png", fullPage: true });
});

test("PaintingLayerStack persists real PNG layers and composites opacity correctly", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const result = await page.evaluate(async () => {
    const { PaintingLayerStack, PAINT_LAYER_STORAGE_KEY } = await import("/assets/painting-layer-engine.mjs");
    localStorage.removeItem(PAINT_LAYER_STORAGE_KEY);
    const stack = new PaintingLayerStack({ width: 24, height: 24 });
    const red = stack.active;
    red.context.fillStyle = "#ff0000";
    red.context.fillRect(2, 2, 5, 5);
    const blue = stack.add("Blue overlay");
    blue.context.fillStyle = "#0000ff";
    blue.context.fillRect(12, 12, 5, 5);
    stack.setOpacity(blue.id, 0.5);
    const composite = document.createElement("canvas");
    composite.width = 24; composite.height = 24;
    const ctx = composite.getContext("2d");
    const sample = () => [
      Array.from(ctx.getImageData(3, 3, 1, 1).data),
      Array.from(ctx.getImageData(13, 13, 1, 1).data)
    ];
    stack.composite(ctx);
    const before = sample();
    const saved = stack.persist();
    const restored = new PaintingLayerStack({ width: 24, height: 24 });
    const loaded = await restored.load();
    restored.composite(ctx);
    return { before, after: sample(), saved: saved.ok, loaded: loaded.ok, layerCount: restored.layers.length };
  });
  expect(result.saved).toBe(true);
  expect(result.loaded).toBe(true);
  expect(result.layerCount).toBe(2);
  expect(result.before[0][0]).toBe(255);
  expect(result.before[0][3]).toBe(255);
  expect(result.before[1][2]).toBe(255);
  expect(result.before[1][3]).toBeGreaterThanOrEqual(126);
  expect(result.before[1][3]).toBeLessThanOrEqual(129);
  expect(result.after).toEqual(result.before);
});

test("Guriya hides rejected suits and unfinished style tools while keeping makeup, camera and motion usable", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await openSection(page, "dollTab");
  await expect(page.locator("#guriya3DStage")).toBeVisible();
  await page.waitForFunction(() => window.__guriyaHouseState?.loaded === true, null, { timeout: 60_000 });

  const safeUi = await page.evaluate(() => {
    const group = label => [...document.querySelectorAll("#dollTab .guriya-house-group")]
      .find(el => el.getAttribute("aria-label") === label);
    const state = window.__guriyaHouseState;
    return {
      kaprayHidden: !group("Kapray") || group("Kapray").hidden,
      makeupVisible: !!group("Makeup") && !group("Makeup").hidden,
      extrasHidden: !group("Mazeed cheezen") || group("Mazeed cheezen").hidden,
      style: document.querySelector("#guriya3DStyle")?.value,
      outfits: state.garments.filter(mesh => mesh.name.startsWith("Guriya.Outfit.")).length,
      bones: state.skeleton.bones.length
    };
  });
  expect(safeUi.kaprayHidden).toBe(true);
  expect(safeUi.makeupVisible).toBe(true);
  expect(safeUi.extrasHidden).toBe(true);
  expect(safeUi.style).toBe("basewear");
  expect(safeUi.outfits).toBe(0);
  expect(safeUi.bones).toBe(24);
  await expect(page.locator("[data-guriya-outfit], [data-guriya-hair], [data-guriya-colour], [data-guriya-pattern], [data-guriya-extra]")).toHaveCount(0);
  await expect(page.locator("[data-guriya-makeup]")).toHaveCount(3);

  await page.locator('[data-guriya-view="face"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(0.72, 1);
  await page.locator('[data-guriya-view="full"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(3.2, 1);
  await page.locator('[data-guriya-zoom="in"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(2.75, 1);
  await page.locator('[data-guriya-motion="walk"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.mixer._actions.some(a => a.isRunning()))).toBe(true);
  await page.locator('[data-guriya-motion="stop"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");
  await page.screenshot({ path: "artifacts/guriya-safe-controls-phone-390x844.png", fullPage: true });
});
