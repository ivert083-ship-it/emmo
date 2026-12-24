import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test.beforeEach(async () => { await mkdir("artifacts", { recursive: true }); });

async function openGuriya(page) {
  const menu = page.locator(".mobile-menu-btn");
  if (await menu.isVisible()) {
    await menu.click();
  }
  const link = page.locator('.nav-tab[data-tab="dollTab"]');
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page.locator("#dollTab")).toHaveClass(/active/);
  await expect(page.locator("#guriya3DCanvas")).toBeVisible();
}

test("Guriya is one 24-joint moving doll with tappable clothes, hair and makeup", async ({ page }, testInfo) => {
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
      playing: Boolean(s.mixer?._actions?.some(action => action.isRunning()))
    };
  });
  expect(initial.bones).toBe(24);
  expect(initial.clips).toEqual(["run", "walk"]);
  expect(initial.basewearMeshes).toBeGreaterThan(0);
  expect(initial.canvasWidth).toBeGreaterThan(0);
  expect(initial.canvasHeight).toBeGreaterThan(0);
  expect(initial.playing).toBe(false);

  await page.locator('[data-guriya-outfit="shalwar"]').click();
  await expect(page.locator('[data-guriya-outfit="shalwar"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("emmo_guriya_house_look_v1") || "{}").style)).toBe("shalwar");
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.garments.some(mesh => mesh.name === "Guriya.Outfit.ContinuousBodiceAndSleeves"))).toBe(true);

  await page.locator('[data-guriya-colour="emerald"]').click();
  await page.locator('[data-guriya-pattern="floral"]').click();
  await page.locator('[data-guriya-hair="bun"]').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("emmo_guriya_house_look_v1") || "{}").hair)).toBe("bun");
  await page.locator('[data-guriya-makeup="glam"]').click();

  const beauty = await page.evaluate(() => {
    const s = window.__guriyaHouseState;
    const lips = s.garments.find(mesh => mesh.name === "Guriya.Makeup.Lipstick");
    const bun = s.garments.find(mesh => mesh.name === "Guriya.Hair.Bun");
    const head = s.skeleton.bones.find(bone => /head/i.test(bone.name));
    return {
      lips: Boolean(lips),
      bun: Boolean(bun),
      lipsFollowSameHead: Boolean(lips && head && lips.skeleton.bones.includes(head)),
      headName: head?.name || null,
      garmentNames: s.garments.map(mesh => mesh.name),
      skinnedClothes: s.garments.filter(mesh => mesh.isSkinnedMesh).length,
      saved: JSON.parse(localStorage.getItem("emmo_guriya_house_look_v1") || "{}")
    };
  });
  expect(beauty.lips).toBe(true);
  expect(beauty.bun, `hair=${beauty.saved.hair}; head=${beauty.headName}; meshes=${beauty.garmentNames.join(", ")}`).toBe(true);
  expect(beauty.lipsFollowSameHead).toBe(true);
  expect(beauty.skinnedClothes).toBeGreaterThan(0);
  expect(beauty.saved.palette).toBe("emerald");
  expect(beauty.saved.pattern).toBe("floral");
  expect(beauty.saved.hair).toBe("bun");
  expect(beauty.saved.makeup).toBe("glam");

  await page.locator('[data-guriya-extra="accessories"]').click();
  const walkButton = page.locator('[data-guriya-motion="walk"]');
  await walkButton.scrollIntoViewIfNeeded();
  await expect(walkButton).toBeVisible();
  await walkButton.click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.mixer._actions.some(action => action.isRunning()))).toBe(true);
  const runButton = page.locator('[data-guriya-motion="run"]');
  await runButton.scrollIntoViewIfNeeded();
  await expect(runButton).toBeVisible();
  await runButton.click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("daur rahi hai");
  const stopButton = page.locator('[data-guriya-motion="stop"]');
  await stopButton.scrollIntoViewIfNeeded();
  await expect(stopButton).toBeVisible();
  await stopButton.click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");
  await expect.poll(() => page.evaluate(() => window.__guriyaHouseState.mixer._actions.some(action => action.isRunning()))).toBe(false);

  await page.screenshot({ path: `artifacts/guriya-${testInfo.project.name}.png`, fullPage: true });
  expect(pageErrors, "uncaught browser errors").toEqual([]);
  expect(consoleErrors, "browser console errors").toEqual([]);
});
