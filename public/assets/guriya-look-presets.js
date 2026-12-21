/* Guriya Look Atelier: save/reapply material-colour presets on the active 3D model.
   This changes exposed PBR material colours only; it never creates clothing meshes. */
(() => {
  "use strict";
  const KEY="emmo_guriya_look_presets_v1",$=id=>document.getElementById(id);
  const viewer=()=>$("guriyaLookViewer");
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[];}catch(_){return[];}};
  let presets=read(),originals=new WeakMap();
  const palette=["#9f1239","#0f766e","#14532d","#d6b56d","#6d28d9","#db2777","#1d4ed8","#c2410c","#334155","#e9d8c5"];
  function status(message){const el=$("guriyaPresetStatus");if(el)el.textContent=message;}
  function materials(){return (viewer()?.model?.materials||[]).filter(m=>m?.pbrMetallicRoughness);}
  function factor(material){const p=material.pbrMetallicRoughness;const value=p.baseColorFactor;return Array.isArray(value)?value.slice():[1,1,1,1];}
  function set(material,value){const p=material.pbrMetallicRoughness;if(!originals.has(material))originals.set(material,factor(material));if(typeof p.setBaseColorFactor==="function")p.setBaseColorFactor(value);else p.baseColorFactor=value;}
  function hex(rgba){return "#"+rgba.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,"0")).join("");}
  function snapshot(){return materials().map((m,i)=>({name:m.name||("Material "+(i+1)),color:factor(m)}));}
  function refresh(){
    const select=$("guriyaPresetSelect");if(!select)return;
    select.replaceChildren();const empty=document.createElement("option");empty.value="";empty.textContent="Choose saved look…";select.append(empty);
    presets.forEach((p,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=p.name;select.append(o);});
    $("guriyaPresetCount").textContent=presets.length+" / 12 saved";
  }
  function savePreset(){
    const v=viewer(),list=snapshot();if(!v?.model||!list.length){status("Pehle Guriya ka 3D model load karo. Is model mein editable PBR materials detect nahi huay.");return;}
    if(presets.length>=12){status("12 saved looks ki limit complete hai. Pehle ek purana preset select karke delete karo.");return;}
    const name=$("guriyaPresetName").value.trim()||("My Guriya Look "+(presets.length+1));
    presets.push({name:name.slice(0,36),model:v.dataset.loadedLook||v.getAttribute("src")||"active-model",materials:list,createdAt:Date.now()});
    try{localStorage.setItem(KEY,JSON.stringify(presets));refresh();$("guriyaPresetSelect").value=String(presets.length-1);status("Look '"+name+"' isi device par save ho gaya. Yeh material-colour preset hai.");}catch(_){status("Browser storage full hai; kuch purane presets delete karo.");}
  }
  function applyPreset(){
    const index=Number($("guriyaPresetSelect").value),preset=presets[index],list=materials();if(!preset||!list.length){status("Saved preset ya loaded model available nahi.");return;}
    let applied=0;preset.materials.forEach(saved=>{const m=list.find(x=>(x.name||"")===saved.name);if(m&&Array.isArray(saved.color)){set(m,saved.color);applied++;}});
    status(applied+" matching material(s) par '"+preset.name+"' apply hua. Missing materials ko touch nahi kiya.");
  }
  function randomize(){
    const list=materials();if(!list.length){status("Pehle rigged 3D character load karo.");return;}
    const base=Math.floor(Math.random()*360);
    list.forEach((m,i)=>{const hue=(base+i*37)%360;const color="hsl("+hue+" 52% 48%)";const c=document.createElement("canvas").getContext("2d");c.fillStyle=color;const normalized=c.fillStyle;const n=normalized.match(/\d+/g)||[120,120,120];set(m,[Number(n[0])/255,Number(n[1])/255,Number(n[2])/255,1]);});
    status("Random material palette apply hui. Yeh fabric/mesh replacement nahi, sirf loaded model ke exposed material colours hain.");
  }
  function restore(){
    const list=materials();let count=0;list.forEach(m=>{const original=originals.get(m);if(original){set(m,original);count++;}});
    status(count?count+" material colours original load state par restore ho gaye.":"Original material snapshot available nahi; model ko reload karke clean state lo.");
  }
  function removePreset(){
    const index=Number($("guriyaPresetSelect").value);if(!Number.isInteger(index)||!presets[index])return;
    presets.splice(index,1);localStorage.setItem(KEY,JSON.stringify(presets));refresh();status("Selected saved look delete ho gaya.");
  }
  function mount(){
    const host=document.querySelector(".guriya-design-house");if(!host||$("guriyaPresetAtelier"))return;
    const section=document.createElement("section");section.id="guriyaPresetAtelier";section.className="guriya-design-house";
    section.innerHTML='<div class="guriya-section-heading"><div><span class="guriya-section-kicker">YOUR PERSONAL LOOKBOOK</span><h3>💎 Guriya Look Preset Atelier</h3><p>Apne active 3D model ke material colours save karo, dobara apply karo aur apni palette banao.</p></div><span class="guriya-design-book-stamp">LOOK<br>BOOK · 02</span></div><div class="guriya-design-detail" style="display:grid;gap:12px"><label style="display:grid;gap:6px">Preset name<input id="guriyaPresetName" maxlength="36" placeholder="e.g. Emerald Eid Look"></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn-luxury" id="guriyaPresetSave" type="button">♡ Save current look</button><button class="btn-glass" id="guriyaPresetRandom" type="button">✨ Random palette</button><button class="btn-glass" id="guriyaPresetRestore" type="button">↺ Restore colours</button></div><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px"><select id="guriyaPresetSelect" class="styled-select" aria-label="Saved Guriya look"></select><button class="btn-luxury" id="guriyaPresetApply" type="button">Apply</button></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn-glass" id="guriyaPresetDelete" type="button">Delete selected</button><small id="guriyaPresetCount">0 / 12 saved</small></div><p id="guriyaPresetStatus" role="status" aria-live="polite">3D model load karo. Presets browser mein save hotay hain aur exact material names se reapply hotay hain.</p><small>Important: Presets sirf exposed PBR material colours store karte hain. Yeh stitched Pakistani suit, separate wearable mesh, skin-weight transfer ya makeup texture nahi banate.</small></div>';
    host.insertAdjacentElement("afterend",section);
    $("guriyaPresetSave").addEventListener("click",savePreset);$("guriyaPresetApply").addEventListener("click",applyPreset);$("guriyaPresetRandom").addEventListener("click",randomize);$("guriyaPresetRestore").addEventListener("click",restore);$("guriyaPresetDelete").addEventListener("click",removePreset);
    refresh();viewer()?.addEventListener("load",()=>{materials().forEach(m=>{if(!originals.has(m))originals.set(m,factor(m));});status("Active model ke "+materials().length+" PBR material(s) detect huay. Look save kar sakte ho.");});
  }
  document.addEventListener("DOMContentLoaded",mount);
  window.EMMO_GURIYA_PRESETS=Object.freeze({version:"1.0.0",getPresets:()=>presets.map(p=>({...p,materials:p.materials.map(m=>({...m,color:[...m.color]}))}))});
})();