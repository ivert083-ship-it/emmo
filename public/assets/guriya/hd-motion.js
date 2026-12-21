/* EMMO Guriya HD Beauty Studio v3 — procedural motion engine.
   Idle life (breathing, blinking, sway, dupatta flow, jhumka swing, glint, sparkles)
   plus interactive movements (wave, giggle, twirl). Pure CSS/SVG animation driven
   from JS; no external assets. Timings follow common animation practice:
   human blink ~100-400ms every 2-10s (eye research syntheses), calm breathing
   ~13-17 breaths/min, secondary motion delayed and smaller than the driving
   motion (Disney 12 principles: follow-through & overlapping action). */
(function () {
"use strict";

const STYLE_ID = "emmo-hd-motion-style";
const HEAD_LAYERS = ["layerHijabBack", "layerHairBack", "layerFace", "layerMakeup", "layerHairFront", "layerHijabFront"];
const DOLL_LAYERS = ["layerHijabBack", "layerHairBack", "layerBody", "layerFace", "layerMakeup", "layerOutfitBottom", "layerDupattaBack", "layerOutfitTop", "layerDupattaFront", "layerJewellery", "layerHairFront", "layerHijabFront"];

const LAYER_IDLE = {
  layerHijabBack: "hd-sway",
  layerHairBack: "hd-sway hd-late",
  layerFace: "hd-sway",
  layerMakeup: "hd-sway",
  layerHairFront: "hd-sway",
  layerHijabFront: "hd-sway",
  layerBody: "hd-breath",
  layerOutfitBottom: "hd-breath",
  layerDupattaBack: "hd-dupatta",
  layerOutfitTop: "hd-breath",
  layerDupattaFront: "hd-dupatta",
  layerJewellery: "hd-jewel"
};

const NAMES = [
  { id: "wave", label: "Salam karo (Wave)", kind: "interactive" },
  { id: "twirl", label: "Ghoomo (Twirl)", kind: "interactive" },
  { id: "giggle", label: "Hanso (Giggle)", kind: "interactive" },
  { id: "blink", label: "Aankh jhapkao (Blink)", kind: "interactive" },
  { id: "breath", label: "Halki saans (Breathing)", kind: "idle" },
  { id: "blinkIdle", label: "Aankhein jhapakna (auto blink)", kind: "idle" },
  { id: "sway", label: "Sar ka halka jhoolna (Head sway)", kind: "idle" },
  { id: "dupatta", label: "Dupatta lehrana (Dupatta flow)", kind: "idle" },
  { id: "jhumka", label: "Jhumka jhoolna (Jhumka swing)", kind: "idle" },
  { id: "necklace", label: "Necklace halka jhoolna", kind: "idle" },
  { id: "tikka", label: "Tikka chamak (Tikka sway)", kind: "idle" },
  { id: "glint", label: "Bindi chamak (Bindi glint)", kind: "idle" },
  { id: "sparkles", label: "Stage sparkle (Sparkles)", kind: "idle" }
];

let enabled = true;
let blinkTimer = 0;
let root = null;
let cleanupTimers = [];

function reducedMotion() {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  catch (_) { return false; }
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = [
    /* idle loops */
    ".hd-sway{transform-box:view-box;transform-origin:210px 208px;animation:hd-sway 7.5s ease-in-out infinite}",
    ".hd-sway.hd-late{animation-delay:-0.55s}",
    "@keyframes hd-sway{0%,100%{transform:rotate(-0.55deg)}50%{transform:rotate(0.55deg)}}",
    ".hd-breath{transform-box:view-box;transform-origin:210px 745px;animation:hd-breath 4.6s ease-in-out infinite}",
    "@keyframes hd-breath{0%,100%{transform:scale(1,1)}50%{transform:scale(1.005,1.014)}}",
    ".hd-dupatta{transform-box:view-box;transform-origin:210px 214px;animation:hd-dupatta 6.3s ease-in-out infinite}",
    "@keyframes hd-dupatta{0%,100%{transform:rotate(-0.8deg) translateY(0)}50%{transform:rotate(0.8deg) translateY(1.4px)}}",
    ".hd-jewel{animation:hd-jewel 4.6s ease-in-out infinite}",
    "@keyframes hd-jewel{0%,100%{transform:translateY(0)}50%{transform:translateY(1.2px)}}",
    ".hd-jhumka{animation:hd-jhumka 2.7s ease-in-out infinite}",
    "@keyframes hd-jhumka{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}",
    ".hd-tikka{transform-box:view-box;transform-origin:210px 46px;animation:hd-tikka 3.4s ease-in-out infinite}",
    "@keyframes hd-tikka{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}",
    ".hd-glint{animation:hd-glint 3.2s ease-in-out infinite}",
    "@keyframes hd-glint{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.72;transform:scale(1.1)}}",
    /* blink lids */
    ".hd-lid{transform-box:view-box;transform:translateY(-34px)}",
    ".hd-lid.hd-blink{animation:hd-blink 0.16s ease-in-out 1}",
    "@keyframes hd-blink{0%{transform:translateY(-34px)}45%,55%{transform:translateY(0)}100%{transform:translateY(-34px)}}",
    /* sparkles */
    ".hd-spark{transform-box:fill-box;transform-origin:center;opacity:0;animation:hd-spark 4.2s linear infinite}",
    "@keyframes hd-spark{0%{opacity:0;transform:scale(0.4) rotate(0deg)}14%{opacity:0.95;transform:scale(1) rotate(24deg)}34%{opacity:0;transform:scale(0.5) rotate(48deg)}100%{opacity:0;transform:scale(0.4) rotate(90deg)}}",
    /* interactive overrides — keep these rules after the idle rules so they win */
    ".hd-wave{transform-box:view-box;animation:hd-wave 0.45s ease-in-out 3}",
    "@keyframes hd-wave{0%{transform:rotate(0deg)}25%{transform:rotate(14deg)}50%{transform:rotate(-3deg)}75%{transform:rotate(14deg)}100%{transform:rotate(0deg)}}",
    ".hd-giggle{transform-box:view-box;transform-origin:210px 208px;animation:hd-giggle 0.45s ease-in-out 4}",
    "@keyframes hd-giggle{0%{transform:rotate(0deg)}30%{transform:rotate(1.8deg)}65%{transform:rotate(-1.3deg)}100%{transform:rotate(0deg)}}",
    ".hd-blush-pop{animation:hd-blush-pop 0.8s ease-in-out 2}",
    "@keyframes hd-blush-pop{0%,100%{opacity:1}50%{opacity:0.45}}",
    ".hd-twirl{transform-box:view-box;transform-origin:210px 745px;animation:hd-twirl 1.9s cubic-bezier(0.45,0,0.55,1) 1}",
    "@keyframes hd-twirl{0%{transform:rotate(0deg)}40%{transform:rotate(9deg)}70%{transform:rotate(-6deg)}100%{transform:rotate(0deg)}}",
    "@media (prefers-reduced-motion:reduce){.hd-sway,.hd-breath,.hd-dupatta,.hd-jewel,.hd-jhumka,.hd-tikka,.hd-glint,.hd-lid,.hd-spark,.hd-wave,.hd-giggle,.hd-blush-pop,.hd-twirl{animation:none!important}}"
  ].join("\n");
  document.head.appendChild(style);
}

function dollLayers() {
  return DOLL_LAYERS.map(n => root[n]).filter(Boolean);
}
function clearIdleClasses() {
  for (const node of dollLayers()) node.classList.remove("hd-sway", "hd-late", "hd-breath", "hd-dupatta", "hd-jewel", "hd-twirl", "hd-giggle");
  document.querySelectorAll("#hdStage .hd-jhumka, #hdStage .hd-tikka, #hdStage .hd-glint").forEach(node => {
    node.classList.remove("hd-jhumka", "hd-tikka", "hd-glint");
  });
}
function clearOneOff() {
  document.querySelectorAll("#hdStage .hd-wave, #hdStage .hd-giggle, #hdStage .hd-blush-pop, #hdStage .hd-twirl").forEach(node => {
    node.classList.remove("hd-wave", "hd-giggle", "hd-blush-pop", "hd-twirl");
  });
}
function withTimeout(fn, ms) {
  const t = window.setTimeout(() => {
    cleanupTimers = cleanupTimers.filter(x => x !== t);
    fn();
  }, ms);
  cleanupTimers.push(t);
  return t;
}

/* ---------- sparkles ---------- */
function buildSparkles() {
  const stage = root && root.layerStage;
  if (!stage) return;
  stage.querySelectorAll(".hd-sparks").forEach(node => node.remove());
  const wrap = document.createElementNS("http://www.w3.org/2000/svg", "g");
  wrap.setAttribute("class", "hd-sparks");
  for (let i = 0; i < 7; i += 1) {
    const star = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const cx = 48 + Math.random() * 324;
    const cy = 60 + Math.random() * 300;
    const r = 3 + Math.random() * 3.4;
    star.setAttribute("d", "M" + cx + " " + (cy - r) + " L" + (cx + r * 0.32) + " " + (cy - r * 0.32) + " L" + (cx + r) + " " + cy + " L" + (cx + r * 0.32) + " " + (cy + r * 0.32) + " L" + cx + " " + (cy + r) + " L" + (cx - r * 0.32) + " " + (cy + r * 0.32) + " L" + (cx - r) + " " + cy + " L" + (cx - r * 0.32) + " " + (cy - r * 0.32) + " Z");
    star.setAttribute("fill", i % 2 ? "#f6d99a" : "#ffffff");
    star.setAttribute("class", "hd-spark");
    star.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
    star.style.animationDuration = (3.4 + Math.random() * 2.6).toFixed(2) + "s";
    wrap.appendChild(star);
  }
  stage.appendChild(wrap);
}

/* ---------- blink scheduler ---------- */
function scheduleBlink() {
  window.clearTimeout(blinkTimer);
  if (!enabled || reducedMotion() || document.hidden) { blinkTimer = 0; return; }
  blinkTimer = window.setTimeout(() => {
    doBlink(1);
    if (Math.random() < 0.18) window.setTimeout(() => doBlink(1), 240);
    scheduleBlink();
  }, 2600 + Math.random() * 3200);
}
function doBlink(times) {
  const lids = document.querySelectorAll("#hdStage .hd-lid");
  if (!lids.length) return;
  lids.forEach(lid => lid.classList.add("hd-blink"));
  window.setTimeout(() => lids.forEach(lid => lid.classList.remove("hd-blink")), 180 * (times || 1));
}

/* ---------- per-element pivots and jewellery idle classes ---------- */
function applyPivots() {
  document.querySelectorAll("#hdStage [data-m='jhumka']").forEach(node => {
    node.style.transformBox = "view-box";
    node.style.transformOrigin = (node.dataset.ox || 210) + "px " + (node.dataset.oy || 124) + "px";
    node.classList.add("hd-jhumka");
  });
  document.querySelectorAll("#hdStage [data-m='tikka']").forEach(node => node.classList.add("hd-tikka"));
  document.querySelectorAll("#hdStage [data-m='bindi']").forEach(node => node.classList.add("hd-glint"));
  document.querySelectorAll("#hdStage [data-m='armR']").forEach(node => {
    node.style.transformBox = "view-box";
    node.style.transformOrigin = (node.dataset.ox || 268) + "px " + (node.dataset.oy || 222) + "px";
  });
}

/* ---------- public API ---------- */
function apply(layers) {
  if (layers) root = layers;
  ensureStyle();
  if (!enabled || reducedMotion()) { clearIdleClasses(); return; }
  clearOneOff();
  for (const name of DOLL_LAYERS) {
    const node = root && root[name];
    if (!node) continue;
    const cls = LAYER_IDLE[name];
    node.classList.remove("hd-sway", "hd-late", "hd-breath", "hd-dupatta", "hd-jewel");
    if (cls) node.classList.add(...cls.split(" "));
  }
  applyPivots();
  buildSparkles();
  if (!blinkTimer) scheduleBlink();
}
function play(id) {
  ensureStyle();
  if (!enabled || reducedMotion()) return false;
  const lids = document.querySelectorAll("#hdStage .hd-lid");
  if (id === "blink") { doBlink(1); return true; }
  if (id === "wave") {
    const arms = document.querySelectorAll("#hdStage [data-m='armR']");
    if (!arms.length) return false;
    arms.forEach(arm => arm.classList.add("hd-wave"));
    withTimeout(() => arms.forEach(arm => arm.classList.remove("hd-wave")), 1450);
    return true;
  }
  if (id === "giggle") {
    const heads = HEAD_LAYERS.map(n => root[n]).filter(Boolean);
    const blush = document.querySelector("#hdStage [data-m='blush']");
    heads.forEach(node => node.classList.add("hd-giggle"));
    if (blush) blush.classList.add("hd-blush-pop");
    doBlink(1);
    window.setTimeout(() => doBlink(1), 300);
    withTimeout(() => {
      heads.forEach(node => node.classList.remove("hd-giggle"));
      if (blush) blush.classList.remove("hd-blush-pop");
    }, 1950);
    return true;
  }
  if (id === "twirl") {
    const layers = dollLayers();
    layers.forEach(node => node.classList.add("hd-twirl"));
    withTimeout(() => layers.forEach(node => node.classList.remove("hd-twirl")), 2050);
    return true;
  }
  return false;
}
function setEnabled(on) {
  enabled = !!on;
  if (!enabled) {
    window.clearTimeout(blinkTimer); blinkTimer = 0;
    cleanupTimers.forEach(t => window.clearTimeout(t)); cleanupTimers = [];
    clearOneOff();
    clearIdleClasses();
    document.querySelectorAll("#hdStage .hd-sparks").forEach(node => node.remove());
  } else if (root) {
    apply(root);
  }
  return enabled;
}
function isOn() { return enabled; }

window.EMMO_HD_MOTION = {
  NAMES, apply, play, setEnabled, isOn,
  version: "1.0.0"
};
})();
