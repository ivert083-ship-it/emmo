import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test.beforeEach(async()=>{await mkdir("artifacts",{recursive:true});});
async function openGuriya(page){
 const menu=page.locator(".mobile-menu-btn");if(await menu.isVisible())await menu.click();
 const link=page.locator('.nav-tab[data-tab="dollTab"]');await link.scrollIntoViewIfNeeded();await link.click();
 await expect(page.locator("#dollTab")).toHaveClass(/active/);await expect(page.locator("#guriya3DCanvas")).toBeVisible();
}
test("Guriya keeps unapproved suits hidden, makeup available and movement tap-only",async({page},testInfo)=>{
 test.setTimeout(120000);const cErrors=[],pErrors=[];
 page.on("console",m=>{if(m.type()==="error")cErrors.push(m.text());});page.on("pageerror",x=>pErrors.push(x.message));
 await page.goto("/",{waitUntil:"domcontentloaded"});await openGuriya(page);
 await page.waitForFunction(()=>window.__guriyaHouseState?.loaded===true,null,{timeout:60000});
 const v=await page.evaluate(()=>{
  const s=window.__guriyaHouseState,group=label=>[...document.querySelectorAll("#dollTab .guriya-house-group")].find(x=>x.getAttribute("aria-label")===label);
  return {bones:s.skeleton.bones.length,clips:s.clips.map(c=>c.name.toLowerCase()).sort(),base:s.permanentBasewearMeshes.length,
   style:document.querySelector("#guriya3DStyle")?.value,width:document.querySelector("#guriya3DCanvas")?.width||0,
   height:document.querySelector("#guriya3DCanvas")?.height||0,outfits:s.garments.filter(m=>m.name.startsWith("Guriya.Outfit.")).length,
   kaprayHidden:!group("Kapray")||group("Kapray").hidden,makeupVisible:!!group("Makeup")&&!group("Makeup").hidden,
   extrasHidden:!group("Mazeed cheezen")||group("Mazeed cheezen").hidden,
   playing:Boolean(s.mixer?._actions?.some(a=>a.isRunning()))};
 });
 expect(v.bones).toBe(24);expect(v.clips).toEqual(["run","walk"]);expect(v.base).toBeGreaterThan(0);
 expect(v.width).toBeGreaterThan(0);expect(v.height).toBeGreaterThan(0);expect(v.style).toBe("basewear");
 expect(v.outfits).toBe(0);expect(v.kaprayHidden).toBe(true);expect(v.makeupVisible).toBe(true);expect(v.extrasHidden).toBe(true);expect(v.playing).toBe(false);
 await expect(page.locator("[data-guriya-outfit]")).toHaveCount(0);await expect(page.locator("[data-guriya-makeup]")).toHaveCount(3);
 await page.locator('[data-guriya-view="face"]').click();await page.locator('[data-guriya-view="full"]').click();
 await page.locator('[data-guriya-motion="walk"]').click();await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
 await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.mixer._actions.some(a=>a.isRunning()))).toBe(true);
 await page.locator('[data-guriya-motion="run"]').click();await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("daur rahi hai");
 await page.locator('[data-guriya-motion="stop"]').click();await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");
 await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.mixer._actions.some(a=>a.isRunning()))).toBe(false);
 await page.screenshot({path:"artifacts/guriya-safe-"+testInfo.project.name+".png",fullPage:false});
 expect(pErrors).toEqual([]);expect(cErrors).toEqual([]);
});
