/* Two original Mint CC0 GLBs. Import the viewer and fetch a model only when the 3D panel is visible. */
(function(){
  "use strict";
  const models={
    "pink-girl":{name:"Stylized Girl Character",facts:"Mint Modeler · 1.6 MB · 19,914 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-girl-character",src:"https://cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4",alt:"Pink-haired Stylized Girl Character by Mint"},
    "red-haired":{name:"Stylized Female Character",facts:"Mint Modeler · 1.4 MB · 19,162 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-female-character",src:"https://cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50",alt:"Red-haired Stylized Female Character by Mint"}
  };
  let viewerModulePromise=null,activeId="";
  function loadViewerLibrary(){
    if(!viewerModulePromise)viewerModulePromise=import("https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js").catch(error=>{viewerModulePromise=null;throw error;});
    return viewerModulePromise;
  }
  window.loadEmmo3DModel=async function(id){
    const item=models[id],viewer=document.getElementById("emmoOriginalGirlModel");
    if(!item||!viewer)return;
    activeId=id;
    const name=document.getElementById("doll3DModelName"),facts=document.getElementById("doll3DModelFacts"),source=document.getElementById("doll3DModelSource");
    if(name)name.textContent=item.name;if(facts)facts.textContent=item.facts;if(source)source.href=item.url;
    document.getElementById("dollModelChoiceGirl")?.classList.toggle("active",id==="pink-girl");
    document.getElementById("dollModelChoiceWoman")?.classList.toggle("active",id==="red-haired");
    if(viewer.dataset.loadedModel===id)return;
    viewer.setAttribute("loading","eager");
    const poster=viewer.querySelector('[slot="poster"]');
    if(poster)poster.textContent="🌸 3D Guriya tayyar ho rahi hai…";
    try{
      await loadViewerLibrary();
      if(activeId!==id)return;
      viewer.src=item.src;viewer.alt=item.alt;viewer.dataset.loadedModel=id;
    }catch(error){
      if(poster)poster.textContent="3D viewer load nahi hua. Internet check karke dobara model select karo.";
      console.error("Guriya 3D viewer failed:",error);
    }
  };
  window.switchEmmo3DModel=function(id){window.loadEmmo3DModel(id);};
  document.addEventListener("DOMContentLoaded",function(){
    const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer)return;
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();window.loadEmmo3DModel("pink-girl");}},{rootMargin:"500px 0px"});
      observer.observe(viewer);
    }else window.loadEmmo3DModel("pink-girl");
  });
})();