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
    bindAnimationControls();
    const item=models[id],viewer=document.getElementById("emmoOriginalGirlModel");
    if(!item||!viewer)return;
    activeId=id;const token=++loadToken;
    const name=document.getElementById("doll3DModelName"),facts=document.getElementById("doll3DModelFacts"),source=document.getElementById("doll3DModelSource");
    if(name)name.textContent=item.name;if(facts)facts.textContent=item.facts;if(source)source.href=item.url;
    document.getElementById("dollModelChoiceGirl")?.classList.toggle("active",id==="pink-girl");
    document.getElementById("dollModelChoiceWoman")?.classList.toggle("active",id==="red-haired");
    document.getElementById("dollModelChoiceRigged")?.classList.toggle("active",id==="rigged-woman");
    const clipPanel=document.getElementById("doll3DAnimationPanel");if(clipPanel)clipPanel.hidden=true;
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
      localModelUrl=URL.createObjectURL(file);activeId="local";viewer.removeAttribute("src");viewer.dataset.loadedModel="local";
      viewer.addEventListener("load",function(){populateEmmo3DAnimations(viewer);const clips=viewer.availableAnimations||[];if(note)note.textContent=clips.length?"Imported "+file.name+" · "+clips.length+" embedded animation clips detected. Skinned garments move only if they are weighted to this GLB skeleton.":"Imported "+file.name+" · no animation clips detected. Static clothing/model preview only; use a rigged GLB for Walk/Run.";},{once:true});
      viewer.addEventListener("error",function(){animationNote("Imported model load nahi hua. Self-contained GLB file try karo.");},{once:true});
      viewer.src=localModelUrl;viewer.alt="Imported model "+file.name;viewer.setAttribute("loading","eager");
      const name=document.getElementById("doll3DModelName"),facts=document.getElementById("doll3DModelFacts");
      if(name)name.textContent=file.name;if(facts)facts.textContent=(file.size/1048576).toFixed(2)+" MB · Local browser preview";
      if(note)note.textContent="Imported: "+file.name+". Embedded rigged animation clips detect ho rahi hain…";
    }catch(error){console.error(error);if(note)note.textContent="3D viewer load nahi hua. Internet/CDN check karo.";}
  };
  let timelineFrame=0;
  let cameraFov=35;
  function animationNote(message){const node=document.getElementById("emmo3DImportStatus");if(node)node.textContent=message;}
  function updateAnimationButton(){const button=document.getElementById("emmo3DAnimationButton"),viewer=document.getElementById("emmoOriginalGirlModel");if(button&&viewer)button.textContent=viewer.paused?"▶ Play Animation":"Ⅱ Pause Animation";}
  function syncAnimationTimeline(){
    const viewer=document.getElementById("emmoOriginalGirlModel"),range=document.getElementById("doll3DTimeline"),clock=document.getElementById("doll3DTime");
    if(!viewer||!range)return;
    const duration=Number(viewer.duration)||0,now=Number(viewer.currentTime)||0;
    range.max=String(Math.max(duration,.01));range.value=String(Math.min(now,duration||0));
    if(clock)clock.textContent=now.toFixed(1)+"s / "+duration.toFixed(1)+"s";
    if(!viewer.paused&&!document.hidden)timelineFrame=requestAnimationFrame(syncAnimationTimeline);
    else timelineFrame=0;
  }
  function startTimeline(){if(!timelineFrame)timelineFrame=requestAnimationFrame(syncAnimationTimeline);}
  function populateEmmo3DAnimations(viewer){
    const select=document.getElementById("doll3DAnimationSelect");if(!select)return;
    const clips=viewer.availableAnimations||[];
    select.replaceChildren();
    clips.forEach((clip,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=clip.replace(/[-_]/g," ");select.appendChild(option);});
    const panel=document.getElementById("doll3DAnimationPanel");if(panel)panel.hidden=!clips.length;
    const empty=document.getElementById("doll3DNoClips");if(empty)empty.hidden=!!clips.length;
    if(clips.length){
      const preferred=clips.findIndex(name=>/idle|stand/i.test(name));
      select.value=String(preferred>=0?preferred:0);
      viewer.animationCrossfadeDuration=420;
      viewer.animationName=clips[Number(select.value)];
      viewer.timeScale=Number(document.getElementById("doll3DSpeed")?.value||1);
      viewer.play({repetitions:document.getElementById("doll3DLoop")?.checked===false?1:Infinity});
      updateAnimationButton();startTimeline();
      animationNote(clips.length+" real embedded animation clip(s) detected. Character ki rigged bones actual GLB se move ho rahi hain.");
    }else{
      if(panel)panel.hidden=true;
      if(empty)empty.hidden=false;
      animationNote("Is model mein embedded skeletal animation nahi mili. Static model ko fake movement nahi di ja rahi.");
    }
  }
  window.playEmmo3DClip=function(index){
    const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer||!viewer.model)return;
    const clips=viewer.availableAnimations||[],clip=clips[Number(index)];if(!clip)return;
    viewer.animationName=clip;viewer.timeScale=Number(document.getElementById("doll3DSpeed")?.value||1);
    viewer.currentTime=0;viewer.play({repetitions:document.getElementById("doll3DLoop")?.checked===false?1:Infinity});
    updateAnimationButton();startTimeline();
  };
  window.toggleEmmo3DAnimation=function(){
    const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer||!viewer.model)return;
    if(!(viewer.availableAnimations||[]).length){animationNote("Is model mein animation clips nahi hain. Rigged Fashion Doll select karo ya apna rigged GLB import karo.");return;}
    if(viewer.paused){viewer.timeScale=Number(document.getElementById("doll3DSpeed")?.value||1);viewer.play({repetitions:document.getElementById("doll3DLoop")?.checked===false?1:Infinity});startTimeline();}
    else{viewer.pause();if(timelineFrame)cancelAnimationFrame(timelineFrame);timelineFrame=0;}
    updateAnimationButton();
  };
  window.setEmmo3DPlaybackSpeed=function(value){const viewer=document.getElementById("emmoOriginalGirlModel"),label=document.getElementById("doll3DSpeedValue");if(label)label.textContent=Number(value).toFixed(2)+"×";if(viewer)viewer.timeScale=Number(value);};
  window.seekEmmo3DAnimation=function(value){const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer||!viewer.model)return;viewer.currentTime=Number(value);const clock=document.getElementById("doll3DTime");if(clock)clock.textContent=Number(value).toFixed(1)+"s / "+Number(viewer.duration||0).toFixed(1)+"s";};
  window.setEmmo3DLoop=function(){const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer||!viewer.model||!viewer.animationName)return;const selected=document.getElementById("doll3DAnimationSelect");window.playEmmo3DClip(selected?.value||0);};
  window.setEmmo3DCamera=function(mode){
    const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer)return;
    const presets={front:["0deg 75deg 2.5m","0m 0.9m 0m"],side:["90deg 75deg 2.5m","0m 0.9m 0m"],back:["180deg 75deg 2.5m","0m 0.9m 0m"],full:["0deg 75deg 3.1m","0m 0.85m 0m"]};
    const preset=presets[mode]||presets.front;viewer.cameraOrbit=preset[0];viewer.cameraTarget=preset[1];viewer.fieldOfView=mode==="full"?"42deg":"35deg";viewer.jumpCameraToGoal?.();
  };
  window.zoomEmmo3D=function(direction){const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer)return;cameraFov=Math.max(20,Math.min(55,cameraFov+(direction>0?-4:4)));viewer.fieldOfView=cameraFov+"deg";};
  window.toggleEmmo3DFullscreen=async function(){
    const stage=document.querySelector(".doll-original-model-card"),viewer=document.getElementById("emmoOriginalGirlModel");if(!stage)return;
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(stage.requestFullscreen)await stage.requestFullscreen();else stage.classList.toggle("doll-stage-fullscreen");}
    catch(_){stage.classList.toggle("doll-stage-fullscreen");}
    if(viewer)viewer.jumpCameraToGoal?.();
  };
  function bindAnimationControls(){
    const viewer=document.getElementById("emmoOriginalGirlModel");if(!viewer||viewer.dataset.controlsBound)return;viewer.dataset.controlsBound="1";
    viewer.addEventListener("finished",()=>{updateAnimationButton();if(timelineFrame)cancelAnimationFrame(timelineFrame);timelineFrame=0;syncAnimationTimeline();});
    viewer.addEventListener("play",()=>{updateAnimationButton();startTimeline();});
    viewer.addEventListener("pause",()=>{updateAnimationButton();if(timelineFrame)cancelAnimationFrame(timelineFrame);timelineFrame=0;syncAnimationTimeline();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden){if(timelineFrame)cancelAnimationFrame(timelineFrame);timelineFrame=0;}else if(!viewer.paused)startTimeline();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindAnimationControls,{once:true});else bindAnimationControls();
  window.resetEmmo3DModel=function(){
    if(localModelUrl){URL.revokeObjectURL(localModelUrl);localModelUrl="";}
    const input=document.getElementById("emmo3DFileInput");if(input)input.value="";
    const note=document.getElementById("emmo3DImportStatus");if(note)note.textContent="Original model selected.";
    window.loadEmmo3DModel("rigged-woman");
  };
  window.switchEmmo3DModel=window.loadEmmo3DModel;
})();