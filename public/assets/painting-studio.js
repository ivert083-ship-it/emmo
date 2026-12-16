/* EMMO Acrylic Painting Studio — powered by the MIT-licensed Paint Engine.
   Local-only drawing: no upload, account, API call or network dependency. */
(() => {
 "use strict";
 let paint = null;
 const $ = id => document.getElementById(id);
 function init() {
   const host = $("emmoPaintCanvasWrap");
   if (!host || !window.PaintEngine) return;
   paint = window.PaintEngine.mount(host, {
     palette: ["#ec4899","#8b5cf6","#0ea5e9","#10b981","#f59e0b","#ef4444","#111827"],
     color: $("paintColor")?.value || "#ec4899",
     scale: 1.25,
     paper: true,
     budget: { maxMarks: 180 }
   });
   paint.canvas.className = "paint-canvas paint-engine-canvas";
   paint.canvas.setAttribute("aria-label", "EMMO acrylic painting canvas");
   paint.canvas.style.width = "100%";
   paint.canvas.style.height = "100%";
   paint.canvas.style.display = "block";
   paint.canvas.style.touchAction = "none";
   const color = $("paintColor");
   if (color) color.addEventListener("input", () => { if (paint) paint.color = color.value; });
 }
 window.addEventListener("DOMContentLoaded", init);
 window.emmoPaintSetColor = value => {
   const color = $("paintColor");
   if (color) color.value = value;
   if (paint) paint.color = value;
 };
 window.emmoPaintUndo = () => { if (paint) paint.undo(); };
 window.emmoPaintClear = () => { if (paint) paint.clear(); };
 window.emmoPaintSplat = () => {
   if (!paint) return;
   const c = paint.canvas;
   paint.splat(c.clientWidth * (0.2 + Math.random() * 0.6), c.clientHeight * (0.2 + Math.random() * 0.6), {
     color: $("paintColor")?.value || "#ec4899",
     size: 36 + Math.random() * 64
   });
 };
 window.emmoPaintSave = () => {
   if (!paint) return;
   paint.flush();
   paint.canvas.toBlob(blob => {
     if (!blob) { window.showToast?.("Painting export nahi ho saki."); return; }
     const url = URL.createObjectURL(blob);
     const a = document.createElement("a");
     a.href = url; a.download = "Emmo-Acrylic-Painting.png"; a.click();
     setTimeout(() => URL.revokeObjectURL(url), 1500);
     window.showToast?.("Acrylic painting save ho gayi 🎨");
   }, "image/png");
 };
})();
