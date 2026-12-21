/* EMMO Guriya HD Beauty Studio v3 — studio UI, state, saved looks, random and PNG export. */
(function () {
"use strict";
const SVG = window.EMMO_HD_SVG;
const W = window.EMMO_HD_WARDROBE;
const D = window.EMMO_HD_DATA;
const M = window.EMMO_HD_MOTION || null;

const STORE_KEY = "emmo_hd_looks_v3";
const MAX_SAVED = 12;

const byId = {};
function index(list) { for (const item of list) byId[item.id] = item; }
index(D.skinTones); index(D.lipsticks); index(D.eyeLooks); index(D.blushes); index(D.highlighters);
index(D.nailPolishes); index(D.bindis); index(D.hairstyles); index(D.hairColours); index(D.hijabs);
index(D.hijabDrapes); index(D.jhumkas); index(D.tikkas); index(D.necklaces); index(D.bangles); index(D.nosePins);
index(D.backgrounds); for (const s of D.suits) byId[s.id] = s;

const DEFAULT_STATE = {
  skin: "wheat-glow", lipstick: "rosewood", eyeLook: "golden-shimmer", eyeliner: "wing",
  brows: "natural", blush: "rosy-fresh", highlighter: "pearl-glow", mascara: "natural",
  nails: "bridal-red", bindi: "classic-red", hairstyle: "centre-part-long", hairColour: "jet-black",
  hijab: "none", hijabDrape: "classic-fold", jhumka: "gold-classic", tikka: "small-gold",
  necklace: "pearl-choker", bangles: "bridal-red-gold", nosePin: "gold-stud",
  suit: "teal-lawn-suit", background: "pearl-studio", suitCategory: "All", motion: "on"
};

let state = Object.assign({}, DEFAULT_STATE);
let root = null;
let activeTab = "makeup";

function skin() { return byId[state.skin]; }
function suit() { return byId[state.suit]; }
function hijabColour() {
  if (suit() && suit().dupatta === "head" && suit().dupattaColour) return suit().dupattaColour;
  if (state.hijab === "none") return null;
  return byId[state.hijab].hex;
}

function refreshAll() {
  SVG.renderStage(root, byId[state.background]);
  SVG.renderBody(root, skin());
  SVG.renderFaceBase(root, skin());
  SVG.renderFaceMakeup(root, {
    skin: skin(), eyeLook: byId[state.eyeLook] || null, eyeliner: state.eyeliner,
    brows: state.brows, blush: state.blush === "none" ? "none" : state.blush,
    blushHex: (byId[state.blush] || {}).hex || "",
    highlighter: state.highlighter, highlighterHex: (byId[state.highlighter] || {}).hex || "",
    mascara: state.mascara, lipstick: byId[state.lipstick], bindi: state.bindi === "none" ? "none" : byId[state.bindi],
    hairColour: (byId[state.hairColour] || {}).hex || "#241c18"
  });
  W.renderOutfit(root, suit());
  SVG.renderHair(root, { hijab: hijabColour() ? "on" : "none", hijabColour: hijabColour() || "#000", hairstyle: state.hairstyle, hairColour: (byId[state.hairColour] || {}).hex || "#241c18" });
  SVG.renderHijab(root, hijabColour() ? { hijab: "on", hijabColour: hijabColour(), hijabDrape: state.hijabDrape } : { hijab: "none" });
  W.renderJewellery(root, {
    necklace: state.necklace === "none" ? "none" : byId[state.necklace],
    tikka: (state.tikka === "none" || hijabColour()) ? "none" : byId[state.tikka],
    jhumka: (state.jhumka === "none" || hijabColour()) ? "none" : byId[state.jhumka],
    bangles: state.bangles === "none" ? "none" : byId[state.bangles],
    nosePin: state.nosePin === "none" ? "none" : byId[state.nosePin],
    hijab: hijabColour() ? "on" : "none"
  });
  if (M) M.apply(root);
}

/* ---------- UI helpers ---------- */
function chipRow(host, items, currentId, onPick, swatchOf) {
  host.innerHTML = "";
  for (const item of items) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (item.id === currentId ? " on" : "");
    const hex = swatchOf ? swatchOf(item) : item.hex;
    if (hex) {
      const sw = document.createElement("span");
      sw.className = "sw";
      sw.style.background = hex;
      b.appendChild(sw);
    }
    b.appendChild(document.createTextNode(item.name || item));
    b.addEventListener("click", () => { onPick(item); refreshAll(); paintTabs(); });
    host.appendChild(b);
  }
}
function sectionTitle(host, text) {
  const h = document.createElement("div");
  h.className = "sec-title";
  h.textContent = text;
  host.appendChild(h);
  return h;
}

/* ---------- Tabs ---------- */
const TABS = [
  { id: "makeup", label: "Makeup" },
  { id: "wardrobe", label: "Wardrobe" },
  { id: "jewellery", label: "Jewellery" },
  { id: "hairhijab", label: "Hair & Hijab" },
  { id: "photoshoot", label: "Photoshoot" },
  { id: "saved", label: "Saved Looks" }
];

function paintTabs() {
  const tabs = document.getElementById("hdTabs");
  const body = document.getElementById("hdBody");
  if (tabs.childElementCount !== TABS.length) {
    tabs.innerHTML = "";
    for (const t of TABS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab";
      b.textContent = t.label;
      b.addEventListener("click", () => { activeTab = t.id; paintTabs(); });
      tabs.appendChild(b);
    }
  }
  Array.from(tabs.children).forEach((node, i) => node.classList.toggle("on", TABS[i].id === activeTab));
  body.innerHTML = "";
  if (activeTab === "makeup") paintMakeup(body);
  else if (activeTab === "wardrobe") paintWardrobe(body);
  else if (activeTab === "jewellery") paintJewellery(body);
  else if (activeTab === "hairhijab") paintHair(body);
  else if (activeTab === "photoshoot") paintPhotoshoot(body);
  else paintSaved(body);
}

function paintMakeup(body) {
  let row;
  sectionTitle(body, "Foundation — Skin Tone");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.skinTones, state.skin, item => { state.skin = item.id; }, item => item.base);
  sectionTitle(body, "Lipstick — " + D.lipsticks.length + " shades");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.lipsticks, state.lipstick, item => { state.lipstick = item.id; }, item => item.hex);
  sectionTitle(body, "Eye Shadow Looks");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.eyeLooks, state.eyeLook, item => { state.eyeLook = item.id; }, item => item.lid);
  sectionTitle(body, "Eyeliner");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.eyeliners, state.eyeliner, item => { state.eyeliner = item.id; }, () => "#1c1210");
  sectionTitle(body, "Brows");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.brows, state.brows, item => { state.brows = item.id; }, () => "#3a2a20");
  sectionTitle(body, "Blush");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.blushes, state.blush, item => { state.blush = item.id; }, item => item.hex || "#e8d5d8");
  sectionTitle(body, "Highlighter");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.highlighters, state.highlighter, item => { state.highlighter = item.id; }, item => item.hex || "#eee");
  sectionTitle(body, "Mascara");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.mascaras, state.mascara, item => { state.mascara = item.id; }, () => "#17100c");
  sectionTitle(body, "Nail Polish");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.nailPolishes, state.nails, item => { state.nails = item.id; }, item => item.hex || "#e8b0a4");
  const manicure = document.createElement("div");
  manicure.innerHTML = nailPreview((byId[state.nails] || {}).hex || "#e8b0a4");
  body.appendChild(manicure);
  sectionTitle(body, "Bindi");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.bindis, state.bindi, item => { state.bindi = item.id; }, item => item.hex || "#c41425");
}

function nailPreview(hex) {
  let nails = "";
  for (let i = 0; i < 5; i += 1) {
    const x = 18 + i * 26;
    nails += '<rect x="' + x + '" y="14" width="17" height="26" rx="8" fill="' + hex + '"/>';
    nails += '<ellipse cx="' + (x + 8.5) + '" cy="21" rx="5" ry="6" fill="#ffffff" opacity="0.25"/>';
  }
  return '<svg viewBox="0 0 150 52" style="width:150px;height:52px;display:block;margin:6px 0">' +
    '<rect x="4" y="6" width="142" height="40" rx="18" fill="#f2cfb3"/>' + nails + '</svg>';
}

function paintWardrobe(body) {
  const cats = D.suitCategories;
  const catRow = document.createElement("div");
  catRow.className = "cat-row";
  for (const c of cats) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cat" + (state.suitCategory === c ? " on" : "");
    b.textContent = c;
    b.addEventListener("click", () => { state.suitCategory = c; paintTabs(); });
    catRow.appendChild(b);
  }
  body.appendChild(catRow);
  const suits = D.suits.filter(s => state.suitCategory === "All" || s.category === state.suitCategory);
  for (const s of suits) {
    const card = document.createElement("div");
    card.className = "suit-card" + (s.id === state.suit ? " on" : "");
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = s.category + " · " + s.fabric;
    card.appendChild(tag);
    const strong = document.createElement("strong");
    strong.textContent = s.name;
    card.appendChild(strong);
    const small = document.createElement("small");
    small.textContent = s.note;
    card.appendChild(small);
    card.addEventListener("click", () => { state.suit = s.id; refreshAll(); paintTabs(); });
    body.appendChild(card);
  }
}

function paintJewellery(body) {
  let row;
  sectionTitle(body, "Jhumkas");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.jhumkas, state.jhumka, item => { state.jhumka = item.id; }, item => item.metal || "#c8ccd4");
  sectionTitle(body, "Maang Tikka");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.tikkas, state.tikka, item => { state.tikka = item.id; }, item => item.metal || "#c8ccd4");
  sectionTitle(body, "Necklace");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.necklaces, state.necklace, item => { state.necklace = item.id; }, item => item.metal || "#c8ccd4");
  sectionTitle(body, "Bangles");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.bangles, state.bangles, item => { state.bangles = item.id; }, item => item.a || "#c8ccd4");
  sectionTitle(body, "Nose Pin");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.nosePins, state.nosePin, item => { state.nosePin = item.id; }, item => item.hex || "#c8ccd4");
  const note = document.createElement("p");
  note.className = "stage-note";
  note.textContent = "Tikka aur jhumka hijab ke saath hide ho jate hain — natural look ke liye.";
  body.appendChild(note);
}

function paintHair(body) {
  let row;
  const hijabOn = state.hijab !== "none" || (suit() && suit().dupatta === "head");
  sectionTitle(body, "Hairstyle");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.hairstyles, state.hairstyle, item => { state.hairstyle = item.id; }, () => (byId[state.hairColour] || {}).hex || "#241c18");
  sectionTitle(body, "Hair Colour");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.hairColours, state.hairColour, item => { state.hairColour = item.id; }, item => item.hex);
  sectionTitle(body, "Hijab");
  row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.hijabs, state.hijab, item => { state.hijab = item.id; refreshAll(); paintTabs(); }, item => item.hex || "#e8d5d8");
  if (state.hijab !== "none") {
    sectionTitle(body, "Hijab Drape");
    row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
    chipRow(row, D.hijabDrapes, state.hijabDrape, item => { state.hijabDrape = item.id; }, () => (byId[state.hijab] || {}).hex || "#e8d5d8");
  }
  if (hijabOn) {
    const note = document.createElement("p");
    note.className = "stage-note";
    if (suit() && suit().dupatta === "head") note.textContent = "Is suit ki dupatta head-drape hai — hijab colour suit ke saath match ho raha hai.";
    else note.textContent = "Hijab on hai: hair hidden hai aur tikka/jhumka temporarily hide hote hain.";
    body.appendChild(note);
  }
}

function paintPhotoshoot(body) {
  sectionTitle(body, "Stage Background");
  const row = document.createElement("div"); row.className = "chips"; body.appendChild(row);
  chipRow(row, D.backgrounds, state.background, item => { state.background = item.id; refreshAll(); paintTabs(); }, item => item.top);
  sectionTitle(body, "Quick Actions");
  const actions = document.createElement("div"); actions.className = "chips";
  const btn = (label, fn) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "sbtn"; b.textContent = label;
    b.addEventListener("click", fn);
    actions.appendChild(b);
  };
  btn("Random Look", () => randomize());
  btn("Reset Look", () => { state = Object.assign({}, DEFAULT_STATE); refreshAll(); paintTabs(); });
  btn("Download PNG", () => exportPng());
  body.appendChild(actions);
  sectionTitle(body, "Motion");
  const mrow = document.createElement("div"); mrow.className = "chips"; body.appendChild(mrow);
  chipRow(mrow, [{ id: "on", name: "Motion On" }, { id: "off", name: "Motion Off" }], state.motion, item => {
    state.motion = item.id;
    if (M) M.setEnabled(item.id === "on");
  }, () => "");
  if (M) {
    sectionTitle(body, "Interactive Movements");
    const moves = document.createElement("div"); moves.className = "chips"; body.appendChild(moves);
    for (const mv of M.NAMES.filter(n => n.kind === "interactive")) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sbtn"; b.textContent = mv.label;
      b.addEventListener("click", () => M.play(mv.id));
      moves.appendChild(b);
    }
    const mnote = document.createElement("p");
    mnote.className = "stage-note";
    mnote.textContent = "Motion On hone par idle movements (saans, sar ka jhoolna, dupatta flow, jhumka swing, auto blink, bindi chamak, stage sparkles) har waqt chalte hain — interactive buttons tap par chalte hain.";
    body.appendChild(mnote);
  }
}

/* ---------- Saved looks ---------- */
function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch { return []; }
}
function storeSaved(list) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}
function paintSaved(body) {
  sectionTitle(body, "Naya Look Save Karo");
  const input = document.createElement("input");
  input.className = "look-name";
  input.placeholder = "Look ka naam likho… (jaise Eid Look)";
  input.maxLength = 40;
  body.appendChild(input);
  const saveBtn = document.createElement("button");
  saveBtn.type = "button"; saveBtn.className = "sbtn on";
  saveBtn.textContent = "Save Look";
  saveBtn.addEventListener("click", () => {
    const list = loadSaved();
    if (list.length >= MAX_SAVED) list.shift();
    list.push({ name: input.value.trim() || "Look " + (list.length + 1), savedAt: new Date().toISOString(), state: Object.assign({}, state) });
    storeSaved(list);
    paintTabs();
  });
  body.appendChild(saveBtn);
  sectionTitle(body, "Saved Looks (isi device par)");
  const list = loadSaved();
  const wrap = document.createElement("div"); wrap.className = "saved-looks";
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "stage-note";
    p.textContent = "Abhi koi look save nahi hua. Makeup aur suit laga kar name do aur Save karo.";
    wrap.appendChild(p);
  }
  for (const item of list) {
    const card = document.createElement("div");
    card.className = "saved-look";
    const strong = document.createElement("strong");
    strong.textContent = item.name;
    card.appendChild(strong);
    const mini = document.createElement("span");
    mini.className = "mini";
    mini.textContent = (byId[item.state.suit] || {}).name || "";
    card.appendChild(mini);
    const loadBtn = document.createElement("button");
    loadBtn.type = "button"; loadBtn.className = "mini-btn"; loadBtn.textContent = "Load";
    loadBtn.addEventListener("click", () => {
      const merged = Object.assign({}, DEFAULT_STATE, item.state || {});
      state = merged;
      refreshAll(); paintTabs();
    });
    card.appendChild(loadBtn);
    const delBtn = document.createElement("button");
    delBtn.type = "button"; delBtn.className = "mini-btn danger"; delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      storeSaved(loadSaved().filter(x => x.savedAt !== item.savedAt));
      paintTabs();
    });
    card.appendChild(delBtn);
    wrap.appendChild(card);
  }
  body.appendChild(wrap);
}

/* ---------- Random + export ---------- */
function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
function randomize() {
  state.skin = pick(D.skinTones).id;
  state.lipstick = pick(D.lipsticks).id;
  state.eyeLook = pick(D.eyeLooks).id;
  state.eyeliner = pick(D.eyeliners).id;
  state.brows = pick(D.brows).id;
  state.blush = pick(D.blushes).id;
  state.highlighter = pick(D.highlighters).id;
  state.mascara = pick(D.mascaras).id;
  state.nails = pick(D.nailPolishes).id;
  state.bindi = pick(D.bindis).id;
  state.hairstyle = pick(D.hairstyles).id;
  state.hairColour = pick(D.hairColours).id;
  state.hijab = pick(D.hijabs).id;
  state.hijabDrape = pick(D.hijabDrapes).id;
  state.jhumka = pick(D.jhumkas).id;
  state.tikka = pick(D.tikkas).id;
  state.necklace = pick(D.necklaces).id;
  state.bangles = pick(D.bangles).id;
  state.nosePin = pick(D.nosePins).id;
  state.suit = pick(D.suits).id;
  state.background = pick(D.backgrounds).id;
  refreshAll(); paintTabs();
}

function exportPng() {
  const svg = document.querySelector("#hdStage svg");
  if (!svg) return;
  const clone = svg.cloneNode(true);
  clone.setAttribute("width", 840);
  clone.setAttribute("height", 1520);
  const data = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 840; canvas.height = 1520;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 840, 1520);
    try {
      const a = document.createElement("a");
      a.download = "guriya-hd-look-" + Date.now() + ".png";
      a.href = canvas.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      console.error("PNG export failed", error);
    }
  };
  img.onerror = () => console.error("PNG export render failed");
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
}

/* ---------- Boot ---------- */
function boot() {
  const stage = document.getElementById("hdStage");
  if (!stage) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 420 760");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Guriya HD dress-up doll");
  stage.appendChild(svg);
  root = SVG.ensureLayers(svg);
  W.useDefs(SVG.getDefs());
  refreshAll();
  paintTabs();
  if (M) M.setEnabled(state.motion !== "off");
  document.getElementById("hdRandom").addEventListener("click", randomize);
  document.getElementById("hdBack").addEventListener("click", () => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "emmo-hd-studio-close" }, "*");
    } else if (document.referrer && document.referrer.indexOf(location.host) !== -1) {
      location.href = "/index.html";
    } else {
      history.length > 1 ? history.back() : (location.href = "/index.html");
    }
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
})();
