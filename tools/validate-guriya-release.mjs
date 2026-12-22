#!/usr/bin/env node
/* Guriya wardrobe structural release audit; no visual-fit claim is made. */
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(await readFile(resolve(root, "public/assets/guriya/wardrobe/manifest.json"), "utf8"));
const errors = [], warnings = [];
const report = { localRiggedModels: [], referenceModels: [], wearableSlots: 0, fittedWearables: 0 };
function parseGlb(b, label) {
  if (b.length < 20 || b.toString("ascii",0,4) !== "glTF") throw Error(label + ": invalid GLB header");
  if (b.readUInt32LE(4) !== 2 || b.readUInt32LE(8) !== b.length) throw Error(label + ": invalid GLB version/length");
  const n=b.readUInt32LE(12); if (b.readUInt32LE(16)!==0x4e4f534a || 20+n>b.length) throw Error(label + ": invalid JSON chunk");
  return JSON.parse(b.toString("utf8",20,20+n).trim());
}
for (const item of manifest.models || []) {
  try {
    const relative=item.file.startsWith("/") ? item.file.slice(1) : item.file;
    const path=resolve(root,"public",relative);
    const bytes=await readFile(path), gltf=parseGlb(bytes,item.id);
    const skins=(gltf.skins||[]).length, animations=(gltf.animations||[]).length;
    if(bytes.length>4*1024*1024) errors.push(item.id+": exceeds 4 MiB budget");
    if(item.sizeBytes && bytes.length!==item.sizeBytes) errors.push(item.id+": manifest byte count mismatch");
    if(!skins) errors.push(item.id+": no skin found");
    if(!animations) errors.push(item.id+": no embedded animations");
    report.localRiggedModels.push({id:item.id,bytes:bytes.length,skins,animations});
  } catch(e) { errors.push(e.message); }
}
const pipeline=manifest.wardrobePipeline||{};
const preview = pipeline.riggedPreviewCandidate;
if (preview) {
  try {
    const relative=preview.file.startsWith("/")?preview.file.slice(1):preview.file;
    const path=resolve(root,"public",relative);
    const bytes=await readFile(path), gltf=parseGlb(bytes,preview.id);
    const joints=(gltf.skins||[]).reduce((sum,skin)=>sum+(skin.joints||[]).length,0);
    const clips=(gltf.animations||[]).map(clip=>(clip.name||"").toLowerCase());
    if(bytes.length!==preview.sizeBytes) errors.push(preview.id+": byte count differs from manifest");
    if(!gltf.skins?.length || joints!==preview.joints) errors.push(preview.id+": preview rig joint count differs from manifest");
    if(!clips.some(name=>name.includes("walk")) || !clips.some(name=>name.includes("run"))) errors.push(preview.id+": preview is missing Walk/Run clips");
    if(preview.license!=="CC0-1.0") warnings.push(preview.id+": publisher licence needs review");
    if(preview.humanReview!=="required-before-verified-release") errors.push(preview.id+": human review release gate is missing");
    report.previewCandidate={id:preview.id,bytes:bytes.length,joints,animations:clips,status:preview.status,license:preview.license};
  } catch(e) { errors.push(e.message); }
} else {
  warnings.push("No rigged preview candidate is catalogued.");
}

for(const ref of pipeline.referenceAssets||[]) {
  if(!(ref.sourceUrl||"").startsWith("https://") || !(ref.previewGlbUrl||"").startsWith("https://")) errors.push(ref.id+": source URLs must use HTTPS");
  if(ref.license!=="CC0-1.0") warnings.push(ref.id+": license needs review");
  if(ref.rigged!==false || ref.animated!==false) errors.push(ref.id+": static reference incorrectly labelled rigged/animated");
  if(ref.runtimeStatus!=="external-lazy-preview-only") errors.push(ref.id+": reference must remain external/lazy");
  report.referenceModels.push(ref.id);
}
for(const slot of pipeline.wearableSlots||[]) {
  report.wearableSlots++;
  if(slot.file && slot.status==="verified-release") report.fittedWearables++;
  if(slot.status==="verified-release" && (!slot.file || !slot.license || !slot.skinned || !(slot.verifiedAnimations||[]).length)) errors.push(slot.id+": release status lacks evidence");
}
if(pipeline.canonicalAvatar?.status!=="verified") warnings.push("Canonical Guriya body/rig is not verified; fitted Pakistani garment release remains blocked.");
if(!report.localRiggedModels.length) errors.push("No local rigged demo GLBs found.");
if(!report.referenceModels.length) warnings.push("No external reference models catalogued.");
const summary={status:errors.length?"FAIL":warnings.length?"PASS_WITH_BLOCKERS":"PASS",structuralChecks:"GLB header, byte budget, skin, animation, manifest and reference metadata",visualDeformationQA:"NOT_PERFORMED",canonicalGuriyaRig:pipeline.canonicalAvatar?.status||"unknown",...report,warnings,errors};
console.log(JSON.stringify(summary,null,2));
if(errors.length) process.exitCode=1;
