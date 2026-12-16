/* Mint original CC0 3D model options for Guriya. */
(function(){
  "use strict";
  const models={
    "pink-girl":{
      name:"Stylized Girl Character",
      facts:"Mint Modeler · 1.6 MB · 19,914 triangles · CC0 1.0 · Static GLB",
      url:"https://mint.gg/free-3d-models/stylized-girl-character",
      src:"https://cdn.mint.gg/owned-artifacts/68376ea22b9880b52afd7a991cc0af3f35b7007103191b0fa9f9814c8a7228a4",
      alt:"Pink-haired Stylized Girl Character by Mint"
    },
    "red-haired":{
      name:"Stylized Female Character",
      facts:"Mint Modeler · 1.4 MB · 19,162 triangles · CC0 1.0 · Static GLB",
      url:"https://mint.gg/free-3d-models/stylized-female-character",
      src:"https://cdn.mint.gg/owned-artifacts/c0e5e79b79bcb5195b1208714b651f77d74533fd27b554b35d79d1ec17f17b50",
      alt:"Red-haired Stylized Female Character by Mint"
    }
  };
  window.switchEmmo3DModel=function(id){
    const model=models[id];if(!model)return;
    const viewer=document.getElementById("emmoOriginalGirlModel");
    const name=document.getElementById("doll3DModelName");
    const facts=document.getElementById("doll3DModelFacts");
    const source=document.getElementById("doll3DModelSource");
    if(viewer){viewer.src=model.src;viewer.alt=model.alt;}
    if(name)name.textContent=model.name;
    if(facts)facts.textContent=model.facts;
    if(source)source.href=model.url;
    document.getElementById("dollModelChoiceGirl")?.classList.toggle("active",id==="pink-girl");
    document.getElementById("dollModelChoiceWoman")?.classList.toggle("active",id==="red-haired");
  };
})();