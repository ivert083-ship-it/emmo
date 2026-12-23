/* EMMO Guriya HD Beauty Studio v3 — studio UI, state, saved looks, random and PNG export. */
(function () {
"use strict";
const SVG = window.EMMO_HD_SVG;
const W = window.EMMO_HD_WARDROBE;
const D = window.EMMO_HD_DATA;
const M = window.EMMO_HD_MOTION || null;

const STORE_KEY = "emmo_hd_looks_v3";
const MAX_SAVED = 12;
const AUTOSAVE_KEY = "emmo_hd_current_look_v1";
let stageSvg = null;
let faceZoomed = false;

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
  suit: "teal-lawn-suit", suitCustom: {}, background: "pearl-studio", suitCategory: "All", suitQuery: "", motion: "on"
};

let state = Object.assign({}, DEFAULT_STATE);
let root = null;
let activeTab = "makeup";

function skin() { return byId[state.skin]; }
function suit() {
  const base = byId[state.suit];
  if (!base) return null;
  const custom = state.suitCustom || {};
  const result = Object.assign({}, base);
  const allowed = {
    top: ["kameez", "kurta", "anarkali", "pishwas", "frock", "blouse", "angarkha", "abaya"],
    bottom: ["shalwar", "pants", "churidar", "gharara", "sharara", "lehenga", "none"],
    sleeve: ["full", "three", "cap", "bell", "bishop"],
    neckline: ["round", "v", "square", "boat", "keyhole"],
    fabric: ["cotton", "silk", "velvet", "organza", "chiffon"],
    dupatta: ["none", "shoulder", "head"],
    embroidery: ["plain", "zardozi", "tilla", "gota", "phulkari", "mirror", "chikankari", "bandhani", "ajrak", "border", "printed"]
  };
  for (const [key, values] of Object.entries(allowed)) if (values.includes(custom[key])) result[key] = custom[key];
  for (const key of ["topColour", "bottomColour", "dupattaColour", "accent"]) {
    if (typeof custom[key] === "string" && /^#[0-9a-f]{6}$/i.test(custom[key])) result[key] = custom[key];
  }
  return result;
}
function hijabColour() {
  if (suit() && suit().dupatta === "head" && suit().dupattaColour) return suit().dupattaColour;
  if (state.hijab === "none") return null;
  return byId[state.hijab].hex;
}

/* Guriya Ghar ke mini doll ke liye current look ka colour summary. */
function lookSummary() {
  const s = suit() || {};
  const h = hijabColour();
  const sk = skin() || {};
  return {
    skin: sk.base || sk.hex || "#e8c49e",
    topColour: s.topColour || "#2a8a8a",
    bottomColour: s.bottomColour || s.topColour || "#eef0f2",
    dupattaColour: h || s.dupattaColour || "",
    accent: s.accent || "#d9a53c"
  };
}

function refreshAll() {
  try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  window.EMMO_GURIYA_BEAUTY?.setMakeup(state);
  if (root.layerTools) SVG.clear(root.layerTools);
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
  if (M) M.setEnabled(state.motion !== "off");
  if (window.EMMO_HD_HOUSE) window.EMMO_HD_HOUSE.setLook(lookSummary());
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
      b.addEventListener("click", () => { activeTab = t.id; setFaceZoom(t.id === "makeup"); paintTabs(); });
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

async function ensureModelViewer() {
  if (customElements.get("model-viewer")) return;
  if (window.__emmoModelViewerPromise) return window.__emmoModelViewerPromise;
  window.__emmoModelViewerPromise = new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.type="module";
    script.src="https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js";
    script.onload=resolve; script.onerror=()=>reject(new Error("3D viewer library load nahi hui."));
    document.head.appendChild(script);
  });
  return window.__emmoModelViewerPromise;
}

function paintMakeupKitProps(body) {
  sectionTitle(body, "3D Makeup Kit — Vanity Tools");
  const note=document.createElement("p"); note.className="stage-note";
  note.textContent="Yeh real 3D CC0 tools vanity par preview honge. Face par makeup neeche diye gaye makeup controls se apply hota hai."; body.appendChild(note);
  const props=[
    {id:"brushes",name:"Makeup Brush Set",emoji:"🖌️",file:"/assets/guriya/makeup/makeup-brush-set.glb",source:"Grab3D · CC0 1.0"},
    {id:"lipsticks",name:"Lipstick Collection",emoji:"💄",file:"/assets/guriya/makeup/lipstick-set.glb",source:"Grab3D · CC0 1.0"}
  ];
  for(const item of props){
    const card=document.createElement("article"); card.className="makeup-prop-card";
    const head=document.createElement("div"); head.className="makeup-prop-head";
    const icon=document.createElement("span"); icon.className="makeup-prop-emoji"; icon.textContent=item.emoji;
    const title=document.createElement("div"); const strong=document.createElement("strong"); strong.textContent=item.name;
    const small=document.createElement("small"); small.textContent=item.source; title.append(strong,small); head.append(icon,title); card.appendChild(head);
    const action=document.createElement("button"); action.type="button"; action.className="sbtn"; action.textContent="3D preview kholo"; card.appendChild(action);
    const slot=document.createElement("div"); slot.className="makeup-prop-view"; slot.hidden=true; card.appendChild(slot);
    action.addEventListener("click",async()=>{
      if(!slot.hidden){slot.hidden=true;slot.replaceChildren();action.textContent="3D preview kholo";return;}
      action.disabled=true; action.textContent="Loading 3D…";
      try{
        await ensureModelViewer();
        const viewer=document.createElement("model-viewer"); viewer.setAttribute("src",item.file);
        viewer.setAttribute("alt",item.name+" 3D model"); viewer.setAttribute("camera-controls","");
        viewer.setAttribute("touch-action","pan-y"); viewer.setAttribute("shadow-intensity","0.8");
        viewer.setAttribute("exposure","1"); viewer.setAttribute("loading","lazy");
        viewer.style.cssText="display:block;width:100%;height:220px;background:#fff7f4;border-radius:12px;";
        viewer.addEventListener("error",()=>{slot.textContent="3D asset abhi available nahi. Internet connection check karein.";},{once:true});
        slot.replaceChildren(viewer); slot.hidden=false; action.textContent="3D preview band karo";
      }catch(error){slot.hidden=false;slot.textContent=error.message||"3D viewer load nahi hui.";action.textContent="Dobara koshish karein";}
      finally{action.disabled=false;}
    });
    body.appendChild(card);
  }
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
  paintMakeupKitProps(body);
  paintMakeupActions(body);
}

function paintMakeupActions(body) {
  sectionTitle(body, "Animated Makeup Application");
  const note = document.createElement("p");
  note.className = "stage-note";
  note.textContent = "Pehle shade select karo, phir lipstick ya brush action chalao. Guriya face close-up mein tool gesture aur selected makeup colour preview hoga.";
  body.appendChild(note);
  const row = document.createElement("div");
  row.className = "chips makeup-actions";
  const status = document.createElement("p");
  status.className = "stage-note makeup-action-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  const actions = [
    { kind: "lipstick", label: "💄 Apply Lipstick", colour: () => (byId[state.lipstick] || {}).hex || "#b3122e", message: "Selected lipstick shade apply gesture complete." },
    { kind: "blush", label: "🖌 Blend Blush", colour: () => (byId[state.blush] || {}).hex || "#e89aa4", message: "Selected blush shade blend gesture complete." },
    { kind: "brush", label: "✨ Brush Eye Shadow", colour: () => (byId[state.eyeLook] || {}).lid || "#d9a53c", message: "Selected eye-shadow look brush gesture complete." }
  ];
  for (const item of actions) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sbtn";
    button.textContent = item.label;
    button.addEventListener("click", () => {
      setFaceZoom(true);
      const tone = (skin() || {}).base || "#dcae8d";
      const played = M && M.playTool(item.kind, item.colour(), tone);
      status.textContent = played ? item.message : "Tool animation unavailable; selected makeup remains applied.";
    });
    row.appendChild(button);
  }
  body.appendChild(row);
  body.appendChild(status);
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

function makeSuitThumbnail(s) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 96 112"); svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", s.name + " outfit preview"); svg.classList.add("suit-thumb");
  const shape = (tag, attrs) => { const n=document.createElementNS(ns,tag); Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v))); svg.appendChild(n); };
  shape("rect",{x:0,y:0,width:96,height:112,rx:12,fill:"#f8f1eb"});
  shape("circle",{cx:48,cy:17,r:8,fill:"#eec39a"});
  shape("path",{d:"M38 27 Q48 22 58 27 L65 65 Q48 70 31 65 Z",fill:s.topColour,stroke:s.accent,"stroke-width":1.5});
  if (["lehenga","sharara","gharara"].includes(s.bottom)) shape("path",{d:"M34 62 Q48 68 62 62 L78 101 Q48 108 18 101 Z",fill:s.bottomColour,stroke:s.accent,"stroke-width":1.8});
  else if (s.bottom !== "none") shape("path",{d:"M36 63 L47 63 L45 103 L31 103 Z M49 63 L60 63 L65 103 L51 103 Z",fill:s.bottomColour,stroke:s.accent,"stroke-width":1.3});
  if (s.dupatta && s.dupatta !== "none") shape("path",{d:"M36 28 Q18 38 22 72 L30 78 Q31 48 42 32",fill:s.dupattaColour||s.topColour,opacity:.78,stroke:s.accent,"stroke-width":1});
  shape("path",{d:"M37 42 L59 42 M34 63 Q48 68 62 63",stroke:s.accent,"stroke-width":2,fill:"none"});
  return svg;
}
function setFaceZoom(enabled) {
  faceZoomed=Boolean(enabled);
  if(stageSvg){stageSvg.setAttribute("viewBox",faceZoomed?"126 28 168 190":"0 0 420 760");stageSvg.classList.toggle("face-zoomed",faceZoomed);}
  const live = document.getElementById("hdLiveFaceViewer");
  if (live && !live.hidden && live.model) {
    try {
      const center=live.getBoundingBoxCenter(), dims=live.getDimensions(), orbit=live.getCameraOrbit();
      live.cameraTarget=Number(center.x)+"m "+(Number(center.y)+(enabled?Number(dims.y)*.31:0))+"m "+Number(center.z)+"m";
      live.cameraOrbit=orbit.theta+"rad "+orbit.phi+"rad "+(enabled?Math.max(.22,Number(dims.y)*.38):"auto");
      live.fieldOfView=enabled?"18deg":"30deg";
    } catch (_) { /* Default full model camera remains usable. */ }
  }
  const b=document.getElementById("hdFaceZoom");
  if(b){b.textContent=faceZoomed?"↙ Full View":"🔍 Face Close-up";b.setAttribute("aria-pressed",faceZoomed?"true":"false");}
}

function paintWardrobe(body) {
  const searchWrap = document.createElement("div");
  searchWrap.className = "wardrobe-search";
  const search = document.createElement("input");
  search.type = "search";
  search.className = "look-name wardrobe-search-input";
  search.placeholder = "Suit, fabric ya style search karein…";
  search.setAttribute("aria-label", "Search Pakistani outfits");
  search.value = state.suitQuery || "";
  search.addEventListener("input", () => {
    state.suitQuery = search.value;
    paintTabs();
    const next = document.querySelector(".wardrobe-search-input");
    if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
  });
  searchWrap.appendChild(search);
  body.appendChild(searchWrap);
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
  const query = String(state.suitQuery || "").trim().toLowerCase();
  const suits = D.suits.filter(s => (state.suitCategory === "All" || s.category === state.suitCategory) &&
    (!query || [s.name, s.category, s.fabric, s.note, s.bottom].filter(Boolean).join(" ").toLowerCase().includes(query)));
  const summary = document.createElement("p");
  summary.className = "stage-note wardrobe-result-count";
  summary.setAttribute("aria-live", "polite");
  summary.textContent = suits.length + " of " + D.suits.length + " outfits · selected: " + ((suit() || {}).name || "None");
  body.appendChild(summary);
  const actions = document.createElement("div");
  actions.className = "chips wardrobe-actions";
  const surprise = document.createElement("button");
  surprise.type = "button"; surprise.className = "sbtn";
  surprise.textContent = "🎲 Surprise Outfit";
  surprise.addEventListener("click", () => {
    const pool = suits.length ? suits : D.suits;
    state.suit = pick(pool).id;
    state.suitQuery = "";
    state.suitCategory = "All";
    setFaceZoom(false); refreshAll(); paintTabs();
  });
  actions.appendChild(surprise);
  const clear = document.createElement("button");
  clear.type = "button"; clear.className = "sbtn";
  clear.textContent = "Clear Filters";
  clear.addEventListener("click", () => { state.suitQuery = ""; state.suitCategory = "All"; paintTabs(); });
  actions.appendChild(clear);
  body.appendChild(actions);
  if (!suits.length) {
    const empty = document.createElement("p");
    empty.className = "stage-note";
    empty.textContent = "Is search ya category mein suit nahi mila. Search badlein ya filters clear karein.";
    body.appendChild(empty);
  }
  for (const s of suits) {
    const card = document.createElement("div");
    card.className = "suit-card" + (s.id === state.suit ? " on" : "");
    const thumb = makeSuitThumbnail(s); card.appendChild(thumb);
    const details = document.createElement("div"); details.className = "suit-card-details";
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = s.category + " · " + s.fabric; details.appendChild(tag);
    const strong = document.createElement("strong"); strong.textContent = s.name; details.appendChild(strong);
    const small = document.createElement("small"); small.textContent = s.note; details.appendChild(small); card.appendChild(details);
    card.setAttribute("role","button"); card.setAttribute("tabindex","0"); card.setAttribute("aria-pressed",s.id===state.suit?"true":"false");
    const applySuit=()=>{state.suit=s.id;setFaceZoom(false);refreshAll();paintTabs();};
    card.addEventListener("click",applySuit);
    card.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();applySuit();}});
    body.appendChild(card);
  }
  paintWardrobeComposer(body);
}

function paintWardrobeComposer(body) {
  const current = suit();
  if (!current) return;
  const section = document.createElement("section");
  section.className = "wardrobe-composer";
  const heading = document.createElement("div");
  heading.className = "wardrobe-composer-heading";
  const title = document.createElement("strong");
  title.textContent = "✂️ EMMO Couture Designer";
  const sub = document.createElement("small");
  sub.textContent = "Pakistani silhouettes, neckline, sleeves, fabrics, dupatta aur hand-work ko detail mein design karo.";
  heading.append(title, sub);
  section.appendChild(heading);

  const presetPanel=document.createElement("div");
  presetPanel.className="composer-presets";
  const presetTitle=document.createElement("strong");presetTitle.textContent="✦ Outfit Inspirations";
  const presetHint=document.createElement("small");presetHint.textContent="Pakistani looks ko one-tap apply karo, phir har detail customize karo.";
  const presetGrid=document.createElement("div");presetGrid.className="composer-preset-grid";
  const presets=[
   {name:"Bridal Gharara",emoji:"👑",style:{top:"pishwas",bottom:"gharara",sleeve:"bell",neckline:"round",fabric:"silk",dupatta:"shoulder",embroidery:"zardozi",topColour:"#8e0f22",bottomColour:"#8e0f22",dupattaColour:"#e9d8c5",accent:"#d9a53c"}},
   {name:"Mehndi Sharara",emoji:"🌿",style:{top:"anarkali",bottom:"sharara",sleeve:"three",neckline:"square",fabric:"organza",dupatta:"head",embroidery:"gota",topColour:"#14523d",bottomColour:"#14523d",dupattaColour:"#f2b99b",accent:"#d9a53c"}},
   {name:"Velvet Pishwas",emoji:"✨",style:{top:"pishwas",bottom:"churidar",sleeve:"full",neckline:"v",fabric:"velvet",dupatta:"shoulder",embroidery:"tilla",topColour:"#172554",bottomColour:"#172554",dupattaColour:"#6d4aa1",accent:"#d9a53c"}},
   {name:"Everyday Lawn",emoji:"🌸",style:{top:"kameez",bottom:"shalwar",sleeve:"three",neckline:"round",fabric:"cotton",dupatta:"shoulder",embroidery:"printed",topColour:"#f2b99b",bottomColour:"#eef0f2",dupattaColour:"#f3c1c4",accent:"#0f766e"}},
   {name:"Classic Anarkali",emoji:"💗",style:{top:"anarkali",bottom:"pants",sleeve:"bishop",neckline:"boat",fabric:"chiffon",dupatta:"head",embroidery:"chikankari",topColour:"#d94f6e",bottomColour:"#e9d8c5",dupattaColour:"#f3c1c4",accent:"#f2ece2"}},
   {name:"Modest Abaya",emoji:"🕊️",style:{top:"abaya",bottom:"none",sleeve:"full",neckline:"round",fabric:"chiffon",dupatta:"head",embroidery:"border",topColour:"#22222a",bottomColour:"#22222a",dupattaColour:"#22222a",accent:"#d9a53c"}}
  ];
  presetPanel.append(presetTitle,presetHint,presetGrid);
  for(const preset of presets){
   const button=document.createElement("button");button.type="button";button.className="composer-preset";
   const icon=document.createElement("span");icon.textContent=preset.emoji;icon.setAttribute("aria-hidden","true");
   const title=document.createElement("strong");title.textContent=preset.name;
   const label=document.createElement("small");label.textContent="Apply look";
   button.append(icon,title,label);
   button.addEventListener("click",()=>{state.suitCustom=Object.assign({},preset.style);refreshAll();paintTabs()});
   presetGrid.appendChild(button);
  }
  section.appendChild(presetPanel);

  const grid = document.createElement("div");
  grid.className = "composer-grid";
  const fields = [
    { key: "top", label: "Kameez / Top", values: [["kameez","Straight Kameez"],["kurta","Kurta"],["anarkali","Anarkali"],["pishwas","Pishwas"],["frock","Frock"],["blouse","Blouse"],["angarkha","Angarkha"],["abaya","Abaya"]] },
    { key: "bottom", label: "Shalwar / Bottom", values: [["shalwar","Shalwar"],["pants","Straight Pants"],["churidar","Churidar"],["gharara","Gharara"],["sharara","Sharara"],["lehenga","Lehenga"],["none","No Separate Bottom"]] },
    { key: "sleeve", label: "Sleeve Cut", values: [["full","Full Sleeves"],["three","Three-quarter"],["cap","Cap Sleeves"],["bell","Bell Sleeves"],["bishop","Bishop Sleeves"]] },
    { key: "neckline", label: "Neckline", values: [["round","Classic Round"],["v","V Neck"],["square","Square Neck"],["boat","Boat Neck"],["keyhole","Keyhole"]] },
    { key: "fabric", label: "Fabric Finish", values: [["cotton","Cotton / Lawn"],["silk","Silk"],["velvet","Velvet"],["organza","Organza"],["chiffon","Chiffon"]] },
    { key: "dupatta", label: "Dupatta Drape", values: [["none","No Dupatta"],["shoulder","Shoulder Drape"],["head","Head Drape"]] },
    { key: "embroidery", label: "Embroidery Craft", values: [["plain","Plain"],["zardozi","Zardozi"],["tilla","Tilla Work"],["gota","Gota Patti"],["phulkari","Phulkari"],["mirror","Mirror Work"],["chikankari","Chikankari"],["bandhani","Bandhani"],["ajrak","Ajrak"],["border","Border Work"],["printed","Printed"]] }
  ];
  for (const field of fields) {
    const label = document.createElement("label");
    label.className = "composer-field";
    label.textContent = field.label;
    const select = document.createElement("select");
    select.setAttribute("aria-label", field.label);
    for (const [value, name] of field.values) {
      const option = document.createElement("option");
      option.value = value; option.textContent = name; select.appendChild(option);
    }
    select.value = current[field.key];
    select.addEventListener("change", () => {
      state.suitCustom = Object.assign({}, state.suitCustom || {}, { [field.key]: select.value });
      refreshAll();
      const note = section.querySelector(".composer-live");
      if (note) note.textContent = field.label + " updated.";
    });
    label.appendChild(select);
    grid.appendChild(label);
  }
  section.appendChild(grid);

  const colours = [
    { key: "topColour", label: "Kameez fabric", colors: ["#8e0f22","#c4142e","#d94f6e","#0f766e","#14523d","#2a8a8a","#172554","#6d4aa1","#e9d8c5","#f2b99b","#d9a53c","#22222a"] },
    { key: "bottomColour", label: "Shalwar / Lehenga", colors: ["#8e0f22","#c4142e","#d94f6e","#0f766e","#14523d","#eef0f2","#172554","#6d4aa1","#e9d8c5","#f2b99b","#d9a53c","#22222a"] },
    { key: "dupattaColour", label: "Dupatta fabric", colors: ["#8e0f22","#c4142e","#f3c1c4","#0f766e","#bfe3da","#f2ece2","#172554","#6d4aa1","#e9d8c5","#f2b99b","#d9a53c","#22222a"] },
    { key: "accent", label: "Embroidery / border", colors: ["#d9a53c","#c9a24c","#f2ece2","#c41425","#2e8f8a","#172554","#6d4aa1","#b8bec8","#6e4a34","#ffffff"] }
  ];
  for (const palette of colours) {
    const group = document.createElement("div");
    group.className = "composer-palette";
    const label = document.createElement("strong");
    label.textContent = palette.label;
    const swatches = document.createElement("div");
    swatches.className = "composer-swatches";
    const selectedColour = current[palette.key];
    for (const colour of palette.colors) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "composer-swatch" + (selectedColour === colour ? " is-selected" : "");
      button.style.setProperty("--swatch", colour);
      button.setAttribute("aria-label", palette.label + " " + colour);
      button.setAttribute("aria-pressed", String(selectedColour === colour));
      button.addEventListener("click", () => {
        state.suitCustom = Object.assign({}, state.suitCustom || {}, { [palette.key]: colour });
        refreshAll();
        swatches.querySelectorAll("button").forEach(node => {
          const active = node.getAttribute("aria-label") === palette.label + " " + colour;
          node.classList.toggle("is-selected", active);
          node.setAttribute("aria-pressed", String(active));
        });
        const live = section.querySelector(".composer-live");
        if (live) live.textContent = palette.label + " updated to " + colour + ".";
      });
      swatches.appendChild(button);
    }
    group.append(label, swatches);
    section.appendChild(group);
  }
  const actions = document.createElement("div");
  actions.className = "composer-actions";
  const shuffle = document.createElement("button");
  shuffle.type = "button"; shuffle.className = "sbtn on"; shuffle.textContent = "🎲 Random Couture Mix";
  shuffle.addEventListener("click", () => {
    state.suit = pick(D.suits).id;
    state.suitCustom = {
      top: pick(["kameez","kurta","anarkali","pishwas","frock","angarkha"]),
      bottom: pick(["shalwar","pants","churidar","gharara","sharara","lehenga"]),
      sleeve: pick(["full","three","cap","bell","bishop"]),
      neckline: pick(["round","v","square","boat","keyhole"]),
      fabric: pick(["cotton","silk","velvet","organza","chiffon"]),
      dupatta: pick(["none","shoulder","head"]),
      embroidery: pick(["plain","zardozi","tilla","gota","phulkari","mirror","chikankari","bandhani","ajrak","border"]),
      topColour: pick(colours[0].colors),
      bottomColour: pick(colours[1].colors),
      dupattaColour: pick(colours[2].colors),
      accent: pick(colours[3].colors)
    };
    refreshAll(); paintTabs();
  });
  actions.appendChild(shuffle);
  const reset = document.createElement("button");
  reset.type = "button"; reset.className = "sbtn"; reset.textContent = "Reset to Original Suit";
  reset.addEventListener("click", () => { state.suitCustom = {}; refreshAll(); paintTabs(); });
  actions.appendChild(reset);
  section.appendChild(actions);
  const live = document.createElement("p");
  live.className = "stage-note composer-live";
  live.setAttribute("role", "status");
  live.setAttribute("aria-live", "polite");
  live.textContent = "Current outfit: " + current.name + ". Every selection updates the doll immediately.";
  section.appendChild(live);
  body.appendChild(section);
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
  state.suitCustom = {};
  state.suitCategory = "All"; state.suitQuery = "";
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
  stageSvg = svg;
  svg.setAttribute("viewBox", "0 0 420 760");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Guriya HD dress-up doll");
  stage.appendChild(svg);
  root = SVG.ensureLayers(svg);
  try { const saved=JSON.parse(localStorage.getItem(AUTOSAVE_KEY)||"null"); if(saved&&typeof saved==="object") state=Object.assign({},DEFAULT_STATE,saved); } catch { /* ignore invalid local state */ }
  const sharedMakeup = window.EMMO_GURIYA_BEAUTY?.getMakeup();
  if (sharedMakeup?.state && typeof sharedMakeup.state === "object") state = Object.assign({}, DEFAULT_STATE, state, sharedMakeup.state);
  const liveViewer = document.getElementById("hdLiveFaceViewer");
  const illustrationLabel = document.getElementById("hdIllustrationLabel");
  const syncLiveModel = record => {
    if (!liveViewer || !stageSvg) return;
    if (!record?.src || !record?.id) {
      liveViewer.hidden = true;
      stageSvg.closest(".stage")?.removeAttribute("hidden");
      if (illustrationLabel) illustrationLabel.hidden = false;
      return;
    }
    liveViewer.hidden = false;
    stageSvg.closest(".stage")?.setAttribute("hidden", "");
    if (illustrationLabel) illustrationLabel.hidden = true;
    if (liveViewer.getAttribute("src") !== record.src) {
      liveViewer.addEventListener("load", () => {
        if (!faceZoomed) return;
        try {
          const center = liveViewer.getBoundingBoxCenter(), dims = liveViewer.getDimensions();
          const orbit = liveViewer.getCameraOrbit();
          liveViewer.cameraTarget = Number(center.x)+"m "+(Number(center.y)+Number(dims.y)*.31)+"m "+Number(center.z)+"m";
          liveViewer.cameraOrbit = orbit.theta+"rad "+orbit.phi+"rad "+Math.max(.22,Number(dims.y)*.38)+"m";
          liveViewer.fieldOfView = "18deg";
        } catch (_) { /* Keep the model-viewer default camera if bounds are unavailable. */ }
      }, { once: true });
      liveViewer.src = record.src;
    }
  };
  window.EMMO_GURIYA_BEAUTY?.subscribeModel(syncLiveModel);
  window.EMMO_GURIYA_BEAUTY?.subscribeMakeup(payload => {
    if (!payload?.state) return;
    const incoming = Object.assign({}, DEFAULT_STATE, payload.state);
    if (JSON.stringify(incoming) === JSON.stringify(state)) return;
    state = incoming;
    refreshAll();
  });
  syncLiveModel(window.EMMO_GURIYA_BEAUTY?.getModel());
  W.useDefs(SVG.getDefs());
  refreshAll();
  paintTabs();
  setFaceZoom(activeTab === "makeup");
  document.getElementById("hdFaceZoom").addEventListener("click",()=>setFaceZoom(!faceZoomed));
  if (M) M.setEnabled(state.motion !== "off");
  const houseBtn = document.getElementById("hdHouse");
  if (houseBtn && window.EMMO_HD_HOUSE) {
    houseBtn.addEventListener("click", () => {
      const wasOn = window.EMMO_HD_HOUSE.isOn();
      if (wasOn) {
        window.EMMO_HD_HOUSE.close();
      } else {
        window.EMMO_HD_HOUSE.setLook(lookSummary());
        window.EMMO_HD_HOUSE.open(stage, {
          onExit: tabId => {
            if (tabId) { activeTab = tabId; setFaceZoom(false); paintTabs(); }
            if (houseBtn) {
              houseBtn.classList.remove("on");
              houseBtn.textContent = "Guriya Ghar";
              houseBtn.setAttribute("aria-pressed", "false");
            }
            if (M) M.setEnabled(state.motion !== "off");
          }
        });
      }
      const nowOn = window.EMMO_HD_HOUSE.isOn();
      houseBtn.classList.toggle("on", nowOn);
      houseBtn.setAttribute("aria-pressed", String(nowOn));
      houseBtn.textContent = nowOn ? "← Studio" : "Guriya Ghar";
      if (M) M.setEnabled(!nowOn && state.motion !== "off");
    });
    window.EMMO_HD_HOUSE.setLook(lookSummary());
  }
  document.getElementById("hdRandom").addEventListener("click", randomize);
  document.getElementById("hdBack").addEventListener("click", () => {
    if (faceZoomed) { setFaceZoom(false); return; }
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
