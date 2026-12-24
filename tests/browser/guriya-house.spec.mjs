import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test.beforeEach(async () => { await mkdir("artifacts", { recursive: true }); });
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block" });

test("390x844 Guriya keeps unfinished wardrobe controls hidden and the doll still moves", async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.locator(".mobile-menu-btn").click();
  const link = page.locator('.nav-tab[data-tab="dollTab"]');
  await expect(link).toBeVisible();
  await link.click();
  await expect(page.locator("#dollTab")).toHaveClass(/active/);
  await expect(page.locator("#guriya3DCanvas")).toBeVisible();
  await page.waitForFunction(() => window.__guriyaHouseState?.loaded === true, null, { timeout: 60_000 });

  const initial = await page.evaluate(() => {
    const state = window.__guriyaHouseState;
    return {
      bones: state.skeleton.bones.length,
      clips: state.clips.map(clip => clip.name.toLowerCase()).sort(),
      basewear: state.permanentBasewearMeshes.length,
      style: document.querySelector("#guriya3DStyle")?.value,
      unfinishedMeshes: state.garments.filter(mesh => /Guriya\\.(Outfit|Shoes|Accessory)\\./.test(mesh.name)).map(mesh => mesh.name),
      autoplay: state.mixer._actions.some(action => action.isRunning()),
      hiddenGroups: ["Kapray", "Makeup", "Mazeed cheezen"].every(label => {
        const group = [...document.querySelectorAll("#dollTab .guriya-house-group")].find(el => el.getAttribute("aria-label") === label);
        return !group || group.hidden;
      })
    };
  });
  expect(initial.bones).toBe(24);
  expect(initial.clips).toEqual(["run", "walk"]);
  expect(initial.basewear).toBeGreaterThan(0);
  expect(initial.style).toBe("basewear");
  expect(initial.unfinishedMeshes).toEqual([]);
  expect(initial.autoplay).toBe(false);
  expect(initial.hiddenGroups).toBe(true);
  await expect(page.locator("[data-guriya-outfit], [data-guriya-makeup], [data-guriya-hair]")).toHaveCount(0);

  await page.locator('[data-guriya-view="face"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(0.72, 1);
  await page.locator('[data-guriya-view="full"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(3.2, 1);
  await page.locator('[data-guriya-zoom="in"]').click();
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.distance)).toBeCloseTo(2.75, 1);

  await page.locator('[data-guriya-motion="walk"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await page.locator('[data-guriya-motion="stop"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");

  await page.screenshot({ path: "artifacts/guriya-phone-390x844.png", fullPage: true });
  expect(errors).toEqual([]);
});
