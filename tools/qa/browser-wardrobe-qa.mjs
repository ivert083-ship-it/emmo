#!/usr/bin/env node
/* Real Chromium visual QA for the quarantined Grab3D wardrobe candidate.
 * Serves only the checked-out repository over localhost; it does not deploy or
 * copy any source asset into public/. Screenshots are CI evidence, not release
 * approval: final human review of body intersections remains required.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright";

const root = process.cwd();
const source = path.join(root, "public/assets/guriya-3d-wardrobe.js");
const tempModule = path.join(root, "tools/qa/.browser-wardrobe-under-test.mjs");
const glb = path.join(root, "source-assets/guriya/woman-base-character/woman-base-character-rigged.glb");
const outputDir = path.join(root, "reports/grab3d/browser-visual");
const reportPath = path.join(root, "reports/grab3d/browser-qa.json");
const styles = [
  "basewear", "shalwar", "peshwas", "gharara", "sharara", "lehenga", "maxi",
  "skirtblouse", "jeans", "hoodie", "nightwear", "abaya", "kurti", "winter"
];
const screenshotStyles = new Set(styles);

if (!fs.existsSync(glb)) throw new Error("Missing source GLB: " + glb);
fs.mkdirSync(outputDir, { recursive: true });

const sourceCode = fs.readFileSync(source, "utf8")
  .replace(/^import \* as THREE from .*$/m,
    'import * as THREE from "/node_modules/three/build/three.module.js";')
  .replace(/^import \{ GLTFLoader \} from .*$/m,
    'import { GLTFLoader } from "/node_modules/three/examples/jsm/loaders/GLTFLoader.js";')
  .replace('antialias:true,alpha:true,powerPreference:"high-performance"',
    'antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:"high-performance"');
if (sourceCode.includes("https://cdn.jsdelivr.net/npm/three@")) {
  throw new Error("Failed to rewrite external Three.js imports for local browser QA.");
}
fs.writeFileSync(tempModule, sourceCode);

const html = [
'<!doctype html>',
'<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
'<title>Guriya Browser Visual QA</title>',
'<style>*{box-sizing:border-box}body{margin:0;padding:18px;font-family:system-ui,sans-serif;background:#f4edf3;color:#241d2a}',
'h1{font-size:20px;margin:0 0 12px}#guriya3DStage{width:min(760px,100%);height:950px;max-height:78vh;min-height:600px;background:#f5e7f1;border:1px solid #d9c8d7;border-radius:18px;overflow:hidden}',
'#guriya3DCanvas{display:block;width:100%;height:100%}.controls{display:grid;grid-template-columns:repeat(4,minmax(120px,1fr));gap:8px;max-width:760px;margin:12px 0}',
'select{width:100%;padding:8px;border:1px solid #cbbaca;border-radius:8px;background:white}label{font-size:12px;display:flex;gap:5px;align-items:center;background:white;padding:6px;border-radius:6px}',
'#guriya3DWardrobeStatus{max-width:760px;padding:8px 0;font-weight:600}#guriya3DScanReport{white-space:pre-wrap;max-width:760px;font:12px/1.4 ui-monospace,monospace}',
'@media(max-width:650px){.controls{grid-template-columns:repeat(2,minmax(120px,1fr))}#guriya3DStage{height:760px}}</style>',
'<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script></head><body>',
'<h1>Guriya — actual Grab3D GLB visual QA</h1>',
'<div id="guriyaReferenceGallery">Original 3D reference gallery</div><div id="guriyaOptionalModelLibrary">Optional model studies</div>',
'<section id="guriyaRiggedWardrobePanel" hidden><div class="controls">',
'<select id="guriya3DStyle">' + styles.map(style => '<option value="' + style + '">' + style + '</option>').join("") + '</select>',
'<select id="guriya3DPalette"><option value="ruby">ruby</option><option value="emerald">emerald</option><option value="lavender">lavender</option><option value="pearl">pearl</option></select>',
'<select id="guriya3DPattern"><option value="floral">floral</option><option value="plain">plain</option><option value="paisley">paisley</option><option value="royal">royal</option></select>',
'<select id="guriya3DShoeType"><option value="flats">flats</option><option value="boots">boots</option></select>',
...["guriya3DBorder","guriya3DDupatta","guriya3DShoes","guriya3DScarf","guriya3DNecklace","guriya3DBelt","guriya3DBangles","guriya3DEarrings"].map(id => '<label><input type="checkbox" id="' + id + '" checked>' + id.replace("guriya3D","") + '</label>'),
'<select id="guriya3DAnimation"></select></div>',
'<div id="guriya3DStage"><canvas id="guriya3DCanvas"></canvas></div>',
'<div id="guriya3DWardrobeStatus" data-state="loading">Starting browser QA…</div><pre id="guriya3DScanReport" hidden></pre></section>',
'<script>window.GURIYA_RIG_URL="/source-assets/guriya/woman-base-character/woman-base-character-rigged.glb";</script>',
'<script type="module">try { await import("/tools/qa/.browser-wardrobe-under-test.mjs"); window.openGuriyaRiggedWardrobe(); await new Promise((resolve,reject)=>{ const started=Date.now(); const tick=()=>{ const n=document.getElementById("guriya3DWardrobeStatus"); if(n.dataset.state==="success") return resolve(); if(n.dataset.state==="error") return reject(new Error(n.textContent)); if(Date.now()-started>180000) return reject(new Error("Timed out loading rigged wardrobe")); requestAnimationFrame(tick); }; tick(); }); await window.scanGuriya3DRig(); window.__guriyaQaReady = true; } catch(error) { window.__guriyaQaError = String(error && error.stack || error); const n=document.getElementById("guriya3DWardrobeStatus"); n.textContent=window.__guriyaQaError; n.dataset.state="error"; }</script>',
'</body></html>'
].join("\n");

const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8"
};
const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  if (url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(html);
    return;
  }
  const requestPath = decodeURIComponent(url.pathname);
  const relativePath = requestPath.startsWith("/") ? requestPath.slice(1) : requestPath;
  const file = path.resolve(
    root,
    relativePath.startsWith("assets/") ? path.join("public", relativePath) : relativePath
  );
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end("not found"); return;
  }
  res.writeHead(200, {
    "content-type": mime[path.extname(file).toLowerCase()] || "application/octet-stream",
    "cache-control": "no-store"
  });
  fs.createReadStream(file).pipe(res);
});

let browser;
let exitCode = 0;
const report = {
  source: "source-assets/guriya/woman-base-character/woman-base-character-rigged.glb",
  rendering: "Playwright Chromium with SwiftShader software WebGL",
  styles: [], animations: [], screenshots: [], consoleErrors: [], poseScan: "", pixelMetrics: null,
  automatedChecks: "PENDING", visualFitApproval: "PENDING_HUMAN_REVIEW"
};

try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const url = "http://127.0.0.1:" + address.port;
  browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox","--disable-dev-shm-usage","--enable-webgl","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader","--disable-gpu-sandbox"]
  });
  const page = await browser.newPage({ viewport: { width: 900, height: 1180 }, deviceScaleFactor: 1 });
  page.on("pageerror", error => report.consoleErrors.push(String(error)));
  page.on("console", message => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction(() => window.__guriyaQaReady || window.__guriyaQaError, null, { timeout: 180000 });
  if (await page.evaluate(() => !!window.__guriyaQaError)) throw new Error(await page.evaluate(() => window.__guriyaQaError));
  await page.waitForTimeout(600);

  report.poseScan = await page.locator("#guriya3DScanReport").innerText();
  const missing = report.poseScan.split("\n").filter(line => line.startsWith("MISSING"));
  if (missing.length) throw new Error("Missing required bone mappings: " + missing.join("; "));

  const initialShot = path.join(outputDir, "loaded-avatar.png");
  const initialImage = await page.locator("#guriya3DCanvas").screenshot({ path: initialShot });
  report.screenshots.push(path.relative(root, initialShot));
  report.pixelMetrics = await page.evaluate(() => {
    const canvas = document.getElementById("guriya3DCanvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) throw new Error("WebGL context unavailable");
    gl.finish();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const data = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
    let nonBackground = 0;
    const colors = new Set();
    for (let i = 0; i < data.length; i += 16) {
      const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
      colors.add((r>>3)+":"+(g>>3)+":"+(b>>3)+":"+(a>>4));
      if (a > 10 && !(r > 225 && g > 205 && b > 215)) nonBackground++;
    }
    return { width:w,height:h,uniqueColorBuckets:colors.size,nonBackgroundSamples:nonBackground };
  });
  report.pixelMetrics.screenshotBytes = initialImage.length;
  report.pixelMetrics.readbackPixelsDetected = report.pixelMetrics.nonBackgroundSamples;
  if (report.pixelMetrics.width < 500 || report.pixelMetrics.height < 500 || initialImage.length < 12000) {
    throw new Error("The rendered canvas screenshot appears blank or below the minimum visual QA threshold: " + JSON.stringify(report.pixelMetrics));
  }

  for (const style of styles) {
    await page.selectOption("#guriya3DStyle", style);
    await page.evaluate(() => window.applyGuriya3DOutfit());
    const result = await page.evaluate(() => ({
      state: document.getElementById("guriya3DWardrobeStatus").dataset.state,
      message: document.getElementById("guriya3DWardrobeStatus").textContent
    }));
    if (result.state !== "success") throw new Error(style + " failed: " + result.message);
    report.styles.push({ style, ...result });
    if (screenshotStyles.has(style)) {
      await page.waitForTimeout(400);
      const file = path.join(outputDir, style + ".png");
      await page.screenshot({ path: file, fullPage: true });
      report.screenshots.push(path.relative(root, file));
    }
  }

  const options = await page.locator("#guriya3DAnimation option").evaluateAll(nodes => nodes.map(x => ({value:x.value,label:x.textContent})));
  for (const name of ["walk","run"]) {
    const item = options.find(x => x.label.toLowerCase().includes(name));
    if (!item) throw new Error("Animation " + name + " is missing from the browser selector.");
    await page.selectOption("#guriya3DAnimation", item.value);
    await page.evaluate(() => window.playGuriya3DAnimation());
    await page.waitForTimeout(1200);
    const file = path.join(outputDir, "animation-" + name + ".png");
    await page.screenshot({ path: file, fullPage: true });
    report.animations.push({ name, screenshot: path.relative(root, file) });
    report.screenshots.push(path.relative(root, file));
  }

  await page.evaluate(() => window.closeGuriyaRiggedWardrobe());
  await page.waitForFunction(() =>
    document.getElementById("guriyaRiggedWardrobePanel").hidden &&
    !document.getElementById("guriyaReferenceGallery").hidden &&
    !document.getElementById("guriyaOptionalModelLibrary").hidden
  );
  report.singleViewerSwitch = "PASS: rigged panel hidden; reference gallery and optional library restored.";
  await page.evaluate(() => window.openGuriyaRiggedWardrobe());
  await page.waitForFunction(() =>
    !document.getElementById("guriyaRiggedWardrobePanel").hidden &&
    document.getElementById("guriyaReferenceGallery").hidden &&
    document.getElementById("guriyaOptionalModelLibrary").hidden
  );
  report.singleViewerSwitch += " PASS: rigged panel reopened as the only visible viewer.";
  if (report.consoleErrors.length) throw new Error("Browser console errors: " + report.consoleErrors.slice(0,10).join(" | "));
  report.status = "RENDER_PASS_REVIEW_REQUIRED";
  report.automatedChecks = "PASS";
  report.visualFitApproval = "PENDING_HUMAN_REVIEW";
  report.summary = "Real Grab3D GLB rendered in Chromium; 14 outfit prototypes, bone mappings and Walk/Run controls passed automated checks. Every outfit screenshot is saved for human review; this is not a collision-free garment approval.";
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  exitCode = 1;
  report.status = "FAIL";
  report.error = String(error && error.stack || error);
  console.error(JSON.stringify(report, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
  try { fs.unlinkSync(tempModule); } catch {}
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
}
process.exitCode = exitCode;
