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
    ".hd-tool-reach{transform-box:view-box;transform-origin:268px 222px;animation:hd-tool-reach 1.7s cubic-bezier(.2,.75,.25,1) both}",
    "@keyframes hd-tool-reach{0%{opacity:0;transform:translate(24px,54px) rotate(17deg)}18%{opacity:1}56%{transform:translate(0,0) rotate(-2deg)}68%{transform:translate(0,-2px) rotate(2deg)}82%,100%{opacity:1;transform:translate(0,0) rotate(0deg)}}",
    ".hd-tool-glint{transform-box:fill-box;transform-origin:center;animation:hd-tool-glint .45s ease-in-out 3}",
    "@keyframes hd-tool-glint{0%,100%{opacity:.3;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}",
    ".hd-tool-apply{transform-box:fill-box;transform-origin:center;animation:hd-tool-apply .9s ease-out both}",
    "@keyframes hd-tool-apply{0%{opacity:0;transform:scale(.55)}28%{opacity:.85;transform:scale(1.12)}62%{opacity:.58;transform:scale(1)}100%{opacity:0;transform:scale(1.2)}}",
    "@media (prefers-reduced-motion:reduce){.hd-sway,.hd-breath,.hd-dupatta,.hd-jewel,.hd-jhumka,.hd-tikka,.hd-glint,.hd-lid,.hd-spark,.hd-wave,.hd-giggle,.hd-blush-pop,.hd-twirl,.hd-tool-reach,.hd-tool-glint,.hd-tool-apply{animation:none!important}}"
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

function playTool(kind, colour, skinColour) {
  if (!root || !root.layerTools || !window.EMMO_HD_SVG) return false;
  const SVG = window.EMMO_HD_SVG;
  SVG.clear(root.layerTools);
  const actor = SVG.el("g", { class: "hd-tool-reach", "data-tool-action": kind });
  const skin = /^#[0-9a-f]{6}$/i.test(skinColour || "") ? skinColour : "#dcae8d";
  const shade = /^#[0-9a-f]{6}$/i.test(colour || "") ? colour : "#b3122e";
  SVG.path(actor, "M268 220 C292 220 296 195 278 179 C264 167 250 160 238 153", {
    fill: "none", stroke: skin, "stroke-width": 19, "stroke-linecap": "round", "stroke-linejoin": "round"
  });
  SVG.path(actor, "M268 220 C292 220 296 195 278 179", {
    fill: "none", stroke: SVG.lighten(skin, 0.13), "stroke-width": 5, "stroke-linecap": "round", opacity: 0.75
  });
  SVG.ellipse(actor, 238, 153, 9, 10, { fill: skin, stroke: SVG.darken(skin, 0.14), "stroke-width": 1 });
  if (kind === "lipstick") {
    const prop = SVG.el("g", { transform: "rotate(-34 235 151)" });
    SVG.el("rect", { x: 231, y: 145, width: 9, height: 27, rx: 2, fill: "#3b2630" });
    SVG.path(prop, "M232 145 L232 133 Q236 127 240 133 L240 145 Z", { fill: shade, stroke: SVG.darken(shade, 0.25), "stroke-width": 1 });
    SVG.add(prop, SVG.el("rect", { x: 231, y: 144, width: 9, height: 3, rx: 1, fill: "#d9a53c" }));
    SVG.add(actor, prop);
    SVG.path(actor, "M224 157 Q230 151 236 155", { fill: "none", stroke: shade, "stroke-width": 3, "stroke-linecap": "round", opacity: 0.8 });
  } else {
    const brush = SVG.el("g", { transform: "rotate(27 235 151)" });
    SVG.path(brush, "M235 155 L235 118", { fill: "none", stroke: "#9b704b", "stroke-width": 4, "stroke-linecap": "round" });
    SVG.path(brush, "M229 121 Q235 109 241 121 L239 132 Q235 135 231 132 Z", { fill: shade, stroke: SVG.darken(shade, 0.2), "stroke-width": 1 });
    SVG.path(brush, "M232 122 Q235 115 238 122", { fill: "none", stroke: "#f6e6d4", "stroke-width": 2 });
    SVG.add(actor, brush);
  }
  for (const [x, y] of [[222, 139], [250, 129], [245, 174]]) {
    SVG.path(actor, "M" + x + " " + (y - 5) + " L" + x + " " + (y + 5) + " M" + (x - 5) + " " + y + " L" + (x + 5) + " " + y, {
      class: "hd-tool-glint", stroke: "#d9a53c", "stroke-width": 1.8, "stroke-linecap": "round"
    });
  }
  const applyMark = SVG.el("g", { class: "hd-tool-apply", "aria-hidden": "true" });
  if (kind === "lipstick") {
    SVG.path(applyMark, "M196 157 Q210 151 224 157 Q210 168 196 157 Z", { fill: shade, opacity: 0.68 });
  } else if (kind === "blush") {
    SVG.ellipse(applyMark, 174, 137, 12, 6, { fill: shade, opacity: 0.48 });
    SVG.ellipse(applyMark, 246, 137, 12, 6, { fill: shade, opacity: 0.48 });
  } else {
    SVG.path(applyMark, "M174 105 Q186 94 202 103 M218 103 Q234 94 246 105", { fill: "none", stroke: shade, "stroke-width": 5, "stroke-linecap": "round", opacity: 0.55 });
  }
  SVG.add(root.layerTools, applyMark);
  if (enabled && !reducedMotion()) {
    actor.classList.add("hd-tool-reach");
    applyMark.classList.add("hd-tool-apply");
  }
  else actor.classList.remove("hd-tool-reach");
  window.setTimeout(() => {
    if (actor.parentNode) actor.parentNode.removeChild(actor);
    if (applyMark.parentNode) applyMark.parentNode.removeChild(applyMark);
  }, reducedMotion() ? 950 : 2200);
  return true;
}

window.EMMO_HD_MOTION = {
  NAMES, apply, play, playTool, setEnabled, isOn,
  version: "1.2.0"
};
})();
