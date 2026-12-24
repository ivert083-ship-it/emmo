import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test.beforeEach(async () => { await mkdir("artifacts", { recursive: true }); });

async function openGuriya(page) {
  const menu = page.locator(".mobile-menu-btn");
  if (await menu.isVisible()) await menu.click();
  const link = page.locator('.nav-tab[data-tab="dollTab"]');
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page.locator("#dollTab")).toHaveClass(/active/);
  await expect(page.locator("#guriya3DCanvas")).toBeVisible();
}

test("Guriya keeps unfinished wardrobe controls hidden while the 24-joint doll moves", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await openGuriya(page);
  await page.waitForFunction(() => window.__guriyaHouseState?.loaded === true, null, { timeout: 60_000 });

  const initial = await page.evaluate(() => {
    const s = window.__guriyaHouseState;
    return {
      bones: s.skeleton?.bones?.length || 0,
      clips: s.clips.map(clip => clip.name.toLowerCase()).sort(),
      basewearMeshes: s.permanentBasewearMeshes?.length || 0,
      canvasWidth: document.querySelector("#guriya3DCanvas")?.width || 0,
      canvasHeight: document.querySelector("#guriya3DCanvas")?.height || 0,
      style: document.querySelector("#guriya3DStyle")?.value,
      hiddenGroups: ["Kapray", "Makeup", "Mazeed cheezen"].every(label => {
        const group = [...document.querySelectorAll("#dollTab .guriya-house-group")].find(el => el.getAttribute("aria-label") === label);
        return !group || group.hidden;
      }),
      unfinishedMeshes: s.garments.filter(mesh => /Guriya\\.(Outfit|Shoes|Accessory)\\./.test(mesh.name)).map(mesh => mesh.name),
      playing: Boolean(s.mixer?._actions?.some(action => action.isRunning()))
    };
  });
  expect(initial.bones).toBe(24);
  expect(initial.clips).toEqual(["run", "walk"]);
  expect(initial.basewearMeshes).toBeGreaterThan(0);
  expect(initial.canvasWidth).toBeGreaterThan(0);
  expect(initial.canvasHeight).toBeGreaterThan(0);
  expect(initial.style).toBe("basewear");
  expect(initial.hiddenGroups).toBe(true);
  expect(initial.unfinishedMeshes).toEqual([]);
  expect(initial.playing).toBe(false);
  await expect(page.locator("[data-guriya-outfit], [data-guriya-makeup], [data-guriya-hair]")).toHaveCount(0);

  await page.locator('[data-guriya-view="face"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(0.72, 1);
  await page.locator('[data-guriya-view="full"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(2.95, 1);
  await page.locator('[data-guriya-view="side"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.yaw)).toBeCloseTo(Math.PI / 2, 1);

  const walkButton = page.locator('[data-guriya-motion="walk"]');
  await walkButton.scrollIntoViewIfNeeded();
  await walkButton.click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.mixer._actions.some(action => action.isRunning()))).toBe(true);
  const runButton = page.locator('[data-guriya-motion="run"]');
  await runButton.scrollIntoViewIfNeeded();
  await runButton.click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("daur rahi hai");
  const stopButton = page.locator('[data-guriya-motion="stop"]');
  await stopButton.scrollIntoViewIfNeeded();
  await stopButton.click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.mixer._actions.some(action => action.isRunning()))).toBe(false);

  await page.screenshot({ path: `artifacts/guriya-${testInfo.project.name}.png`, fullPage: true });
  expect(pageErrors, "uncaught browser errors").toEqual([]);
  expect(consoleErrors, "browser console errors").toEqual([]);
});
