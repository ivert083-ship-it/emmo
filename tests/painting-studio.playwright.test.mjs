import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
let playwright;
try { playwright = await import("playwright"); } catch { /* CI installs Playwright. */ }

test("Painting Studio draws pixels with every paint tool, supports undo/export and touch", { skip: !playwright }, async () => {
  const port = 18767;
  const server = spawn(process.execPath, ["server.mjs"], { env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
  let browser;
  const screenshots = "test-results/painting-studio";
  const fs = await import("node:fs/promises");
  await fs.mkdir(screenshots, { recursive: true });
  const consoleErrors = [];
  try {
    const origin = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 40; i++) { try { const r = await fetch(origin); if (r.ok) { ready = true; break; } } catch {} await new Promise(r => setTimeout(r, 250)); }
    assert.ok(ready, "local app server did not start");
    browser = await playwright.chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();
    page.on("console", msg => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
    page.on("pageerror", error => consoleErrors.push(error.message));
    await page.goto(origin + "/index.html");
    await page.evaluate(() => goToStudioTab("paintingStudioTab"));
    const canvas = page.locator("#emmoPaintCanvas");
    await canvas.waitFor({ state: "visible" });
    await page.waitForFunction(() => { const c = document.querySelector("#emmoPaintCanvas"); return c && c.getBoundingClientRect().width > 200; });
    const diagnostics = await page.evaluate(() => {
      const c = document.querySelector("#emmoPaintCanvas"), r = c.getBoundingClientRect(), p = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return { rect: { x:r.x,y:r.y,width:r.width,height:r.height }, backing: { width:c.width,height:c.height }, target:p?.id || p?.className || p?.tagName, computed: { display:getComputedStyle(c).display, width:getComputedStyle(c).width, height:getComputedStyle(c).height, touchAction:getComputedStyle(c).touchAction, pointerEvents:getComputedStyle(c).pointerEvents } };
    });
    console.log("PAINT_CANVAS_DIAGNOSTICS", JSON.stringify(diagnostics));
    assert.ok(diagnostics.rect.width > 200 && diagnostics.rect.height > 100, "canvas must have a real visible box");
    assert.equal(diagnostics.target, "emmoPaintCanvas", "canvas center must receive pointer input");
    const countPixels = () => page.evaluate(() => {
      const c=document.querySelector("#emmoPaintCanvas"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0,hash=2166136261;
      for(let i=0;i<d.length;i+=4){if(d[i+3]>8)n++;hash=Math.imul(hash^d[i],16777619)}
      return { nonTransparent:n,hash:hash>>>0 };
    });
    const box = await canvas.boundingBox();
    const x = box.x + box.width*.32, y=box.y+box.height*.48;
    const draw = async () => { await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+box.width*.28,y+box.height*.16,{steps:12});await page.mouse.up(); };
    const drawingTools = ["brush","pencil","marker","highlighter","eraser","spray","airbrush","watercolor","calligraphy","bucket","line","rect","ellipse","arrow","text"];
    for (const tool of drawingTools) {
      await page.evaluate(() => { const c=document.querySelector("#emmoPaintCanvas");c.getContext("2d").clearRect(0,0,c.width,c.height); });
      if (tool === "eraser") {
        await page.locator('[data-paint-tool="brush"]').click(); await draw();
        await page.locator('[data-paint-tool="eraser"]').click();
      } else await page.locator(`[data-paint-tool="${tool}"]`).click();
      if (tool === "text") page.once("dialog", dialog => dialog.accept("EMMO ART"));
      const before = await countPixels();
      await fs.writeFile(`${screenshots}/${tool}-before.png`, await canvas.screenshot());
      await draw();
      const after = await countPixels();
      await fs.writeFile(`${screenshots}/${tool}-after.png`, await canvas.screenshot());
      assert.notDeepEqual(after, before, `${tool} should change canvas pixels`);
    }
    await page.locator('[data-paint-tool="brush"]').click();
    await page.evaluate(() => { const c=document.querySelector("#emmoPaintCanvas");c.getContext("2d").clearRect(0,0,c.width,c.height); });
    const empty = await countPixels(); await draw(); const painted = await countPixels();
    assert.notDeepEqual(painted,empty,"brush must paint");
    await page.locator("#paintUndo").click();
    assert.deepEqual(await countPixels(),empty,"undo must restore exact previous pixels");
    await page.locator("#paintRedo").click();
    assert.deepEqual(await countPixels(),painted,"redo must restore the stroke");
    const downloadPromise = page.waitForEvent("download");
    await page.locator("#paintSave").click();
    const download = await downloadPromise;
    assert.match(download.suggestedFilename(), /\.png$/i);
    const path = await download.path(); const stat = await fs.stat(path);
    assert.ok(stat.size > 1000,"exported PNG must be non-empty");
    await page.locator('[data-paint-tool="eyedropper"]').click();
    const pickerBefore = await countPixels();
    await draw();
    assert.deepEqual(await countPixels(),pickerBefore,"colour picker must not paint pixels");
    assert.match(await page.locator("#paintColor").inputValue(), /^#[0-9a-f]{6}$/i);
    await page.locator('[data-paint-tool="pointer"]').click();
    const pointerBefore = await countPixels();
    await draw();
    assert.deepEqual(await countPixels(),pointerBefore,"pointer tool is navigation-only and must not paint");
    await page.locator("#paintStamp").selectOption("heart");
    await page.locator("#paintStampAdd").click();
    assert.ok((await countPixels()).nonTransparent>0,"heart stamp should draw");
    await page.locator("#paintTemplate").selectOption("butterfly");
    await page.locator("#paintTemplateAdd").click();
    assert.ok((await countPixels()).nonTransparent>0,"colouring template should draw outlines");
    await page.locator("#paintBackground").selectOption("#fff1f7");
    await page.locator("#paintBackgroundApply").click();
    assert.ok((await countPixels()).nonTransparent>0,"background should fill canvas");
    await page.screenshot({ path: `${screenshots}/desktop-final.png`, fullPage: true });
    assert.deepEqual(consoleErrors,[],"no browser console or page errors");

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const touchPage = await mobile.newPage();
    await touchPage.goto(origin + "/index.html");
    await touchPage.evaluate(() => goToStudioTab("paintingStudioTab"));
    const touchCanvas = touchPage.locator("#emmoPaintCanvas");
    await touchCanvas.waitFor({ state: "visible" });
    await touchPage.evaluate(() => {
      const c=document.querySelector("#emmoPaintCanvas"),r=c.getBoundingClientRect(),opts={bubbles:true,cancelable:true,pointerId:77,pointerType:"touch",isPrimary:true,pressure:.7};
      c.dispatchEvent(new PointerEvent("pointerdown",{...opts,clientX:r.left+r.width*.2,clientY:r.top+r.height*.5}));
      c.dispatchEvent(new PointerEvent("pointermove",{...opts,clientX:r.left+r.width*.65,clientY:r.top+r.height*.65}));
      c.dispatchEvent(new PointerEvent("pointerup",{...opts,clientX:r.left+r.width*.75,clientY:r.top+r.height*.7,pressure:0}));
    });
    const mobilePixels = await touchPage.evaluate(() => { const c=document.querySelector("#emmoPaintCanvas"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>8)n++;return n; });
    assert.ok(mobilePixels>0,"touch-emulated drag must draw pixels at 390x844");
    await touchPage.screenshot({ path: `${screenshots}/mobile-touch.png`, fullPage: true });
    await mobile.close();
  } finally {
    if(browser) await browser.close();
    server.kill("SIGTERM");
  }
});
