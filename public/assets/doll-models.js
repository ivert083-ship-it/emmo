/* Reliable on-demand loader for the two original Mint CC0 GLB models. */
(function(){
  "use strict";
  const models={
    "pink-girl":{name:"Stylized Girl Character",facts:"Mint Modeler · 1.6 MB · 19,914 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-girl-character",src:"https://cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4",alt:"Pink-haired Stylized Girl Character by Mint"},
    "red-haired":{name:"Stylized Female Character",facts:"Mint Modeler · 1.4 MB · 19,162 triangles · CC0 1.0 · Static GLB",url:"https://mint.gg/free-3d-models/stylized-female-character",src:"https://cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50",alt:"Red-haired Stylized Female Character by Mint"}
  };
  let viewerPromise=null,activeId="",loadToken=0;
  function loadScript(url){
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.type="module";
      script.src=url;
      script.crossOrigin="anonymous";
      const timer=setTimeout(()=>{script.remove();reject(new Error("3D viewer CDN timed out"));},12000);
      script.onload=()=>{clearTimeout(timer);resolve();};
      script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error("3D viewer CDN failed: "+url));};
      document.head.appendChild(script);
    });
  }
  function loadViewer(){
    if(!viewerPromise){
      viewerPromise=(async()=>{
        try{await loadScript("https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js");}
        catch(firstError){
          console.warn(firstError);
          await loadScript("https://unpkg.com/@google/model-viewer@4.4.0/dist/model-viewer.min.js");
        }
        await customElements.whenDefined("model-viewer");
      })().catch(error=>{viewerPromise=null;throw error;});
    }
    return viewerPromise;
  }
  function showMessage(viewer,message){
    const poster=viewer.querySelector('[slot="poster"]');
    if(poster){poster.textContent=message;poster.style.display="grid";}
  }
  window.loadEmmo3DModel=async function(id){
    const item=models[id],viewer=document.getElementById("emmoOriginalGirlModel");
    if(!item||!viewer)return;
    activeId=id;
    const token=++loadToken;
    const name=document.getElementById("doll3DModelName"),facts=document.getElementById("doll3DModelFacts"),source=document.getElementById("doll3DModelSource");
    if(name)name.textContent=item.name;
    if(facts)facts.textContent=item.facts;
    if(source)source.href=item.url;
    document.getElementById("dollModelChoiceGirl")?.classList.toggle("active",id==="pink-girl");
    document.getElementById("dollModelChoiceWoman")?.classList.toggle("active",id==="red-haired");
    if(viewer.dataset.loadedModel===id&&viewer.hasAttribute("src"))return;
    showMessage(viewer,"🌸 3D Guriya load ho rahi hai…");
    try{
      await loadViewer();
      if(token!==loadToken||activeId!==id)return;
      viewer.addEventListener("load",function onLoad(){
        viewer.removeEventListener("error",onError);
        const poster=viewer.querySelector('[slot="poster"]');
        if(poster)poster.style.display="none";
      },{once:true});
      function onError(){
        viewer.removeEventListener("load",onLoad);
        showMessage(viewer,"Model download nahi hua. Dobara try karo ya doosri Guriya select karo.");
        viewer.dataset.loadedModel="";
      }
      viewer.addEventListener("error",onError,{once:true});
      viewer.removeAttribute("src");
      viewer.src=item.src;
      viewer.alt=item.alt;
      viewer.dataset.loadedModel=id;
      viewer.setAttribute("loading","eager");
      viewer.setAttribute("reveal","auto");
    }catch(error){
      console.error("Guriya 3D loader error:",error);
      showMessage(viewer,"3D viewer load nahi ho saka. Page refresh karke dobara try karo.");
    }
  };
  window.switchEmmo3DModel=function(id){window.loadEmmo3DModel(id);};
  document.addEventListener("DOMContentLoaded",function(){
    const viewer=document.getElementById("emmoOriginalGirlModel");
    if(!viewer)return;
    viewer.setAttribute("loading","eager");
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){
          observer.disconnect();
          window.loadEmmo3DModel("pink-girl");
        }
      },{rootMargin:"250px 0px"});
      observer.observe(viewer);
    }else window.loadEmmo3DModel("pink-girl");
  });
})();