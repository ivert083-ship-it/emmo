/* On-demand 3D viewer for two original Mint CC0 GLB characters.
   The editable fashion doll is local and stays visible if the network is unavailable. */
(function(){
  "use strict";
  const models={
    "pink-girl":{name:"Stylized Girl Character",facts:"Mint Modeler · 1.6 MB · 19,914 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-girl-character",src:"https://cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4",alt:"Pink-haired Stylized Girl Character by Mint"},
    "red-haired":{name:"Stylized Female Character",facts:"Mint Modeler · 1.4 MB · 19,162 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-female-character",src:"https://cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50",alt:"Red-haired Stylized Female Character by Mint"}
  };
  let viewerPromise=null,activeId="",loadToken=0;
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
    if(viewer.dataset.loadedModel===id&&viewer.getAttribute("src"))return;
    status(viewer,"🌸 3D viewer tayyar ho raha hai…");
    try{
      await ensureViewer();
      if(token!==loadToken||activeId!==id)return;
      viewer.addEventListener("error",function(){if(token===loadToken){viewer.dataset.loadedModel="";status(viewer,"Model network se load nahi hua. Dobara Load button dabao; upar wali fashion Guriya aur wardrobe ready hain.");}},{once:true});
      viewer.addEventListener("load",function(){if(token===loadToken){const p=viewer.querySelector('[slot="poster"]');if(p)p.style.display="none";}},{once:true});
      viewer.removeAttribute("src");viewer.src=item.src;viewer.alt=item.alt;viewer.dataset.loadedModel=id;
      viewer.setAttribute("loading","eager");viewer.setAttribute("reveal","auto");
    }catch(error){
      console.error("3D viewer could not start:",error);
      status(viewer,"3D viewer CDN nahi mila. Internet check karke Load button dobara dabao. Fashion Guriya iske upar ready hai.");
    }
  };
  window.switchEmmo3DModel=window.loadEmmo3DModel;
})();