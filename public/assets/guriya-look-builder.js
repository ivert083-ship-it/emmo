/* EMMO Guriya Studio: safe material customization for the currently loaded avatar.
   Fabric swatches are textures, not garment meshes. Texture swaps require an existing UV-mapped baseColorTexture. */
(() => {
  "use strict";
  const $=id=>document.getElementById(id),viewer=()=>$("guriyaLookViewer");
  const STATUS="guriyaLookBuilderStatus",FABRIC_KEY="emmo_guriya_fabric_v1",MAKEUP_KEY="emmo_guriya_makeup_v1";
  const status=m=>{const e=$(STATUS);if(e)e.textContent=m;};
  const matchers={
    dress:/dress|cloth|fabric|garment|shirt|skirt|suit|textile|kameez|tunic|top|robe/i,
    lower:/trouser|pants|shalwar|legging|lower|bottom/i,dupatta:/dupatta|scarf|shawl|veil|stole/i,
    base:/underwear|under.?garment|inner|base.?layer|undershirt|camisole|legging/i,
    accessory:/jewel|necklace|earring|bangle|bracelet|accessory|ornament|bead/i,
    shoes:/shoe|boot|sandal|heel|footwear/i,hair:/hair/i,face:/face|skin|head/i,
    lips:/lip|mouth/i,eyes:/eye|lid|shadow/i,cheeks:/cheek|blush/i
  };
  let materials=[],selected=null,activeSlot="dress",fabricAssets=[],fabricCategory="Royal Silk",fabricPath=null;
  const originals=new WeakMap(),textureCache=new Map();
  const modelKey=()=>{const v=viewer();return String(v?.src||v?.getAttribute("src")||v?.dataset.loadedLook||"active-avatar");};
  const readStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch(_){return fallback;}};
  const writeStore=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(_){status("Browser storage full hai; kuch purane saved looks delete karo.");return false;}};
  function readMaterials(){
    const v=viewer();
    materials=(v?.model?.materials||[]).map((material,index)=>{
      const pbr=material.pbrMetallicRoughness;
      if(pbr&&!originals.has(material))originals.set(material,{color:Array.from(pbr.baseColorFactor||[1,1,1,1]),texture:pbr.baseColorTexture?.texture||null});
      return {material,index,name:material.name||("Material "+(index+1)),pbr};
    }).filter(x=>x.pbr);
    refreshSlot();refreshMakeup();restoreSavedFabric();restoreSavedMakeup();
  }
  function refreshSlot(){
    const select=$("guriyaSlotMaterial"),color=$("guriyaSlotColor"),apply=$("guriyaSlotApply"),reset=$("guriyaSlotReset");
    if(!select)return;
    const list=materials.filter(x=>matchers[activeSlot]?.test(x.name));select.replaceChildren();
    list.forEach(x=>{const o=document.createElement("option");o.value=String(x.index);o.textContent=x.name;select.append(o);});
    selected=list[0]||null;select.disabled=!selected;
    if(color)color.disabled=!selected;if(apply)apply.disabled=!selected;if(reset)reset.disabled=!selected;
    if(selected){select.value=String(selected.index);status(list.length+" matching surface(s) ready. Kapray ke actual parts sirf tab change honge jab model mein separate materials hon.");}
    else status("Is model mein "+activeSlot+" ka separate material nahi mila. Guriya ka original model safe rakha hai.");
    refreshFabricAvailability();
  }
  function setColor(hex,target=selected){
    if(!target||!/^#[0-9a-f]{6}$/i.test(hex))return false;
    target.pbr.setBaseColorFactor?.(hex);
    if(!target.pbr.setBaseColorFactor)target.pbr.baseColorFactor=hex;
    return true;
  }
  function selectSlot(slot){
    if(!matchers[slot])return;activeSlot=slot;
    document.querySelectorAll("[data-guriya-slot]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaSlot===slot)));
    refreshSlot();
  }
  function faceZoom(){
    const v=viewer();if(!v?.model){status("Pehle Guriya ka 3D model load karo.");return;}
    try{const c=v.getBoundingBoxCenter(),d=v.getDimensions(),h=Number(d.y)||1;
      v.cameraTarget=(Number(c.x)||0)+"m "+((Number(c.y)||0)+h*.39)+"m "+(Number(c.z)||0)+"m";
      const o=v.getCameraOrbit();v.cameraOrbit=o.theta+"rad "+o.phi+"rad "+Math.max(.12,h*.13)+"m";v.fieldOfView="14deg";
      status("Face close-up active. Makeup available materials par live apply hogi.");
    }catch(_){status("Face focus unavailable; model camera controls se zoom karo.");}
  }
  function fullBody(){const v=viewer();if(!v?.model)return;try{v.cameraTarget="auto";v.cameraOrbit="35deg 75deg auto";v.fieldOfView="30deg";status("Full-body view restored.");}catch(_){}}
  function getMakeupControls(){
    let root=$("guriyaMakeupPro");if(root)return root;
    const anchor=document.querySelector(".guriya-face-tools");if(!anchor)return null;
    root=document.createElement("div");root.id="guriyaMakeupPro";root.className="guriya-makeup-pro";
    root.innerHTML='<strong>💄 Makeup Studio</strong><div class="guriya-makeup-grid"><label>Blush <input type="color" data-makeup="cheeks" value="#d98b9c"></label><label>Eyes <input type="color" data-makeup="eyes" value="#8b5278"></label><label>Lips <input type="color" data-makeup="lips" value="#b8325a"></label><label>Skin glow <input type="color" data-makeup="face" value="#e8b5a2"></label></div><small>Face material names alag hon to har makeup area independently apply hota hai. Saved on this device.</small>';
    anchor.insertAdjacentElement("afterend",root);
    root.querySelectorAll("input[data-makeup]").forEach(input=>input.addEventListener("input",()=>applyMakeupArea(input.dataset.makeup,input.value)));
    return root;
  }
  function refreshMakeup(){
    const root=getMakeupControls();if(!root)return;
    root.querySelectorAll("input[data-makeup]").forEach(input=>{
      const available=materials.some(m=>matchers[input.dataset.makeup].test(m.name));
      input.disabled=!available;input.title=available?"Available on this avatar":"This avatar has no separate "+input.dataset.makeup+" material";
    });
    const old=$("guriyaMakeupTint"),apply=$("guriyaMakeupApply");
    const face=materials.some(x=>matchers.face.test(x.name));if(old)old.disabled=!face;if(apply)apply.disabled=!face;
  }
  function applyMakeupArea(area,color){
    const targets=materials.filter(x=>matchers[area]?.test(x.name));
    if(!targets.length){status("Is model mein "+area+" ka separate material nahi mila; makeup apply nahi ki.");return;}
    targets.forEach(x=>setColor(color,x));
    const state=readStore(MAKEUP_KEY,{});state[modelKey()]??={};state[modelKey()][area]=color;writeStore(MAKEUP_KEY,state);
    status(area+" makeup saved aur apply ho gaya.");
  }
  function restoreSavedMakeup(){
    const saved=readStore(MAKEUP_KEY,{})[modelKey()];if(!saved)return;
    Object.entries(saved).forEach(([area,color])=>materials.filter(x=>matchers[area]?.test(x.name)).forEach(x=>setColor(color,x)));
    const root=getMakeupControls();root?.querySelectorAll("input[data-makeup]").forEach(input=>{if(saved[input.dataset.makeup])input.value=saved[input.dataset.makeup];});
  }
  function applyMakeup(){const input=$("guriyaMakeupTint");applyMakeupArea("face",input?.value||"#d8899e");}
  function textureTarget(){
    if(!selected)return null;
    const info=selected.pbr.baseColorTexture;
    if(!info||typeof info.setTexture!=="function")return null;
    return info;
  }
  function refreshFabricAvailability(){
    const info=textureTarget(),note=$("guriyaFabricStatus"),buttonDisabled=!info;
    document.querySelectorAll("[data-guriya-fabric]").forEach(b=>{b.disabled=buttonDisabled;b.setAttribute("aria-disabled",String(buttonDisabled));});
    if(note)note.textContent=info?"Selected surface has a UV texture slot. Pattern tap karke preview apply karo.":"Is selected surface mein original UV texture slot nahi hai. Pattern preview is material par apply nahi ho sakta.";
  }
  async function applyFabric(path){
    const v=viewer(),info=textureTarget();
    if(!v?.model||!info){status("Is selected material mein texture/UV slot nahi hai. Pattern ko zabardasti apply nahi kiya.");return;}
    try{
      let texture=textureCache.get(path);
      if(!texture){texture=await v.createTexture(path);textureCache.set(path,texture);}
      info.setTexture(texture);selected.pbr.setBaseColorFactor?.("#ffffff");fabricPath=path;
      const state=readStore(FABRIC_KEY,{});state[modelKey()]={material:selected.name,path};writeStore(FABRIC_KEY,state);
      document.querySelectorAll("[data-guriya-fabric]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaFabric===path)));
      status("Fabric pattern '"+path.split("/").pop().replace(/\.svg$/,"")+"' apply aur save ho gaya.");
    }catch(_){status("Texture load nahi hui. Original material safe hai; doosra pattern try karo.");}
  }
  function restoreSavedFabric(){
    const saved=readStore(FABRIC_KEY,{})[modelKey()];if(!saved)return;
    const target=materials.find(x=>x.name===saved.material);
    if(!target?.pbr?.baseColorTexture)return;
    selected=target;fabricPath=saved.path;applyFabric(saved.path);
  }
  function buildFabricGallery(){
    const anchor=document.querySelector(".guriya-builder-swatches");if(!anchor||$("guriyaFabricGallery"))return;
    const root=document.createElement("section");root.id="guriyaFabricGallery";root.className="guriya-fabric-gallery";
    root.innerHTML='<div class="guriya-fabric-head"><div><strong>🧵 HD Fabric Library</strong><small>Silk • velvet • modern prints</small></div><div class="guriya-fabric-tabs"><button type="button" data-fabric-category="Royal Silk" aria-pressed="true">Royal Silk</button><button type="button" data-fabric-category="Modern Fabric" aria-pressed="false">Modern</button></div></div><div class="guriya-fabric-grid" id="guriyaFabricGrid"></div><p id="guriyaFabricStatus" role="status" aria-live="polite">Pehle UV-mapped fabric material select karo.</p>';
    anchor.insertAdjacentElement("afterend",root);
    root.querySelectorAll("[data-fabric-category]").forEach(b=>b.addEventListener("click",()=>{fabricCategory=b.dataset.fabricCategory;root.querySelectorAll("[data-fabric-category]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderFabricCards();}));
    refreshFabricAvailability();
  }
  function renderFabricCards(){
    const grid=$("guriyaFabricGrid");if(!grid)return;grid.replaceChildren();
    fabricAssets.filter(a=>a.category===fabricCategory).forEach(asset=>{
      const b=document.createElement("button");b.type="button";b.className="guriya-fabric-card";b.dataset.guriyaFabric=asset.path;b.setAttribute("aria-label","Apply "+asset.name);
      const img=document.createElement("img");img.src=asset.path;img.alt="";img.loading="lazy";img.decoding="async";
      const name=document.createElement("span");name.textContent=asset.name.replace(/Outfit_/,"").replace(/_ArcticFrost_/," · ").replace(/_/g," ");
      b.append(img,name);b.addEventListener("click",()=>applyFabric(asset.path));grid.append(b);
    });
    refreshFabricAvailability();
  }
  async function loadFabricManifest(){
    try{const r=await fetch("/assets/guriya/fabric-textures/manifest.json",{cache:"force-cache"});if(!r.ok)throw Error("manifest");const data=await r.json();fabricAssets=Array.isArray(data.assets)?data.assets:[];buildFabricGallery();renderFabricCards();}
    catch(_){status("Fabric library abhi load nahi hui. Guriya ka model phir bhi normal chalega.");}
  }
  document.addEventListener("DOMContentLoaded",()=>{
    buildFabricGallery();loadFabricManifest();getMakeupControls();
    document.querySelectorAll("[data-guriya-slot]").forEach(b=>b.addEventListener("click",()=>selectSlot(b.dataset.guriyaSlot)));
    document.querySelectorAll("[data-guriya-slot-color]").forEach(b=>b.addEventListener("click",()=>{const c=$("guriyaSlotColor");if(c)c.value=b.dataset.guriyaSlotColor;setColor(b.dataset.guriyaSlotColor);}));
    $("guriyaSlotMaterial")?.addEventListener("change",e=>{selected=materials.find(x=>x.index===Number(e.target.value))||null;refreshFabricAvailability();});
    $("guriyaSlotApply")?.addEventListener("click",()=>setColor($("guriyaSlotColor")?.value));
    $("guriyaSlotColor")?.addEventListener("input",e=>setColor(e.target.value));
    $("guriyaSlotReset")?.addEventListener("click",()=>{if(!selected)return;const original=originals.get(selected.material);if(!original)return;selected.pbr.setBaseColorFactor?.([...original.color]);selected.pbr.baseColorTexture?.setTexture(original.texture);status(selected.name+" original material restore ho gaya.");});
    $("guriyaFaceZoom")?.addEventListener("click",faceZoom);$("guriyaFullBodyView")?.addEventListener("click",fullBody);$("guriyaMakeupApply")?.addEventListener("click",applyMakeup);
    viewer()?.addEventListener("load",()=>{readMaterials();status("Guriya loaded. Available dress, fabric aur makeup surfaces ready hain.");});
    document.querySelectorAll("[data-guriya-slot]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaSlot==="dress")));
  });
})();