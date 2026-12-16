/* On-demand 3D viewer for two original Mint CC0 GLB characters.
   The editable fashion doll is local and stays visible if the network is unavailable. */
(function(){
  "use strict";
  const models={
    "pink-girl":{name:"Stylized Girl Character",facts:"Mint Modeler · 1.6 MB · 19,914 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-girl-character",src:"https://cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4",alt:"Pink-haired Stylized Girl Character by Mint"},
    "red-haired":{name:"Stylized Female Character",facts:"Mint Modeler · 1.4 MB · 19,162 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-female-character",src:"https://cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50",alt:"Red-haired Stylized Female Character by Mint"},
    "rigged-woman":{name:"Rigged 3D Fashion Doll",facts:"Grab3D · 12 MB · humanoid rig · Walk + Run · CC0 1.0",url:"https://grab3d.com/models/characters/woman-base-character/",src:"https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.glb",alt:"Rigged Woman Base Mesh by Grab3D"}
  };
  let viewerPromise=null,activeId="",loadToken=0,localModelUrl="";
  const CDN_TIMEOUT=18000;
  window.applyEmmo3DPalette=function(hex){const viewer=document.getElementById("emmoOriginalGirlModel");let count=0;if(viewer&&viewer.model&&viewer.model.materials){for(const material of viewer.model.materials){const n=(material.name||"").toLowerCase();if(/cloth|dress|shirt|skirt|pants|top|outfit|garment|shoe|boot|fabric|accessor/.test(n)){try{material.pbrMetallicRoughness.setBaseColorFactor(hex);count++;}catch(_){}}}}const note=document.getElementById("doll3DPaletteStatus");if(note)note.textContent=count?("Updated "+count+" named clothing/accessory materials."):"This static GLB does not expose separately named clothing materials. Use the editable fashion doll below for outfit silhouettes.";};
  function injectViewer(url){
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.type="module";script.src=url;script.crossOrigin="anonymous";
      const timer=setTimeout(()=>{script.remove();reject(new Error("Viewer CDN timeout"));},CDN_TIMEOUT);
      script.onload=()=>{clearTimeout(timer);resolve();};
      script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error("Viewer CDN unavailable: "+url));};
      document.head.appendChild(script);
    });
  }
  function ensureViewer(){
    if(!viewerPromise){
      viewerPromise=(async()=>{
        try{await injectViewer("https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js");}
        catch(e){console.warn(e);await injectViewer("https://unpkg.com/@google/model-viewer@4.4.0/dist/model-viewer.min.js");}
        await customElements.whenDefined("model-viewer");
      })().catch(e=>{viewerPromise=null;throw e;});
    }
    return viewerPromise;
  }
  function status(viewer,message){
    const poster=viewer.querySelector('[slot="poster"]');
    if(poster){poster.textContent=message;poster.style.display="grid";}
  }
  window.loadEmmo3DModel=async function(id){
    const item=models[id],viewer=document.getElementById("emmoOriginalGirlModel");
    if(!item||!viewer)return;
    activeId=id;const token=++loadToken;
    const name=document.getElementById("doll3DModelName"),facts=document.getElementById("doll3DModelFacts"),source=document.getElementById("doll3DModelSource");
    if(name)name.textContent=item.name;if(facts)facts.textContent=item.facts;if(source)source.href=item.url;
    document.getElementById("dollModelChoiceGirl")?.classList.toggle("active",id==="pink-girl");
    document.getElementById("dollModelChoiceWoman")?.classList.toggle("active",id==="red-haired");
    document.getElementById("dollModelChoiceRigged")?.classList.toggle("active",id==="rigged-woman");
    const clipPanel=document.getElementById("doll3DAnimationPanel");if(clipPanel)clipPanel.hidden=id!=="rigged-woman";
    if(viewer.dataset.loadedModel===id&&viewer.getAttribute("src")){if(id==="rigged-woman"&&viewer.model)populateEmmo3DAnimations(viewer);return;}
    status(viewer,"🌸 3D viewer tayyar ho raha hai…");
    try{
      await ensureViewer();
      if(token!==loadToken||activeId!==id)return;
      viewer.addEventListener("error",function(){if(token===loadToken){viewer.dataset.loadedModel="";status(viewer,"Model network se load nahi hua. Dobara Load button dabao; upar wali fashion Guriya aur wardrobe ready hain.");}},{once:true});
      viewer.addEventListener("load",function(){if(token===loadToken){const p=viewer.querySelector('[slot="poster"]');if(p)p.style.display="none";populateEmmo3DAnimations(viewer);}},{once:true});
      viewer.removeAttribute("src");viewer.src=item.src;viewer.alt=item.alt;viewer.dataset.loadedModel=id;
      viewer.setAttribute("loading","eager");viewer.setAttribute("reveal","auto");
    }catch(error){
      console.error("3D viewer could not start:",error);
      status(viewer,"3D viewer CDN nahi mila. Internet check karke Load button dobara dabao. Fashion Guriya iske upar ready hai.");
    }
  };
  window.importEmmo3DModel=async function(event){
    const file=event?.target?.files?.[0],viewer=document.getElementById("emmoOriginalGirlModel"),note=document.getElementById("emmo3DImportStatus");
    if(!file||!viewer)return;
    if(!/\.(glb|gltf)$/i.test(file.name)){if(note)note.textContent="Sirf .glb ya .gltf file select karo.";event.target.value="";return;}
    if(file.size>30*1024*1024){if(note)note.textContent="File 30 MB se bari hai. Optimized GLB export karo.";event.target.value="";return;}
    try{
      await ensureViewer();if(localModelUrl)URL.revokeObjectURL(localModelUrl);
      localModelUrl=URL.createObjectURL(file);activeId="local";viewer.removeAttribute("src");viewer.dataset.loadedModel="local";viewer.src=localModelUrl;viewer.alt="Imported model "+file.name;viewer.setAttribute("loading","eager");
      const name=document.getElementById("doll3DModelName"),facts=document.getElementById("doll3DModelFacts");
      if(name)name.textContent=file.name;if(facts)facts.textContent=(file.size/1048576).toFixed(2)+" MB · Local browser preview";
      if(note)note.textContent="Imported: "+file.name+". Embedded animation clips hon to Play Animation dabao.";
    }catch(error){console.error(error);if(note)note.textContent="3D viewer load nahi hua. Internet/CDN check karo.";}
  };
  function populateEmmo3DAnimations(viewer){
    const select=document.getElementById("doll3DAnimationSelect");if(!select)return;
    const clips=viewer.availableAnimations||[];
    select.innerHTML=clips.map((clip,i)=>'<option value="'+i+'">'+clip.replace(/[-_]/g," ")+"</option>").join("");
    const panel=document.getElementById("doll3DAnimationPanel");if(panel)panel.hidden=activeId!=="rigged-woman"||!clips.length;
    if(clips.length){viewer.animationName=clips[0];viewer.play({repetitions:Infinity});const btn=document.getElementById("emmo3DAnimationButton");if(btn)btn.textContent="Ⅱ Pause Animation";}
  }
  window.playEmmo3DClip=function(index){const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer||!viewer.model)return;const clips=viewer.availableAnimations||[];const clip=clips[Number(index)];if(!clip)return;viewer.animationName=clip;viewer.play({repetitions:Infinity});const btn=document.getElementById("emmo3DAnimationButton");if(btn)btn.textContent="Ⅱ Pause Animation";};
  window.toggleEmmo3DAnimation=function(){
    const viewer=document.getElementById("emmoOriginalGirlModel"),button=document.getElementById("emmo3DAnimationButton");
    if(!viewer||!viewer.model)return;const clips=viewer.availableAnimations||[];
    if(!clips.length){if(button)button.textContent="No animation clips";const note=document.getElementById("emmo3DImportStatus");if(note)note.textContent="Is model mein embedded animation clips nahi milin.";return;}
    if(viewer.paused){const select=document.getElementById("doll3DAnimationSelect");if(select&&viewer.availableAnimations?.[Number(select.value)])viewer.animationName=viewer.availableAnimations[Number(select.value)];viewer.play({repetitions:Infinity});if(button)button.textContent="Ⅱ Pause Animation";}
    else{viewer.pause();if(button)button.textContent="▶ Play Animation";}
  };
  window.resetEmmo3DModel=function(){
    if(localModelUrl){URL.revokeObjectURL(localModelUrl);localModelUrl="";}
    const input=document.getElementById("emmo3DFileInput");if(input)input.value="";
    const note=document.getElementById("emmo3DImportStatus");if(note)note.textContent="Original model selected.";
    window.loadEmmo3DModel("pink-girl");
  };
  window.switchEmmo3DModel=window.loadEmmo3DModel;
})();