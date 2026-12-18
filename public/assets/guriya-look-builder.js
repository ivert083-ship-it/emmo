/* EMMO Guriya single-avatar look builder.
   Applies edits only to named PBR materials on the currently loaded model.
   It never fabricates missing garment geometry or claims a separate mesh exists. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const viewer = () => $("guriyaLookViewer");
  const status = message => { const el=$("guriyaLookBuilderStatus"); if(el) el.textContent=message; };
  const patterns = {
    dress: /dress|cloth|fabric|garment|shirt|skirt|suit|textile|kameez|tunic|top|robe/i,
    lower: /trouser|pants|shalwar|legging|lower|bottom/i,
    dupatta: /dupatta|scarf|shawl|veil|stole/i,
    base: /underwear|under.?garment|inner|base.?layer|undershirt|camisole|legging/i,
    accessory: /jewel|necklace|earring|bangle|bracelet|accessory|ornament|bead/i,
    shoes: /shoe|boot|sandal|heel|footwear/i,
    hair: /hair/i,
    makeup: /face|skin|head/i
  };
  let materials=[];
  let activeSlot="dress";
  let selected=null;
  const originals=new WeakMap();
  function readMaterials(){
    const v=viewer();
    materials=(v?.model?.materials||[]).map((material,index)=>{
      const pbr=material.pbrMetallicRoughness;
      if(pbr&&!originals.has(material)) originals.set(material,Array.isArray(pbr.baseColorFactor)?[...pbr.baseColorFactor]:[1,1,1,1]);
      return {material,index,name:material.name||("Material "+(index+1)),pbr};
    }).filter(x=>x.pbr);
    refreshSlot();
  }
  function refreshSlot(){
    const select=$("guriyaSlotMaterial"), color=$("guriyaSlotColor"), apply=$("guriyaSlotApply"), reset=$("guriyaSlotReset");
    if(!select)return;
    const matches=materials.filter(x=>patterns[activeSlot].test(x.name));
    select.replaceChildren();
    matches.forEach((x,i)=>{const o=document.createElement("option");o.value=String(x.index);o.textContent=x.name;select.append(o);});
    const ready=matches.length>0;
    select.disabled=!ready;
    if(color)color.disabled=!ready;
    if(apply)apply.disabled=!ready;
    if(reset)reset.disabled=!ready;
    selected=ready?matches[0]:null;
    if(ready){select.value=String(selected.index);status(matches.length+" matching material surface(s) found for "+activeSlot+". Colour/preset changes isi avatar par live apply hongi.");}
    else status("Is loaded GLB mein "+activeSlot+" ka separately named material nahi mila. Is slot ki actual mesh/material absent ya merged hai; fake garment show nahi kiya.");
  }
  function setColor(hex,target=selected){
    if(!target||!/^#[0-9a-f]{6}$/i.test(hex))return;
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
    target.pbr.setBaseColorFactor?.([rgb[0],rgb[1],rgb[2],1]);
    if(!target.pbr.setBaseColorFactor)target.pbr.baseColorFactor=[rgb[0],rgb[1],rgb[2],1];
    status(target.name+" ka colour isi loaded character par change ho gaya. Original GLB file modify nahi hui.");
  }
  function selectSlot(slot){
    if(!patterns[slot])return;
    activeSlot=slot;
    document.querySelectorAll("[data-guriya-slot]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaSlot===slot)));
    refreshSlot();
  }
  function faceZoom(){
    const v=viewer();
    if(!v?.model){status("Pehle rigged character load karo, phir face close-up available hoga.");return;}
    try{
      const c=v.getBoundingBoxCenter(), d=v.getDimensions();
      const x=Number(c.x)||0, y=(Number(c.y)||0)+(Number(d.y)||1)*.31, z=Number(c.z)||0;
      v.cameraTarget=x+"m "+y+"m "+z+"m";
      const orbit=v.getCameraOrbit();
      const radius=Math.max(.22,(Number(d.y)||1)*.38);
      v.cameraOrbit=orbit.theta+"rad "+orbit.phi+"rad "+radius+"m";
      v.fieldOfView="18deg";
      status("Face close-up active. Makeup tint sirf separately named face/skin material par apply hogi.");
    }catch(e){status("Face camera focus is model ke bounds se calculate nahi ho saka. Viewer ko manually zoom karo.");}
  }
  function fullBody(){
    const v=viewer();if(!v?.model)return;
    try{v.cameraTarget="auto";v.cameraOrbit="35deg 75deg auto";v.fieldOfView="30deg";status("Full-body camera restored.");}catch(_){}
  }
  function applyMakeup(){
    const face=materials.filter(x=>patterns.makeup.test(x.name));
    const color=$("guriyaMakeupTint");
    if(!face.length){status("Is character mein separate face/skin material exposed nahi hai; makeup tint apply nahi ki gayi.");return;}
    face.forEach(x=>setColor(color?.value||"#d8899e",x));
    status("Face/skin material par subtle tint preview apply hua. Yeh full makeup texture/eyeshadow/lipstick mesh nahi hai.");
  }
  document.addEventListener("DOMContentLoaded",()=>{
    document.querySelectorAll("[data-guriya-slot]").forEach(b=>b.addEventListener("click",()=>selectSlot(b.dataset.guriyaSlot)));
    document.querySelectorAll("[data-guriya-slot-color]").forEach(b=>b.addEventListener("click",()=>{
      const color=$("guriyaSlotColor");if(color)color.value=b.dataset.guriyaSlotColor;setColor(b.dataset.guriyaSlotColor);
    }));
    $("guriyaSlotMaterial")?.addEventListener("change",e=>{selected=materials.find(x=>x.index===Number(e.target.value))||null;});
    $("guriyaSlotApply")?.addEventListener("click",()=>setColor($("guriyaSlotColor")?.value));
    $("guriyaSlotColor")?.addEventListener("input",e=>setColor(e.target.value));
    $("guriyaSlotReset")?.addEventListener("click",()=>{
      if(!selected)return;const original=originals.get(selected.material);
      if(original){selected.pbr.setBaseColorFactor?.([...original]);if(!selected.pbr.setBaseColorFactor)selected.pbr.baseColorFactor=[...original];status(selected.name+" original colour restore ho gaya.");}
    });
    $("guriyaFaceZoom")?.addEventListener("click",faceZoom);
    $("guriyaFullBodyView")?.addEventListener("click",fullBody);
    $("guriyaMakeupApply")?.addEventListener("click",applyMakeup);
    viewer()?.addEventListener("load",()=>{
      readMaterials();
      const makeup=$("guriyaMakeupTint"), apply=$("guriyaMakeupApply");
      if(makeup)makeup.disabled=!materials.some(x=>patterns.makeup.test(x.name));
      if(apply)apply.disabled=!materials.some(x=>patterns.makeup.test(x.name));
      status("Same avatar load ho gaya. Material names detect kar raha hai; slot select karke available surfaces customize karo.");
    });
    document.querySelectorAll("[data-guriya-slot]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaSlot==="dress")));
  });
})();
