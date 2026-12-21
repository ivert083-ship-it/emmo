/* EMMO Guriya HD Beauty Studio v3 — outfit silhouettes, embroidery patterns and jewellery.
   Procedural SVG only; suit catalogue comes from EMMO_HD_DATA. */
(function () {
"use strict";
const SVG = window.EMMO_HD_SVG;
const { el, add, path, ellipse, linGrad, radGrad, lighten, darken, nextId, clear } = SVG;
let defs = null;
function useDefs(d) { defs = d; }

function pattern(defs, id, kind, accent, base) {
  const p = el("pattern", { id, width: 48, height: 48, patternUnits: "userSpaceOnUse" });
  if (kind === "zardozi") {
    p.setAttribute("width", 52); p.setAttribute("height", 52);
    add(p, el("path", { d: "M6 26 C14 8 26 8 26 20 C26 32 40 30 46 22", fill: "none", stroke: accent, "stroke-width": 1.8 }));
    add(p, el("circle", { cx: 26, cy: 20, r: 3.4, fill: accent }));
    add(p, el("circle", { cx: 26, cy: 20, r: 1.4, fill: darken(accent, 0.35) }));
  } else if (kind === "tilla") {
    p.setAttribute("width", 40); p.setAttribute("height", 76);
    add(p, el("rect", { x: 8, y: 6, width: 7, height: 64, rx: 3.5, fill: accent, opacity: 0.9 }));
    add(p, el("rect", { x: 25, y: 14, width: 5, height: 48, rx: 2.5, fill: accent, opacity: 0.65 }));
  } else if (kind === "gota") {
    p.setAttribute("width", 66); p.setAttribute("height", 22);
    add(p, el("rect", { x: 2, y: 4, width: 62, height: 6, rx: 3, fill: accent }));
    add(p, el("rect", { x: 2, y: 13, width: 62, height: 4, rx: 2, fill: lighten(accent, 0.3), opacity: 0.8 }));
  } else if (kind === "phulkari") {
    const cols = [accent, lighten(accent, 0.35), darken(accent, 0.25)];
    const pos = [[10, 10, 0], [24, 10, 1], [38, 10, 2], [17, 24, 1], [31, 24, 2], [10, 38, 2], [24, 38, 0], [38, 38, 1]];
    for (const c of pos) add(p, el("rect", { x: c[0] - 4, y: c[1] - 4, width: 8, height: 8, fill: cols[c[2]], transform: "rotate(45 " + c[0] + " " + c[1] + ")", opacity: 0.85 }));
  } else if (kind === "mirror") {
    p.setAttribute("width", 54); p.setAttribute("height", 54);
    const pts = [[12, 12], [34, 20], [20, 38], [42, 44]];
    for (const pt of pts) {
      add(p, el("rect", { x: pt[0] - 4, y: pt[1] - 3, width: 8, height: 6, fill: "#dfe6ee", stroke: "#8a93a0", "stroke-width": 1, transform: "rotate(12 " + pt[0] + " " + pt[1] + ")" }));
    }
    add(p, el("circle", { cx: 27, cy: 8, r: 2.4, fill: accent, opacity: 0.8 }));
  } else if (kind === "chikankari") {
    add(p, el("circle", { cx: 14, cy: 14, r: 5, fill: "none", stroke: "#ffffff", "stroke-width": 1.6, opacity: 0.9 }));
    add(p, el("circle", { cx: 14, cy: 14, r: 2, fill: "#ffffff", opacity: 0.7 }));
    add(p, el("path", { d: "M30 30 C34 24 40 26 38 34 C36 40 28 38 30 30", fill: "none", stroke: "#ffffff", "stroke-width": 1.5, opacity: 0.8 }));
    add(p, el("circle", { cx: 38, cy: 10, r: 2.4, fill: "#ffffff", opacity: 0.6 }));
    add(p, el("circle", { cx: 8, cy: 38, r: 2.4, fill: "#ffffff", opacity: 0.6 }));
  } else if (kind === "bandhani") {
    p.setAttribute("width", 22); p.setAttribute("height", 22);
    add(p, el("circle", { cx: 6, cy: 6, r: 2.2, fill: lighten(base, 0.55), opacity: 0.9 }));
    add(p, el("circle", { cx: 17, cy: 17, r: 2.2, fill: lighten(base, 0.55), opacity: 0.9 }));
    add(p, el("circle", { cx: 17, cy: 6, r: 1.4, fill: accent, opacity: 0.8 }));
  } else if (kind === "ajrak") {
    p.setAttribute("width", 50); p.setAttribute("height", 50);
    add(p, el("rect", { x: 13, y: 13, width: 24, height: 24, fill: "none", stroke: "#f2ece2", "stroke-width": 2, transform: "rotate(45 25 25)" }));
    add(p, el("circle", { cx: 25, cy: 25, r: 4.6, fill: "#f2ece2" }));
    add(p, el("circle", { cx: 25, cy: 25, r: 2, fill: "#1c1210" }));
    add(p, el("circle", { cx: 4, cy: 4, r: 2.4, fill: "#f2ece2", opacity: 0.75 }));
    add(p, el("circle", { cx: 46, cy: 46, r: 2.4, fill: "#f2ece2", opacity: 0.75 }));
  } else { /* printed / border / plain fallback */
    p.setAttribute("width", 60); p.setAttribute("height", 60);
    add(p, el("circle", { cx: 16, cy: 16, r: 5, fill: "none", stroke: lighten(accent, 0.1), "stroke-width": 1.6, opacity: 0.35 }));
    add(p, el("circle", { cx: 40, cy: 40, r: 6, fill: accent, opacity: 0.12 }));
  }
  add(defs, p);
  return id;
}

function fabricFinish(g, d, colour, fabric) {
  if (fabric === "silk") {
    path(g, d, { fill: "url(#" + linGrad(defs, nextId("silk"), [["0", "rgba(255,255,255,0.34)"], ["0.45", "rgba(255,255,255,0.05)"], ["1", "rgba(0,0,0,0.16)"]]) + ")" });
    path(g, "M168 220 C186 300 196 420 198 520", { fill: "none", stroke: "#ffffff", "stroke-width": 5, opacity: 0.09, "stroke-linecap": "round" });
    path(g, "M244 226 C248 320 252 440 250 540", { fill: "none", stroke: "#ffffff", "stroke-width": 3, opacity: 0.06, "stroke-linecap": "round" });
  } else if (fabric === "velvet") {
    path(g, d, { fill: "url(#" + radGrad(defs, nextId("vel"), [["0", "rgba(255,255,255,0.16)"], ["0.55", "rgba(0,0,0,0)"], ["1", "rgba(0,0,0,0.30)"]]) + ")" });
  } else if (fabric === "chiffon" || fabric === "organza") {
    path(g, d, { fill: lighten(colour, 0.22), opacity: 0.14 });
  }
}

function garment(g, d, colour, fabric, embKind, accent, embOpacity) {
  const grad = linGrad(defs, nextId("fab"), [["0", lighten(colour, 0.14)], ["0.55", colour], ["1", darken(colour, 0.22)]]);
  path(g, d, { fill: "url(#" + grad + ")", stroke: darken(colour, 0.35), "stroke-width": 1.2 });
  if (embKind && embKind !== "plain" && embKind !== "border") {
    const pid = pattern(defs, nextId("emb"), embKind, accent, colour);
    path(g, d, { fill: "url(#" + pid + ")", opacity: embOpacity || 0.42 });
  }
  fabricFinish(g, d, colour, fabric);
}

function hemBand(g, hemPath, accent) {
  path(g, hemPath, { fill: "none", stroke: accent, "stroke-width": 9, "stroke-linecap": "round", opacity: 0.95 });
  path(g, hemPath, { fill: "none", stroke: "#ffffff", "stroke-width": 1.6, opacity: 0.5 });
}

function placket(g, x1, y1, x2, y2, accent) {
  path(g, "M" + x1 + " " + y1 + " L" + x2 + " " + y2, { stroke: darken(accent, 0.1), "stroke-width": 2, opacity: 0.9, fill: "none" });
  const steps = 6;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / (steps + 1);
    const bx = x1 + (x2 - x1) * t, by = y1 + (y2 - y1) * t;
    ellipse(g, bx, by, 3.2, 3.7, { fill: accent });
    ellipse(g, bx - 1, by - 1.1, 1, 1, { fill: "#ffffff", opacity: 0.6 });
  }
}

/* ---------------- Outfit renderers ---------------- */
function renderOutfit(root, suit) {
  const gB = root.layerOutfitBottom;
  const gT = root.layerOutfitTop;
  const gDB = root.layerDupattaBack;
  const gDF = root.layerDupattaFront;
  clear(gB); clear(gT); clear(gDB); clear(gDF);
  if (!suit) return;
  const emb = suit.embroidery;
  const acc = suit.accent;

  /* ---- bottoms ---- */
  const bc = suit.bottomColour;
  if (suit.bottom === "shalwar") {
    garment(gB, "M134 470 C110 502 108 532 124 554 C142 568 176 566 186 552 C194 538 192 500 186 470 Q160 480 134 470 Z", bc, suit.fabric, emb === "printed" ? "plain" : "plain", acc);
    garment(gB, "M286 470 C310 502 312 532 296 554 C278 568 244 566 234 552 C226 538 228 500 234 470 Q260 480 286 470 Z", bc, suit.fabric, "plain", acc);
  } else if (suit.bottom === "pants" || suit.bottom === "churidar") {
    garment(gB, "M136 468 C128 520 126 580 129 642 C141 648 159 648 167 642 C171 580 173 520 177 470 Q156 476 136 468 Z", bc, suit.fabric, "plain", acc);
    garment(gB, "M284 468 C292 520 294 580 291 642 C279 648 261 648 253 642 C249 580 247 520 243 470 Q264 476 284 468 Z", bc, suit.fabric, "plain", acc);
    if (suit.bottom === "churidar") {
      for (let i = 0; i < 5; i += 1) {
        path(gB, "M138 " + (500 + i * 26) + " C146 " + (504 + i * 26) + " 156 " + (504 + i * 26) + " 164 " + (500 + i * 26), { fill: "none", stroke: darken(bc, 0.25), "stroke-width": 1.6, opacity: 0.5 });
        path(gB, "M256 " + (500 + i * 26) + " C264 " + (504 + i * 26) + " 274 " + (504 + i * 26) + " 282 " + (500 + i * 26), { fill: "none", stroke: darken(bc, 0.25), "stroke-width": 1.6, opacity: 0.5 });
      }
    }
  } else if (suit.bottom === "gharara") {
    garment(gB, "M134 468 C104 504 100 560 114 612 C128 654 172 660 186 614 C192 570 190 508 186 470 Q160 480 134 468 Z", bc, suit.fabric, emb, acc, 0.34);
    garment(gB, "M286 468 C316 504 320 560 306 612 C292 654 248 660 234 614 C228 570 230 508 234 470 Q260 480 286 468 Z", bc, suit.fabric, emb, acc, 0.34);
    hemBand(gB, "M114 612 C128 654 172 660 186 614", acc);
    hemBand(gB, "M306 612 C292 654 248 660 234 614", acc);
    path(gB, "M112 548 C130 566 170 566 188 548", { fill: "none", stroke: darken(bc, 0.3), "stroke-width": 2, opacity: 0.5 });
    path(gB, "M232 548 C250 566 290 566 308 548", { fill: "none", stroke: darken(bc, 0.3), "stroke-width": 2, opacity: 0.5 });
  } else if (suit.bottom === "sharara") {
    garment(gB, "M136 470 C108 522 96 606 92 674 C120 692 170 690 184 660 C188 588 182 508 180 470 Q158 478 136 470 Z", bc, suit.fabric, emb, acc, 0.32);
    garment(gB, "M284 470 C312 522 324 606 328 674 C300 692 250 690 236 660 C232 588 238 508 240 470 Q262 478 284 470 Z", bc, suit.fabric, emb, acc, 0.32);
    hemBand(gB, "M92 674 C120 692 170 690 184 660", acc);
    hemBand(gB, "M328 674 C300 692 250 690 236 660", acc);
  } else if (suit.bottom === "lehenga") {
    garment(gB, "M162 392 Q210 404 258 392 C294 468 310 580 316 684 Q210 710 104 684 C110 580 126 468 162 392 Z", bc, suit.fabric, emb, acc, 0.4);
    for (let i = -3; i <= 3; i += 1) {
      path(gB, "M" + (210 + i * 16) + " 400 C" + (206 + i * 26) + " 500 " + (204 + i * 28) + " 600 " + (206 + i * 28) + " 690", { fill: "none", stroke: darken(bc, 0.3), "stroke-width": 1.8, opacity: 0.4 });
    }
    hemBand(gB, "M110 680 Q210 706 310 680", acc);
    hemBand(gB, "M116 664 Q210 690 304 664", acc);
  }

  /* ---- tops ---- */
  const tc = suit.topColour;
  const sleeve = suit.sleeve;
  const sleeveGrad = linGrad(defs, nextId("slv"), [["0", lighten(tc, 0.12)], ["1", darken(tc, 0.2)]]);
  if (suit.top !== "abaya") {
    /* sleeves follow the exact arm centerline so they always align with skin arms */
    if (sleeve === "full") {
      path(gT, "M152 216 C138 258 132 306 131 348 C130 398 131 434 133 450", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": 28, "stroke-linecap": "round" });
      path(gT, "M268 216 C282 258 288 306 289 348 C290 398 289 434 287 450", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": 28, "stroke-linecap": "round" });
    } else if (sleeve === "three") {
      path(gT, "M152 216 C138 258 132 306 132 374", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": 28, "stroke-linecap": "round" });
      path(gT, "M268 216 C282 258 288 306 288 374", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": 28, "stroke-linecap": "round" });
    } else if (sleeve === "cap") {
      path(gT, "M152 216 C142 234 138 248 137 258", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": 31, "stroke-linecap": "round" });
      path(gT, "M268 216 C278 234 282 248 283 258", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": 31, "stroke-linecap": "round" });
    } else if (sleeve === "bell" || sleeve === "bishop") {
      const thickness = sleeve === "bell" ? 24 : 30;
      path(gT, "M152 216 C138 258 132 306 131 348 C130 398 131 434 133 450", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": thickness, "stroke-linecap": "round" });
      path(gT, "M268 216 C282 258 288 306 289 348 C290 398 289 434 287 450", { fill: "none", stroke: "url(#" + sleeveGrad + ")", "stroke-width": thickness, "stroke-linecap": "round" });
      if (sleeve === "bell") {
        path(gT, "M122 426 Q132 438 144 426 L148 458 Q132 472 118 458 Z", { fill: "url(#" + sleeveGrad + ")", stroke: darken(tc, 0.28), "stroke-width": 1.2 });
        path(gT, "M278 426 Q288 438 298 426 L302 458 Q288 472 272 458 Z", { fill: "url(#" + sleeveGrad + ")", stroke: darken(tc, 0.28), "stroke-width": 1.2 });
      } else {
        path(gT, "M124 442 Q133 450 142 442 L142 456 Q133 464 124 456 Z", { fill: acc, stroke: darken(acc, 0.18), "stroke-width": 1 });
        path(gT, "M278 442 Q287 450 296 442 L296 456 Q287 464 278 456 Z", { fill: acc, stroke: darken(acc, 0.18), "stroke-width": 1 });
      }
    }
  }
  if (suit.top === "kameez") {
    garment(gT, "M158 210 Q182 200 192 206 Q210 218 228 206 Q238 200 262 210 L280 470 Q210 490 140 470 Z", tc, suit.fabric, emb, acc, 0.4);
    hemBand(gT, "M144 466 Q210 484 276 466", acc);
    placket(gT, 210, 220, 210, 452, acc);
    path(gT, "M152 330 L148 468", { stroke: darken(tc, 0.35), "stroke-width": 1.6, opacity: 0.55, fill: "none" });
    path(gT, "M268 330 L272 468", { stroke: darken(tc, 0.35), "stroke-width": 1.6, opacity: 0.55, fill: "none" });
  } else if (suit.top === "kurta") {
    garment(gT, "M158 210 Q182 200 192 206 Q210 218 228 206 Q238 200 262 210 L272 464 Q210 480 148 464 Z", tc, suit.fabric, emb, acc, 0.4);
    hemBand(gT, "M150 460 Q210 476 270 460", acc);
    placket(gT, 210, 220, 210, 448, acc);
  } else if (suit.top === "anarkali") {
    garment(gT, "M160 210 Q210 198 260 210 L252 332 Q210 344 168 332 Z", tc, suit.fabric, "plain", acc);
    garment(gT, "M168 332 Q210 344 252 332 C272 430 292 545 300 642 Q210 666 120 642 C128 545 148 430 168 332 Z", tc, suit.fabric, emb, acc, 0.42);
    path(gT, "M162 316 Q210 328 258 316", { fill: "none", stroke: acc, "stroke-width": 6, opacity: 0.9 });
    hemBand(gT, "M124 636 Q210 660 296 636", acc);
    for (let i = -2; i <= 2; i += 1) {
      path(gT, "M" + (210 + i * 20) + " 340 C" + (206 + i * 24) + " 460 " + (204 + i * 24) + " 560 " + (206 + i * 24) + " 640", { fill: "none", stroke: darken(tc, 0.3), "stroke-width": 1.6, opacity: 0.4 });
    }
  } else if (suit.top === "pishwas") {
    garment(gT, "M158 210 Q182 200 192 206 Q210 218 228 206 Q238 200 262 210 C276 330 296 490 304 652 Q210 678 116 652 C124 490 144 330 158 210 Z", tc, suit.fabric, emb, acc, 0.4);
    hemBand(gT, "M120 646 Q210 672 300 646", acc);
    if (suit.embroidery === "tilla") {
      for (let i = 0; i < 4; i += 1) {
        path(gT, "M" + (168 + i * 28) + " 300 L" + (160 + i * 28) + " 640", { fill: "none", stroke: acc, "stroke-width": 4, opacity: 0.5 });
      }
    }
    placket(gT, 210, 220, 206, 620, acc);
  } else if (suit.top === "frock") {
    garment(gT, "M160 210 Q210 198 260 210 L252 328 Q210 340 168 328 Z", tc, suit.fabric, "plain", acc);
    garment(gT, "M168 328 Q210 340 252 328 C274 410 296 500 302 588 Q210 612 118 588 C124 500 146 410 168 328 Z", tc, suit.fabric, emb, acc, 0.42);
    hemBand(gT, "M122 582 Q210 606 298 582", acc);
  } else if (suit.top === "blouse") {
    garment(gT, "M162 208 Q186 198 196 204 Q210 216 224 204 Q234 198 258 208 L254 264 Q210 274 166 264 Z", tc, suit.fabric, emb, acc, 0.5);
    hemBand(gT, "M168 260 Q210 270 252 260", acc);
  } else if (suit.top === "angarkha") {
    garment(gT, "M158 210 Q210 196 262 210 L276 470 Q210 488 144 470 Z", tc, suit.fabric, emb, acc, 0.38);
    path(gT, "M194 206 L172 330 L204 470", { fill: "none", stroke: acc, "stroke-width": 5, opacity: 0.85 });
    path(gT, "M214 208 L206 300", { fill: "none", stroke: darken(tc, 0.3), "stroke-width": 2, opacity: 0.6 });
    hemBand(gT, "M148 466 Q210 482 272 466", acc);
  } else if (suit.top === "abaya") {
    garment(gT, "M144 210 Q210 194 276 210 C298 320 302 520 298 700 Q210 720 122 700 C118 520 122 320 144 210 Z", tc, suit.fabric, emb, acc, 0.36);
    const abayaGrad = linGrad(defs, nextId("aby"), [["0", lighten(tc, 0.1)], ["1", darken(tc, 0.22)]]);
    path(gT, "M152 216 C138 258 132 306 131 348 C130 398 131 434 133 450", { fill: "none", stroke: "url(#" + abayaGrad + ")", "stroke-width": 36, "stroke-linecap": "round" });
    path(gT, "M268 216 C282 258 288 306 289 348 C290 398 289 434 287 450", { fill: "none", stroke: "url(#" + abayaGrad + ")", "stroke-width": 36, "stroke-linecap": "round" });
    if (suit.embroidery === "tilla") {
      for (let i = 0; i < 3; i += 1) {
        path(gT, "M" + (182 + i * 28) + " 240 L" + (178 + i * 28) + " 690", { fill: "none", stroke: acc, "stroke-width": 4.5, opacity: 0.55 });
      }
    }
    hemBand(gT, "M126 694 Q210 714 294 694", acc);
    path(gT, "M186 200 Q210 212 234 200", { fill: "none", stroke: acc, "stroke-width": 4, opacity: 0.8 });
  }

  /* ---- neckline finish ---- */
  if (suit.top !== "abaya" && suit.neckline && suit.neckline !== "round") {
    const necks = {
      v: "M181 205 L210 238 L239 205",
      square: "M188 204 L188 226 Q210 234 232 226 L232 204",
      boat: "M176 207 Q210 220 244 207",
      keyhole: "M193 205 Q210 228 227 205"
    };
    const d = necks[suit.neckline];
    if (d) {
      path(gT, d, { fill: "none", stroke: darken(tc, 0.25), "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" });
      path(gT, d, { fill: "none", stroke: acc, "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.9 });
      if (suit.neckline === "keyhole") {
        ellipse(gT, 210, 222, 4.5, 6.5, { fill: "#f8eef0", stroke: acc, "stroke-width": 1.5 });
      }
    }
  }

  /* ---- dupatta ---- */
  if (suit.dupatta === "shoulder" && suit.dupattaColour) {
    const dc = suit.dupattaColour;
    garment(gDB, "M172 210 Q210 198 248 210 L244 306 Q210 318 176 306 Z", dc, suit.fabric, "plain", acc);
    const front = "M246 212 C270 250 278 320 272 400 C268 446 260 470 254 476 C246 470 242 430 244 372 C248 300 244 248 236 214 Z";
    garment(gDF, front, dc, suit.fabric === "chiffon" ? "chiffon" : "silk", emb, acc, 0.3);
    hemBand(gDF, "M272 400 C268 446 260 470 254 476", acc);
  }
}

/* ---------------- Jewellery ---------------- */
function renderJewellery(root, state) {
  const g = root.layerJewellery;
  clear(g);
  const neck = state.necklace;
  const hijabOn = state.hijab !== "none";
  if (neck && neck !== "none") {
    const neckG = add(g, el("g", { "data-m": "necklace" }));
    if (neck.id === "rani-haar") {
      path(neckG, "M188 186 Q210 200 232 186", { fill: "none", stroke: neck.metal, "stroke-width": 3, opacity: 0.9 });
      path(neckG, "M192 190 C198 250 206 280 210 300 C214 280 222 250 228 190", { fill: "none", stroke: neck.metal, "stroke-width": 2.4, opacity: 0.9 });
      ellipse(neckG, 210, 306, 7, 9, { fill: neck.gem });
      ellipse(neckG, 210, 296, 4, 5, { fill: neck.metal });
    } else {
      path(neckG, "M186 184 Q210 200 234 184 Q232 194 210 200 Q188 194 186 184 Z", { fill: neck.metal });
      ellipse(neckG, 210, 199, 6, 5.4, { fill: neck.gem });
      ellipse(neckG, 197, 196, 3, 2.8, { fill: neck.gem, opacity: 0.85 });
      ellipse(neckG, 223, 196, 3, 2.8, { fill: neck.gem, opacity: 0.85 });
      for (let i = -2; i <= 2; i += 1) {
        ellipse(neckG, 196 + i * 7, 190 + Math.abs(i) * 1.6, 2.4, 2.4, { fill: lighten(neck.metal, 0.4) });
      }
    }
  }
  const tikka = state.tikka;
  if (tikka && tikka !== "none" && !hijabOn) {
    const tikkaG = add(g, el("g", { "data-m": "tikka" }));
    path(tikkaG, "M210 50 L210 74", { stroke: tikka.metal, "stroke-width": 2, opacity: 0.9, fill: "none" });
    ellipse(tikkaG, 210, 50, 2.6, 2.6, { fill: tikka.metal });
    ellipse(tikkaG, 210, 82, tikka.size, tikka.size, { fill: tikka.gem });
    ellipse(tikkaG, 210, 82, tikka.size * 0.55, tikka.size * 0.55, { fill: lighten(tikka.gem, 0.25) });
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i;
      ellipse(tikkaG, 210 + Math.cos(a) * (tikka.size + 3.4), 82 + Math.sin(a) * (tikka.size + 3.4), 2, 2, { fill: tikka.metal });
    }
  }
  const jhumka = state.jhumka;
  if (jhumka && jhumka !== "none" && !hijabOn) {
    for (const side of [-1, 1]) {
      const ex = 210 + side * 53, ey = 128;
      const jG = add(g, el("g", { "data-m": "jhumka", "data-ox": String(ex), "data-oy": String(ey - 2) }));
      ellipse(jG, ex, ey, 3.2, 3.2, { fill: jhumka.metal });
      path(jG, "M" + (ex - 8) + " " + (ey + 4) + " A8 8 0 0 0 " + (ex + 8) + " " + (ey + 4) + " L" + ex + " " + (ey + 12) + " Z", { fill: jhumka.metal });
      ellipse(jG, ex, ey + 10, 7, 6, { fill: jhumka.metal });
      for (let i = -1; i <= 1; i += 1) {
        ellipse(jG, ex + i * 5, ey + 17, 2.6, 3.4, { fill: jhumka.bead });
      }
    }
  }
  const bangles = state.bangles;
  if (bangles && bangles !== "none") {
    for (const side of [-1, 1]) {
      const wx = 210 + side * 77, wy = 448;
      for (let i = 0; i < 4; i += 1) {
        path(g, "M" + (wx - 13) + " " + (wy + i * 6) + " Q" + wx + " " + (wy + i * 6 + 6) + " " + (wx + 13) + " " + (wy + i * 6), { fill: "none", stroke: i % 2 ? bangles.b : bangles.a, "stroke-width": 4.4, "stroke-linecap": "round", opacity: 0.95 });
      }
    }
  }
  const nosePin = state.nosePin;
  if (nosePin && nosePin !== "none") {
    ellipse(g, 214.5, 138, 2.2, 2.2, { fill: nosePin.hex });
    ellipse(g, 213.8, 137.2, 0.8, 0.8, { fill: "#ffffff", opacity: 0.9 });
  }
}

window.EMMO_HD_WARDROBE = { renderOutfit, renderJewellery, useDefs };
})();
