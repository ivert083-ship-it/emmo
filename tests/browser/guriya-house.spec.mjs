import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test.beforeEach(async()=>{await mkdir("artifacts",{recursive:true});});
test.use({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:"block"});

test("390x844 Guriya keeps rejected suits hidden and makeup works on her face",async({page})=>{
  test.setTimeout(120000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await page.goto("/",{waitUntil:"domcontentloaded"});
  await page.locator(".mobile-menu-btn").click();
  const nav=page.locator('.nav-tab[data-tab="dollTab"]');
  await expect(nav).toBeVisible();await nav.click();
  await expect(page.locator("#dollTab")).toHaveClass(/active/);
  await page.waitForFunction(()=>window.__guriyaHouseState?.loaded===true,null,{timeout:60000});
  const state=await page.evaluate(()=>{
    const s=window.__guriyaHouseState;
    const group=label=>[...document.querySelectorAll("#dollTab .guriya-house-group")].find(el=>el.getAttribute("aria-label")===label);
    return {bones:s.skeleton.bones.length,clips:s.clips.map(c=>c.name.toLowerCase()).sort(),
      base:s.permanentBasewearMeshes.length,style:document.querySelector("#guriya3DStyle")?.value,
      outfits:s.garments.filter(m=>m.name.startsWith("Guriya.Outfit.")).length,
      kaprayHidden:!group("Kapray")||group("Kapray").hidden,
      makeupVisible:!!group("Makeup")&&!group("Makeup").hidden,
      extrasHidden:!group("Mazeed cheezen")||group("Mazeed cheezen").hidden};
  });
  expect(state.bones).toBe(24);expect(state.clips).toEqual(["run","walk"]);
  expect(state.base).toBeGreaterThan(0);expect(state.style).toBe("basewear");
  expect(state.outfits).toBe(0);expect(state.kaprayHidden).toBe(true);
  expect(state.makeupVisible).toBe(true);expect(state.extrasHidden).toBe(true);
  await expect(page.locator("[data-guriya-outfit]")).toHaveCount(0);
  await expect(page.locator("[data-guriya-makeup]")).toHaveCount(3);
  await page.locator('[data-guriya-makeup="glam"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.garments.some(m=>m.name==="Guriya.Makeup.Lipstick"))).toBe(true);
  await page.locator('[data-guriya-view="face"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.distance)).toBeCloseTo(.72,1);
  await page.screenshot({path:"artifacts/guriya-party-makeup-face-390x844.png",fullPage:true});
  await page.locator('[data-guriya-makeup="none"]').click();
  await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.garments.some(m=>m.name==="Guriya.Makeup.Lipstick"))).toBe(false);
  await page.locator('[data-guriya-makeup="soft"]').click();
  await page.locator('[data-guriya-view="full"]').click();
  await page.locator('[data-guriya-motion="walk"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.mixer._actions.some(a=>a.isRunning()))).toBe(true);
  await page.screenshot({path:"artifacts/guriya-basewear-walking-390x844.png",fullPage:true});
  await page.locator('[data-guriya-motion="stop"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");
  expect(errors).toEqual([]);
});
