/* EMMO Guriya procedural 3D wardrobe.
   Generates opaque full-coverage garments and binds their vertex weights to the loaded GLB skeleton.
   Garments are runtime meshes; no source avatar files are modified. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

(() => {
  "use strict";
  const MODEL_URL = "https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.glb";
  const $ = id => document.getElementById(id);
  const state = { renderer:null, scene:null, camera:null, root:null, skeleton:null, mixer:null, clock:new THREE.Clock(), raf:0, garments:[], clips:[], dragging:false, pointers:new Map(), pinchDistance:0, lastX:0, lastY:0, yaw:0, pitch:0.05, distance:3.2, loaded:false, generation:0 };
  const palettes = {
    ruby:{main:"#a51f42",trim:"#f4d18a"}, emerald:{main:"#176b55",trim:"#d9c79a"},
    cobalt:{main:"#244f91",trim:"#f1d18a"}, blush:{main:"#d98da4",trim:"#fff0e4"},
    aubergine:{main:"#512b53",trim:"#d8b8a0"}, pearl:{main:"#e8dfd2",trim:"#b88c55"},
    teal:{main:"#187d83",trim:"#f3d7a0"}, blackgold:{main:"#25232b",trim:"#d7b879"}
  };
  const styles = {
    shalwar:{name:"Pakistani Shalwar Kameez",length:0.48,flare:1.12,wide:1.05,dupatta:true},
    peshwas:{name:"Anarkali / Peshwas",length:0.66,flare:1.65,wide:1.18,dupatta:true},
    gharara:{name:"Gharara Formal",length:0.46,flare:1.2,wide:1.55,dupatta:true},
    abaya:{name:"Full-length Abaya",length:0.83,flare:1.28,wide:1.16,dupatta:false},
    kurti:{name:"Long Kurti & Trousers",length:0.56,flare:0.98,wide:0.92,dupatta:false},
    winter:{name:"Winter Pheran Set",length:0.72,flare:1.25,wide:1.18,dupatta:true}
  };
  function setStatus(message, kind="info") {
    const node=$("guriya3DWardrobeStatus"); if(!node)return;
    node.textContent=message; node.dataset.state=kind;
  }
  function disposeGarments() {
    state.garments.forEach(mesh=>{state.root?.remove(mesh);mesh.geometry?.dispose();if(Array.isArray(mesh.material))mesh.material.forEach(m=>m.dispose());else mesh.material?.dispose();});
    state.garments=[];
  }
  function getBonePositions(root,skeleton) {
    root.updateMatrixWorld(true);
    const inv=root.matrixWorld.clone().invert();
    return skeleton.bones.map((bone,index)=>{
      const p=new THREE.Vector3();bone.getWorldPosition(p);p.applyMatrix4(inv);
      return {bone,index,p,name:(bone.name||"").toLowerCase()};
    });
  }
  function candidatesFor(bones,pattern,side) {
    let list=bones.filter(b=>pattern.test(b.name)&&(!side||b.name.includes(side)));
    if(!list.length)list=bones.filter(b=>pattern.test(b.name));
    return list.length?list:bones;
  }
  function nearestWeights(point,candidates) {
    const ranked=candidates.map(b=>({index:b.index,d:Math.abs(point.y-b.p.y)+Math.abs(point.x-b.p.x)*0.28+Math.abs(point.z-b.p.z)*0.28})).sort((a,b)=>a.d-b.d).slice(0,4);
    const raw=ranked.map(x=>1/Math.max(.015,x.d*x.d));const sum=raw.reduce((a,b)=>a+b,0)||1;
    const idx=[0,0,0,0],w=[0,0,0,0];
    ranked.forEach((x,i)=>{idx[i]=x.index;w[i]=raw[i]/sum;});
    return {idx,w};
  }
  function skinnedMesh(name,vertices,indices,material,bones,pattern,side) {
    if(vertices.length<9||indices.length<3)return null;
    const candidates=candidatesFor(bones,pattern,side);
    const skinIndex=[],skinWeight=[];
    for(let i=0;i<vertices.length;i+=3){
      const p=new THREE.Vector3(vertices[i],vertices[i+1],vertices[i+2]),weights=nearestWeights(p,candidates);
      skinIndex.push(...weights.idx);skinWeight.push(...weights.w);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(skinIndex,4));
    geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(skinWeight,4));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;
    mesh.bind(state.skeleton,state.root.matrixWorld);
    state.root.add(mesh);state.garments.push(mesh);return mesh;
  }
  function makeTunic(name,bounds,bones,material,options={}) {
    const height=bounds.max.y-bounds.min.y,width=bounds.max.x-bounds.min.x,depth=bounds.max.z-bounds.min.z;
    const centerX=(bounds.min.x+bounds.max.x)/2,centerZ=(bounds.min.z+bounds.max.z)/2;
    const top=bounds.min.y+height*(options.top??.68),bottom=bounds.min.y+height*(options.bottom??.34);
    const flare=options.flare??1,shoulder=width*.135,waist=width*.105,hem=width*.19*flare;
    const rings=[[top,shoulder,depth*.095],[top-(top-bottom)*.28,waist*1.12,depth*.12],[top-(top-bottom)*.62,waist*1.18,depth*.14],[bottom,hem,depth*.19*flare]];
    const vertices=[],indices=[],segments=24;
    rings.forEach(([y,rx,rz],ri)=>{
      for(let j=0;j<=segments;j++){const a=j/segments*Math.PI*2;vertices.push(centerX+Math.cos(a)*rx,y,centerZ+Math.sin(a)*rz);}
      if(ri>0)for(let j=0;j<segments;j++){const a=(ri-1)*(segments+1)+j,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1);}
    });
    return skinnedMesh(name,vertices,indices,material,bones,/hips|spine|chest|neck|torso/);
  }
  function boneBy(bones,side,patterns) {
    const sideNames=side==="left"?["left","l_","_l","mixamorigleft"]:["right","r_","_r","mixamorigr"];
    let list=bones.filter(b=>sideNames.some(s=>b.name.includes(s))&&patterns.some(p=>p.test(b.name)));
    if(!list.length)list=bones.filter(b=>patterns.some(p=>p.test(b.name))&&((side==="left"&&b.p.x<0)||(side==="right"&&b.p.x>0)));
    return list.sort((a,b)=>a.p.y-b.p.y);
  }
  function addLimb(name,a,b,radius,material,bones,pattern,side) {
    if(!a||!b)return false;
    const start=a.p,end=b.p,axis=end.clone().sub(start),length=axis.length();if(length<.025)return false;
    const dir=axis.clone().normalize(),u=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(0,0,1));
    if(u.length()<.05)u.crossVectors(dir,new THREE.Vector3(0,1,0));u.normalize();
    const v=new THREE.Vector3().crossVectors(dir,u).normalize(),vertices=[],indices=[],rings=8,segments=12;
    for(let i=0;i<=rings;i++){const t=i/rings,center=start.clone().lerp(end,t),r=radius*(.88+.12*Math.sin(Math.PI*t));
      for(let j=0;j<=segments;j++){const angle=j/segments*Math.PI*2,p=center.clone().addScaledVector(u,Math.cos(angle)*r).addScaledVector(v,Math.sin(angle)*r);vertices.push(p.x,p.y,p.z);}
      if(i>0)for(let j=0;j<segments;j++){const q=(i-1)*(segments+1)+j,z=q+segments+1;indices.push(q,z,q+1,z,z+1,q+1);}
    }
    skinnedMesh(name,vertices,indices,material,bones,pattern,side);return true;
  }
  function makeDupatta(bounds,bones,material) {
    const h=bounds.max.y-bounds.min.y,w=bounds.max.x-bounds.min.x,cx=(bounds.min.x+bounds.max.x)/2,cz=bounds.max.z;
    const top=bounds.min.y+h*.69,bottom=bounds.min.y+h*.42,verts=[],idx=[],rows=12,cols=8;
    for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
      const t=r/rows,u=c/cols;
      const x=cx-w*.23+u*w*.46+(u-.5)*w*.035*Math.sin(t*5);
      const y=top-(top-bottom)*t;
      const z=cz-(w*.025)+Math.sin(u*Math.PI)*w*.025+Math.sin(t*8+u*4)*w*.009;
      verts.push(x,y,z);
      if(r<rows&&c<cols){const a=r*(cols+1)+c,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);}
    }
    skinnedMesh("Guriya.Dupatta",verts,idx,material,bones,/shoulder|spine|chest|upperarm|arm/);
  }
  function addFoot(name,foot,bounds,material,bones,side) {
    if(!foot)return;
    const w=bounds.max.x-bounds.min.x,d=bounds.max.z-bounds.min.z;
    const geometry=new THREE.SphereGeometry(w*.055,14,10);
    const pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){pos.setXYZ(i,pos.getX(i)*1.35+foot.p.x,pos.getY(i)*.55+foot.p.y,pos.getZ(i)*1.9+foot.p.z);}
    geometry.computeVertexNormals();
    const skin=new THREE.SkinnedMesh(geometry,material);skin.name=name;
    const arr=[],weights=[];const candidates=candidatesFor(bones,/foot|ankle|toe/,side);
    for(let i=0;i<pos.count;i++){const p=new THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)),sw=nearestWeights(p,candidates);arr.push(...sw.idx);weights.push(...sw.w);}
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(arr,4));geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(weights,4));
    skin.bind(state.skeleton,state.root.matrixWorld);state.root.add(skin);state.garments.push(skin);
  }
  function createOutfit() {
    if(!state.root||!state.skeleton)return;
    disposeGarments();
    const bones=getBonePositions(state.root,state.skeleton),box=new THREE.Box3().setFromObject(state.root);
    const inv=state.root.matrixWorld.clone().invert(),corners=[];
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(new THREE.Vector3(x,y,z).applyMatrix4(inv));
    const bounds=new THREE.Box3().setFromPoints(corners),width=bounds.max.x-bounds.min.x,height=bounds.max.y-bounds.min.y;
    if(width<=0||height<=0)throw new Error("Avatar bounds detect nahi huay.");
    const palette=palettes[$("guriya3DPalette")?.value]||palettes.ruby,style=styles[$("guriya3DStyle")?.value]||styles.shalwar;
    const baseMat=new THREE.MeshStandardMaterial({color:"#e8dfd2",roughness:.88,side:THREE.DoubleSide});
    const clothMat=new THREE.MeshStandardMaterial({color:palette.main,roughness:.78,side:THREE.DoubleSide});
    const trimMat=new THREE.MeshStandardMaterial({color:palette.trim,roughness:.62,metalness:.08,side:THREE.DoubleSide});
    const baseTop=makeTunic("Guriya.PermanentFullCoverageBasewear",bounds,bones,baseMat,{top:.70,bottom:.31,flare:.84});
    const baseBottom=bounds.min.y+height*.48,baseTopY=bounds.min.y+height*.70;
    const leftLeg=boneBy(bones,"left",[/upleg|thigh|upperleg/]),rightLeg=boneBy(bones,"right",[/upleg|thigh|upperleg/]);
    const leftKnee=boneBy(bones,"left",[/leg$|lowerleg|calf/]),rightKnee=boneBy(bones,"right",[/leg$|lowerleg|calf/]);
    const leftFoot=boneBy(bones,"left",[/foot|ankle/]),rightFoot=boneBy(bones,"right",[/foot|ankle/]);
    const leftShoulder=boneBy(bones,"left",[/shoulder|upperarm|arm$/]),rightShoulder=boneBy(bones,"right",[/shoulder|upperarm|arm$/]);
    const leftElbow=boneBy(bones,"left",[/forearm|lowerarm/]),rightElbow=boneBy(bones,"right",[/forearm|lowerarm/]);
    const leftHand=boneBy(bones,"left",[/hand|wrist/]),rightHand=boneBy(bones,"right",[/hand|wrist/]);
    const limbPattern=/hips|upleg|thigh|leg|knee|calf|foot|ankle/;
    if(leftLeg.length&&leftKnee.length)addLimb("Guriya.Basewear.LeftLeggings",leftLeg[0],leftKnee[0],width*.065,baseMat,bones,limbPattern,"left");
    if(leftKnee.length&&leftFoot.length)addLimb("Guriya.Basewear.LeftLowerLeg",leftKnee[0],leftFoot[0],width*.052,baseMat,bones,limbPattern,"left");
    if(rightLeg.length&&rightKnee.length)addLimb("Guriya.Basewear.RightLeggings",rightLeg[0],rightKnee[0],width*.065,baseMat,bones,limbPattern,"right");
    if(rightKnee.length&&rightFoot.length)addLimb("Guriya.Basewear.RightLowerLeg",rightKnee[0],rightFoot[0],width*.052,baseMat,bones,limbPattern,"right");
    const armPattern=/shoulder|upperarm|arm|forearm|lowerarm|hand|wrist/;
    for(const [side,shoulder,elbow,hand] of [["left",leftShoulder,leftElbow,leftHand],["right",rightShoulder,rightElbow,rightHand]]){
      if(shoulder.length&&elbow.length)addLimb("Guriya.Basewear."+side+"Sleeve",shoulder[0],elbow[0],width*.047,baseMat,bones,armPattern,side);
      if(elbow.length&&hand.length)addLimb("Guriya.Basewear."+side+"ForeSleeve",elbow[0],hand[0],width*.04,baseMat,bones,armPattern,side);
    }
    makeTunic("Guriya.PakistaniSuit",bounds,bones,clothMat,{top:.69,bottom:.69-style.length*.72,flare:style.flare});
    const trouserRadius=width*.06*style.wide;
    if(leftLeg.length&&leftKnee.length)addLimb("Guriya.Shalwar.Left",leftLeg[0],leftKnee[0],trouserRadius,clothMat,bones,limbPattern,"left");
    if(leftKnee.length&&leftFoot.length)addLimb("Guriya.Shalwar.LeftLower",leftKnee[0],leftFoot[0],trouserRadius*.82,clothMat,bones,limbPattern,"left");
    if(rightLeg.length&&rightKnee.length)addLimb("Guriya.Shalwar.Right",rightLeg[0],rightKnee[0],trouserRadius,clothMat,bones,limbPattern,"right");
    if(rightKnee.length&&rightFoot.length)addLimb("Guriya.Shalwar.RightLower",rightKnee[0],rightFoot[0],trouserRadius*.82,clothMat,bones,limbPattern,"right");
    for(const [side,shoulder,elbow,hand] of [["left",leftShoulder,leftElbow,leftHand],["right",rightShoulder,rightElbow,rightHand]]){
      if(shoulder.length&&elbow.length)addLimb("Guriya.Suit."+side+"Sleeve",shoulder[0],elbow[0],width*.055,clothMat,bones,armPattern,side);
      if(elbow.length&&hand.length)addLimb("Guriya.Suit."+side+"Cuff",elbow[0],hand[0],width*.048,trimMat,bones,armPattern,side);
    }
    if($("guriya3DDupatta")?.checked&&style.dupatta)makeDupatta(bounds,bones,trimMat);
    if($("guriya3DShoes")?.checked){if(leftFoot.length)addFoot("Guriya.Shoes.Left",leftFoot[0],bounds,trimMat,bones,"left");if(rightFoot.length)addFoot("Guriya.Shoes.Right",rightFoot[0],bounds,trimMat,bones,"right");}
    const boneNames=bones.map(b=>b.name);
    const limbCount=[leftLeg.length,leftKnee.length,leftFoot.length,rightLeg.length,rightKnee.length,rightFoot.length,leftShoulder.length,leftElbow.length,leftHand.length,rightShoulder.length,rightElbow.length,rightHand.length].filter(Boolean).length;
    if(limbCount<8)setStatus("3D suit create hua, lekin is rig par some limb mappings missing hain; kuch limb bones detect nahi huay. Bone names: "+boneNames.slice(0,18).join(", "),"warning");
    else setStatus(style.name+" fitted: "+state.garments.length+" weighted 3D garment parts · "+bones.length+" rig bones · Walk/Run clips ready. Permanent opaque basewear enabled.","success");
    clothMat.needsUpdate=true;
  }
  function resize() {
    const canvas=$("guriya3DCanvas"),host=$("guriya3DStage");if(!canvas||!host||!state.renderer)return;
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    state.renderer.setSize(w,h,false);state.camera.aspect=w/h;state.camera.updateProjectionMatrix();
  }
  function frame() {
    state.raf=requestAnimationFrame(frame);
    const dt=Math.min(state.clock.getDelta(),.05);if(state.mixer)state.mixer.update(dt);
    if(state.root){state.root.rotation.y=state.yaw;state.camera.position.set(Math.sin(state.yaw)*state.distance,0.85+state.pitch,Math.cos(state.yaw)*state.distance);state.camera.lookAt(0,.85,0);}
    state.renderer?.render(state.scene,state.camera);
  }
  function initRenderer() {
    if(state.renderer)return;
    const canvas=$("guriya3DCanvas");if(!canvas)throw new Error("3D canvas nahi mila.");
    state.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));state.renderer.outputColorSpace=THREE.SRGBColorSpace;
    state.scene=new THREE.Scene();state.scene.background=new THREE.Color("#f5e7f1");
    state.camera=new THREE.PerspectiveCamera(35,1,.05,100);
    state.scene.add(new THREE.HemisphereLight(0xffffff,0x766078,2.0));
    const key=new THREE.DirectionalLight(0xffffff,2.3);key.position.set(2,4,4);state.scene.add(key);
    const fill=new THREE.DirectionalLight(0xffd6ec,1.1);fill.position.set(-3,2,-2);state.scene.add(fill);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(1.4,48),new THREE.MeshStandardMaterial({color:"#ead8e8",roughness:1}));
    floor.rotation.x=-Math.PI/2;floor.position.y=-.03;state.scene.add(floor);
    resize();new ResizeObserver(resize).observe($("guriya3DStage"));
    canvas.addEventListener("pointerdown",e=>{
      state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      canvas.setPointerCapture(e.pointerId);
      if(state.pointers.size===2){const p=[...state.pointers.values()];state.pinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);state.dragging=false;}
      else{state.dragging=true;state.lastX=e.clientX;state.lastY=e.clientY;}
    });
    canvas.addEventListener("pointermove",e=>{
      if(!state.pointers.has(e.pointerId))return;
      state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(state.pointers.size===2){
        const p=[...state.pointers.values()],distance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
        if(state.pinchDistance)state.distance=Math.max(1.8,Math.min(5,state.distance-(distance-state.pinchDistance)*.008));
        state.pinchDistance=distance;return;
      }
      if(!state.dragging)return;
      state.yaw+=(e.clientX-state.lastX)*.009;state.pitch=Math.max(-.45,Math.min(.65,state.pitch+(e.clientY-state.lastY)*.006));state.lastX=e.clientX;state.lastY=e.clientY;
    });
    const endPointer=e=>{
      state.pointers.delete(e.pointerId);state.pinchDistance=0;state.dragging=false;
      if(state.pointers.size===1){const p=[...state.pointers.values()][0];state.lastX=p.x;state.lastY=p.y;state.dragging=true;}
    };
    canvas.addEventListener("pointerup",endPointer);canvas.addEventListener("pointercancel",endPointer);
    canvas.addEventListener("wheel",e=>{e.preventDefault();state.distance=Math.max(1.8,Math.min(5,state.distance+e.deltaY*.002));},{passive:false});
    frame();
  }
  async function loadRig() {
    if(state.loaded){createOutfit();return;}
    const generation=++state.generation;setStatus("24-bone Guriya rig load ho raha hai…");
    initRenderer();
    const loader=new GLTFLoader();loader.setCrossOrigin("anonymous");
    const gltf=await loader.loadAsync(MODEL_URL);
    if(generation!==state.generation)return;
    state.root=gltf.scene;state.root.updateMatrixWorld(true);
    let skinned=null;state.root.traverse(node=>{if(!skinned&&node.isSkinnedMesh)skinned=node;});
    if(!skinned)throw new Error("Source GLB mein skinned humanoid mesh nahi mila.");
    state.skeleton=skinned.skeleton;state.root.scale.setScalar(1);
    const box=new THREE.Box3().setFromObject(state.root),size=box.getSize(new THREE.Vector3());
    const center=box.getCenter(new THREE.Vector3());
    const scale=1.72/Math.max(.1,size.y);state.root.scale.setScalar(scale);state.root.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
    state.root.updateMatrixWorld(true);
    state.scene.add(state.root);
    state.camera.position.set(0,.85,3.2);state.camera.lookAt(0,.85,0);
    state.clips=gltf.animations||[];
    if(state.clips.length){state.mixer=new THREE.AnimationMixer(state.root);const preferred=state.clips.find(c=>/walk/i.test(c.name))||state.clips.find(c=>/idle|stand/i.test(c.name))||state.clips[0];state.mixer.clipAction(preferred).reset().play();const sel=$("guriya3DAnimation");sel.replaceChildren();state.clips.forEach((clip,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=clip.name||("Animation "+(i+1));sel.append(o);});sel.value=String(state.clips.indexOf(preferred));}
    state.loaded=true;createOutfit();
    setStatus("3D avatar ready · "+state.skeleton.bones.length+" bones · "+state.clips.length+" animation clips detected.","success");
  }
  window.loadGuriya3DWardrobe=()=>loadRig().catch(e=>{console.error(e);setStatus("3D load error: "+e.message+". Internet/CORS check karo; SVG wardrobe abhi bhi available hai.","error");});
  window.applyGuriya3DOutfit=()=>{try{if(!state.loaded){window.loadGuriya3DWardrobe();return;}createOutfit();}catch(e){console.error(e);setStatus("Outfit create nahi hua: "+e.message,"error");}};
  window.playGuriya3DAnimation=()=>{
    if(!state.mixer||!state.clips.length)return;
    const clip=state.clips[Number($("guriya3DAnimation")?.value)||0];if(!clip)return;
    state.mixer.stopAllAction();state.mixer.clipAction(clip).reset().play();
    setStatus("Playing "+clip.name+" · weighted 3D garments same skeleton follow kar rahe hain.","success");
  };
  window.setGuriya3DZoom=value=>{state.distance=Math.max(1.8,Math.min(5,Number(value)||3.2));};
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&state.raf){cancelAnimationFrame(state.raf);state.raf=0;}else if(!document.hidden&&state.renderer&&!state.raf)frame();});
  window.addEventListener("beforeunload",()=>{if(state.raf)cancelAnimationFrame(state.raf);state.renderer?.dispose();});
})();