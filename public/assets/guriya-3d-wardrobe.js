/* EMMO Guriya procedural 3D wardrobe.
   Generates opaque full-coverage garments and binds their vertex weights to the loaded GLB skeleton.
   Garments are runtime meshes; no source avatar files are modified. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

(() => {
  "use strict";
  // Load a reviewed local asset. Never fetch the Grab3D download endpoint from the client.
  const MODEL_URL = "/assets/guriya/woman-base-character-rigged.glb";
  const $ = id => document.getElementById(id);
  const state = { renderer:null, scene:null, camera:null, root:null, skeleton:null, mixer:null, clock:new THREE.Clock(), raf:0, bodySurfaceSamples:[], bodyTorsoSurfaceSamples:[], bodyWeightGrid:null, basewearPrepared:false, permanentBasewearMeshes:[], permanentBasewearStats:[], panelVisible:false, garments:[], clips:[], dragging:false, pointers:new Map(), pinchDistance:0, lastX:0, lastY:0, yaw:0, pitch:0.05, distance:3.2, cameraTarget:0.86, loaded:false, generation:0 };
  const palettes = {
    ruby:{main:"#a51f42",trim:"#f4d18a"}, emerald:{main:"#176b55",trim:"#d9c79a"},
    cobalt:{main:"#244f91",trim:"#f1d18a"}, blush:{main:"#d98da4",trim:"#fff0e4"},
    aubergine:{main:"#512b53",trim:"#d8b8a0"}, pearl:{main:"#e8dfd2",trim:"#b88c55"},
    teal:{main:"#187d83",trim:"#f3d7a0"}, blackgold:{main:"#25232b",trim:"#d7b879"},
    lavender:{main:"#7a68b8",trim:"#efe3ff"}, mustard:{main:"#c8962a",trim:"#fff1c9"},
    maroon:{main:"#6d1b2c",trim:"#e3b7a0"}, sky:{main:"#4a90c8",trim:"#f2f8ff"},
    mint:{main:"#4fae92",trim:"#f4fff9"}, peach:{main:"#e8906f",trim:"#fff0e0"},
    denim:{main:"#3b5a86",trim:"#d9dde6"}, olive:{main:"#6b7a3a",trim:"#e8e1bd"},
    white:{main:"#f3f0ea",trim:"#c9a86a"}
  };
  /* Outfit recipes. tunic: [top,bottom] as height fractions; legs: shalwar|sharara|tight|none; sleeves: full|short|none.
     basewearOnly keeps only the permanent full-coverage base layer on the avatar. */
  const styles = {
    basewear:{name:"Basewear only (full-coverage innerwear)",basewearOnly:true},
    shalwar:{name:"Teal Floral Lawn Suit",length:0.48,flare:1.12,wide:1.05,daman:{top:.43,bottom:.29,flare:.28},dupatta:true},
    peshwas:{name:"Ivory Chikankari Peshwas",tunic:[.70,.43],flare:1.65,wide:1.18,skirt:{top:.60,bottom:.045,flare:1.9},legs:"none",dupatta:true},
    gharara:{name:"Gharara Formal",length:0.46,flare:1.2,wide:1.55,dupatta:true},
    abaya:{name:"Full-length Abaya",length:0.83,flare:1.28,wide:1.16,dupatta:false},
    kurti:{name:"Long Kurti & Trousers",length:0.56,flare:0.98,wide:0.92,dupatta:false},
    winter:{name:"Winter Pheran Set",length:0.72,flare:1.25,wide:1.18,dupatta:true},
    sharara:{name:"Short Kurti & Sharara",length:0.30,flare:1.05,wide:1.75,dupatta:true,legs:"sharara"},
    lehenga:{name:"Ruby Bridal Lehenga",tunic:[.72,.50],flare:.9,skirt:{top:.66,bottom:.045,flare:2.05},legs:"none",sleeves:"full",dupatta:true},
    maxi:{name:"Maxi Dress",tunic:[.69,.08],flare:1.55,legs:"none",sleeves:"short",dupatta:false},
    skirtblouse:{name:"Skirt & Blouse",tunic:[.69,.54],flare:.95,skirt:{top:.56,bottom:.27,flare:1.5},legs:"none",sleeves:"short",dupatta:false},
    jeans:{name:"Jeans & Casual Top",tunic:[.69,.50],flare:.92,legs:"tight",legWide:1.0,sleeves:"short",dupatta:false},
    hoodie:{name:"Hoodie & Joggers",tunic:[.71,.44],flare:1.08,legs:"tight",legWide:1.12,sleeves:"full",dupatta:false},
    nightwear:{name:"Modest Nightwear Set",tunic:[.69,.40],flare:1.0,legs:"tight",legWide:1.08,sleeves:"full",dupatta:false}
  };
  function setStatus(message, kind="info") {
    const node=$("guriya3DWardrobeStatus"); if(!node)return;
    node.textContent=message; node.dataset.state=kind;
  }
  function disposeGarments() {
    const materials=new Set(),textures=new Set();
    state.garments.forEach(mesh=>{mesh.parent?.remove(mesh);mesh.geometry?.dispose();const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];mats.forEach(m=>{if(m)materials.add(m);});});
    materials.forEach(m=>{if(m.map)textures.add(m.map);m.dispose();});textures.forEach(t=>t.dispose());
    state.garments=[];
  }
  let approvedOutfitGeneration=0;
  const approvedOutfitCache=new Map();
  function cloneApprovedMaterial(material){
    const copy=material.clone();
    for(const key of ["map","normalMap","roughnessMap","metalnessMap","emissiveMap","aoMap","alphaMap","bumpMap","displacementMap"]){
      if(material[key])copy[key]=material[key].clone();
    }
    return copy;
  }
  async function loadApprovedOutfit(styleKey,style,bones,bounds,generation){
    try{
      setStatus("Kapray aa rahe hain…");
      let promise=approvedOutfitCache.get(style.asset);
      if(!promise){
        const loader=new GLTFLoader();loader.setCrossOrigin("anonymous");
        promise=loader.loadAsync(style.asset);approvedOutfitCache.set(style.asset,promise);
      }
      const gltf=await promise;
      if(generation!==approvedOutfitGeneration||!state.root)return;
      gltf.scene.scale.setScalar(1);gltf.scene.updateMatrixWorld(true);state.root.updateMatrixWorld(true);
      const inverseRoot=state.root.matrixWorld.clone().invert();
      const targetSkeleton=state.garmentSkeleton||state.skeleton;
      let added=0;
      gltf.scene.traverse(source=>{
        if(!source.isSkinnedMesh)return;
        const sourceBones=source.skeleton?.bones||[];
        const targetIndex=new Map(targetSkeleton.bones.map((bone,index)=>[bone.name,index]));
        const remap=sourceBones.map(bone=>targetIndex.get(bone.name));
        if(!remap.length||remap.some(index=>index==null))throw new Error("Suit skeleton does not match Guriya.");
        const geometry=source.geometry.clone();
        const transform=inverseRoot.clone().multiply(source.matrixWorld);
        geometry.applyMatrix4(transform);
        const skinIndex=geometry.attributes.skinIndex;
        if(!skinIndex)throw new Error("Suit skin weights are missing.");
        const values=skinIndex.array;
        for(let i=0;i<values.length;i++)values[i]=remap[values[i]]??0;
        skinIndex.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere();
        const material=Array.isArray(source.material)?source.material.map(cloneApprovedMaterial):cloneApprovedMaterial(source.material);
        const garment=new THREE.SkinnedMesh(geometry,material);
        garment.name="Guriya.Approved."+styleKey;garment.frustumCulled=false;garment.castShadow=true;garment.receiveShadow=true;
        garment.bind(targetSkeleton,state.root.matrixWorld);
        state.root.add(garment);state.garments.push(garment);added++;
      });
      if(generation!==approvedOutfitGeneration)return;
      if(!added)throw new Error("Suit file contains no skinned garment.");
      state.root.updateMatrixWorld(true);
      const headBone=pickBone(bones,null,[/^(?!.*(end|top)).*head/,/head/]);
      addHair(headBone,bounds,bones,$("guriya3DHairStyle")?.value||"open");
      addFaceMakeup(headBone,bounds,$("guriya3DMakeup")?.value||"soft");
      setStatus("Aap ka suit tayyar hai!","success");
    }catch(error){
      if(generation===approvedOutfitGeneration){
        console.error("Guriya outfit load failed:",error);
        setStatus("Yeh suit abhi load nahi hua. Dobara koshish karein.","warning");
      }
    }
  }
  function getBonePositions(root,skeleton) {
    root.updateMatrixWorld(true);
    const inv=root.matrixWorld.clone().invert();
    const list=skeleton.bones.map((bone,index)=>{
      const p=new THREE.Vector3();bone.getWorldPosition(p);p.applyMatrix4(inv);
      return {bone,index,p,name:(bone.name||"").toLowerCase()};
    });
    leftSign=detectLeftSign(list);
    return list;
  }
  /* Which x direction is the character's LEFT? Learn it from twin bones (…l / …r, left… / right…) instead of assuming. */
  let leftSign=1;
  function detectLeftSign(list){
    const byName=new Map(list.map(b=>[b.name,b]));let sum=0,count=0;
    for(const b of list){
      let twin=null;
      if(b.name.includes("left"))twin=byName.get(b.name.replace("left","right"));
      else if(/[a-z0-9_.:\-]l$/.test(b.name)&&b.name.length>3)twin=byName.get(b.name.slice(0,-1)+"r");
      if(twin){sum+=b.p.x-twin.p.x;count++;}
    }
    return count&&Math.abs(sum)>1e-4?Math.sign(sum):1;
  }
  function isLeftSide(b){return leftSign*b.p.x>0;}
  function candidatesFor(bones,pattern,side) {
    const onSide=b=>!side||b.name.includes(side)||(Math.abs(b.p.x)>1e-3&&(side==="left"?isLeftSide(b):!isLeftSide(b)));
    let list=bones.filter(b=>pattern.test(b.name)&&onSide(b));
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
  function skinnedMesh(name,vertices,indices,material,bones,pattern,side,uvs) {
    if(vertices.length<9||indices.length<3)return null;
    const candidates=candidatesFor(bones,pattern,side);
    const skinIndex=[],skinWeight=[];
    for(let i=0;i<vertices.length;i+=3){
      const p=new THREE.Vector3(vertices[i],vertices[i+1],vertices[i+2]),weights=nearestBodyWeights(p)||nearestWeights(p,candidates);
      skinIndex.push(...weights.idx);skinWeight.push(...weights.w);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(skinIndex,4));
    geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(skinWeight,4));
    if(uvs&&uvs.length===vertices.length/3*2)geometry.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;
    mesh.bind(state.garmentSkeleton||state.skeleton,state.root.matrixWorld);
    state.root.add(mesh);state.garments.push(mesh);return mesh;
  }

  function captureBodySurfaceSamples() {
    if(state.bodySurfaceSamples?.length&&state.bodyWeightGrid)return;
    state.bodySurfaceSamples=[];
    state.bodyTorsoSurfaceSamples=[];
    state.bodyWeightGrid=null;
    if(!state.root)return;
    state.root.updateMatrixWorld(true);
    state.skeleton?.update();
    const inverseRoot=state.root.matrixWorld.clone().invert();
    const point=new THREE.Vector3(),cellSize=.05,bins=new Map();
    state.root.traverse(object=>{
      if(!object.isSkinnedMesh||object.name.startsWith("Guriya."))return;
      const geometry=object.geometry;
      const positions=geometry?.attributes?.position;
      const skinIndex=geometry?.attributes?.skinIndex;
      const skinWeight=geometry?.attributes?.skinWeight;
      if(!positions||!skinIndex||!skinWeight)return;
      const boneNames=(object.skeleton?.bones||state.skeleton.bones).map(b=>String(b.name||"").toLowerCase().replace(/[^a-z0-9]/g,""));
      const stride=Math.max(1,Math.floor(positions.count/36000));
      for(let i=0;i<positions.count;i+=stride){
        object.getVertexPosition(i,point);
        point.applyMatrix4(object.matrixWorld).applyMatrix4(inverseRoot);
        if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||!Number.isFinite(point.z))continue;
        const p=point.clone();
        state.bodySurfaceSamples.push(p);
        const idx=[skinIndex.getX(i),skinIndex.getY(i),skinIndex.getZ(i),skinIndex.getW(i)];
        const w=[skinWeight.getX(i),skinWeight.getY(i),skinWeight.getZ(i),skinWeight.getW(i)];
        let torsoInfluence=0;
        for(let j=0;j<4;j++)if(/hips|pelvis|spine|abdomen|torso|chest/.test(boneNames[idx[j]]||""))torsoInfluence+=w[j];
        if(torsoInfluence>=.32)state.bodyTorsoSurfaceSamples.push(p.clone());
        const sample={p,idx,w};
        const cell=[Math.floor(p.x/cellSize),Math.floor(p.y/cellSize),Math.floor(p.z/cellSize)].join("|");
        if(!bins.has(cell))bins.set(cell,[]);
        bins.get(cell).push(sample);
      }
    });
    state.bodyWeightGrid={cellSize,bins};
  }
  function nearestBodyWeights(point) {
    const grid=state.bodyWeightGrid;
    if(!grid?.bins?.size)return null;
    const {cellSize,bins}=grid;
    const cx=Math.floor(point.x/cellSize),cy=Math.floor(point.y/cellSize),cz=Math.floor(point.z/cellSize);
    const nearby=[];
    for(let radius=0;radius<=3&&nearby.length<12;radius++){
      for(let dx=-radius;dx<=radius;dx++)for(let dy=-radius;dy<=radius;dy++)for(let dz=-radius;dz<=radius;dz++){
        if(radius>0&&Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))!==radius)continue;
        const bucket=bins.get([cx+dx,cy+dy,cz+dz].join("|"));
        if(bucket)nearby.push(...bucket);
      }
    }
    if(!nearby.length)return null;
    const ranked=nearby.map(sample=>({sample,d:point.distanceToSquared(sample.p)})).sort((a,b)=>a.d-b.d).slice(0,8);
    if(ranked[0].d<1e-8)return {idx:ranked[0].sample.idx.slice(),w:ranked[0].sample.w.slice()};
    const totals=new Map();
    for(const entry of ranked){
      const influence=1/Math.max(.0001,entry.d);
      for(let j=0;j<4;j++){
        const bone=entry.sample.idx[j],weight=entry.sample.w[j];
        if(weight>1e-6)totals.set(bone,(totals.get(bone)||0)+influence*weight);
      }
    }
    const strongest=[...totals.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
    const sum=strongest.reduce((total,item)=>total+item[1],0);
    if(!sum)return null;
    const idx=[0,0,0,0],w=[0,0,0,0];
    strongest.forEach(([bone,weight],i)=>{idx[i]=bone;w[i]=weight/sum;});
    return {idx,w};
  }
  function hasGrab3DRigHierarchy() {
    const names=new Set((state.skeleton?.bones||[]).map(b=>String(b.name||"").toLowerCase().replace(/[^a-z0-9]/g,"")));
    return ["leftupleg","rightupleg","leftarm","rightarm","leftforearm","rightforearm","spine01","lefttoebase","righttoebase"].every(name=>names.has(name));
  }
  function basewearCoverageForBone(name) {
    const n=String(name||"").toLowerCase().replace(/[^a-z0-9]/g,"");
    if(/head|neck|hand|wrist|finger|thumb|index|middle|ring|pinky|toe|foot|ankle/.test(n))return 0;
    return /hips|pelvis|spine|torso|chest|shoulder|upperarm|forearm|arm|upleg|upperleg|thigh|lowerleg|calf|leg/.test(n)?1:0;
  }
  function ensurePermanentBasewear() {
    if(state.basewearPrepared)return state.permanentBasewearMeshes?.length||0;
    state.basewearPrepared=true;
    state.permanentBasewearMeshes=[];
    if(!state.root||!state.skeleton||!hasGrab3DRigHierarchy())return 0;
    const sources=[];
    state.root.traverse(object=>{
      if(object.isSkinnedMesh&&!object.name.startsWith("Guriya."))sources.push(object);
    });
    const bodywearMaterial=new THREE.MeshStandardMaterial({
      color:"#ded4c9",roughness:.9,metalness:0,side:THREE.DoubleSide
    });
    for(const source of sources){
      const original=source.geometry,position=original?.attributes?.position;
      const skinIndex=original?.attributes?.skinIndex,skinWeight=original?.attributes?.skinWeight;
      if(!position||!skinIndex||!skinWeight)continue;
      const sourceIndex=original.index;
      if(!sourceIndex)continue;
      const bones=source.skeleton?.bones||state.skeleton.bones;
      const wearable=bones.map(b=>basewearCoverageForBone(b.name));
      const coverage=new Float32Array(position.count);
      for(let i=0;i<position.count;i++){
        let total=0;
        const indices=[skinIndex.getX(i),skinIndex.getY(i),skinIndex.getZ(i),skinIndex.getW(i)];
        const weights=[skinWeight.getX(i),skinWeight.getY(i),skinWeight.getZ(i),skinWeight.getW(i)];
        for(let j=0;j<4;j++)if(wearable[indices[j]])total+=weights[j];
        coverage[i]=total;
      }
      const covered=[],remaining=[];
      const indices=sourceIndex.array;
      for(let i=0;i+2<indices.length;i+=3){
        const a=indices[i],b=indices[i+1],c=indices[i+2];
        if(coverage[a]>=.58&&coverage[b]>=.58&&coverage[c]>=.58)covered.push(a,b,c);
        else remaining.push(a,b,c);
      }
      if(!covered.length||!remaining.length)continue;
      state.permanentBasewearStats??=[];
      state.permanentBasewearStats.push({sourceMesh:source.name||"source",coveredTriangles:covered.length/3,remainingTriangles:remaining.length/3,totalTriangles:(covered.length+remaining.length)/3});
      // Share the original vertex attributes and skin weights. Only triangle indices are split,
      // so the basewear exactly follows the original body surface without an approximate shell.
      const bodywearGeometry=new THREE.BufferGeometry();
      for(const [name,attribute] of Object.entries(original.attributes))bodywearGeometry.setAttribute(name,attribute);
      bodywearGeometry.setIndex(new THREE.BufferAttribute(new Uint32Array(covered),1));
      bodywearGeometry.clearGroups();
      bodywearGeometry.addGroup(0,covered.length,0);
      bodywearGeometry.computeBoundingSphere();
      const bodywear=new THREE.SkinnedMesh(bodywearGeometry,bodywearMaterial);
      bodywear.name="Guriya.PermanentFullCoverageBasewear";
      bodywear.frustumCulled=false;
      bodywear.castShadow=true;bodywear.receiveShadow=true;
      bodywear.position.copy(source.position);
      bodywear.quaternion.copy(source.quaternion);
      bodywear.scale.copy(source.scale);
      bodywear.matrix.copy(source.matrix);
      bodywear.matrixAutoUpdate=source.matrixAutoUpdate;
      bodywear.bind(source.skeleton,source.bindMatrix.clone());
      (source.parent||state.root).add(bodywear);
      original.setIndex(new THREE.BufferAttribute(new Uint32Array(remaining),1));
      original.clearGroups();
      original.addGroup(0,remaining.length,0);
      original.computeBoundingSphere();
      state.permanentBasewearMeshes.push(bodywear);
    }
    return state.permanentBasewearMeshes.length;
  }
  function samplePercentile(values,fraction) {
    if(!values.length)return 0;
    values.sort((a,b)=>a-b);
    return values[Math.max(0,Math.min(values.length-1,Math.round((values.length-1)*fraction)))];
  }
  function bodyProfileAtY(y,centerX,width,depth,height) {
    const samples=state.bodyTorsoSurfaceSamples?.length?state.bodyTorsoSurfaceSamples:(state.bodySurfaceSamples||[]);
    if(samples.length<20)return null;
    const band=Math.max(.028,height*.022),xLimit=width*.24;
    let selected=samples.filter(p=>Math.abs(p.y-y)<=band&&Math.abs(p.x-centerX)<=xLimit);
    if(selected.length<12)selected=samples.filter(p=>Math.abs(p.y-y)<=band*1.6&&Math.abs(p.x-centerX)<=width*.32);
    if(selected.length<8)return null;
    const xs=selected.map(p=>p.x),zs=selected.map(p=>p.z);
    const minX=samplePercentile(xs,.03),maxX=samplePercentile(xs,.97);
    const minZ=samplePercentile(zs,.03),maxZ=samplePercentile(zs,.97);
    const easeX=Math.max(.009,width*.016),easeZ=Math.max(.01,depth*.055);
    return {
      cx:(minX+maxX)/2,cz:(minZ+maxZ)/2,
      rx:Math.max(width*.055,(maxX-minX)*.5+easeX),
      rz:Math.max(depth*.12,(maxZ-minZ)*.5+easeZ)
    };
  }
  function measuredLimbRadius(center,axis,length,fallback) {
    const samples=state.bodySurfaceSamples||[];
    if(samples.length<20)return fallback*1.28;
    const band=Math.max(.03,length*.12),values=[];
    const delta=new THREE.Vector3();
    for(const p of samples){
      delta.subVectors(p,center);
      const along=delta.dot(axis);
      if(Math.abs(along)>band)continue;
      const radial=Math.sqrt(Math.max(0,delta.lengthSq()-along*along));
      if(radial>=fallback*.45&&radial<=fallback*2.8)values.push(radial);
    }
    if(values.length<8)return fallback*1.12;
    return Math.min(fallback*1.32,Math.max(fallback*1.08,samplePercentile(values,.75)*1.04+.003));
  }

  /* Copy the avatar's own skinned surface. The original position/skinIndex/skinWeight
     attributes and bind matrices stay intact; only the surface position is eased outward. */
  function makeBodySurfaceGarment(name,material,bounds,options={}) {
    const rootInverse=state.root.matrixWorld.clone().invert();
    const minY=bounds.min.y,height=Math.max(.001,bounds.max.y-minY);
    const centerX=(bounds.min.x+bounds.max.x)*.5,centerZ=(bounds.min.z+bounds.max.z)*.5;
    const torsoPattern=/hips|pelvis|spine|chest|torso/;
    const armPattern=options.sleeves==="short"?/shoulder|upperarm|arm/:/shoulder|upperarm|arm|forearm|lowerarm/;
    const legPattern=/hips|pelvis|upleg|upperleg|thigh|leg|knee|calf/;
    let created=0;
    for(const source of state.permanentBasewearMeshes||[]) {
      const g=source.geometry,pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index;
      if(!pos||!si||!sw||!ix)continue;
      source.updateMatrixWorld(true);
      const sourceToRoot=rootInverse.clone().multiply(source.matrixWorld);
      g.computeBoundingBox();
      const localCenterX=(g.boundingBox.min.x+g.boundingBox.max.x)*.5;
      const localCenterZ=(g.boundingBox.min.z+g.boundingBox.max.z)*.5;
      const normalizedY=new Float32Array(pos.count),rootPositions=new Float32Array(pos.count*3),samplePoint=new THREE.Vector3();
      for(let v=0;v<pos.count;v++){
        source.getVertexPosition(v,samplePoint);samplePoint.applyMatrix4(sourceToRoot);
        normalizedY[v]=(samplePoint.y-minY)/height;
        rootPositions[v*3]=samplePoint.x;rootPositions[v*3+1]=samplePoint.y;rootPositions[v*3+2]=samplePoint.z;
      }
      const boneNames=(source.skeleton?.bones||state.skeleton.bones).map(b=>String(b.name||"").toLowerCase().replace(/[^a-z0-9]/g,""));
      const influence=(v,re)=>{let sum=0;for(let k=0;k<4;k++){const bone=si.getComponent(v,k);if(re.test(boneNames[bone]||""))sum+=sw.getComponent(v,k);}return sum;};
      const selected=[],raw=ix.array;
      for(let i=0;i+2<raw.length;i+=3){
        const tri=[raw[i],raw[i+1],raw[i+2]],y=(normalizedY[tri[0]]+normalizedY[tri[1]]+normalizedY[tri[2]])/3;
        let keep=false;
        if(options.region==="lower"){
          const legs=tri.reduce((n,v)=>n+influence(v,legPattern),0)/3;
          keep=legs>=.2&&y>=(options.bottomMin??.035)&&y<=(options.topMax??.64);
        }else{
          const torso=tri.reduce((n,v)=>n+influence(v,torsoPattern),0)/3;
          const arms=tri.reduce((n,v)=>n+influence(v,armPattern),0)/3;
          keep=(torso>=.18&&y>=(options.topMin??.34)&&y<=.985)||(arms>=.16&&y>=(options.armMin??.39)&&y<=.94);
        }
        if(keep)selected.push(...tri);
      }
      if(selected.length<3)continue;
      const geo=g.clone();geo.setIndex(selected);geo.clearGroups();geo.addGroup(0,selected.length,0);
      const sourceArray=pos.array||pos.data.array,positionArray=new Float32Array(pos.count*3),used=new Set(selected);
      for(let v=0;v<pos.count;v++){positionArray[v*3]=pos.getX(v);positionArray[v*3+1]=pos.getY(v);positionArray[v*3+2]=pos.getZ(v);}
      for(const old of used){
        const normalAttr=g.attributes.normal;
        const normal=normalAttr?new THREE.Vector3(normalAttr.getX(old),normalAttr.getY(old),normalAttr.getZ(old)).normalize():new THREE.Vector3(0,1,0);
        const y=normalizedY[old],radial=Number(options.radialScale)||1.035;
        const scale=options.region==="lower"?1+(radial-1)*Math.min(1,Math.max(0,(.68-y)/.58)):radial;
        const x=pos.getX(old),z=pos.getZ(old),offset=options.offset??.0015,base=old*3;
        positionArray[base]=localCenterX+(x-localCenterX)*scale+normal.x*offset;
        positionArray[base+1]=pos.getY(old)+normal.y*offset;
        positionArray[base+2]=localCenterZ+(z-localCenterZ)*scale+normal.z*offset;
      }
      geo.setAttribute("position",new THREE.Float32BufferAttribute(positionArray,3));
      const uvArray=new Float32Array(pos.count*2);
      for(let v=0;v<pos.count;v++){
        const x=rootPositions[v*3]-centerX,z=rootPositions[v*3+2]-centerZ;
        uvArray[v*2]=(Math.atan2(z,x)/(Math.PI*2)+1.5)%1;
        uvArray[v*2+1]=normalizedY[v];
      }
      geo.setAttribute("uv",new THREE.Float32BufferAttribute(uvArray,2));
      geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
      const surfaceMaterial=material.clone();surfaceMaterial.side=THREE.DoubleSide;
      surfaceMaterial.polygonOffset=true;surfaceMaterial.polygonOffsetFactor=-4;surfaceMaterial.polygonOffsetUnits=-4;
      const mesh=new THREE.SkinnedMesh(geo,surfaceMaterial);mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=4;
      mesh.position.copy(source.position);mesh.quaternion.copy(source.quaternion);mesh.scale.copy(source.scale);
      mesh.matrix.copy(source.matrix);mesh.matrixAutoUpdate=source.matrixAutoUpdate;
      mesh.bind(source.skeleton,source.bindMatrix.clone());
      (source.parent||state.root).add(mesh);state.garments.push(mesh);
      mesh.userData={construction:"copied-body-surface",sourceMesh:source.name,sourceSkinWeights:true,vertices:used.size,triangles:selected.length/3};
      created++;
    }
    return created;
  }

  /* A single hanging skirt/daman shell with a rounded waist, a soft flare and vertical folds. */
  function makeFlaredSkirt(name,bounds,bones,material,options={}) {
    const height=bounds.max.y-bounds.min.y,width=bounds.max.x-bounds.min.x;
    const cx=(bounds.min.x+bounds.max.x)*.5,cz=(bounds.min.z+bounds.max.z)*.5;
    const top=bounds.min.y+height*(options.top??.58),bottom=bounds.min.y+height*(options.bottom??.05);
    const segments=72,rings=38,vertices=[],indices=[],uvs=[];
    const envelope=y=>{
      const band=Math.max(.025,height*.035);
      let samples=(state.bodySurfaceSamples||[]).filter(p=>Math.abs(p.y-y)<=band);
      if(samples.length<8)samples=(state.bodySurfaceSamples||[]).filter(p=>Math.abs(p.y-y)<=band*2.2);
      if(samples.length<4)return{rx:width*.13,rz:width*.075};
      return{rx:Math.max(width*.07,...samples.map(p=>Math.abs(p.x-cx)))*1.025,
        rz:Math.max(width*.045,...samples.map(p=>Math.abs(p.z-cz)))*1.045};
    };
    const waist=envelope(top);
    for(let r=0;r<=rings;r++){
      const t=r/rings,e=t*t*(3-2*t),y=top-(top-bottom)*t,profile=envelope(y);
      const rx=Math.max(profile.rx,waist.rx*(1+(options.flare??1.8)*.46*Math.pow(t,1.18)));
      const rz=Math.max(profile.rz,waist.rz*(1+(options.flare??1.8)*.29*Math.pow(t,1.18)));
      for(let c=0;c<=segments;c++){
        const u=c/segments,a=u*Math.PI*2,pleat=1+(.018+.055*t)*Math.cos(a*18+t*2.8);
        vertices.push(cx+Math.cos(a)*rx*pleat,y,cz+Math.sin(a)*rz*pleat+Math.sin(a*2+t*3)*height*.003);
        uvs.push(u,1-t);
        if(r>0&&c<segments){const i=(r-1)*(segments+1)+c,j=i+segments+1;indices.push(i,j,i+1,j,j+1,i+1);}
      }
    }
    return skinnedMesh(name,vertices,indices,material,bones,/hips|pelvis|spine|upleg|thigh|leg|knee|calf/,undefined,uvs);
  }
  function boneBy(bones,side,patterns) {
    const sideNames=side==="left"?["left","l_","_l","mixamorigleft"]:["right","r_","_r","mixamorigr"];
    let list=bones.filter(b=>sideNames.some(s=>b.name.includes(s))&&patterns.some(p=>p.test(b.name)));
    if(!list.length)list=bones.filter(b=>patterns.some(p=>p.test(b.name))&&((side==="left"&&isLeftSide(b))||(side==="right"&&!isLeftSide(b)&&Math.abs(b.p.x)>1e-3)));
    return list.sort((a,b)=>a.p.y-b.p.y);
  }
  function addLimb(name,a,b,radius,material,bones,pattern,side,layerOffset=0,useBodyFit=true) {
    if(!a||!b)return false;
    const start=a.p,end=b.p,axis=end.clone().sub(start),length=axis.length();
    if(length<.025)return false;
    const dir=axis.clone().normalize(),u=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(0,0,1));
    if(u.length()<.05)u.crossVectors(dir,new THREE.Vector3(0,1,0));
    u.normalize();
    const v=new THREE.Vector3().crossVectors(dir,u).normalize(),vertices=[],indices=[],uvs=[],rings=12,segments=16;
    const centres=[],radii=[];
    for(let i=0;i<=rings;i++){
      const t=i/rings,center=start.clone().lerp(end,t);
      centres.push(center);
      let r=(useBodyFit?measuredLimbRadius(center,dir,length,radius):radius)+layerOffset;
      if(i===0||i===rings)r*=.94;
      radii.push(r);
    }
    for(let i=0;i<=rings;i++){
      const center=centres[i],neighbors=radii.slice(Math.max(0,i-1),Math.min(radii.length,i+2));
      const r=neighbors.reduce((sum,value)=>sum+value,0)/neighbors.length;
      for(let j=0;j<=segments;j++){
        const angle=j/segments*Math.PI*2;
        const point=center.clone().addScaledVector(u,Math.cos(angle)*r).addScaledVector(v,Math.sin(angle)*r);
        vertices.push(point.x,point.y,point.z);uvs.push(j/segments,1-i/rings);
        if(i>0&&j<segments){
          const q=(i-1)*(segments+1)+j,z=q+segments+1;
          indices.push(q,z,q+1,z,z+1,q+1);
        }
      }
    }
    skinnedMesh(name,vertices,indices,material,bones,pattern,side,uvs);
    return true;
  }
  function bodyFrontAt(x,y,width,height){
    const samples=state.bodyTorsoSurfaceSamples?.length?state.bodyTorsoSurfaceSamples:(state.bodySurfaceSamples||[]);
    const band=Math.max(.022,height*.018),xBand=width*.12;
    let selected=samples.filter(p=>Math.abs(p.y-y)<=band&&Math.abs(p.x-x)<=xBand);
    if(selected.length<5)selected=samples.filter(p=>Math.abs(p.y-y)<=band*1.8&&Math.abs(p.x-x)<=width*.18);
    return selected.length?samplePercentile(selected.map(p=>p.z),.97):null;
  }
  function makeDupatta(bounds,bones,material) {
    const h=bounds.max.y-bounds.min.y,w=bounds.max.x-bounds.min.x,cx=(bounds.min.x+bounds.max.x)/2,depth=bounds.max.z-bounds.min.z;
    const top=bounds.min.y+h*.79,bottom=bounds.min.y+h*.28;
    const verts=[],idx=[],uvs=[],rows=26,cols=16;
    for(let r=0;r<=rows;r++){
      const t=r/rows,y=top-(top-bottom)*t;
      const pathX=cx+leftSign*w*(.22-.48*t)+Math.sin(t*Math.PI*1.2)*w*.018;
      const halfW=w*(.15-.065*t);
      for(let c=0;c<=cols;c++){
        const u=c/cols,x=pathX+(u-.5)*halfW*2;
        const sampledFront=bodyFrontAt(x,y,w,h);
        const profile=bodyProfileAtY(y,cx,w,depth,h);
        const fallbackFront=(profile?.cz??0)+(profile?.rz??depth*.18);
        const frontZ=(sampledFront??fallbackFront)+Math.max(.018,depth*.055);
        const z=frontZ+Math.sin(u*Math.PI)*depth*.018+Math.sin(t*9+u*4)*depth*.009;
        verts.push(x,y,z);
        uvs.push(u,1-t);
        if(r<rows&&c<cols){
          const a=r*(cols+1)+c,b=a+cols+1;
          idx.push(a,b,a+1,b,b+1,a+1);
        }
      }
    }
    skinnedMesh("Guriya.Dupatta",verts,idx,material,bones,/shoulder|spine|chest|upperarm|arm/,undefined,uvs);
  }
  function addFoot(name,foot,bounds,material,bones,side){
    if(!foot)return;
    const width=bounds.max.x-bounds.min.x;
    const toe=boneBy(bones,side,[/toebase|toe/])[0];
    if(toe){
      const start={p:foot.p.clone().add(new THREE.Vector3(0,-width*.016,width*.025))};
      const end={p:toe.p.clone().add(new THREE.Vector3(0,-width*.016,width*.025))};
      addLimb(name,start,end,width*.043,material,bones,/foot|ankle|toe/,side,.012,false);
      return;
    }
    const geometry=new THREE.SphereGeometry(width*.042,16,10);
    geometry.scale(1.2,.58,1.9);
    geometry.translate(foot.p.x,foot.p.y-width*.04,foot.p.z+width*.10);
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;
    const skinIndex=[],skinWeight=[],pos=geometry.attributes.position,candidates=candidatesFor(bones,/foot|ankle/,side);
    for(let i=0;i<pos.count;i++){
      const p=new THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)),weights=nearestBodyWeights(p)||nearestWeights(p,candidates);
      skinIndex.push(...weights.idx);skinWeight.push(...weights.w);
    }
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(skinIndex,4));
    geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(skinWeight,4));
    geometry.computeVertexNormals();
    mesh.bind(state.garmentSkeleton||state.skeleton,state.root.matrixWorld);
    state.root.add(mesh);state.garments.push(mesh);
  }
  function pickBone(bones,side,prefer,exclude){
    const sideOk=b=>!side||b.name.includes(side)||(side==="left"?isLeftSide(b):!isLeftSide(b));
    for(const pattern of prefer){
      const list=bones.filter(b=>pattern.test(b.name)&&!(exclude&&exclude.test(b.name))&&sideOk(b));
      if(list.length)return list.sort((a,b)=>b.p.y-a.p.y)[0];
    }
    return null;
  }
  /* Torus accessory (belt, bangle, necklace, hair band) skinned to the nearest matching bones. */
  function addRing(name,center,radius,tube,rotation,material,bones,pattern,side,scale){
    if(!center)return null;
    const geometry=new THREE.TorusGeometry(radius,tube,10,28);
    if(rotation)geometry.rotateX(rotation);
    if(scale)geometry.scale(scale[0],scale[1],scale[2]);
    geometry.translate(center.x,center.y,center.z);
    const pos=geometry.attributes.position,candidates=candidatesFor(bones,pattern,side),skinIndex=[],skinWeight=[];
    for(let i=0;i<pos.count;i++){const w=nearestWeights(new THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)),candidates);skinIndex.push(...w.idx);skinWeight.push(...w.w);}
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(skinIndex,4));
    geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(skinWeight,4));
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;
    mesh.bind(state.garmentSkeleton||state.skeleton,state.root.matrixWorld);state.root.add(mesh);state.garments.push(mesh);return mesh;
  }
  /* Head scarf: a slightly enlarged cap over the head bone, weighted to head/neck so it turns with the head. */
  function addHeadScarf(head,bounds,material,bones){
    if(!head)return;
    const w=bounds.max.x-bounds.min.x,r=w*.082;
    const geometry=new THREE.SphereGeometry(r,20,14,0,Math.PI*2,0,Math.PI*.78);
    geometry.scale(1,1.22,1.08);geometry.translate(head.p.x,head.p.y+r*1.65,head.p.z-r*.03);
    const pos=geometry.attributes.position,candidates=candidatesFor(bones,/head|neck/),skinIndex=[],skinWeight=[];
    for(let i=0;i<pos.count;i++){const sw=nearestWeights(new THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)),candidates);skinIndex.push(...sw.idx);skinWeight.push(...sw.w);}
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(skinIndex,4));
    geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(skinWeight,4));
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name="Guriya.Accessory.HeadScarf";mesh.frustumCulled=false;
    mesh.bind(state.garmentSkeleton||state.skeleton,state.root.matrixWorld);state.root.add(mesh);state.garments.push(mesh);
  }

  function attachHeadGeometry(name,geometry,material,headBone){
    if(!headBone||!state.root||!state.skeleton)return null;
    const boneIndex=state.skeleton.bones.indexOf(headBone);if(boneIndex<0)return null;
    const count=geometry.attributes.position.count,indexes=new Uint16Array(count*4),weights=new Float32Array(count*4);
    for(let i=0;i<count;i++){indexes[i*4]=boneIndex;weights[i*4]=1;}
    geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(indexes,4));
    geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(weights,4));geometry.computeVertexNormals();
    const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;
    mesh.bind(state.garmentSkeleton||state.skeleton,state.root.matrixWorld);state.root.add(mesh);state.garments.push(mesh);return mesh;
  }
  function addHair(head,bounds,bones,style){
    if(!head||style==="none")return;
    const width=bounds.max.x-bounds.min.x,r=width*.078,colour=new THREE.MeshStandardMaterial({color:"#34202a",roughness:.68,side:THREE.DoubleSide});
    const cap=new THREE.SphereGeometry(r,24,16,0,Math.PI*2,0,Math.PI*.68);cap.scale(1.05,1.55,1.16);
    cap.translate(head.p.x,head.p.y+r*.45,head.p.z-width*.002);attachHeadGeometry("Guriya.Hair.Cap",cap,colour,head.bone);
    if(style==="bun"){const bun=new THREE.SphereGeometry(r*.64,18,12);bun.translate(head.p.x,head.p.y+r*.8,head.p.z-r*.92);attachHeadGeometry("Guriya.Hair.Bun",bun,colour,head.bone);}
    else if(style==="ponytail"){const a={p:head.p.clone().add(new THREE.Vector3(0,r*.55,-r*.75))},b={p:head.p.clone().add(new THREE.Vector3(0,-r*1.65,-r*1.25))};addLimb("Guriya.Hair.Ponytail",a,b,width*.018,colour,bones,/head|neck/,null,.003,false);}
    else if(style==="open")for(const side of ["left","right"]){const direction=side==="left"?-1:1,a={p:head.p.clone().add(new THREE.Vector3(direction*r*.72,r*.38,-r*.06))},b={p:head.p.clone().add(new THREE.Vector3(direction*r*1.08,-r*1.75,-r*.12))};addLimb("Guriya.Hair."+side+"Lock",a,b,width*.018,colour,bones,/head|neck/,side,.003,false);}
  }
  function addFaceMakeup(head,bounds,preset){
    if(!head||preset==="none")return;
    const width=bounds.max.x-bounds.min.x,cx=head.p.x;
    const eyesY=head.p.y+width*.123,cheeksY=head.p.y+width*.09,lipsY=head.p.y+width*.045;
    const front=head.p.z+width*.085,glam=preset==="glam";
    const make=(colour,opacity)=>new THREE.MeshBasicMaterial({color:colour,transparent:true,opacity,depthTest:false,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
    const soft=(colour,alpha)=>{
      const canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;
      const ctx=canvas.getContext("2d"),rgb=colour.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16));
      const grad=ctx.createRadialGradient(64,64,2,64,64,64);
      grad.addColorStop(0,"rgba("+rgb.join(",")+","+alpha+")");
      grad.addColorStop(.58,"rgba("+rgb.join(",")+","+(alpha*.38)+")");
      grad.addColorStop(1,"rgba("+rgb.join(",")+",0)");
      ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
      return new THREE.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
    };
    const shadow=soft(glam?"#a47b4e":"#c7a98a",glam?.55:.34);
    const liner=make(glam?"#211923":"#49313b",glam?.88:.65);
    const blush=soft(glam?"#c96f7b":"#e6a3aa",glam?.48:.27);
    const lipstick=make(glam?"#8e1530":"#a64e62",glam?.82:.58);
    const highlight=soft("#f6dfc1",glam?.55:.35);
    const circle=(name,x,y,rx,ry,z,material)=>{const g=new THREE.CircleGeometry(1,40);g.scale(rx,ry,1);g.translate(x,y,z);attachHeadGeometry(name,g,material,head.bone);};
    for(const side of [-1,1]){
      const eyeX=cx+side*width*.027;
      circle("Guriya.Makeup.Eyeshadow"+side,eyeX,eyesY+width*.003,width*.02,width*.009,front+width*.004,shadow);
      const pts=[new THREE.Vector3(cx+side*width*.012,eyesY,front+width*.012),new THREE.Vector3(cx+side*width*.027,eyesY+width*.003,front+width*.013),new THREE.Vector3(cx+side*width*.044,eyesY+width*.002,front+width*.012)];
      attachHeadGeometry("Guriya.Makeup.Eyeliner"+side,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,width*.00125,6,false),liner,head.bone);
      circle("Guriya.Makeup.Blush"+side,cx+side*width*.052,cheeksY,width*.018,width*.012,front+width*.012,blush);
      circle("Guriya.Makeup.Highlighter"+side,cx+side*width*.047,cheeksY+width*.015,width*.009,width*.005,front+width*.016,highlight);
    }
    const lip=new THREE.Shape();lip.moveTo(cx-width*.02,lipsY);lip.bezierCurveTo(cx-width*.014,lipsY+width*.004,cx-width*.006,lipsY+width*.004,cx,lipsY+width*.0015);lip.bezierCurveTo(cx+width*.006,lipsY+width*.004,cx+width*.014,lipsY+width*.004,cx+width*.02,lipsY);lip.bezierCurveTo(cx+width*.014,lipsY-width*.004,cx+width*.006,lipsY-width*.005,cx,lipsY-width*.003);lip.bezierCurveTo(cx-width*.006,lipsY-width*.005,cx-width*.014,lipsY-width*.004,cx-width*.02,lipsY);
    const lips=new THREE.ShapeGeometry(lip,28);lips.translate(0,0,front+width*.016);attachHeadGeometry("Guriya.Makeup.Lipstick",lips,lipstick,head.bone);
    circle("Guriya.Makeup.NoseHighlight",cx,cheeksY+width*.035,width*.006,width*.006,front+width*.018,highlight);
  }
  function addBoot(name,knee,foot,width,material,bones,side){
    if(!knee||!foot)return;
    const mid={p:knee.p.clone().lerp(foot.p,.45)};
    addLimb(name,mid,foot,width*.054,material,bones,/knee|calf|leg|foot|ankle/,side);
  }
  /* ---------- procedural fabric textures (canvas) ---------- */
  const textureCache=new Map();
  function fabricTexture(kind,palette,withBorder,variant=""){
    const key=[kind,palette.main,palette.trim,withBorder?1:0,variant].join("|");
    if(textureCache.has(key))return textureCache.get(key);
    const canvas=document.createElement("canvas");canvas.width=canvas.height=512;
    const ctx=canvas.getContext&&canvas.getContext("2d");if(!ctx)return null;
    const main=palette.main,trim=palette.trim,S=512;
    ctx.fillStyle=main;ctx.fillRect(0,0,S,S);
    ctx.strokeStyle=trim;ctx.fillStyle=trim;ctx.lineWidth=3;ctx.globalAlpha=.85;
    const flower=(x,y,r)=>{for(let i=0;i<5;i++){const a=i/5*Math.PI*2;ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.62,0,Math.PI*2);ctx.fill();}ctx.fillStyle=main;ctx.beginPath();ctx.arc(x,y,r*.5,0,Math.PI*2);ctx.fill();ctx.fillStyle=trim;};
    if(kind==="floral"){for(let y=40;y<S;y+=96)for(let x=40+((y/96)%2)*48;x<S;x+=96){flower(x,y,11);ctx.beginPath();ctx.ellipse(x+22,y+14,9,4,.6,0,Math.PI*2);ctx.fill();}}
    else if(kind==="paisley"){for(let y=30;y<S;y+=110)for(let x=30+((y/110|0)%2)*55;x<S;x+=110){ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+40,y+8,x+38,y+62,x+6,y+66);ctx.bezierCurveTo(x+22,y+44,x+8,y+28,x,y);ctx.fill();ctx.save();ctx.globalAlpha=.9;ctx.strokeStyle=main;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+6,y+14);ctx.bezierCurveTo(x+24,y+22,x+22,y+44,x+10,y+50);ctx.stroke();ctx.restore();}}
    else if(kind==="geometric"){ctx.lineWidth=2.5;for(let y=0;y<S;y+=64)for(let x=0;x<S;x+=64){ctx.beginPath();ctx.moveTo(x+32,y+4);ctx.lineTo(x+60,y+32);ctx.lineTo(x+32,y+60);ctx.lineTo(x+4,y+32);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(x+32,y+32,5,0,Math.PI*2);ctx.fill();}}
    else if(kind==="stripes"){for(let x=0;x<S;x+=64){ctx.fillRect(x+26,0,10,S);}ctx.globalAlpha=.4;for(let x=0;x<S;x+=64)ctx.fillRect(x+10,0,3,S);}
    else if(kind==="polka"){for(let y=24;y<S;y+=64)for(let x=24+((y/64|0)%2)*32;x<S;x+=64){ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();}}
    else if(kind==="sparkle"){for(let y=30;y<S;y+=80)for(let x=30+((y/80|0)%2)*40;x<S;x+=80){ctx.beginPath();ctx.moveTo(x,y-11);ctx.lineTo(x+3,y-3);ctx.lineTo(x+11,y);ctx.lineTo(x+3,y+3);ctx.lineTo(x,y+11);ctx.lineTo(x-3,y+3);ctx.lineTo(x-11,y);ctx.lineTo(x-3,y-3);ctx.closePath();ctx.fill();}}
    else if(kind==="royal"){ctx.lineWidth=2.5;for(let y=0;y<S;y+=128)for(let x=0;x<S;x+=128){ctx.beginPath();ctx.arc(x+64,y+64,34,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ctx.beginPath();ctx.moveTo(x+64,y+64);ctx.lineTo(x+64+Math.cos(a)*26,y+64+Math.sin(a)*26);ctx.stroke();}ctx.beginPath();ctx.arc(x+64,y+64,6,0,Math.PI*2);ctx.fill();}}
    ctx.globalAlpha=1;
    if(withBorder){ // embroidered hem band at the bottom of the garment (v=0 is the canvas bottom)
      ctx.fillStyle=trim;ctx.fillRect(0,S-70,S,8);ctx.fillRect(0,S-14,S,6);
      ctx.fillStyle=main;ctx.fillRect(0,S-62,S,48);ctx.fillStyle=trim;
      for(let x=0;x<S;x+=32){ctx.beginPath();ctx.moveTo(x,S-60);ctx.lineTo(x+32,S-60);ctx.lineTo(x+16,S-22);ctx.closePath();ctx.fill();ctx.fillStyle=main;ctx.beginPath();ctx.arc(x+16,S-48,4,0,Math.PI*2);ctx.fill();ctx.fillStyle=trim;}
    }
    if(variant==="bodice"){
      ctx.save();ctx.globalAlpha=.98;ctx.strokeStyle=trim;ctx.fillStyle=trim;ctx.lineCap="round";ctx.lineJoin="round";
      ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(S*.665,S*.075);ctx.quadraticCurveTo(S*.75,S*.235,S*.835,S*.075);ctx.stroke();
      ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(S*.68,S*.082);ctx.quadraticCurveTo(S*.75,S*.218,S*.82,S*.082);ctx.stroke();
      for(let i=0;i<9;i++){const x=S*(.685+i*.01625),y=S*(.095+Math.sin(i/8*Math.PI)*.095);ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+5,y);ctx.lineTo(x,y+7);ctx.lineTo(x-5,y);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.fillStyle=main;ctx.fill();ctx.fillStyle=trim;}
      ctx.restore();
    }
    const texture=new THREE.CanvasTexture(canvas);texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    textureCache.set(key,texture);return texture;
  }
  function fabricMaterial(kind,palette,withBorder,repeatX,repeatY,variant=""){
    const mat=new THREE.MeshStandardMaterial({color:"#ffffff",roughness:variant==="bodice"?.66:.78,side:THREE.DoubleSide});
    const tex=fabricTexture(kind||"plain",palette,withBorder,variant);
    if(tex){const t=tex.clone();t.needsUpdate=true;t.repeat.set(repeatX,repeatY);t.wrapS=t.wrapT=THREE.RepeatWrapping;mat.map=t;}
    else mat.color.set(palette.main);
    return mat;
  }
  const presets={
    bridal:{style:"lehenga",palette:"maroon",pattern:"royal",border:true,dupatta:true,shoes:true,shoeType:"flats",scarf:false,necklace:true,belt:true,bangles:true,earrings:true},
    eidpastel:{style:"sharara",palette:"lavender",pattern:"sparkle",border:true,dupatta:true,shoes:true,shoeType:"flats",scarf:false,necklace:false,belt:false,bangles:true,earrings:true},
    mehndi:{style:"gharara",palette:"emerald",pattern:"paisley",border:true,dupatta:true,shoes:true,shoeType:"flats",scarf:false,necklace:true,belt:false,bangles:true,earrings:true},
    lawn:{style:"shalwar",palette:"teal",pattern:"floral",border:false,dupatta:true,shoes:true,shoeType:"flats",scarf:false,necklace:false,belt:false,bangles:false,earrings:false},
    anarkali:{style:"peshwas",palette:"pearl",pattern:"paisley",border:true,dupatta:true,shoes:true,shoeType:"flats",scarf:false,necklace:true,belt:false,bangles:true,earrings:true},
    modest:{style:"abaya",palette:"blackgold",pattern:"plain",border:true,dupatta:false,shoes:true,shoeType:"flats",scarf:true,necklace:false,belt:true,bangles:false,earrings:false},
    office:{style:"kurti",palette:"olive",pattern:"stripes",border:false,dupatta:false,shoes:true,shoeType:"flats",scarf:false,necklace:false,belt:true,bangles:false,earrings:false},
    evening:{style:"maxi",palette:"aubergine",pattern:"sparkle",border:true,dupatta:false,shoes:true,shoeType:"flats",scarf:false,necklace:true,belt:true,bangles:false,earrings:true},
    street:{style:"hoodie",palette:"mustard",pattern:"plain",border:false,dupatta:false,shoes:true,shoeType:"boots",scarf:false,necklace:false,belt:false,bangles:false,earrings:false},
    winterboots:{style:"jeans",palette:"denim",pattern:"polka",border:false,dupatta:false,shoes:true,shoeType:"boots",scarf:true,necklace:false,belt:true,bangles:false,earrings:false}
  };
  window.applyGuriya3DPreset=name=>{
    const preset=presets[name];if(!preset)return;
    const set=(id,value)=>{const n=$(id);if(n)n.value=value;},check=(id,value)=>{const n=$(id);if(n)n.checked=!!value;};
    set("guriya3DStyle",preset.style);set("guriya3DPalette",preset.palette);set("guriya3DPattern",preset.pattern);set("guriya3DShoeType",preset.shoeType);
    check("guriya3DBorder",preset.border);check("guriya3DDupatta",preset.dupatta);check("guriya3DShoes",preset.shoes);check("guriya3DScarf",preset.scarf);
    check("guriya3DNecklace",preset.necklace);check("guriya3DBelt",preset.belt);check("guriya3DBangles",preset.bangles);check("guriya3DEarrings",preset.earrings);
    window.applyGuriya3DOutfit();
  };
  function createOutfit() {
    if(!state.root||!state.skeleton)return;
    const outfitGeneration=++approvedOutfitGeneration;
    disposeGarments();
    /* Garments are modelled around the CURRENT bone pose, but a glTF's inverse-bind matrices describe its original bind pose
       (often a T-pose while the nodes load in a different pose). So: return to the rest pose captured at load, then give the
       garments their own skeleton whose inverse matrices come from that pose. Animation clips then drive them correctly. */
    if(pose.rest.size){
      state.mixer?.stopAllAction();pose.manual=false;pose.values={};
      document.querySelectorAll("[data-guriya-pose]").forEach(input=>{input.value=0;});
      state.skeleton.bones.forEach(b=>{const r=pose.rest.get(b);if(r)b.quaternion.copy(r.local);});
    }
    state.root.updateMatrixWorld(true);
    state.garmentSkeleton=new THREE.Skeleton(state.skeleton.bones);
    captureBodySurfaceSamples();
    const basewearPartCount=ensurePermanentBasewear();
    const bones=getBonePositions(state.root,state.skeleton),box=new THREE.Box3().setFromObject(state.root);
    const inv=state.root.matrixWorld.clone().invert(),corners=[];
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(new THREE.Vector3(x,y,z).applyMatrix4(inv));
    const bounds=new THREE.Box3().setFromPoints(corners),width=bounds.max.x-bounds.min.x,height=bounds.max.y-bounds.min.y;
    if(width<=0||height<=0)throw new Error("Avatar bounds could not be detected.");
    const requestedStyle=$("guriya3DStyle")?.value;const styleKey=["shalwar","peshwas","lehenga"].includes(requestedStyle)?requestedStyle:"shalwar";const style=styles[styleKey];
    const palette=palettes[$("guriya3DPalette")?.value]||palettes.ruby;
    if(style.asset){void loadApprovedOutfit(styleKey,style,bones,bounds,outfitGeneration);return;}

    const patternKind=$("guriya3DPattern")?.value||"plain",withBorder=!!$("guriya3DBorder")?.checked;
    const clothMat=fabricMaterial(patternKind,palette,withBorder,4,1),limbMat=fabricMaterial(patternKind,palette,false,3,3);
    const trimMat=new THREE.MeshStandardMaterial({color:palette.trim,roughness:.62,metalness:.08,side:THREE.DoubleSide});
    const leftLeg=boneBy(bones,"left",[/upleg|thigh|upperleg/]),rightLeg=boneBy(bones,"right",[/upleg|thigh|upperleg/]);
    const leftKnee=boneBy(bones,"left",[/leg$|lowerleg|calf/]),rightKnee=boneBy(bones,"right",[/leg$|lowerleg|calf/]);
    const leftFoot=boneBy(bones,"left",[/foot|ankle/]),rightFoot=boneBy(bones,"right",[/foot|ankle/]);
    const leftUpperArm=boneBy(bones,"left",[/upperarm|arm$/]),rightUpperArm=boneBy(bones,"right",[/upperarm|arm$/]);
    const leftElbow=boneBy(bones,"left",[/forearm|lowerarm/]),rightElbow=boneBy(bones,"right",[/forearm|lowerarm/]);
    const leftHand=boneBy(bones,"left",[/hand|wrist/]),rightHand=boneBy(bones,"right",[/hand|wrist/]);
    if(!style.basewearOnly){
      const tunicBottom=style.tunic?style.tunic[1]:.69-(style.length||.48)*.72;
      const legsMode=style.legs||"shalwar",sleeves=style.sleeves||"full";
      const bodyMat=fabricMaterial(patternKind,palette,false,1,1,"bodice");
      makeBodySurfaceGarment("Guriya.Outfit.ContinuousBodiceAndSleeves",bodyMat,bounds,{
        region:"upper",topMin:tunicBottom,armMin:.39,sleeves,radialScale:1.045,offset:.0015
      });
      if(style.daman)makeFlaredSkirt("Guriya.Outfit.KameezDaman",bounds,bones,clothMat,style.daman);
      if(style.skirt)makeFlaredSkirt("Guriya.Outfit.FlaredSkirt",bounds,bones,clothMat,style.skirt);
      if(legsMode!=="none"){
        const wide=legsMode==="sharara"?Number(style.wide||1.5):(legsMode==="tight"?(style.legWide||1):Number(style.wide||1.05));
        makeBodySurfaceGarment("Guriya.Outfit.ContinuousLegwear",limbMat,bounds,{
          region:"lower",bottomMin:.035,topMax:.64,radialScale:legsMode==="tight"?1.035:1.12*Math.max(1,wide/1.05),offset:.0018
        });
      }
      if($("guriya3DDupatta")?.checked&&style.dupatta)makeDupatta(bounds,bones,clothMat);
    }
    if($("guriya3DShoes")?.checked){
      const shoeMat=new THREE.MeshStandardMaterial({color:palette.trim,roughness:.54,metalness:.18,side:THREE.DoubleSide}),shoeType=$("guriya3DShoeType")?.value||"flats";
      if(leftFoot.length)addFoot("Guriya.Shoes.Left",leftFoot[0],bounds,shoeMat,bones,"left");
      if(rightFoot.length)addFoot("Guriya.Shoes.Right",rightFoot[0],bounds,shoeMat,bones,"right");
      if(shoeType==="boots"){addBoot("Guriya.Shoes.LeftBoot",leftKnee[0],leftFoot[0],width,shoeMat,bones,"left");addBoot("Guriya.Shoes.RightBoot",rightKnee[0],rightFoot[0],width,shoeMat,bones,"right");}
    }
    /* Accessories: each one is skinned to the nearest bones, so it follows pose sliders and animation clips. */
    const accent=new THREE.MeshStandardMaterial({color:palette.trim,roughness:.35,metalness:.55,side:THREE.DoubleSide});
    const spineBone=pickBone(bones,null,[/spine1|spine_1|spine\.?001|chest/,/spine/]),hipBone=pickBone(bones,null,[/hips|pelvis/]);
    const headBone=pickBone(bones,null,[/^(?!.*(end|top)).*head/,/head/]),neckBone=pickBone(bones,null,[/neck/]);
    if($("guriya3DScarf")?.checked&&headBone)addHeadScarf(headBone,bounds,limbMat,bones);
    addHair(headBone,bounds,bones,$("guriya3DHairStyle")?.value||"open");
    addFaceMakeup(headBone,bounds,$("guriya3DMakeup")?.value||"soft");
    if($("guriya3DNecklace")?.checked&&neckBone)addRing("Guriya.Accessory.Necklace",neckBone.p.clone().add(new THREE.Vector3(0,-width*.012,width*.012)),width*.04,width*.004,Math.PI/2.3,accent,bones,/neck|spine|chest/);
    if($("guriya3DBelt")?.checked){const waist=hipBone&&spineBone?hipBone.p.clone().lerp(spineBone.p,.55):(hipBone?hipBone.p.clone():null);if(waist)addRing("Guriya.Accessory.Belt",waist,width*.092,width*.007,Math.PI/2,trimMat,bones,/hips|spine/,null,[1,1.0,.8]);}
    if($("guriya3DBangles")?.checked){for(const [side,hand] of [["left",leftHand],["right",rightHand]]){if(hand.length){const h=hand[0].p.clone();for(let n=0;n<3;n++)addRing("Guriya.Accessory."+side+"Bangle"+n,h.clone().add(new THREE.Vector3(0,.012*n,0)),width*.026,width*.0035,Math.PI/2,accent,bones,/hand|wrist|forearm|lowerarm/,side);}}}
    if($("guriya3DEarrings")?.checked&&headBone){for(const dx of [-1,1])addRing("Guriya.Accessory.Earring"+(dx<0?"R":"L"),headBone.p.clone().add(new THREE.Vector3(dx*width*.043,-width*.02,0)),width*.009,width*.0025,0,accent,bones,/head|neck/);}
    const boneNames=bones.map(b=>b.name);
    const limbCount=[leftLeg.length,leftKnee.length,leftFoot.length,rightLeg.length,rightKnee.length,rightFoot.length,leftUpperArm.length,leftElbow.length,leftHand.length,rightUpperArm.length,rightElbow.length,rightHand.length].filter(Boolean).length;
    if(style.basewearOnly)setStatus("Guriya tayyar hai. Ab usay apni pasand ke kapray pehnao.","success");
    else if(limbCount<8)setStatus("Yeh suit poora fit nahi hua. Doosra suit chunein.","warning");
    else setStatus("Aap ka naya suit tayyar hai!","success");
    clothMat.needsUpdate=true;
  }
  function resize() {
    const canvas=$("guriya3DCanvas"),host=$("guriya3DStage");if(!canvas||!host||!state.renderer)return;
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    state.renderer.setSize(w,h,false);state.camera.aspect=w/h;state.camera.updateProjectionMatrix();
  }
  function frame() {
    if(!state.panelVisible)return;
    state.raf=requestAnimationFrame(frame);
    const dt=Math.min(state.clock.getDelta(),.05);if(pose.manual)applyPose();else if(state.mixer)state.mixer.update(dt);
    if(state.root){state.root.rotation.y=state.yaw;state.camera.position.set(Math.sin(state.yaw)*state.distance,state.cameraTarget+state.pitch,Math.cos(state.yaw)*state.distance);state.camera.lookAt(0,state.cameraTarget,0);}
    state.renderer?.render(state.scene,state.camera);
  }
  function initRenderer() {
    if(state.renderer)return;
    const canvas=$("guriya3DCanvas");if(!canvas)throw new Error("3D canvas was not found.");
    state.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<=700?1.2:1.5));state.renderer.outputColorSpace=THREE.SRGBColorSpace;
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
    const generation=++state.generation;setStatus("Guriya aa rahi hai…");
    initRenderer();
    const loader=new GLTFLoader();loader.setCrossOrigin("anonymous");
    const gltf=await loader.loadAsync(MODEL_URL);
    if(generation!==state.generation)return;
    state.root=gltf.scene;state.root.updateMatrixWorld(true);
    let skinned=null;state.root.traverse(node=>{if(!skinned&&node.isSkinnedMesh)skinned=node;});
    if(!skinned)throw new Error("The source GLB does not contain a skinned humanoid mesh.");
    state.skeleton=skinned.skeleton;state.root.scale.setScalar(1);
    const box=new THREE.Box3().setFromObject(state.root),size=box.getSize(new THREE.Vector3());
    const center=box.getCenter(new THREE.Vector3());
    const scale=1.72/Math.max(.1,size.y);state.root.scale.setScalar(scale);state.root.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
    state.root.updateMatrixWorld(true);
    state.scene.add(state.root);
    state.camera.position.set(0,state.cameraTarget,state.distance);state.camera.lookAt(0,state.cameraTarget,0);
    state.clips=gltf.animations||[];
    if(state.clips.length){state.mixer=new THREE.AnimationMixer(state.root);const sel=$("guriya3DAnimation");if(sel){sel.replaceChildren();state.clips.forEach((clip,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=clip.name||("Chaal "+(i+1));sel.append(o);});const walkIndex=state.clips.findIndex(c=>/walk/i.test(c.name));sel.value=String(Math.max(0,walkIndex));}}
    state.loaded=true;capturePose();restoreGuriyaHouseLook();createOutfit();saveGuriyaHouseLook();
    setStatus("Guriya tayyar hai! Apne pasand ke kapray chuno.","success");
  }
  /* ---------- Manual pose + rig scan ---------- */
  const pose={values:{},manual:false,rest:new Map(),bones:{}};
  const poseDefs={
    leftArm:{label:"Left arm lift",axis:[0,0,1],side:"left",prefer:[/upperarm|upper_arm/,/^(?!.*(fore|lower|shoulder|clavicle)).*arm/,/shoulder|clavicle/],exclude:/fore|lower|hand|wrist|finger/,lateral:true},
    rightArm:{label:"Right arm lift",axis:[0,0,1],side:"right",prefer:[/upperarm|upper_arm/,/^(?!.*(fore|lower|shoulder|clavicle)).*arm/,/shoulder|clavicle/],exclude:/fore|lower|hand|wrist|finger/,lateral:true},
    leftElbow:{label:"Left elbow bend",axis:[1,0,0],side:"left",prefer:[/forearm|lowerarm|lower_arm/],invert:true},
    rightElbow:{label:"Right elbow bend",axis:[1,0,0],side:"right",prefer:[/forearm|lowerarm|lower_arm/],invert:true},
    leftLeg:{label:"Left leg swing",axis:[1,0,0],side:"left",prefer:[/upleg|thigh|upperleg/],invert:true},
    rightLeg:{label:"Right leg swing",axis:[1,0,0],side:"right",prefer:[/upleg|thigh|upperleg/],invert:true},
    head:{label:"Head turn",axis:[0,1,0],prefer:[/^head$/, /^(?!.*(end|top)).*head/,/neck/]},
    waist:{label:"Waist twist",axis:[0,1,0],prefer:[/spine0?1|spine_0?1|spine\.?001/,/abdomen/,/torso/,/spine02/,/spine/]}
  };
  function capturePose(){
    if(!state.root||!state.skeleton)return;
    state.root.updateMatrixWorld(true);
    const rootQ=new THREE.Quaternion();state.root.getWorldQuaternion(rootQ);const rootInv=rootQ.clone().invert();
    pose.rest.clear();pose.bones={};
    const positions=getBonePositions(state.root,state.skeleton);
    state.skeleton.bones.forEach(b=>{const pw=new THREE.Quaternion();if(b.parent)b.parent.getWorldQuaternion(pw);pose.rest.set(b,{local:b.quaternion.clone(),parentRel:rootInv.clone().multiply(pw)});});
    for(const [key,def] of Object.entries(poseDefs)){
      const found=pickBone(positions,def.side||null,def.prefer,def.exclude);
      pose.bones[key]=found?{bone:found.bone,x:found.p.x}:null;
    }
  }
  function applyPose(){
    if(!state.skeleton)return;
    state.skeleton.bones.forEach(b=>{const r=pose.rest.get(b);if(r)b.quaternion.copy(r.local);});
    for(const [key,def] of Object.entries(poseDefs)){
      const value=Number(pose.values[key])||0,entry=pose.bones[key];if(!value||!entry)continue;
      const r=pose.rest.get(entry.bone);if(!r)continue;
      let degrees=value;
      if(def.lateral)degrees=value*(entry.x>=0?1:-1);   // positive slider always lifts the arm away from the body
      if(def.invert)degrees=-value;                      // positive slider swings/bends forward
      const delta=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...def.axis),degrees*Math.PI/180);
      const parent=r.parentRel;
      entry.bone.quaternion.copy(parent.clone().invert().multiply(delta).multiply(parent).multiply(r.local));
    }
  }
  window.setGuriya3DPose=(key,value)=>{
    if(!state.loaded){setStatus("Load the 3D avatar before using the pose sliders.","warning");return;}
    if(!pose.manual){pose.manual=true;state.mixer?.stopAllAction();}
    pose.values[key]=Number(value)||0;applyPose();
    if(!pose.bones[key])setStatus("This rig is missing the bone mapping for "+poseDefs[key].label+" (use Scan Rig to review the mapping).","warning");
  };
  window.resetGuriya3DPose=()=>{
    pose.values={};pose.manual=true;state.mixer?.stopAllAction();applyPose();
    document.querySelectorAll("[data-guriya-pose]").forEach(input=>{input.value=0;});
    setStatus("Pose reset. Select Play to resume an animation.","success");
  };
  window.scanGuriya3DRig=async()=>{
    if(!state.loaded){await window.loadGuriya3DWardrobe();if(!state.loaded)return;}
    const bones=getBonePositions(state.root,state.skeleton),report=[];
    report.push("Bones: "+bones.length+" · Animation clips: "+state.clips.length+" · Outfit meshes: "+state.garments.length);
    for(const [key,def] of Object.entries(poseDefs)){const e=pose.bones[key];report.push((e?"OK      ":"MISSING ")+def.label.padEnd(18)+(e?" → "+e.bone.name:""));}
    for(const [label,pattern] of [["Hips",/hips|pelvis/],["Feet",/foot|ankle/],["Hands",/hand|wrist/],["Neck",/neck/]]){const found=bones.filter(b=>pattern.test(b.name)).length;report.push((found?"OK      ":"MISSING ")+label.padEnd(18)+" ("+found+" bone"+(found===1?"":"s")+")");}
    report.push("Bone names: "+bones.map(b=>b.name).join(", "));
    const out=$("guriya3DScanReport");if(out){out.textContent=report.join("\n");out.hidden=false;}
    setStatus("Rig scan complete: "+report.filter(l=>l.startsWith("OK")).length+" mappings OK, "+report.filter(l=>l.startsWith("MISSING")).length+" missing.",report.some(l=>l.startsWith("MISSING"))?"warning":"success");
  };
  window.loadGuriya3DWardrobe=()=>{if(state.loaded)return Promise.resolve();if(state.loading)return state.loading;state.loading=loadRig().catch(e=>{console.error("Guriya load failed:",e);setStatus("Guriya abhi nahi aa saki. Dobara koshish karein.","error");}).finally(()=>{state.loading=null;});return state.loading;};
  window.applyGuriya3DOutfit=()=>{try{if(!state.loaded){saveGuriyaHouseLook();return window.loadGuriya3DWardrobe();}createOutfit();saveGuriyaHouseLook();return Promise.resolve();}catch(e){console.error("Guriya outfit failed:",e);setStatus("Yeh libaas abhi nahi lag saka. Doosra suit chunein.","error");return Promise.resolve();}};
  window.playGuriya3DAnimation=()=>{
    if(!state.mixer||!state.clips.length)return;
    const clip=state.clips[Number($("guriya3DAnimation")?.value)||0];if(!clip)return;
    pose.manual=false;pose.values={};document.querySelectorAll("[data-guriya-pose]").forEach(input=>{input.value=0;});
    state.mixer.stopAllAction();state.mixer.clipAction(clip).reset().play();
    setStatus("Guriya "+(clip.name.toLowerCase().includes("run")?"daur rahi hai.":"chal rahi hai."),"success");
  };
  window.setGuriya3DZoom=value=>{state.distance=Math.max(1.8,Math.min(5,Number(value)||3.2));};
  window.setGuriya3DView=view=>{
    const presets={full:{distance:3.2,target:.86,pitch:.05,yaw:0},threequarter:{distance:2.55,target:1.02,pitch:.08,yaw:.48},portrait:{distance:1.95,target:1.42,pitch:.1,yaw:0},face:{distance:.72,target:1.65,pitch:.02,yaw:0},side:{distance:3.2,target:.86,pitch:.05,yaw:Math.PI/2}};
    const preset=presets[view];if(!preset)return;
    state.distance=preset.distance;state.cameraTarget=preset.target;state.pitch=preset.pitch;state.yaw=preset.yaw??0;
    const zoom=document.querySelector('#guriyaRiggedWardrobePanel input[type="range"][oninput*="setGuriya3DZoom"]');
    if(zoom)zoom.value=String(preset.distance);
    document.querySelectorAll('[data-guriya-camera-view]').forEach(button=>{
      const active=button.dataset.guriyaCameraView===view;
      button.setAttribute('aria-pressed',String(active));
    });
  };
  window.setGuriya3DWardrobeVisible=visible=>{
    state.panelVisible=!!visible;
    if(!state.panelVisible){
      if(state.raf)cancelAnimationFrame(state.raf);
      state.raf=0;
      return;
    }
    if(state.renderer){
      resize();
      if(!state.raf)frame();
    }
  };
  document.addEventListener("visibilitychange",()=>{if((document.hidden||!state.panelVisible)&&state.raf){cancelAnimationFrame(state.raf);state.raf=0;}else if(!document.hidden&&state.panelVisible&&state.renderer&&!state.raf)frame();});
  window.addEventListener("beforeunload",()=>{if(state.raf)cancelAnimationFrame(state.raf);state.renderer?.dispose();});

  window.__guriyaHouseState=state;
  const GURIYA_HOUSE_SAVE_KEY="emmo_guriya_house_look_v1";
  function restoreGuriyaHouseLook(){let saved={};try{saved=JSON.parse(localStorage.getItem(GURIYA_HOUSE_SAVE_KEY)||"{}")||{};}catch{}
    const validStyle=["shalwar","peshwas","lehenga"].includes(saved.style);
    const set=(id,v)=>{const n=$(id);if(n&&v!=null)n.value=v;},check=(id,v,d=false)=>{const n=$(id);if(n)n.checked=Boolean(v??d);};
    set("guriya3DStyle",validStyle?saved.style:"shalwar");
    set("guriya3DPalette",validStyle&&palettes[saved.palette]?saved.palette:"teal");
    set("guriya3DPattern",validStyle&&["plain","floral","paisley","geometric","stripes","polka","sparkle","royal"].includes(saved.pattern)?saved.pattern:"floral");
    set("guriya3DHairStyle",["open","ponytail","bun","none"].includes(saved.hair)?saved.hair:"open");
    set("guriya3DMakeup",["none","soft","glam"].includes(saved.makeup)?saved.makeup:"soft");
    check("guriya3DBorder",validStyle?saved.border:false,false);check("guriya3DDupatta",validStyle?saved.dupatta:true,true);check("guriya3DShoes",validStyle?saved.shoes:true,true);check("guriya3DScarf",validStyle?saved.headscarf:false,false);
    check("guriya3DNecklace",saved.necklace,true);check("guriya3DBelt",saved.belt,false);check("guriya3DBangles",saved.bangles,true);check("guriya3DEarrings",saved.earrings,true);updateGuriyaHouseButtons();}
  function saveGuriyaHouseLook(){const get=id=>$(id);try{localStorage.setItem(GURIYA_HOUSE_SAVE_KEY,JSON.stringify({
    style:get("guriya3DStyle")?.value||"basewear",palette:get("guriya3DPalette")?.value||"ruby",pattern:get("guriya3DPattern")?.value||"plain",
    hair:get("guriya3DHairStyle")?.value||"open",makeup:get("guriya3DMakeup")?.value||"soft",border:Boolean(get("guriya3DBorder")?.checked),
    dupatta:Boolean(get("guriya3DDupatta")?.checked),shoes:Boolean(get("guriya3DShoes")?.checked),headscarf:Boolean(get("guriya3DScarf")?.checked),accessories:Boolean(get("guriya3DNecklace")?.checked),necklace:Boolean(get("guriya3DNecklace")?.checked),belt:Boolean(get("guriya3DBelt")?.checked),bangles:Boolean(get("guriya3DBangles")?.checked),earrings:Boolean(get("guriya3DEarrings")?.checked)
  }));}catch{}updateGuriyaHouseButtons();}
  function updateGuriyaHouseButtons(){const value=id=>$(id)?.value,checked=id=>Boolean($(id)?.checked);
    document.querySelectorAll("[data-guriya-outfit]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaOutfit===value("guriya3DStyle"))));
    document.querySelectorAll("[data-guriya-colour]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaColour===value("guriya3DPalette"))));
    document.querySelectorAll("[data-guriya-pattern]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaPattern===value("guriya3DPattern"))));
    document.querySelectorAll("[data-guriya-hair]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaHair===value("guriya3DHairStyle"))));
    document.querySelectorAll("[data-guriya-makeup]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guriyaMakeup===value("guriya3DMakeup"))));
    const extras={dupatta:checked("guriya3DDupatta"),shoes:checked("guriya3DShoes"),headscarf:checked("guriya3DScarf"),accessories:checked("guriya3DNecklace")};
    document.querySelectorAll("[data-guriya-extra]").forEach(b=>b.setAttribute("aria-pressed",String(extras[b.dataset.guriyaExtra])));}
  function refreshGuriyaOutfit(){updateGuriyaHouseButtons();if(state.loaded)window.applyGuriya3DOutfit();else saveGuriyaHouseLook();}
  function renderHouseControls(){
    const groups=Array.from(document.querySelectorAll("#dollTab .guriya-house-group"));
    const byLabel=label=>groups.find(group=>group.getAttribute("aria-label")===label);
    const makeButton=(label,attribute,value,icon="")=>{
      const button=document.createElement("button");button.type="button";button.className="guriya-house-choice";
      button.dataset[attribute]=value;button.innerHTML=(icon?'<span class="guriya-house-icon">'+icon+'</span>':"")+'<span>'+label+'</span>';return button;
    };
    const outfitGroup=byLabel("Kapray");
    if(outfitGroup){
      outfitGroup.hidden=false;const grid=document.createElement("div");grid.className="guriya-house-outfits";
      const featuredOutfits=[["shalwar",styles.shalwar,"🌼"],["peshwas",styles.peshwas,"🌸"],["lehenga",styles.lehenga,"👑"]];
      for(const [id,item,icon] of featuredOutfits)grid.appendChild(makeButton(item.name,"guriyaOutfit",id,icon));
      outfitGroup.appendChild(grid);
      const select=$("guriya3DStyle");if(select){select.replaceChildren(...featuredOutfits.map(([id,item])=>{const option=document.createElement("option");option.value=id;option.textContent=item.name;return option;}));}
    }
    const makeupGroup=byLabel("Makeup");
    if(makeupGroup){
      makeupGroup.hidden=false;const grid=document.createElement("div");grid.className="guriya-house-picks";
      for(const [id,label] of [["soft","Natural"],["glam","Party"],["none","No Makeup"]])grid.appendChild(makeButton(label,"guriyaMakeup",id,"💄"));
      makeupGroup.appendChild(grid);
    }
    const extrasGroup=byLabel("Mazeed cheezen");
    if(extrasGroup){
      extrasGroup.hidden=false;
      const colourTitle=document.createElement("h3");colourTitle.textContent="Kapron ke rang";extrasGroup.appendChild(colourTitle);
      const colours=document.createElement("div");colours.className="guriya-house-colours";
      for(const [id,palette] of Object.entries(palettes)){const button=document.createElement("button");button.type="button";button.className="guriya-house-colour";button.dataset.guriyaColour=id;button.setAttribute("aria-label",id+" colour");button.style.setProperty("--guriya-colour",palette.main);button.innerHTML="<i></i>";colours.appendChild(button);}extrasGroup.appendChild(colours);
      const patternTitle=document.createElement("h3");patternTitle.textContent="Kapron ka design";extrasGroup.appendChild(patternTitle);
      const patterns=document.createElement("div");patterns.className="guriya-house-picks";
      for(const [id,label] of [["plain","Simple"],["floral","Phool"],["paisley","Paisley"],["geometric","Geometric"],["stripes","Lines"],["polka","Dots"],["sparkle","Shimmer"],["royal","Royal"]])patterns.appendChild(makeButton(label,"guriyaPattern",id,"✨"));extrasGroup.appendChild(patterns);
      const hairTitle=document.createElement("h3");hairTitle.textContent="Hair style";extrasGroup.appendChild(hairTitle);
      const hair=document.createElement("div");hair.className="guriya-house-picks";
      for(const [id,label] of [["open","Open Hair"],["ponytail","Ponytail"],["bun","Bun"],["none","No Hair Style"]])hair.appendChild(makeButton(label,"guriyaHair",id,"🎀"));extrasGroup.appendChild(hair);
      const extraTitle=document.createElement("h3");extraTitle.textContent="Mazeed cheezen";extrasGroup.appendChild(extraTitle);
      const extra=document.createElement("div");extra.className="guriya-house-extras";
      for(const [id,label] of [["dupatta","Dupatta"],["shoes","Shoes"],["headscarf","Head Scarf"],["accessories","Jewellery"]])extra.appendChild(makeButton(label,"guriyaExtra",id,"🌸"));extrasGroup.appendChild(extra);
    }
    updateGuriyaHouseButtons();
  }
  window.chooseGuriyaOutfit=style=>{if(!["shalwar","peshwas","lehenga"].includes(style))return;const preset={shalwar:"lawn",peshwas:"anarkali",lehenga:"bridal"}[style];window.applyGuriya3DPreset(preset);};
  window.chooseGuriyaColour=palette=>{if(!palettes[palette])return;$("guriya3DPalette").value=palette;refreshGuriyaOutfit();};
  window.chooseGuriyaPattern=pattern=>{if(!["plain","floral","paisley","geometric","stripes","polka","sparkle","royal"].includes(pattern))return;$("guriya3DPattern").value=pattern;refreshGuriyaOutfit();};
  window.chooseGuriyaHair=style=>{if(!["open","ponytail","bun","none"].includes(style))return;$("guriya3DHairStyle").value=style;refreshGuriyaOutfit();};
  window.chooseGuriyaMakeup=style=>{if(!["soft","glam","none"].includes(style))return;$("guriya3DMakeup").value=style;refreshGuriyaOutfit();};
  window.toggleGuriyaExtra=key=>{const map={dupatta:["guriya3DDupatta"],shoes:["guriya3DShoes"],headscarf:["guriya3DScarf"],accessories:["guriya3DNecklace","guriya3DBelt","guriya3DBangles","guriya3DEarrings"]};for(const id of map[key]||[]){const n=$(id);if(n)n.checked=!n.checked;}refreshGuriyaOutfit();};
  window.playGuriya3DMotion=kind=>{if(kind==="stop"){window.stopGuriya3DMotion();return;}if(!state.loaded){window.loadGuriya3DWardrobe().then(()=>window.playGuriya3DMotion(kind));return;}const i=state.clips.findIndex(c=>new RegExp(kind,"i").test(c.name));if(i<0){setStatus("Yeh chaal abhi nahi hai.","warning");return;}$("guriya3DAnimation").value=String(i);window.playGuriya3DAnimation();};
  window.stopGuriya3DMotion=()=>{if(!state.mixer)return;state.mixer.stopAllAction();state.skeleton?.bones.forEach(b=>{const r=pose.rest.get(b);if(r)b.quaternion.copy(r.local);});state.root?.updateMatrixWorld(true);setStatus("Guriya ruk gayi.","success");};
  document.querySelectorAll("[data-guriya-view]").forEach(button=>button.addEventListener("click",()=>window.setGuriya3DView(button.dataset.guriyaView)));
  document.querySelectorAll("[data-guriya-zoom]").forEach(button=>button.addEventListener("click",()=>window.setGuriya3DZoom(state.distance+(button.dataset.guriyaZoom==="in"?-.45:.45))));
  document.addEventListener("click",event=>{const b=event.target.closest?.("[data-guriya-motion],[data-guriya-outfit],[data-guriya-colour],[data-guriya-pattern],[data-guriya-hair],[data-guriya-makeup],[data-guriya-extra]");if(!b)return;
    if(b.dataset.guriyaOutfit)window.chooseGuriyaOutfit(b.dataset.guriyaOutfit);else if(b.dataset.guriyaColour)window.chooseGuriyaColour(b.dataset.guriyaColour);
    else if(b.dataset.guriyaPattern)window.chooseGuriyaPattern(b.dataset.guriyaPattern);else if(b.dataset.guriyaHair)window.chooseGuriyaHair(b.dataset.guriyaHair);
    else if(b.dataset.guriyaMakeup)window.chooseGuriyaMakeup(b.dataset.guriyaMakeup);else if(b.dataset.guriyaExtra)window.toggleGuriyaExtra(b.dataset.guriyaExtra);
    else if(b.dataset.guriyaMotion)window.playGuriya3DMotion(b.dataset.guriyaMotion);});
  renderHouseControls();
  restoreGuriyaHouseLook();
  const doll=$("dollTab");if(doll){const sync=()=>{const visible=doll.classList.contains("active");window.setGuriya3DWardrobeVisible(visible);if(visible&&!state.loaded&&!state.loading)window.loadGuriya3DWardrobe();};new MutationObserver(sync).observe(doll,{attributes:true,attributeFilter:["class"]});sync();}

})();