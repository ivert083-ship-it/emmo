/* EMMO Guriya Ghar (Dream House) — procedural dollhouse engine.
   A fully interactive cutaway house for Guriya: five living areas
   (Bedroom, Salon+Spa, Kitchen, Baithak/Living, Bagicha/Garden),
   tappable furniture (bed sleep, lamp, stove cooking, fridge snack,
   sofa, TV, cat, swing ride, flower bloom, bathtub bubbles, mirror
   exit-to-studio), a mini Guriya doll that walks between rooms wearing
   the current HD Studio look, and a day/night lighting cycle.
   Pure CSS/SVG, no external assets.

   Design follows dollhouse game conventions: room-scene navigation,
   object affordances with visible feedback (steam, bubbles, hearts,
   Zzz), ambient secondary motion, and persistent house state
   (localStorage key emmo_hd_house_v1). All animations respect
   prefers-reduced-motion. */
(function () {
"use strict";

const NS = "http://www.w3.org/2000/svg";
const STYLE_ID = "emmo-hd-house-style";
const STORE_KEY = "emmo_hd_house_v1";

const ROOMS = [
  { id: "bedroom", label: "Sona Ghar", x: 12,  y: 120, w: 198, h: 222, doll: { x: 148, y: 334 } },
  { id: "salon",   label: "Salon & Spa", x: 210, y: 120, w: 198, h: 222, doll: { x: 258, y: 334 } },
  { id: "kitchen", label: "Rasoi",      x: 12,  y: 342, w: 198, h: 223, doll: { x: 148, y: 556 } },
  { id: "baithak", label: "Baithak",    x: 210, y: 342, w: 198, h: 223, doll: { x: 262, y: 556 } },
  { id: "garden",  label: "Bagicha",    x: 12,  y: 565, w: 396, h: 150, doll: { x: 330, y: 702 } }
];
const SWING_SEAT = { x: 80, y: 663 };

const DEFAULT_LOOK = {
  skin: "#e8c49e",
  topColour: "#2a8a8a",
  bottomColour: "#eef0f2",
  dupattaColour: "#3aa8a8",
  accent: "#f2ece2"
};

const STYLE_TEXT = [
  ".hd-house-wrap{position:absolute;inset:0;background:#fff;z-index:5}",
  ".hd-house-wrap svg{display:block;width:100%;height:100%}",
  ".hd-house-ui{position:absolute;top:8px;left:8px;right:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;pointer-events:none}",
  ".hd-house-ui .hh-chip{pointer-events:auto;border:1px solid #e8d5d8;background:rgba(255,255,255,.92);border-radius:999px;padding:6px 11px;font-size:.7rem;font-weight:700;cursor:pointer;font-family:inherit;color:#2a1a1e}",
  ".hd-house-ui .hh-chip.on{background:#b3122e;border-color:#b3122e;color:#fff}",
  ".hh-room-nav{display:flex;gap:4px;flex-wrap:wrap;align-items:center;width:100%;pointer-events:auto}",
  ".hh-room-chip{border:1px solid #e8d5d8;background:rgba(255,255,255,.94);border-radius:999px;padding:5px 9px;font-size:.62rem;font-weight:700;cursor:pointer;font-family:inherit;color:#5a3a44}",
  ".hh-room-chip.on{background:#2a1a1e;border-color:#2a1a1e;color:#fff}",
  ".hh-room-chip:focus-visible,.hd-house-ui .hh-chip:focus-visible{outline:3px solid #d9a53c;outline-offset:2px}",
  ".hd-house-hint{position:absolute;bottom:8px;left:10px;right:10px;font-size:.62rem;color:#8a6a72;background:rgba(255,255,255,.88);border-radius:10px;padding:4px 8px;text-align:center;pointer-events:none}",
  ".hh-house-status{position:absolute;bottom:38px;left:10px;right:10px;font-size:.65rem;font-weight:700;color:#2a1a1e;background:rgba(255,255,255,.94);border:1px solid #ead7c8;border-radius:10px;padding:5px 9px;text-align:center;pointer-events:none;min-height:26px}",
  ".hd-house-wrap [data-house-action]{cursor:pointer;outline:none}",
  ".hd-house-wrap [data-house-action]:focus-visible{filter:drop-shadow(0 0 3px #d9a53c)}",
  /* ambient keyframes (hh- prefix avoids clashes) */
  ".hh-bob{animation:hh-bob 2.6s ease-in-out infinite}",
  "@keyframes hh-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}",
  ".hd-house-wrap .hleg-l,.hd-house-wrap .hleg-r{transform-box:fill-box;transform-origin:top center}",
  ".hd-house-wrap.hh-walking .hleg-l{animation:hh-leg .3s linear infinite}",
  ".hd-house-wrap.hh-walking .hleg-r{animation:hh-leg .3s linear infinite reverse}",
  "@keyframes hh-leg{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}",
  ".hh-steam{opacity:0;animation:hh-steam 2.4s ease-out infinite}",
  "@keyframes hh-steam{0%{opacity:0;transform:translateY(0) scale(.7)}25%{opacity:.75}100%{opacity:0;transform:translateY(-30px) scale(1.5)}}",
  ".hh-bubble{opacity:0;animation:hh-bubble 3.1s ease-in infinite}",
  "@keyframes hh-bubble{0%{opacity:0;transform:translateY(0)}20%{opacity:.9}100%{opacity:0;transform:translateY(-46px)}}",
  ".hh-flame{transform-box:fill-box;transform-origin:center bottom;animation:hh-flame .5s ease-in-out infinite alternate}",
  "@keyframes hh-flame{from{transform:scaleY(.8) scaleX(.92)}to{transform:scaleY(1.12) scaleX(1.05)}}",
  ".hh-tvglow{animation:hh-tvglow 1.8s steps(2,jump-none) infinite}",
  "@keyframes hh-tvglow{0%,100%{opacity:.85}50%{opacity:.6}}",
  ".hh-static rect{animation:hh-static .9s steps(3,jump-none) infinite}",
  "@keyframes hh-static{0%{transform:translateY(0)}50%{transform:translateY(3px)}100%{transform:translateY(-2px)}}",
  ".hh-tail{transform-box:fill-box;transform-origin:left center;animation:hh-tail 3.4s ease-in-out infinite}",
  "@keyframes hh-tail{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(14deg)}}",
  ".hh-swing-seat{transform-box:fill-box;transform-origin:top center;animation:hh-swing 2.5s ease-in-out infinite alternate}",
  "@keyframes hh-swing{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}",
  ".hh-bfly{animation:hh-fly 9s ease-in-out infinite alternate}",
  "@keyframes hh-fly{0%{transform:translate(0,0)}30%{transform:translate(60px,-16px)}60%{transform:translate(130px,6px)}100%{transform:translate(190px,-12px)}}",
  ".hh-wing{transform-box:fill-box;transform-origin:right center;animation:hh-wing .18s linear infinite alternate}",
  ".hh-wing.r{transform-origin:left center}",
  "@keyframes hh-wing{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}",
  ".hh-cloud{animation:hh-cloud 26s linear infinite}",
  "@keyframes hh-cloud{from{transform:translateX(-60px)}to{transform:translateX(470px)}}",
  ".hh-firefly{opacity:0;animation:hh-firefly 4.4s ease-in-out infinite}",
  "@keyframes hh-firefly{0%,100%{opacity:0;transform:translate(0,0)}40%{opacity:.95;transform:translate(6px,-8px)}70%{opacity:.5;transform:translate(-6px,-14px)}}",
  ".hh-zzz{opacity:0;animation:hh-zzz 2.8s ease-out infinite}",
  "@keyframes hh-zzz{0%{opacity:0;transform:translateY(0) scale(.7)}30%{opacity:.85}100%{opacity:0;transform:translateY(-24px) scale(1.15)}}",
  ".hh-bloom{transform-box:fill-box;transform-origin:center bottom;transform:scale(0);transition:transform .7s cubic-bezier(.34,1.56,.64,1)}",
  ".hd-house-wrap.hh-bloom .hh-bloom{transform:scale(1)}",
  ".hh-twinkle{animation:hh-twinkle 2.8s ease-in-out infinite}",
  "@keyframes hh-twinkle{0%,100%{opacity:.35}50%{opacity:1}}",
  ".hh-heart{opacity:0;animation:hh-heart 1.6s ease-out 1}",
  "@keyframes hh-heart{0%{opacity:0;transform:translateY(0) scale(.5)}25%{opacity:.95}100%{opacity:0;transform:translateY(-34px) scale(1.2)}}",
  ".hh-glow{animation:hh-glow 3.2s ease-in-out infinite}",
  "@keyframes hh-glow{0%,100%{opacity:.5}50%{opacity:.9}}",
  ".hd-house-wrap .hh-bird{animation:hh-bird 3.6s ease-in-out infinite}",
  "@keyframes hh-bird{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}",
  /* day / night crossfade */
  "#hhSkyDay,#hhNightOverlay,#hhStars,#hhWindowGlow,#hhFireflies{transition:opacity 1.1s ease}",
  "#hhNightOverlay{opacity:0}",
  "#hhStars{opacity:0}",
  "#hhWindowGlow{opacity:0}",
  "#hhFireflies{opacity:0}",
  ".hd-house-wrap.hh-night #hhNightOverlay{opacity:1}",
  ".hd-house-wrap.hh-night #hhSkyDay{opacity:0}",
  ".hd-house-wrap.hh-night #hhStars{opacity:1}",
  ".hd-house-wrap.hh-night #hhWindowGlow{opacity:1}",
  ".hd-house-wrap.hh-night #hhFireflies{opacity:1}",
  "#hhSun{transition:opacity 1.1s ease}",
  "#hhMoon{opacity:0;transition:opacity 1.1s ease}",
  ".hd-house-wrap.hh-night #hhSun{opacity:0}",
  ".hd-house-wrap.hh-night #hhMoon{opacity:1}",
  /* hidden-until-needed groups */
  "#hhSleepDoll,#hhFlame,#hhSteam,#hhBubbles,#hhTvOn,#hhLampCone,#hhButterfly{display:none}",
  ".hd-house-wrap.hh-sleep #hhSleepDoll{display:block}",
  ".hd-house-wrap.hh-sleep #hhLiveDoll{display:none}",
  ".hd-house-wrap.hh-cook #hhFlame{display:block}",
  ".hd-house-wrap.hh-cook #hhSteam{display:block}",
  ".hd-house-wrap.hh-bath #hhBubbles{display:block}",
  ".hd-house-wrap.hh-tv #hhTvOn{display:block}",
  ".hd-house-wrap.hh-tv #hhTvOff{display:none}",
  ".hd-house-wrap.hh-lamp #hhLampCone{display:block}",
  ".hd-house-wrap.hh-bfly #hhButterfly{display:block}",
  "#hhFridgeDoor{transition:transform .5s ease;transform-box:fill-box;transform-origin:left center}",
  ".hd-house-wrap.hh-fridge #hhFridgeDoor{transform:translateX(-40px)}",
  "@media (prefers-reduced-motion:reduce){.hh-bob,.hh-steam,.hh-bubble,.hh-flame,.hh-tvglow,.hh-static rect,.hh-tail,.hh-swing-seat,.hh-bfly,.hh-wing,.hh-cloud,.hh-firefly,.hh-zzz,.hh-twinkle,.hh-heart,.hh-glow,.hh-bird,.hd-house-wrap.hh-walking .hleg-l,.hd-house-wrap.hh-walking .hleg-r{animation:none!important}}",
  ".hd-house-wrap.hh-sleep [data-house-action='bed']{opacity:.9}"
].join("\n");

let look = Object.assign({}, DEFAULT_LOOK);
let active = false;
let wrap = null;
let svgEl = null;
let stageEl = null;
let options = {};
let houseState = { room: "baithak", night: false, sleep: false, cook: false, bath: false, tv: false, lamp: false, fridge: false, bloom: false, swing: false };
let oneOffTimers = [];
let roomNavEl = null;
let houseStatusEl = null;

/* ---------- tiny helpers ---------- */
function el(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const key of Object.keys(attrs || {})) node.setAttribute(key, attrs[key]);
  if (parent) parent.appendChild(node);
  return node;
}
function hdiv(cls, parent) {
  const node = document.createElement("div");
  node.className = cls || "";
  if (parent) parent.appendChild(node);
  return node;
}
function rect(parent, x, y, w, h, fill, rx, extra) {
  return el("rect", Object.assign({ x: x, y: y, width: w, height: h, fill: fill, rx: rx || 0 }, extra || {}), parent);
}
function txt(parent, x, y, s, size, fill, weight) {
  const t = el("text", { x: x, y: y, "font-size": size || 10, fill: fill || "#5a3a44", "font-weight": weight || 700, "font-family": "inherit", "text-anchor": "middle" }, parent);
  t.textContent = s;
  return t;
}
function group(parent, attrs) { return el("g", attrs || {}, parent); }
function reducedMotion() {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  catch (_) { return false; }
}
function withTimer(fn, ms) {
  const t = window.setTimeout(() => {
    oneOffTimers = oneOffTimers.filter(x => x !== t);
    fn();
  }, ms);
  oneOffTimers.push(t);
  return t;
}
function shade(hex, amount) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  if (!m) return hex || "#888";
  const ch = [1, 2, 3].map(i => {
    const v = parseInt(m[i], 16) + amount;
    return Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0");
  });
  return "#" + ch.join("");
}
function store() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ room: houseState.room, night: houseState.night })); } catch (_) { /* storage blocked */ }
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && ROOMS.some(r => r.id === saved.room)) {
      houseState.room = saved.room;
      houseState.night = !!saved.night;
    }
  } catch (_) { /* corrupt state ignored */ }
}
function announce(message) {
  if (houseStatusEl) houseStatusEl.textContent = message;
}
function syncRoomControls() {
  if (!roomNavEl) return;
  roomNavEl.querySelectorAll("[data-house-room-btn]").forEach(button => {
    const selected = button.getAttribute("data-house-room-btn") === houseState.room;
    button.classList.toggle("on", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

/* ---------- scene painters ---------- */
function paintSky(defs) {
  const dayGrad = el("linearGradient", { id: "hhDaySky", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  el("stop", { offset: "0", "stop-color": "#bfe3f7" }, dayGrad);
  el("stop", { offset: "1", "stop-color": "#fdeef2" }, dayGrad);
  const nightGrad = el("linearGradient", { id: "hhNightSky", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  el("stop", { offset: "0", "stop-color": "#1b2340" }, nightGrad);
  el("stop", { offset: "1", "stop-color": "#4a3560" }, nightGrad);
  const lampGrad = el("radialGradient", { id: "hhLampGlow" }, defs);
  el("stop", { offset: "0", "stop-color": "#ffe9a8", "stop-opacity": "0.95" }, lampGrad);
  el("stop", { offset: "1", "stop-color": "#ffe9a8", "stop-opacity": "0" }, lampGrad);
  const tvGrad = el("linearGradient", { id: "hhTvGlow", x1: "0", y1: "0", x2: "1", y2: "1" }, defs);
  el("stop", { offset: "0", "stop-color": "#9fd8ff" }, tvGrad);
  el("stop", { offset: "1", "stop-color": "#3a6ea8" }, tvGrad);

  rect(svgEl, 0, 0, 420, 120, "url(#hhNightSky)");
  const day = rect(svgEl, 0, 0, 420, 120, "url(#hhDaySky)");
  day.id = "hhSkyDay";
  /* sun + moon */
  const sun = group(svgEl); sun.id = "hhSun";
  el("circle", { cx: 356, cy: 52, r: 20, fill: "#ffd76e" }, sun);
  el("circle", { cx: 356, cy: 52, r: 27, fill: "#ffd76e", opacity: 0.3 }, sun);
  const moon = group(svgEl); moon.id = "hhMoon";
  el("circle", { cx: 356, cy: 50, r: 16, fill: "#f2ecda" }, moon);
  el("circle", { cx: 349, cy: 46, r: 13, fill: "#1b2340" }, moon);
  /* stars */
  const stars = group(svgEl); stars.id = "hhStars";
  for (let i = 0; i < 14; i += 1) {
    const s = el("circle", { cx: 14 + Math.random() * 392, cy: 8 + Math.random() * 96, r: Math.random() * 1.6 + 0.7, fill: "#fff" }, stars);
    s.setAttribute("class", "hh-twinkle");
    s.style.animationDelay = (Math.random() * 2.8).toFixed(2) + "s";
  }
  /* clouds */
  for (let i = 0; i < 3; i += 1) {
    const cloud = group(svgEl);
    cloud.setAttribute("class", "hh-cloud");
    cloud.style.animationDelay = (i * -9) + "s";
    const cy = 26 + i * 26;
    el("ellipse", { cx: 0, cy: cy, rx: 26, ry: 11, fill: "#ffffff", opacity: 0.85 }, cloud);
    el("ellipse", { cx: 18, cy: cy - 6, rx: 18, ry: 9, fill: "#ffffff", opacity: 0.85 }, cloud);
    el("ellipse", { cx: -16, cy: cy - 3, rx: 14, ry: 7, fill: "#ffffff", opacity: 0.8 }, cloud);
  }
  /* night overlay (over house, under UI) */
  const overlay = rect(svgEl, 0, 0, 420, 760, "#141b30", 0, { opacity: 0.45, "pointer-events": "none" });
  overlay.id = "hhNightOverlay";
}

function paintHouseShell() {
  /* roof */
  el("path", { d: "M6 122 L210 58 L414 122 Z", fill: "#a33348" }, svgEl);
  el("path", { d: "M20 122 L210 66 L400 122", fill: "none", stroke: "#8a2638", "stroke-width": 5 }, svgEl);
  el("rect", { x: 188, y: 34, width: 14, height: 26, rx: 3, fill: "#8a6a72" }, svgEl);
  el("path", { d: "M195 34 C195 26 202 24 202 18 C202 24 205 27 202 33 Z", fill: "#d9a53c", opacity: 0.9, "class": "hh-twinkle" }, svgEl);
  /* walls */
  rect(svgEl, 12, 120, 396, 445, "#f6d9c4");
  rect(svgEl, 12, 120, 396, 445, "none", 0, { stroke: "#c9a189", "stroke-width": 3 });
  /* floor dividers */
  rect(svgEl, 12, 338, 396, 8, "#c98a5c");
  rect(svgEl, 12, 560, 396, 8, "#c98a5c");
  rect(svgEl, 205, 120, 5, 445, "#c9a189");
}

function paintRoomFrame(room) {
  const g = group(svgEl);
  g.setAttribute("data-house-room", room.id);
  if (room.id !== "garden") {
    /* wall paper */
    rect(g, room.x + 4, room.y + 4, room.w - 8, room.h - 12, "#fdf1e5");
    /* floorboards */
    rect(g, room.x + 4, room.y + room.h - 30, room.w - 8, 26, "#e2b98a");
    for (let i = 1; i < 6; i += 1) {
      el("line", { x1: room.x + 4 + i * (room.w - 8) / 6, y1: room.y + room.h - 30, x2: room.x + 4 + i * (room.w - 8) / 6, y2: room.y + room.h - 4, stroke: "#d0a272", "stroke-width": 1 }, g);
    }
    /* skirting */
    rect(g, room.x + 4, room.y + room.h - 34, room.w - 8, 4, "#c9a189");
    /* window (night glow handled by #hhWindowGlow overlay group) */
    const wx = room.x + room.w - 62, wy = room.y + 24;
    rect(g, wx, wy, 46, 44, "#9fd0e8", 3);
    el("line", { x1: wx + 23, y1: wy, x2: wx + 23, y2: wy + 44, stroke: "#fff", "stroke-width": 3 }, g);
    el("line", { x1: wx, y1: wy + 22, x2: wx + 46, y2: wy + 22, stroke: "#fff", "stroke-width": 3 }, g);
    rect(g, wx - 4, wy - 4, 54, 52, "none", 4, { stroke: "#fff", "stroke-width": 4 });
  }
  /* label chip */
  const chip = group(g);
  const cw = room.label.length * 6.4 + 18;
  rect(chip, room.x + 8, room.y + 8, cw, 18, "#b3122e", 9);
  txt(chip, room.x + 8 + cw / 2, room.y + 21, room.label, 9.5, "#ffffff");
  return g;
}

/* ---------- mini Guriya doll ---------- */
function paintDoll(parent) {
  const doll = group(parent); doll.id = "hhLiveDoll"; doll.setAttribute("aria-hidden", "true");
  const inner = group(doll); inner.setAttribute("class", "hh-bob");
  el("ellipse", { cx: 0, cy: 2, rx: 16, ry: 4, fill: "rgba(0,0,0,.14)" }, inner);
  /* legs */
  el("rect", { x: -9, y: -16, width: 6, height: 16, rx: 3, fill: shade(look.skin, -30), "class": "hleg-l" }, inner);
  el("rect", { x: 3, y: -16, width: 6, height: 16, rx: 3, fill: shade(look.skin, -30), "class": "hleg-r" }, inner);
  /* shalwar */
  rect(inner, -12, -30, 24, 18, look.bottomColour, 6);
  /* kameez */
  el("path", { d: "M-13 -30 L13 -30 L10 -58 L-10 -58 Z", fill: look.topColour }, inner);
  rect(inner, -10.5, -35, 21, 3.5, look.accent, 2);
  /* arms */
  rect(inner, -17, -56, 4.5, 17, look.topColour, 2);
  rect(inner, 12.5, -56, 4.5, 17, look.topColour, 2);
  el("circle", { cx: -14.7, cy: -39, r: 2.2, fill: look.skin }, inner);
  el("circle", { cx: 14.7, cy: -39, r: 2.2, fill: look.skin }, inner);
  /* dupatta or hair */
  if (look.dupattaColour) {
    el("path", { d: "M-11 -58 Q0 -67 11 -58 L9 -42 Q0 -48 -9 -42 Z", fill: look.dupattaColour }, inner);
    el("path", { d: "M-10 -56 Q-14 -48 -8 -40 Q-12 -46 -8 -54 Z", fill: look.dupattaColour, opacity: 0.85 }, inner);
    el("path", { d: "M11 -58 Q15 -46 10 -36 Q13 -48 8 -54 Z", fill: look.dupattaColour, opacity: 0.7 }, inner);
  } else {
    el("path", { d: "M-10 -64 Q0 -78 10 -64 Q6 -72 0 -72 Q-6 -72 -10 -64 Z", fill: "#241c18" }, inner);
    el("circle", { cx: 8, cy: -70, r: 4, fill: "#241c18" }, inner);
  }
  /* head */
  el("circle", { cx: 0, cy: -66, r: 9.5, fill: look.skin }, inner);
  if (look.dupattaColour) {
    el("path", { d: "M-9.5 -66 Q-9.5 -77 0 -77 Q9.5 -77 9.5 -66 L9.5 -68 Q6 -74 0 -74 Q-6 -74 -9.5 -68 Z", fill: look.dupattaColour }, inner);
  }
  el("circle", { cx: -3.4, cy: -66.5, r: 1.3, fill: "#2a1a1e" }, inner);
  el("circle", { cx: 3.4, cy: -66.5, r: 1.3, fill: "#2a1a1e" }, inner);
  el("path", { d: "M-3 -61.5 Q0 -58.5 3 -61.5", fill: "none", stroke: "#a3442e", "stroke-width": 1.2, "stroke-linecap": "round" }, inner);
  el("circle", { cx: -6, cy: -63, r: 1.8, fill: "#e88a92", opacity: 0.45 }, inner);
  el("circle", { cx: 6, cy: -63, r: 1.8, fill: "#e88a92", opacity: 0.45 }, inner);
  return doll;
}

/* ---------- bedroom ---------- */
function paintBedroom(room) {
  const g = paintRoomFrame(room);
  /* bed */
  const bed = group(g);
  bed.setAttribute("data-house-action", "bed");
  rect(bed, 26, room.y + 128, 108, 62, "#d98a6a", 6);
  rect(bed, 30, room.y + 124, 100, 44, "#fdf6ee", 8);
  rect(bed, 30, room.y + 150, 100, 30, "#e8b4b8", 8);
  rect(bed, 34, room.y + 128, 30, 16, "#ffffff", 6);
  rect(bed, 22, room.y + 118, 8, 76, "#8a5a44", 3);
  rect(bed, 130, room.y + 138, 8, 56, "#8a5a44", 3);
  txt(bed, 80, room.y + 172, "Sona ka bistar", 8, "#8a6a72");
  /* sleeping doll + Zzz (shown when hh-sleep) */
  const sd = group(g); sd.id = "hhSleepDoll";
  const bedY = room.y + 146;
  el("circle", { cx: 62, cy: bedY + 2, r: 9, fill: look.skin }, sd);
  el("circle", { cx: 59, cy: bedY + 1, r: 1.1, fill: "#2a1a1e" }, sd);
  el("circle", { cx: 64.5, cy: bedY + 1, r: 1.1, fill: "#2a1a1e" }, sd);
  el("path", { d: "M60 " + (bedY + 6) + " Q62.5 " + (bedY + 8) + " 65 " + (bedY + 6), fill: "none", stroke: "#a3442e", "stroke-width": 1.1 }, sd);
  el("path", { d: "M53 " + (bedY - 6) + " Q62 " + (bedY - 12) + " 71 " + (bedY - 6) + " Q62 " + (bedY - 9) + " 53 " + (bedY - 6) + " Z", fill: look.dupattaColour || "#241c18" }, sd);
  rect(sd, 70, bedY - 8, 48, 24, look.topColour, 8);
  const z1 = txt(sd, 104, bedY - 16, "Z", 12, "#8a6a72"); z1.setAttribute("class", "hh-zzz");
  const z2 = txt(sd, 116, bedY - 30, "Z", 14, "#b3122e"); z2.setAttribute("class", "hh-zzz"); z2.style.animationDelay = "0.9s";
  const z3 = txt(sd, 128, bedY - 44, "Z", 16, "#d9a53c"); z3.setAttribute("class", "hh-zzz"); z3.style.animationDelay = "1.8s";
  /* lamp */
  const lamp = group(g);
  lamp.setAttribute("data-house-action", "lamp");
  rect(lamp, 168, room.y + 168, 4, 26, "#8a6a72", 2);
  el("path", { d: "M158 " + (room.y + 168) + " L182 " + (room.y + 168) + " L176 " + (room.y + 152) + " L164 " + (room.y + 152) + " Z", fill: "#e8c76f" }, lamp);
  const cone = el("ellipse", { cx: 170, cy: room.y + 178, rx: 34, ry: 40, fill: "url(#hhLampGlow)" }, g);
  cone.id = "hhLampCone";
  /* wall clock */
  const clock = group(g);
  el("circle", { cx: 62, cy: room.y + 40, r: 13, fill: "#fff", stroke: "#c9a189", "stroke-width": 2 }, clock);
  el("line", { x1: 62, y1: room.y + 40, x2: 62, y2: room.y + 32, stroke: "#2a1a1e", "stroke-width": 1.6 }, clock);
  el("line", { x1: 62, y1: room.y + 40, x2: 68, y2: room.y + 44, stroke: "#b3122e", "stroke-width": 1.4 }, clock);
  /* rug */
  el("ellipse", { cx: 150, cy: room.y + 196, rx: 34, ry: 9, fill: "#e8d5d8", opacity: 0.9 }, g);
}

/* ---------- salon & spa ---------- */
function paintSalon(room) {
  const g = paintRoomFrame(room);
  /* vanity + mirror */
  const vanity = group(g);
  rect(vanity, 232, room.y + 128, 92, 52, "#e8c0a0", 6);
  rect(vanity, 228, room.y + 118, 100, 10, "#d9a53c", 4);
  const mirror = group(vanity);
  mirror.setAttribute("data-house-action", "mirror");
  el("ellipse", { cx: 278, cy: room.y + 78, rx: 28, ry: 34, fill: "#dfe8ee", stroke: "#d9a53c", "stroke-width": 4 }, mirror);
  el("path", { d: "M262 " + (room.y + 60) + " Q272 " + (room.y + 48) + " 286 " + (room.y + 56), fill: "none", stroke: "#ffffff", "stroke-width": 3, opacity: 0.8 }, mirror);
  const sparkle = el("path", { d: "M298 " + (room.y + 52) + " l2.6 6 l6 2.6 l-6 2.6 l-2.6 6 l-2.6 -6 l-6 -2.6 l6 -2.6 Z", fill: "#fff" }, mirror);
  sparkle.setAttribute("class", "hh-twinkle");
  txt(vanity, 278, room.y + 192, "Mirror → Studio", 8.5, "#b3122e");
  /* bathtub (spa corner) */
  const tub = group(g);
  tub.setAttribute("data-house-action", "bath");
  rect(tub, 340, room.y + 122, 58, 52, "#eef4f8", 10);
  rect(tub, 346, room.y + 130, 46, 30, "#9fd0e8", 8);
  el("circle", { cx: 372, cy: room.y + 145, r: 6, fill: "#ffd76e" }, tub);
  el("path", { d: "M368 " + (room.y + 139) + " l3 -4 l3 4 Z", fill: "#ff8a3c" }, tub);
  el("circle", { cx: 370, cy: room.y + 143, r: 1, fill: "#2a1a1e" }, tub);
  txt(tub, 372, room.y + 190, "Nahao (Bath)", 8.5, "#b3122e");
  const bubbles = group(tub); bubbles.id = "hhBubbles";
  for (let i = 0; i < 4; i += 1) {
    const b = el("circle", { cx: 352 + i * 11, cy: room.y + 126, r: 3.4, fill: "#ffffff", opacity: 0.85, "class": "hh-bubble" }, bubbles);
    b.style.animationDelay = (i * 0.75) + "s";
  }
  /* dress stand with current suit swatch */
  const stand = group(g);
  el("line", { x1: 222, y1: room.y + 62, x2: 222, y2: room.y + 176, stroke: "#8a6a72", "stroke-width": 3 }, stand);
  el("path", { d: "M210 " + (room.y + 182) + " L234 " + (room.y + 182) + " L222 " + (room.y + 170) + " Z", fill: "#8a6a72" }, stand);
  el("path", { d: "M204 " + (room.y + 66) + " L240 " + (room.y + 66) + " L234 " + (room.y + 110) + " L210 " + (room.y + 110) + " Z", fill: look.topColour, stroke: look.accent, "stroke-width": 1.5 }, stand);
  el("circle", { cx: 222, cy: room.y + 58, r: 8, fill: look.skin }, stand);
  /* perfume bottles */
  rect(g, 350, room.y + 108, 12, 18, "#d94f9e", 3);
  rect(g, 368, room.y + 104, 9, 22, "#3aa8a8", 3);
}

/* ---------- kitchen ---------- */
function paintKitchen(room) {
  const g = paintRoomFrame(room);
  /* counter */
  rect(g, 24, room.y + 120, 176, 26, "#e2c4a8", 4);
  rect(g, 24, room.y + 146, 176, 50, "#c98a5c", 4);
  rect(g, 36, room.y + 154, 40, 22, "#f2e3d2", 4);
  rect(g, 88, room.y + 154, 40, 22, "#f2e3d2", 4);
  el("circle", { cx: 56, cy: room.y + 165, r: 2.5, fill: "#c98a5c" }, g);
  el("circle", { cx: 108, cy: room.y + 165, r: 2.5, fill: "#c98a5c" }, g);
  /* stove + pot */
  const stove = group(g);
  stove.setAttribute("data-house-action", "stove");
  rect(stove, 26, room.y + 110, 52, 10, "#5a4a52", 3);
  const flame = group(stove); flame.id = "hhFlame";
  el("path", { d: "M40 " + (room.y + 108) + " Q36 " + (room.y + 100) + " 42 " + (room.y + 96) + " Q48 " + (room.y + 100) + " 44 " + (room.y + 108) + " Z", fill: "#ff8a3c", "class": "hh-flame" }, flame);
  el("path", { d: "M55 " + (room.y + 108) + " Q52 " + (room.y + 102) + " 57 " + (room.y + 98) + " Q62 " + (room.y + 102) + " 59 " + (room.y + 108) + " Z", fill: "#ffc23c", "class": "hh-flame" }, flame);
  const pot = group(stove);
  rect(pot, 30, room.y + 96, 44, 14, "#c8ccd4", 4);
  rect(pot, 30, room.y + 94, 44, 5, "#8a90a0", 2);
  const steam = group(stove); steam.id = "hhSteam";
  for (let i = 0; i < 3; i += 1) {
    const puff = el("circle", { cx: 42 + i * 10, cy: room.y + 88, r: 5, fill: "#ffffff", opacity: 0.7, "class": "hh-steam" }, steam);
    puff.style.animationDelay = (i * 0.7) + "s";
  }
  txt(stove, 52, room.y + 92, "Pakao (Cook)", 8, "#b3122e");
  /* fridge */
  const fridge = group(g);
  fridge.setAttribute("data-house-action", "fridge");
  rect(fridge, 150, room.y + 76, 44, 94, "#dfe8ee", 5);
  const door = rect(fridge, 152, room.y + 78, 40, 46, "#eef4f8", 4); door.id = "hhFridgeDoor";
  rect(fridge, 176, room.y + 96, 4, 12, "#8a90a0", 2);
  txt(fridge, 172, room.y + 62, "Snack", 8, "#b3122e");
  /* shelf jars */
  rect(g, 92, room.y + 40, 62, 4, "#c9a189", 2);
  rect(g, 98, room.y + 22, 12, 18, "#d9a53c", 2);
  rect(g, 116, room.y + 26, 12, 14, "#c41425", 2);
  rect(g, 134, room.y + 24, 12, 16, "#3aa8a8", 2);
}

/* ---------- baithak ---------- */
function paintBaithak(room) {
  const g = paintRoomFrame(room);
  /* sofa */
  const sofa = group(g);
  sofa.setAttribute("data-house-action", "sofa");
  rect(sofa, 228, room.y + 128, 110, 30, "#c41425", 8);
  rect(sofa, 228, room.y + 118, 110, 34, "#d94f6e", 8);
  rect(sofa, 224, room.y + 118, 14, 44, "#b3122e", 6);
  rect(sofa, 328, room.y + 118, 14, 44, "#b3122e", 6);
  rect(sofa, 238, room.y + 122, 26, 20, "#e8b4b8", 5);
  txt(sofa, 288, room.y + 172, "Baith jao (Sit)", 8, "#8a6a72");
  /* tv */
  const tv = group(g);
  tv.setAttribute("data-house-action", "tv");
  rect(tv, 344, room.y + 108, 52, 34, "#2a2a34", 4);
  const tvOff = rect(tv, 348, room.y + 112, 44, 26, "#4a4a56", 2); tvOff.id = "hhTvOff";
  const tvOn = group(tv); tvOn.id = "hhTvOn";
  const screen = rect(tvOn, 348, room.y + 112, 44, 26, "url(#hhTvGlow)", 2);
  screen.setAttribute("class", "hh-tvglow");
  const stat = group(tvOn);
  stat.setAttribute("class", "hh-static");
  for (let i = 0; i < 3; i += 1) rect(stat, 350, room.y + 116 + i * 8, 40, 2.5, "#ffffff", 1, { opacity: 0.5 });
  rect(tv, 362, room.y + 142, 16, 10, "#5a4a52", 2);
  /* rug + cat */
  el("ellipse", { cx: 300, cy: room.y + 192, rx: 48, ry: 12, fill: "#e8d5d8" }, g);
  el("ellipse", { cx: 300, cy: room.y + 192, rx: 34, ry: 8, fill: "#d94f9e", opacity: 0.5 }, g);
  const cat = group(g);
  cat.setAttribute("data-house-action", "cat");
  el("ellipse", { cx: 356, cy: room.y + 184, rx: 13, ry: 8, fill: "#8a6a52", "class": "hh-bob" }, cat);
  el("circle", { cx: 344, cy: room.y + 178, r: 6.5, fill: "#8a6a52" }, cat);
  el("path", { d: "M340 " + (room.y + 173) + " l-2 -5 l4 2 Z M348 " + (room.y + 173) + " l2 -5 l-4 2 Z", fill: "#8a6a52" }, cat);
  el("circle", { cx: 342, cy: room.y + 177, r: 0.9, fill: "#2a1a1e" }, cat);
  el("circle", { cx: 346, cy: room.y + 177, r: 0.9, fill: "#2a1a1e" }, cat);
  el("path", { d: "M369 " + (room.y + 182) + " Q380 " + (room.y + 174) + " 377 " + (room.y + 164), fill: "none", stroke: "#8a6a52", "stroke-width": 3, "stroke-linecap": "round", "class": "hh-tail" }, cat);
  /* bookshelf */
  rect(g, 218, room.y + 40, 66, 52, "#c98a5c", 3);
  rect(g, 222, room.y + 44, 58, 20, "#f2e3d2", 2);
  rect(g, 222, room.y + 68, 58, 20, "#f2e3d2", 2);
  rect(g, 226, room.y + 48, 7, 14, "#c41425", 1);
  rect(g, 236, room.y + 50, 7, 12, "#2a8a8a", 1);
  rect(g, 246, room.y + 47, 7, 15, "#d9a53c", 1);
  rect(g, 230, room.y + 72, 7, 14, "#3a4a8c", 1);
  rect(g, 240, room.y + 74, 7, 12, "#0e5a42", 1);
}

/* ---------- garden ---------- */
function paintGarden(room) {
  const g = paintRoomFrame(room);
  rect(g, room.x + 4, room.y + 4, room.w - 8, room.h - 8, "#bfe0b8");
  rect(g, room.x + 4, room.y + room.h - 26, room.w - 8, 22, "#a8cf9e");
  /* path from house door */
  el("path", { d: "M186 " + (room.y + 8) + " L234 " + (room.y + 8) + " L262 " + (room.y + room.h - 6) + " L158 " + (room.y + room.h - 6) + " Z", fill: "#e8d9b8", opacity: 0.95 }, g);
  /* fence */
  for (let i = 0; i < 10; i += 1) {
    rect(g, room.x + 10 + i * 40, room.y + 4, 5, 22, "#e8d9b8", 2);
  }
  /* tree + bird */
  rect(g, 26, room.y + 34, 8, 78, "#8a5a44", 3);
  el("circle", { cx: 30, cy: room.y + 30, r: 22, fill: "#0e5a42" }, g);
  el("circle", { cx: 14, cy: room.y + 42, r: 13, fill: "#14523e" }, g);
  el("circle", { cx: 48, cy: room.y + 44, r: 13, fill: "#14523e" }, g);
  const bird = group(g);
  bird.setAttribute("class", "hh-bird");
  el("ellipse", { cx: 34, cy: room.y + 16, rx: 5, ry: 4, fill: "#d9a53c" }, bird);
  el("circle", { cx: 38, cy: room.y + 12, r: 3, fill: "#d9a53c" }, bird);
  el("path", { d: "M40 " + (room.y + 12) + " l4 1 l-4 1.4 Z", fill: "#ff8a3c" }, bird);
  /* swing */
  const swing = group(g);
  swing.setAttribute("data-house-action", "swing");
  el("line", { x1: 50, y1: room.y + 8, x2: 50, y2: room.y + 110, stroke: "#8a5a44", "stroke-width": 5 }, swing);
  el("line", { x1: 110, y1: room.y + 8, x2: 110, y2: room.y + 110, stroke: "#8a5a44", "stroke-width": 5 }, swing);
  el("line", { x1: 44, y1: room.y + 8, x2: 116, y2: room.y + 8, stroke: "#8a5a44", "stroke-width": 6 }, swing);
  const seat = group(swing);
  seat.setAttribute("class", "hh-swing-seat");
  el("line", { x1: 62, y1: room.y + 8, x2: 62, y2: room.y + 96, stroke: "#8a5a44", "stroke-width": 4 }, seat);
  el("line", { x1: 98, y1: room.y + 8, x2: 98, y2: room.y + 96, stroke: "#8a5a44", "stroke-width": 4 }, seat);
  rect(seat, 52, room.y + 94, 56, 8, "#c98a5c", 3);
  txt(swing, 80, room.y + 122, "Jhoola", 8.5, "#b3122e");
  /* flower bed */
  const flowers = group(g);
  flowers.setAttribute("data-house-action", "flowers");
  rect(flowers, 256, room.y + 92, 120, 34, "#a8cf9e", 8);
  const colours = ["#e0245e", "#d94f9e", "#ffd76e", "#ffffff", "#b3122e"];
  for (let i = 0; i < 5; i += 1) {
    const fx = 272 + i * 21, fy = room.y + 104;
    const stem = el("line", { x1: fx, y1: fy + 16, x2: fx, y2: fy + 2, stroke: "#0e5a42", "stroke-width": 2, "class": "hh-bloom" }, flowers);
    stem.style.transitionDelay = (i * 0.08) + "s";
    const petal = el("circle", { cx: fx, cy: fy, r: 5.5, fill: colours[i], "class": "hh-bloom" }, flowers);
    petal.style.transitionDelay = (i * 0.08 + 0.12) + "s";
    el("circle", { cx: fx, cy: fy, r: 2, fill: "#ffd76e", "class": "hh-bloom" }, flowers);
  }
  txt(flowers, 316, room.y + 116, "Phool khilao", 8.5, "#b3122e");
  /* butterfly (hidden until flowers bloom) */
  const bfly = group(g); bfly.id = "hhButterfly";
  const fly = group(bfly);
  fly.setAttribute("class", "hh-bfly");
  const wings = group(fly);
  wings.setAttribute("transform", "translate(268," + (room.y + 40) + ")");
  el("ellipse", { cx: -5, cy: -2, rx: 6, ry: 4, fill: "#d94f9e", "class": "hh-wing" }, wings);
  el("ellipse", { cx: 5, cy: -2, rx: 6, ry: 4, fill: "#b8246e", "class": "hh-wing r" }, wings);
  el("rect", { x: -1, y: -5, width: 2, height: 10, rx: 1, fill: "#5a3a44" }, wings);
  /* fireflies (night) */
  const ff = group(g); ff.id = "hhFireflies";
  for (let i = 0; i < 6; i += 1) {
    const f = el("circle", { cx: 60 + i * 56, cy: room.y + 60 + (i % 3) * 26, r: 2.2, fill: "#ffe9a8", "class": "hh-firefly" }, ff);
    f.style.animationDelay = (i * 0.8) + "s";
  }
}

/* ---------- night window glow ---------- */
function paintWindowGlow() {
  const glow = group(svgEl); glow.id = "hhWindowGlow";
  glow.setAttribute("pointer-events", "none");
  for (const room of ROOMS) {
    if (room.id === "garden") continue;
    const wx = room.x + room.w - 62, wy = room.y + 24;
    el("rect", { x: wx, y: wy, width: 46, height: 44, rx: 3, fill: "#ffd97a", opacity: 0.75 }, glow);
  }
}

/* ---------- wiring ---------- */
function placeDoll(instant) {
  const doll = document.getElementById("hhLiveDoll");
  if (!doll) return;
  const room = ROOMS.find(r => r.id === houseState.room) || ROOMS[3];
  let x = room.doll.x, y = room.doll.y;
  if (houseState.swing && room.id === "garden") { x = SWING_SEAT.x; y = SWING_SEAT.y; }
  const target = "translate(" + x + "px," + y + "px) scale(1.05)";
  if (instant || reducedMotion()) {
    doll.style.transition = "none";
    doll.style.transform = target;
    return;
  }
  doll.style.transition = "transform .9s ease-in-out";
  wrap.classList.add("hh-walking");
  doll.style.transform = target;
  withTimer(() => wrap.classList.remove("hh-walking"), 950);
}
function setFlag(flag, on) {
  houseState[flag] = on;
  if (wrap) {
    wrap.classList.toggle("hh-" + flag, !!on);
    const actionForFlag = { sleep: "bed", lamp: "lamp", cook: "stove", fridge: "fridge", bath: "bath", tv: "tv", swing: "swing", bloom: "flowers" }[flag];
    if (actionForFlag) {
      const control = wrap.querySelector('[data-house-action="' + actionForFlag + '"]');
      if (control) control.setAttribute("aria-pressed", String(!!on));
    }
  }
}
function floatHeart(x, y) {
  if (!svgEl) return;
  const heart = el("path", { d: "M" + x + " " + y + " c-3 -6 -12 -3 -9 3 c1.5 4.5 9 7 9 7 c0 0 7.5 -2.5 9 -7 c3 -6 -6 -9 -9 -3 Z", fill: "#e0245e", "class": "hh-heart" }, svgEl);
  withTimer(() => { if (heart.parentNode) heart.parentNode.removeChild(heart); }, 1700);
}
function wireActions() {
  const labels = {
    bed: "Sona Ghar mein Guriya ko sulayein",
    lamp: "Bedroom lamp on ya off karein",
    stove: "Rasoi mein khana pakayein",
    fridge: "Fridge se snack nikalein",
    bath: "Salon spa bathtub bubbles chalayen",
    sofa: "Baithak sofa par baithne jayein",
    tv: "TV on ya off karein",
    cat: "Billi ko pyar karein",
    mirror: "Mirror se Makeup aur Wardrobe Studio kholein",
    swing: "Bagicha mein jhoola chalayein",
    flowers: "Bagicha mein phool khilayein"
  };
  svgEl.querySelectorAll("[data-house-action]").forEach(node => {
    const action = node.getAttribute("data-house-action");
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    node.setAttribute("focusable", "true");
    node.setAttribute("aria-label", labels[action] || "Guriya Ghar action");
    node.setAttribute("aria-describedby", "hhHouseStatus");
    const stateFlag = { bed: "sleep", lamp: "lamp", stove: "cook", fridge: "fridge", bath: "bath", tv: "tv", swing: "swing", flowers: "bloom" }[action];
    if (stateFlag) node.setAttribute("aria-pressed", String(!!houseState[stateFlag]));
  });
  svgEl.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const node = event.target.closest("[data-house-action]");
    if (!node) return;
    event.preventDefault();
    node.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
  svgEl.addEventListener("click", event => {
    const node = event.target.closest("[data-house-action]");
    if (!node) return;
    const action = node.getAttribute("data-house-action");
    if (action === "bed") {
      setFlag("sleep", !houseState.sleep);
      if (houseState.sleep) setFlag("lamp", true);
      announce(houseState.sleep ? "Guriya aaram kar rahi hai. Zzz!" : "Guriya uth gayi hai.");
    } else if (action === "lamp") {
      setFlag("lamp", !houseState.lamp);
      announce(houseState.lamp ? "Bedroom lamp jal gaya." : "Bedroom lamp band hai.");
    } else if (action === "stove") {
      setFlag("cook", !houseState.cook);
      announce(houseState.cook ? "Rasoi mein khana pak raha hai." : "Chulha band kar diya.");
    } else if (action === "fridge") {
      setFlag("fridge", !houseState.fridge);
      floatHeart(172, 400);
      announce(houseState.fridge ? "Fridge khul gaya — snack time!" : "Fridge band kar diya.");
    } else if (action === "bath") {
      setFlag("bath", !houseState.bath);
      announce(houseState.bath ? "Spa bubbles tayyar hain." : "Spa bath complete.");
    } else if (action === "sofa") {
      if (houseState.room !== "baithak") goRoom("baithak");
      else { floatHeart(288, 470); announce("Guriya Baithak mein relax kar rahi hai."); }
    } else if (action === "tv") {
      setFlag("tv", !houseState.tv);
      announce(houseState.tv ? "TV chala diya." : "TV band kar diya.");
    } else if (action === "cat") {
      floatHeart(346, 512);
      announce("Billi ko pyar mila — meow!");
    } else if (action === "mirror") {
      const onExit = options.onExit;
      close();
      if (typeof onExit === "function") onExit("wardrobe");
      return;
    } else if (action === "swing") {
      const wasSwinging = houseState.swing;
      if (houseState.room !== "garden") goRoom("garden");
      setFlag("swing", !wasSwinging);
      placeDoll(false);
      announce(houseState.swing ? "Guriya jhoole par sawar hai." : "Guriya jhoole se utar gayi.");
    } else if (action === "flowers") {
      setFlag("bloom", !houseState.bloom);
      wrap.classList.toggle("hh-bfly", houseState.bloom);
      announce(houseState.bloom ? "Bagicha mein phool khil gaye — titli aa gayi!" : "Phool abhi band hain.");
    }
  });
  /* Tap empty room space to move Guriya; room chips also work for precise navigation. */
  svgEl.addEventListener("click", event => {
    const roomNode = event.target.closest("[data-house-room]");
    if (!roomNode || event.target.closest("[data-house-action]")) return;
    goRoom(roomNode.getAttribute("data-house-room"));
  });
}
function goRoom(roomId) {
  const room = ROOMS.find(item => item.id === roomId);
  if (!room) return;
  setFlag("sleep", false);
  setFlag("swing", false);
  houseState.room = roomId;
  placeDoll(false);
  syncRoomControls();
  store();
  announce("Guriya ab " + room.label + " mein hai.");
}
function buildUi() {
  const ui = hdiv("hd-house-ui", wrap);
  const dayBtn = document.createElement("button");
  dayBtn.type = "button";
  dayBtn.className = "hh-chip";
  dayBtn.setAttribute("aria-label", "Din raat badlo");
  dayBtn.setAttribute("aria-pressed", String(houseState.night));
  dayBtn.textContent = houseState.night ? "Raat" : "Din";
  dayBtn.addEventListener("click", () => {
    houseState.night = !houseState.night;
    syncClasses();
    dayBtn.textContent = houseState.night ? "Raat" : "Din";
    dayBtn.classList.toggle("on", houseState.night);
    dayBtn.setAttribute("aria-pressed", String(houseState.night));
    store();
    announce(houseState.night ? "Raat ho gayi hai. Sitare aur fireflies jag gaye." : "Subah ho gayi hai.");
  });
  if (houseState.night) dayBtn.classList.add("on");
  ui.appendChild(dayBtn);
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "hh-chip";
  resetBtn.setAttribute("aria-label", "Ghar reset");
  resetBtn.textContent = "Reset";
  resetBtn.addEventListener("click", () => {
    for (const flag of ["sleep", "cook", "bath", "tv", "lamp", "fridge", "bloom", "swing"]) setFlag(flag, false);
    goRoom("baithak");
    announce("Ghar ki activities reset ho gayi hain.");
  });
  ui.appendChild(resetBtn);
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "hh-chip";
  backBtn.setAttribute("aria-label", "Studio par wapas");
  backBtn.textContent = "← Studio";
  backBtn.addEventListener("click", () => {
    const onExit = options.onExit;
    close();
    if (typeof onExit === "function") onExit();
  });
  ui.appendChild(backBtn);
  roomNavEl = hdiv("hh-room-nav", ui);
  roomNavEl.setAttribute("role", "group");
  roomNavEl.setAttribute("aria-label", "Ghar ke kamre");
  for (const room of ROOMS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hh-room-chip";
    button.textContent = room.label;
    button.setAttribute("data-house-room-btn", room.id);
    button.setAttribute("aria-label", room.label + " mein jao");
    button.addEventListener("click", () => goRoom(room.id));
    roomNavEl.appendChild(button);
  }
  syncRoomControls();
  const hint = hdiv("hd-house-hint", wrap);
  hint.textContent = "Kamra choose karne ke liye upar buttons dabao ya room par tap karo. Furniture aur Guriya ke saath khelo.";
  houseStatusEl = hdiv("hh-house-status", wrap);
  houseStatusEl.id = "hhHouseStatus";
  houseStatusEl.setAttribute("role", "status");
  houseStatusEl.setAttribute("aria-live", "polite");
  houseStatusEl.setAttribute("aria-atomic", "true");
  houseStatusEl.textContent = "Guriya ab " + (ROOMS.find(r => r.id === houseState.room) || ROOMS[3]).label + " mein hai.";
  return ui;
}
function syncClasses() {
  if (!wrap) return;
  for (const flag of ["night", "sleep", "cook", "bath", "tv", "lamp", "fridge", "bloom", "swing"]) {
    wrap.classList.toggle("hh-" + flag, !!houseState[flag]);
  }
  wrap.classList.toggle("hh-bfly", !!houseState.bloom);
  syncRoomControls();
}

/* ---------- build / open / close ---------- */
function build() {
  svgEl = el("svg", { viewBox: "0 0 420 760", role: "group", "aria-label": "Guriya Ghar — interactive dollhouse" });
  wrap.appendChild(svgEl);
  const defs = el("defs", {}, svgEl);
  paintSky(defs);
  paintHouseShell();
  for (const room of ROOMS) {
    if (room.id === "bedroom") paintBedroom(room);
    else if (room.id === "salon") paintSalon(room);
    else if (room.id === "kitchen") paintKitchen(room);
    else if (room.id === "baithak") paintBaithak(room);
    else if (room.id === "garden") paintGarden(room);
  }
  paintWindowGlow();
  const dollHolder = group(svgEl);
  paintDoll(dollHolder);
  wireActions();
}
function open(stage, opts) {
  if (active) return true;
  if (!stage) return false;
  stageEl = stage;
  options = opts || {};
  restore();
  wrap = hdiv("hd-house-wrap", null);
  stage.appendChild(wrap);
  const oldStyle = document.getElementById(STYLE_ID);
  if (oldStyle) oldStyle.remove();
  const styleNode = document.createElement("style");
  styleNode.id = STYLE_ID;
  styleNode.textContent = STYLE_TEXT;
  document.head.appendChild(styleNode);
  build();
  buildUi();
  syncClasses();
  placeDoll(true);
  active = true;
  return true;
}
function close() {
  if (!active) return false;
  oneOffTimers.forEach(t => window.clearTimeout(t));
  oneOffTimers = [];
  if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
  const styleNode = document.getElementById(STYLE_ID);
  if (styleNode) styleNode.remove();
  wrap = null; svgEl = null; stageEl = null; roomNavEl = null; houseStatusEl = null;
  active = false;
  houseState = { room: "baithak", night: false, sleep: false, cook: false, bath: false, tv: false, lamp: false, fridge: false, bloom: false, swing: false };
  options = {};
  return true;
}
function toggle(stage, opts) {
  if (active) { close(); return false; }
  return open(stage, opts) === true;
}
function setLook(next) {
  if (!next) return look;
  look = Object.assign({}, DEFAULT_LOOK, next);
  if (active && svgEl) {
    const currentDoll = document.getElementById("hhLiveDoll");
    if (currentDoll && currentDoll.parentNode) {
      const holder = currentDoll.parentNode;
      currentDoll.remove();
      paintDoll(holder);
      placeDoll(true);
    }
  }
  return look;
}
function isOn() { return active; }

window.EMMO_HD_HOUSE = {
  ROOMS: ROOMS,
  open: open,
  close: close,
  toggle: toggle,
  setLook: setLook,
  isOn: isOn,
  STORE_KEY: STORE_KEY,
  version: "1.0.0"
};
})();
