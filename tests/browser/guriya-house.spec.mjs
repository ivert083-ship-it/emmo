import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test.beforeEach(async () => { await mkdir("artifacts", { recursive: true }); });
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });

test("390x844 Guriya loads the same rigged doll and outfit controls react to taps", async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.locator(".mobile-menu-btn").click();
  const guriyaLink = page.locator('.nav-tab[data-tab="dollTab"]');
  await expect(guriyaLink).toBeVisible();
  await guriyaLink.click();
  await expect(page.locator("#dollTab")).toHaveClass(/active/);
  await expect(page.locator("#guriya3DCanvas")).toBeVisible();
  await page.waitForFunction(() => window.__guriyaHouseState?.loaded === true, null, { timeout: 60_000 });

  const initial = await page.evaluate(() => ({
    bones: window.__guriyaHouseState.skeleton.bones.length,
    clips: window.__guriyaHouseState.clips.map(clip => clip.name.toLowerCase()).sort(),
    basewear: window.__guriyaHouseState.permanentBasewearMeshes.length,
    autoPlay: window.__guriyaHouseState.mixer._actions.some(action => action.isRunning())
  }));
  expect(initial.bones).toBe(24);
  expect(initial.clips).toEqual(["run", "walk"]);
  expect(initial.basewear).toBeGreaterThan(0);
  expect(initial.autoPlay).toBe(false);

  await page.locator('[data-guriya-outfit="gharara"]').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("emmo_guriya_house_look_v1") || "{}").style)).toBe("gharara");
  await page.locator('[data-guriya-makeup="soft"]').click();
  await page.locator('[data-guriya-hair="ponytail"]').click();
  await page.locator('[data-guriya-motion="walk"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await page.locator('[data-guriya-motion="stop"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");

  await page.screenshot({ path: "artifacts/guriya-phone-390x844.png", fullPage: true });
  expect(errors).toEqual([]);
});
