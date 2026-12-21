/* EMMO Guriya HD Beauty Studio v3 — SVG doll base, face, makeup, hair and hijab renderers.
   All artwork is procedural SVG generated in the browser. No external images are used. */
(function () {
"use strict";

const NS = "http://www.w3.org/2000/svg";
function el(name, attrs) {
  const node = document.createElementNS(NS, name);
  if (attrs) for (const k of Object.keys(attrs)) node.setAttribute(k, String(attrs[k]));
  return node;
}
function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
function add(parent, node) { parent.appendChild(node); return node; }
function path(parent, d, attrs) { const p = el("path", Object.assign({ d }, attrs || {})); return add(parent, p); }
function ellipse(parent, cx, cy, rx, ry, attrs) {
  return add(parent, el("ellipse", Object.assign({ cx, cy, rx, ry }, attrs || {})));
}
function linGrad(defs, id, stops, coords) {
  const g = el("linearGradient", Object.assign({ id, x1: "0", y1: "0", x2: "1", y2: "1" }, coords || {}));
  for (const s of stops) add(g, el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s.length > 2 ? s[2] : 1 }));
  add(defs, g);
  return id;
}
function radGrad(defs, id, stops, cx, cy, r) {
  const g = el("radialGradient", { id, cx: cx || "0.5", cy: cy || "0.5", r: r || "0.6" });
  for (const s of stops) add(g, el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s.length > 2 ? s[2] : 1 }));
  add(defs, g);
  return id;
}
function lighten(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * f));
  const b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * f));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function darken(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - f)));
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - f)));
  const b = Math.max(0, Math.round((n & 255) * (1 - f)));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function mixHex(a, b, t) {
  const na = parseInt(a.slice(1), 16), nb = parseInt(b.slice(1), 16);
  const r = Math.round(((na >> 16) & 255) * (1 - t) + ((nb >> 16) & 255) * t);
  const g = Math.round(((na >> 8) & 255) * (1 - t) + ((nb >> 8) & 255) * t);
  const bl = Math.round((na & 255) * (1 - t) + (nb & 255) * t);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}

/* Doll canvas geometry (viewBox 420x760) */
const GEO = {
  headCx: 210, headCy: 112, faceHalf: 54,
  facePath: "M156 96 C156 62 180 44 210 44 C240 44 264 62 264 96 C264 130 250 152 236 166 C228 174 220 179 210 179 C200 179 192 174 184 166 C170 152 156 130 156 96 Z",
  eyeL: { cx: 186, cy: 116 }, eyeR: { cx: 234, cy: 116 },
  browY: 99, noseBase: 139, lipY: 152, chinY: 176,
  earL: { cx: 157, cy: 124 }, earR: { cx: 263, cy: 124 },
  neckTop: 160, neckBottom: 200,
  shoulderY: 208, shoulderL: 148, shoulderR: 272,
  waistY: 340, hipY: 396, hemY: 700
};

let layers = null;
let defs = null;
let uid = 0;

function nextId(prefix) { uid += 1; return prefix + "-" + uid; }

/* ---------- Stage ---------- */
function renderStage(root, bg) {
  const g = root.layerStage;
  clear(g);
  const id = linGrad(defs, nextId("bg"), [["0", bg.top], ["1", bg.bottom]], { x1: "0", y1: "0", x2: "0", y2: "1" });
  add(g, el("rect", { x: 0, y: 0, width: 420, height: 760, fill: "url(#" + id + ")" }));
  if (bg.pattern === "ajrak") {
    const pid = linGrad(defs, nextId("bgp"), [["0", "rgba(255,255,255,0.10)"], ["1", "rgba(0,0,0,0.14)"]]);
    for (let x = 20; x < 420; x += 64) {
      for (let y = 20; y < 760; y += 64) {
        add(g, el("rect", { x, y, width: 44, height: 44, fill: "none", stroke: "rgba(255,255,255,0.35)", "stroke-width": 2, transform: "rotate(45 " + (x + 22) + " " + (y + 22) + ")" }));
        add(g, el("circle", { cx: x + 22, cy: y + 22, r: 5, fill: "url(#" + pid + ")" }));
      }
    }
  }
  add(g, el("ellipse", { cx: 210, cy: 712, rx: 150, ry: 26, fill: "rgba(0,0,0,0.16)" }));
}

/* ---------- Skin / body base ---------- */
function renderBody(root, tone) {
  const g = root.layerBody;
  clear(g);
  const skin = linGrad(defs, nextId("skin"), [["0", lighten(tone.base, 0.12)], ["0.6", tone.base], ["1", tone.shade]]);
  const skinFlat = linGrad(defs, nextId("skin2"), [["0", tone.base], ["1", tone.shade]]);
  const shadow = linGrad(defs, nextId("skin3"), [["0", tone.shade], ["1", darken(tone.shade, 0.2)]]);
  /* neck */
  path(g, "M197 156 L197 196 Q210 206 223 196 L223 156 Q210 168 197 156 Z", { fill: "url(#" + shadow + ")" });
  path(g, "M200 156 L200 194 Q210 201 220 194 L220 158 Q210 168 200 156 Z", { fill: "url(#" + skinFlat + ")" });
  /* chest / upper torso skin (visible at necklines) */
  path(g, "M154 206 Q210 192 266 206 L262 306 Q210 320 158 306 Z", { fill: "url(#" + skin + ")" });
  /* arms as rounded strokes */
  const armAttrs = { fill: "none", stroke: "url(#" + skin + ")", "stroke-width": 23, "stroke-linecap": "round" };
  path(g, "M152 216 C138 258 132 306 131 348 C130 398 131 434 133 456", armAttrs);
  /* right arm wrapped so the motion engine can wave it from the shoulder */
  const armR = add(g, el("g", { "data-m": "armR", "data-ox": "268", "data-oy": "222" }));
  path(armR, "M268 216 C282 258 288 306 289 348 C290 398 289 434 287 456", armAttrs);
  /* hands */
  ellipse(g, 133, 470, 12, 16, { fill: "url(#" + skinFlat + ")" });
  ellipse(armR, 287, 470, 12, 16, { fill: "url(#" + skinFlat + ")" });
  /* ears */
  ellipse(g, GEO.earL.cx, GEO.earL.cy, 9, 13, { fill: "url(#" + skinFlat + ")" });
  ellipse(g, GEO.earR.cx, GEO.earR.cy, 9, 13, { fill: "url(#" + skinFlat + ")" });
}

/* ---------- Face base ---------- */
function renderFaceBase(root, tone) {
  const g = root.layerFace;
  clear(g);
  const face = linGrad(defs, nextId("face"), [["0", lighten(tone.base, 0.14)], ["0.55", tone.base], ["1", mixHex(tone.base, tone.shade, 0.75)]]);
  path(g, GEO.facePath, { fill: "url(#" + face + ")" });
  /* soft jaw shadow */
  ellipse(g, 210, 168, 30, 10, { fill: tone.shade, opacity: 0.18 });
  /* forehead light */
  ellipse(g, 210, 78, 30, 20, { fill: lighten(tone.base, 0.25), opacity: 0.28 });
}

/* ---------- Face makeup ---------- */
function renderFaceMakeup(root, state) {
  const g = root.layerMakeup;
  clear(g);
  const tone = state.skin;
  const eyeL = GEO.eyeL, eyeR = GEO.eyeR;

  function eyeGroup(eye, mirror) {
    const grp = el("g", {});
    const sign = mirror ? -1 : 1;
    /* eye white + iris */
    ellipse(grp, eye.cx, eye.cy, 15.5, 9, { fill: "#ffffff" });
    const iris = radGrad(defs, nextId("iris"), [["0", "#5a3a1e"], ["0.7", "#3a2410"], ["1", "#1e1208"]]);
    ellipse(grp, eye.cx, eye.cy, 8.6, 8.6, { fill: "url(#" + iris + ")" });
    ellipse(grp, eye.cx, eye.cy, 3.6, 3.6, { fill: "#120a06" });
    ellipse(grp, eye.cx - 3 * sign, eye.cy - 3.4, 2.2, 2.2, { fill: "#ffffff", opacity: 0.9 });
    /* upper lid crease line */
    path(grp, "M" + (eye.cx - 15) + " " + (eye.cy - 6) + " Q" + eye.cx + " " + (eye.cy - 15) + " " + (eye.cx + 15) + " " + (eye.cy - 6), { fill: "none", stroke: tone.shade, "stroke-width": 1.4, opacity: 0.5 });
    return grp;
  }
  add(g, eyeGroup(eyeL, false));
  add(g, eyeGroup(eyeR, true));

  /* eyeshadow */
  const look = state.eyeLook;
  if (look) {
    const lidFill = look.shimmer ? "url(#" + radGrad(defs, nextId("lid"), [["0", lighten(look.lid, 0.35)], ["1", look.lid]]) + ")" : look.lid;
    path(g, "M" + (eyeL.cx - 17) + " " + (eyeL.cy - 3) + " Q" + eyeL.cx + " " + (eyeL.cy - 19) + " " + (eyeL.cx + 17) + " " + (eyeL.cy - 3) + " Q" + eyeL.cx + " " + (eyeL.cy - 10) + " " + (eyeL.cx - 17) + " " + (eyeL.cy - 3) + " Z", { fill: lidFill, opacity: 0.9 });
    path(g, "M" + (eyeR.cx - 17) + " " + (eyeR.cy - 3) + " Q" + eyeR.cx + " " + (eyeR.cy - 19) + " " + (eyeR.cx + 17) + " " + (eyeR.cy - 3) + " Q" + eyeR.cx + " " + (eyeR.cy - 10) + " " + (eyeR.cx - 17) + " " + (eyeR.cy - 3) + " Z", { fill: lidFill, opacity: 0.9 });
    path(g, "M" + (eyeL.cx - 18) + " " + (eyeL.cy - 7) + " Q" + eyeL.cx + " " + (eyeL.cy - 21) + " " + (eyeL.cx + 18) + " " + (eyeL.cy - 7), { fill: "none", stroke: lighten(look.lid, 0.08), "stroke-width": 2.2, opacity: 0.55, "stroke-linecap": "round" });
    path(g, "M" + (eyeR.cx - 18) + " " + (eyeR.cy - 7) + " Q" + eyeR.cx + " " + (eyeR.cy - 21) + " " + (eyeR.cx + 18) + " " + (eyeR.cy - 7), { fill: "none", stroke: lighten(look.lid, 0.08), "stroke-width": 2.2, opacity: 0.55, "stroke-linecap": "round" });
  }

  /* eyeliner styles */
  const liner = state.eyeliner;
  function lashLine(eye, width, opacity, extend) {
    const wing = extend ? " L" + (eye.cx + (extend === "long" ? 22 : 17)) * (eye === eyeL ? 1 : 1) + " " + (eye.cy - (extend === "long" ? 16 : 11)) : "";
    path(g, "M" + (eye.cx - 16) + " " + (eye.cy - 2) + " Q" + eye.cx + " " + (eye.cy - 12) + " " + (eye.cx + 16) + " " + (eye.cy - 2) + wing,
      { fill: "none", stroke: "#1c1210", "stroke-width": width, opacity, "stroke-linecap": "round" });
  }
  if (liner === "subtle") { lashLine(eyeL, 2.2, 0.85); lashLine(eyeR, 2.2, 0.85); }
  if (liner === "wing") {
    path(g, "M" + (eyeL.cx - 16) + " " + (eyeL.cy - 2) + " Q" + eyeL.cx + " " + (eyeL.cy - 12) + " " + (eyeL.cx + 15) + " " + (eyeL.cy - 3) + " L" + (eyeL.cx + 22) + " " + (eyeL.cy - 12), { fill: "none", stroke: "#1c1210", "stroke-width": 2.8, "stroke-linecap": "round" });
    path(g, "M" + (eyeR.cx + 16) + " " + (eyeR.cy - 2) + " Q" + eyeR.cx + " " + (eyeR.cy - 12) + " " + (eyeR.cx - 15) + " " + (eyeR.cy - 3) + " L" + (eyeR.cx - 22) + " " + (eyeR.cy - 12), { fill: "none", stroke: "#1c1210", "stroke-width": 2.8, "stroke-linecap": "round" });
  }
  if (liner === "cat-eye") {
    path(g, "M" + (eyeL.cx - 17) + " " + (eyeL.cy - 1) + " Q" + eyeL.cx + " " + (eyeL.cy - 13) + " " + (eyeL.cx + 15) + " " + (eyeL.cy - 4) + " L" + (eyeL.cx + 27) + " " + (eyeL.cy - 17), { fill: "none", stroke: "#1c1210", "stroke-width": 3.4, "stroke-linecap": "round" });
    path(g, "M" + (eyeR.cx + 17) + " " + (eyeR.cy - 1) + " Q" + eyeR.cx + " " + (eyeR.cy - 13) + " " + (eyeR.cx - 15) + " " + (eyeR.cy - 4) + " L" + (eyeR.cx - 27) + " " + (eyeR.cy - 17), { fill: "none", stroke: "#1c1210", "stroke-width": 3.4, "stroke-linecap": "round" });
  }
  if (liner === "double-wing") {
    for (const eye of [eyeL, eyeR]) {
      const up = eye === eyeL ? 1 : -1;
      path(g, "M" + (eye.cx - 16) + " " + (eye.cy - 2) + " Q" + eye.cx + " " + (eye.cy - 12) + " " + (eye.cx + 15) + " " + (eye.cy - 3) + " L" + (eye.cx + 21) + " " + (eye.cy - 12), { fill: "none", stroke: "#1c1210", "stroke-width": 2.6, "stroke-linecap": "round" });
      path(g, "M" + (eye.cx - 12) + " " + (eye.cy + 7) + " L" + (eye.cx + 14) + " " + (eye.cy + 7), { fill: "none", stroke: "#1c1210", "stroke-width": 1.6, opacity: 0.8, "stroke-linecap": "round" });
    }
  }
  if (liner === "kajal-smoky") {
    lashLine(eyeL, 5, 0.55); lashLine(eyeR, 5, 0.55);
    for (const eye of [eyeL, eyeR]) {
      path(g, "M" + (eye.cx - 13) + " " + (eye.cy + 6) + " Q" + eye.cx + " " + (eye.cy + 11) + " " + (eye.cx + 13) + " " + (eye.cy + 6), { fill: "none", stroke: "#2a1c1a", "stroke-width": 3, opacity: 0.6, "stroke-linecap": "round" });
    }
  }

  /* mascara lashes */
  if (state.mascara !== "none") {
    const len = state.mascara === "volume-wings" ? 6.5 : 4.6;
    const wdt = state.mascara === "volume-wings" ? 1.8 : 1.3;
    for (const eye of [eyeL, eyeR]) {
      for (let i = -2; i <= 2; i += 1) {
        const x1 = eye.cx + i * 5.6, y1 = eye.cy - 8.4;
        const x2 = x1 + i * 2.8, y2 = y1 - len * (1 - Math.abs(i) * 0.14);
        path(g, "M" + x1 + " " + y1 + " L" + x2 + " " + y2, { stroke: "#17100c", "stroke-width": wdt, "stroke-linecap": "round", fill: "none" });
      }
    }
  }

  /* brows */
  const browColour = darken(state.hairColour, 0.15);
  const browShapes = {
    natural: "M170 99 Q186 90 202 98", soft: "M170 101 Q186 88 202 99", bold: "M169 101 Q186 86 203 100", feather: "M170 100 Q186 91 202 98"
  };
  const bw = { natural: 3, "soft-arch": 4, "bold-threaded": 5.4, feathered: 3.4 };
  const style = state.brows;
  const bd = style === "soft-arch" ? browShapes.soft : style === "bold-threaded" ? browShapes.bold : style === "feathered" ? browShapes.feather : browShapes.natural;
  path(g, "M170 99 Q186 90 202 98", { fill: "none", stroke: browColour, "stroke-width": bw[style] || 3, "stroke-linecap": "round" });
  path(g, "M218 98 Q234 90 250 99", { fill: "none", stroke: browColour, "stroke-width": bw[style] || 3, "stroke-linecap": "round" });
  if (style === "feathered") {
    for (let i = 0; i < 4; i += 1) {
      path(g, "M" + (174 + i * 7) + " " + (98 - i) + " L" + (177 + i * 7) + " " + (94 - i), { stroke: browColour, "stroke-width": 1.2, opacity: 0.7, fill: "none" });
      path(g, "M" + (222 + i * 7) + " " + (98 - i) + " L" + (225 + i * 7) + " " + (94 - i), { stroke: browColour, "stroke-width": 1.2, opacity: 0.7, fill: "none" });
    }
  }

  /* nose */
  path(g, "M210 116 Q207 130 205 136 Q210 141 215 136 Q213 130 210 116", { fill: "none", stroke: tone.shade, "stroke-width": 1.6, opacity: 0.75 });
  ellipse(g, 206, 139, 2.2, 1.6, { fill: tone.shade, opacity: 0.7 });
  ellipse(g, 214, 139, 2.2, 1.6, { fill: tone.shade, opacity: 0.7 });

  /* lips */
  const lip = state.lipstick;
  const lipPath = "M186 150 Q193 144 200 148 Q205 144 210 148 Q215 144 220 148 Q227 144 234 150 Q231 161 221 165 Q215 168 210 166.5 Q205 168 199 165 Q189 161 186 150 Z";
  const lipGrad = linGrad(defs, nextId("lip"), [["0", lighten(lip.hex, lip.finish === "gloss" ? 0.4 : 0.16)], ["1", darken(lip.hex, lip.finish === "matte" ? 0.22 : 0.1)]]);
  path(g, lipPath, { fill: "url(#" + lipGrad + ")" });
  path(g, "M186 150 Q193 144 200 148 Q205 144 210 148 Q215 144 220 148 Q227 144 234 150", { fill: "none", stroke: darken(lip.hex, 0.3), "stroke-width": 1, opacity: 0.5 });
  if (lip.finish === "gloss") ellipse(g, 203, 151.5, 7, 2.6, { fill: "#ffffff", opacity: 0.5 });
  if (lip.finish === "velvet") ellipse(g, 210, 160, 12, 3.4, { fill: darken(lip.hex, 0.3), opacity: 0.35 });

  /* blush */
  if (state.blush && state.blush !== "none") {
    const blushId = radGrad(defs, nextId("blush"), [["0", state.blushHex + ""], ["1", state.blushHex], [1, state.blushHex]], "0.5", "0.5", "0.6");
    const blushG = add(g, el("g", { "data-m": "blush" }));
    ellipse(blushG, 172, 140, 15, 9, { fill: "url(#" + blushId + ")", opacity: 0.34 });
    ellipse(blushG, 248, 140, 15, 9, { fill: "url(#" + blushId + ")", opacity: 0.34 });
  }

  /* highlighter */
  if (state.highlighter && state.highlighter !== "none") {
    ellipse(g, 176, 131, 9, 4.5, { fill: state.highlighterHex, opacity: 0.5 });
    ellipse(g, 244, 131, 9, 4.5, { fill: state.highlighterHex, opacity: 0.5 });
    path(g, "M208 74 L212 74 L212 134 L208 134 Z", { fill: state.highlighterHex, opacity: 0.28 });
    ellipse(g, 210, 172, 8, 3, { fill: state.highlighterHex, opacity: 0.4 });
  }

  /* bindi */
  const bindi = state.bindi;
  if (bindi && bindi !== "none") {
    const bx = 210, by = 104, s = bindi.size;
    const bindiG = add(g, el("g", { "data-m": "bindi" }));
    if (bindi.shape === "dot") ellipse(bindiG, bx, by, s, s, { fill: bindi.hex });
    else if (bindi.shape === "gem") {
      add(bindiG, el("rect", { x: bx - s, y: by - s, width: 2 * s, height: 2 * s, fill: bindi.hex, transform: "rotate(45 " + bx + " " + by + ")" }));
      ellipse(bindiG, bx - s * 0.3, by - s * 0.3, s * 0.28, s * 0.28, { fill: "#ffffff", opacity: 0.8 });
    } else if (bindi.shape === "star") {
      path(bindiG, "M" + bx + " " + (by - s * 1.4) + " L" + (bx + s * 0.45) + " " + (by - s * 0.45) + " L" + (bx + s * 1.4) + " " + by + " L" + (bx + s * 0.45) + " " + (by + s * 0.45) + " L" + bx + " " + (by + s * 1.4) + " L" + (bx - s * 0.45) + " " + (by + s * 0.45) + " L" + (bx - s * 1.4) + " " + by + " L" + (bx - s * 0.45) + " " + (by - s * 0.45) + " Z", { fill: bindi.hex });
    } else if (bindi.shape === "teardrop") {
      path(bindiG, "M" + bx + " " + (by - s * 1.3) + " C" + (bx + s) + " " + by + " " + (bx + s * 0.7) + " " + (by + s) + " " + bx + " " + (by + s) + " C" + (bx - s * 0.7) + " " + (by + s) + " " + (bx - s) + " " + by + " " + bx + " " + (by - s * 1.3) + " Z", { fill: bindi.hex });
    } else if (bindi.shape === "crescent") {
      path(bindiG, "M" + bx + " " + (by - s) + " A" + s + " " + s + " 0 1 0 " + bx + " " + (by + s) + " A" + (s * 0.62) + " " + (s * 0.62) + " 0 1 1 " + bx + " " + (by - s) + " Z", { fill: bindi.hex });
    }
  }

  /* blinking eyelids — skin rects clipped to the eye area, slid down by the motion engine */
  ensureEyeClips();
  for (const eye of [eyeL, eyeR]) {
    const side = eye === eyeL ? "L" : "R";
    const lidG = add(g, el("g", { "class": "hd-lid", "clip-path": "url(#hdEyeClip" + side + ")" }));
    drawLid(lidG, eye, tone);
  }
}

/* eye clip defs (rebuilt whenever defs is rebuilt) + closed-lid shapes */
function ensureEyeClips() {
  if (!defs || defs.querySelector("#hdEyeClipL")) return;
  for (const side of ["L", "R"]) {
    const eye = side === "L" ? GEO.eyeL : GEO.eyeR;
    const clip = el("clipPath", { id: "hdEyeClip" + side });
    add(clip, el("rect", { x: eye.cx - 18, y: eye.cy - 16, width: 36, height: 27 }));
    add(defs, clip);
  }
}
function drawLid(lidG, eye, tone) {
  add(lidG, el("rect", { x: eye.cx - 17, y: eye.cy - 20, width: 34, height: 32, fill: lighten(tone.base, 0.12) }));
  path(lidG, "M" + (eye.cx - 13) + " " + (eye.cy + 2) + " Q" + eye.cx + " " + (eye.cy + 8) + " " + (eye.cx + 13) + " " + (eye.cy + 2), { fill: "none", stroke: darken(tone.shade, 0.25), "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0.85 });
}

/* ---------- Hair ---------- */
function renderHair(root, state) {
  const gBack = root.layerHairBack;
  const gFront = root.layerHairFront;
  clear(gBack); clear(gFront);
  if (state.hijab !== "none") return;
  const c = state.hairColour;
  const shine = linGrad(defs, nextId("hair"), [["0", lighten(c, 0.22)], ["0.5", c], ["1", darken(c, 0.28)]]);
  const style = state.hairstyle;

  if (style === "centre-part-long" || style === "curly-fall" || style === "sleek-low" || style === "side-swept-waves") {
    path(gBack, "M150 100 C146 60 176 34 210 34 C244 34 274 60 270 100 C278 150 276 220 268 292 C250 300 170 300 152 292 C144 220 142 150 150 100 Z", { fill: "url(#" + shine + ")" });
    path(gBack, "M176 78 C168 150 170 230 176 284", { fill: "none", stroke: lighten(c, 0.18), "stroke-width": 3, opacity: 0.35 });
    path(gBack, "M244 78 C252 150 250 230 244 284", { fill: "none", stroke: lighten(c, 0.18), "stroke-width": 3, opacity: 0.35 });
    if (style === "curly-fall") {
      for (let i = 0; i < 8; i += 1) {
        ellipse(gBack, 148 + (i % 2) * 124, 150 + i * 20, 18, 16, { fill: "url(#" + shine + ")" });
      }
    }
    if (style === "side-swept-waves") {
      path(gBack, "M150 120 C140 200 150 250 140 296 C158 306 190 300 186 292 C176 240 182 180 186 150", { fill: "url(#" + shine + ")", opacity: 0.9 });
    }
    path(gFront, "M210 58 C188 58 168 72 160 96 C170 80 190 72 206 72 C208 66 209 62 210 58 Z", { fill: "url(#" + shine + ")" });
    path(gFront, "M210 58 C232 58 252 72 260 96 C250 80 230 72 214 72 C212 66 211 62 210 58 Z", { fill: "url(#" + shine + ")" });
  }
  if (style === "low-bun") {
    path(gBack, "M154 100 C150 62 178 38 210 38 C242 38 270 62 266 100 C270 130 268 158 262 172 C240 186 180 186 158 172 C152 158 150 130 154 100 Z", { fill: "url(#" + shine + ")" });
    ellipse(gBack, 210, 196, 26, 20, { fill: "url(#" + shine + ")" });
    path(gFront, "M210 54 C186 54 164 74 158 100 C170 76 190 66 210 66 Z", { fill: "url(#" + shine + ")" });
    path(gFront, "M210 54 C234 54 256 74 262 100 C250 76 230 66 210 66 Z", { fill: "url(#" + shine + ")" });
  }
  if (style === "high-bun") {
    path(gBack, "M158 104 C156 66 182 42 210 42 C238 42 264 66 262 104 C266 130 260 152 254 160 C234 170 186 170 166 160 C160 152 154 130 158 104 Z", { fill: "url(#" + shine + ")" });
    ellipse(gBack, 210, 30, 24, 18, { fill: "url(#" + shine + ")" });
    path(gFront, "M210 56 C186 56 166 76 160 100 C172 78 190 68 210 68 Z", { fill: "url(#" + shine + ")" });
    path(gFront, "M210 56 C234 56 254 76 260 100 C248 78 230 68 210 68 Z", { fill: "url(#" + shine + ")" });
  }
  if (style === "side-braid") {
    path(gBack, "M152 100 C150 62 178 36 210 36 C242 36 270 62 268 100 C272 140 268 170 262 184 C240 196 180 196 158 184 C152 170 148 140 152 100 Z", { fill: "url(#" + shine + ")" });
    for (let i = 0; i < 7; i += 1) {
      ellipse(gBack, 162 - i * 2.2, 200 + i * 17, 12 - i * 0.5, 12, { fill: "url(#" + shine + ")" });
    }
    path(gFront, "M210 58 C186 58 164 76 158 102 C170 78 190 70 206 70 Z", { fill: "url(#" + shine + ")" });
    path(gFront, "M210 58 C232 58 252 76 260 102 C248 78 230 70 214 70 Z", { fill: "url(#" + shine + ")" });
  }
  if (style === "half-up") {
    path(gBack, "M150 100 C146 60 176 34 210 34 C244 34 274 60 270 100 C276 160 274 230 266 290 C248 298 172 298 154 290 C146 230 144 160 150 100 Z", { fill: "url(#" + shine + ")" });
    ellipse(gBack, 210, 66, 34, 20, { fill: lighten(c, 0.12) });
    path(gFront, "M176 70 C186 56 198 50 210 50 C222 50 234 56 244 70 C234 60 222 56 210 56 C198 56 186 60 176 70 Z", { fill: "url(#" + shine + ")" });
    path(gFront, "M210 58 C188 58 168 72 160 96 C170 80 190 72 206 72 C208 66 209 62 210 58 Z", { fill: "url(#" + shine + ")" });
    path(gFront, "M210 58 C232 58 252 72 260 96 C250 80 230 72 214 72 C212 66 211 62 210 58 Z", { fill: "url(#" + shine + ")" });
  }
}

/* ---------- Hijab ---------- */
function renderHijab(root, state) {
  const gBack = root.layerHijabBack;
  const gFront = root.layerHijabFront;
  clear(gBack); clear(gFront);
  if (state.hijab === "none") return;
  const c = state.hijabColour;
  const silk = linGrad(defs, nextId("hj"), [["0", lighten(c, 0.2)], ["0.5", c], ["1", darken(c, 0.25)]]);
  const drape = state.hijabDrape;
  /* back drape behind head and shoulders */
  path(gBack, "M138 130 C138 64 168 26 210 26 C252 26 282 64 282 130 C286 168 284 210 278 248 C260 258 160 258 142 248 C136 210 134 168 138 130 Z", { fill: "url(#" + silk + ")" });
  /* forehead band + side panels framing the face */
  path(gFront, "M156 96 C158 58 182 40 210 40 C238 40 262 58 264 96 C256 66 234 52 210 52 C186 52 164 66 156 96 Z", { fill: "url(#" + silk + ")" });
  path(gFront, "M156 96 C158 120 162 146 168 166 C160 150 154 122 154 96 Z", { fill: "url(#" + silk + ")" });
  path(gFront, "M264 96 C262 120 258 146 252 166 C260 150 266 122 266 96 Z", { fill: "url(#" + silk + ")" });
  /* under-chin wrap */
  path(gFront, "M168 166 C176 190 192 200 210 200 C228 200 244 190 252 166 C248 196 230 212 210 212 C190 212 172 196 168 166 Z", { fill: "url(#" + silk + ")" });
  if (drape === "layered-drape") {
    path(gFront, "M148 220 C150 260 156 290 164 312 C150 292 142 258 142 224 Z", { fill: "url(#" + silk + ")", opacity: 0.9 });
    path(gFront, "M272 220 C270 260 264 290 256 312 C270 292 278 258 278 224 Z", { fill: "url(#" + silk + ")", opacity: 0.9 });
  }
  if (drape === "flowing-shawl") {
    path(gFront, "M144 210 C130 260 132 320 148 380 C160 330 158 268 160 232 Z", { fill: "url(#" + silk + ")", opacity: 0.92 });
    path(gFront, "M276 210 C290 260 288 320 272 380 C260 330 262 268 260 232 Z", { fill: "url(#" + silk + ")", opacity: 0.92 });
  }
}

window.EMMO_HD_SVG = {
  el, clear, add, path, ellipse, linGrad, radGrad, lighten, darken, mixHex, GEO, nextId,
  renderStage, renderBody, renderFaceBase, renderFaceMakeup, renderHair, renderHijab,
  ensureLayers(svgRoot) {
    clear(svgRoot);
    defs = el("defs", {});
    add(svgRoot, defs);
    const names = ["layerStage", "layerHijabBack", "layerHairBack", "layerBody", "layerFace", "layerMakeup", "layerOutfitBottom", "layerDupattaBack", "layerOutfitTop", "layerDupattaFront", "layerJewellery", "layerHairFront", "layerHijabFront", "layerTools"];
    layers = {};
    for (const name of names) layers[name] = add(svgRoot, el("g", { "data-layer": name }));
    return layers;
  },
  getDefs() { return defs; }
};
})();
