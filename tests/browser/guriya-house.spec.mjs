import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test.beforeEach(async()=>{await mkdir("artifacts",{recursive:true});});
test.use({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:"block"});
test("390x844 Guriya renders three suits, makeup, jewellery and front/side/walking views",async({page})=>{
 test.setTimeout(150000);const errors=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 await page.goto("/",{waitUntil:"domcontentloaded"});await page.locator(".mobile-menu-btn").click();
 const nav=page.locator('.nav-tab[data-tab="dollTab"]');await expect(nav).toBeVisible();await nav.click();
 await expect(page.locator("#dollTab")).toHaveClass(/active/);await expect(page.locator("#guriya3DCanvas")).toBeVisible();
 await page.waitForFunction(()=>window.__guriyaHouseState?.loaded===true,null,{timeout:60000});
 const state=await page.evaluate(()=>{
  const s=window.__guriyaHouseState;
  return {bones:s.skeleton.bones.length,clips:s.clips.map(c=>c.name.toLowerCase()).sort(),
   base:s.permanentBasewearMeshes.length,style:document.querySelector("#guriya3DStyle")?.value,
   garments:s.garments.filter(m=>/Guriya\.(Outfit|Shoes|Accessory)\./.test(m.name)).length,
   stopped:!s.mixer._actions.some(a=>a.isRunning()),
   visible:["Kapray","Makeup","Mazeed cheezen"].every(label=>{const g=[...document.querySelectorAll("#dollTab .guriya-house-group")].find(x=>x.getAttribute("aria-label")===label);return Boolean(g&&!g.hidden);})};
 });
 expect(state.bones).toBe(24);expect(state.clips).toEqual(["run","walk"]);expect(state.base).toBeGreaterThan(0);
 expect(state.style).toBe("shalwar");expect(state.garments).toBeGreaterThan(0);expect(state.stopped).toBe(true);expect(state.visible).toBe(true);
 await expect(page.locator("[data-guriya-outfit]")).toHaveCount(3);await expect(page.locator("[data-guriya-makeup]")).toHaveCount(3);
 await expect(page.locator('[data-guriya-extra="accessories"]')).toBeVisible();
 await expect(page.locator("#guriya3DWardrobeStatus")).not.toContainText(/bones|animation clips/i);
 await page.locator('[data-guriya-makeup="glam"]').click();
 await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.garments.some(m=>m.name==="Guriya.Makeup.Lipstick"))).toBe(true);
 await page.locator('[data-guriya-makeup="soft"]').click();
 await page.locator('[data-guriya-extra="accessories"]').click();
 await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.garments.some(m=>m.name==="Guriya.Accessory.Necklace"))).toBe(false);
 await page.locator('[data-guriya-extra="accessories"]').click();
 await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.garments.some(m=>m.name==="Guriya.Accessory.Necklace"))).toBe(true);
 const suits=[{id:"shalwar",file:"lawn-suit"},{id:"peshwas",file:"chikankari-peshwas"},{id:"lehenga",file:"bridal-lehenga"}];
 for(const suit of suits){
  await page.locator('[data-guriya-outfit="'+suit.id+'"]').click();
  await page.waitForFunction(id=>document.querySelector("#guriya3DStyle")?.value===id&&window.__guriyaHouseState.garments.some(m=>m.name.startsWith("Guriya.Outfit.")),suit.id,{timeout:15000});
  await page.locator('[data-guriya-view="full"]').click();
  await page.locator("#guriya3DCanvas").screenshot({path:"artifacts/guriya-"+suit.file+"-front.png"});
  await page.locator('[data-guriya-view="side"]').click();
  await page.locator("#guriya3DCanvas").screenshot({path:"artifacts/guriya-"+suit.file+"-side.png"});
  await page.locator('[data-guriya-view="full"]').click();await page.locator('[data-guriya-motion="walk"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("chal rahi hai");
  await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.mixer._actions.some(a=>a.isRunning()))).toBe(true);
  await page.waitForTimeout(900);
  await page.locator("#guriya3DCanvas").screenshot({path:"artifacts/guriya-"+suit.file+"-walking.png"});
  await page.locator('[data-guriya-motion="stop"]').click();
  await expect(page.locator("#guriya3DWardrobeStatus")).toContainText("ruk gayi");
  await expect.poll(()=>page.evaluate(()=>window.__guriyaHouseState.mixer._actions.some(a=>a.isRunning()))).toBe(false);
 }
 await page.screenshot({path:"artifacts/guriya-phone-390x844.png",fullPage:true});
 expect(errors).toEqual([]);
});
