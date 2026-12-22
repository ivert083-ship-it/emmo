/* Headless QA for the procedural 3D wardrobe on a REAL rigged GLB (no browser needed).
   Setup:   npm i --no-save three@0.170.0
   Run:     node tools/qa/headless-wardrobe-qa.mjs path/to/rigged.glb [path/to/guriya-3d-wardrobe.js]
   Reports: load result, every outfit style fitting, rig bone mapping (Scan rig), world bounding boxes, and how well
            garment vertices follow the body when bones are posed. It does NOT replace visual QA on a phone. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "three";
const here = path.dirname(fileURLToPath(import.meta.url));
const GLB = process.argv[2];
const WARDROBE = process.argv[3] || path.resolve(here, "../reference/guriya-3d-wardrobe.reference.js");
if (!GLB) { console.error("usage: node headless-wardrobe-qa.mjs model.glb [wardrobe.js]"); process.exit(1); }
const els = {};
const mk = id => els[id] || (els[id] = { id, value: "", checked: false, textContent: "", dataset: {}, hidden: true, replaceChildren() {}, appendChild() {}, append() {}, addEventListener() {}, clientWidth: 400, clientHeight: 500, style: {} });
const ctx = () => new Proxy({}, { get: (t, k) => (k === "fillStyle" || k === "strokeStyle" ? "" : () => {}), set: () => true });
globalThis.document = { getElementById: mk, addEventListener() {}, querySelectorAll: () => [], createElement: () => ({ width: 0, height: 0, getContext: ctx }) };
// Three.js GLTFLoader uses browser globals when a GLB contains embedded textures.
// The headless wardrobe QA measures geometry only, so use a tiny texture placeholder.
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
globalThis.window = globalThis; globalThis.ResizeObserver = class { observe() {} };
globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {}; globalThis.addEventListener = () => {};
let gltf = null;
class GLTFLoader { setCrossOrigin() {} async loadAsync() {
  const { GLTFLoader: G } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const buf = fs.readFileSync(GLB), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new G().parse(ab, "", g => { gltf = g; res(g); }, rej)); } }
class FakeRenderer { constructor() { this.outputColorSpace = ""; } setPixelRatio() {} setSize() {} render() {} dispose() {} }
globalThis.__THREE = { ...T, WebGLRenderer: FakeRenderer }; globalThis.__GL = GLTFLoader;
let src = fs.readFileSync(WARDROBE, "utf8").replace(/^import \* as THREE from .*$/m, "").replace(/^import \{ GLTFLoader \} from .*$/m, "");
const tmp = path.join(here, `.wardrobe-under-test-${process.pid}.mjs`);
process.on("exit", () => { try { fs.rmSync(tmp, { force: true }); } catch {} });
fs.writeFileSync(tmp, ["const THREE=globalThis.__THREE;const GLTFLoader=globalThis.__GL;", src].join("\n"));
await import(tmp);
await window.loadGuriya3DWardrobe();
const status = () => els.guriya3DWardrobeStatus;
console.log("LOAD:", status().dataset.state, "|", status().textContent.slice(0, 120));
if (status().dataset.state === "error") process.exit(2);
const styles = ["basewear", "shalwar", "peshwas", "gharara", "sharara", "lehenga", "maxi", "skirtblouse", "jeans", "hoodie", "nightwear", "abaya", "kurti", "winter"];
let failures = 0;
for (const st of styles) {
  mk("guriya3DStyle").value = st; mk("guriya3DPalette").value = "ruby"; mk("guriya3DPattern").value = "floral"; mk("guriya3DBorder").checked = true;
  for (const c of ["guriya3DDupatta", "guriya3DShoes", "guriya3DScarf", "guriya3DNecklace", "guriya3DBelt", "guriya3DBangles", "guriya3DEarrings"]) mk(c).checked = true;
  window.applyGuriya3DOutfit();
  if (status().dataset.state !== "success") failures++;
  if (st === "basewear") {
    let permanentBasewearParts = 0, permanentBasewearTriangles = 0, remainingOriginalTriangles = 0;
    gltf?.scene?.traverse(node => {
      if (!node.isSkinnedMesh) return;
      if (node.name === "Guriya.PermanentFullCoverageBasewear") {
        permanentBasewearParts++;
        permanentBasewearTriangles += (node.geometry.index?.count || 0) / 3;
      } else if (!node.name.startsWith("Guriya.")) {
        remainingOriginalTriangles += (node.geometry.index?.count || 0) / 3;
      }
    });
    const isGrab3D = /woman-base-character-rigged/i.test(path.basename(GLB));
    if (isGrab3D && (permanentBasewearParts < 1 || permanentBasewearTriangles < 1000)) {
      failures++;
      console.error("Grab3D basewear split did not create a substantial permanent skin-weighted full-coverage mesh.");
    }
    if (!isGrab3D && permanentBasewearParts !== 0) {
      failures++;
      console.error("A non-Grab3D technical rig received an unsupported basewear split.");
    }
    console.log("BASEWEAR:", isGrab3D
      ? `${permanentBasewearParts} Grab3D body-face layer(s), ${permanentBasewearTriangles} underlayer triangles, ${remainingOriginalTriangles} uncovered source triangles`
      : "original baked technical outfit retained");
  }
  console.log(st.padEnd(12), status().dataset.state, status().textContent.slice(0, 120));
}
await window.scanGuriya3DRig();
console.log(els.guriya3DScanReport.textContent.split("\n").filter(l => !l.startsWith("Bone names")).join("\n"));
// ---- deformation QA ----
mk("guriya3DStyle").value = "shalwar"; window.applyGuriya3DOutfit();
const scene = gltf.scene, skinned = []; scene.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
const bodyMeshes = skinned.filter(m => !m.name.startsWith("Guriya")), garments = skinned.filter(m => m.name.startsWith("Guriya.Outfit") || m.name.startsWith("Guriya.Legwear"));
const posOf = (m, i) => { const v = new T.Vector3(); m.getVertexPosition(i, v); return v.applyMatrix4(m.matrixWorld); };
function snapshot() { scene.updateMatrixWorld(true); skinned.forEach(m => m.skeleton.update()); const out = new Map();
  for (const m of [...bodyMeshes, ...garments]) { const a = []; for (let i = 0; i < m.geometry.attributes.position.count; i++) a.push(posOf(m, i)); out.set(m, a); } return out; }
window.resetGuriya3DPose(); const rest = snapshot();
const box = arrs => { const b = new T.Box3(); arrs.flat().forEach(v => b.expandByPoint(v)); return b; };
const fmt = b => `x[${b.min.x.toFixed(2)},${b.max.x.toFixed(2)}] y[${b.min.y.toFixed(2)},${b.max.y.toFixed(2)}] z[${b.min.z.toFixed(2)},${b.max.z.toFixed(2)}]`;
console.log("\nREST BOUNDS (metres, scene space)\nbody    ", fmt(box(bodyMeshes.map(m => rest.get(m)))));
for (const g of garments.slice(0, 4)) console.log(g.name.padEnd(30), fmt(box([rest.get(g)])));
function follow(label, key, value) {
  window.resetGuriya3DPose(); window.setGuriya3DPose(key, value); const posed = snapshot();
  const ref = bodyMeshes.flatMap(m => rest.get(m)), refP = bodyMeshes.flatMap(m => posed.get(m)), errs = [];
  for (const g of garments) { const r = rest.get(g), p = posed.get(g);
    for (let i = 0; i < r.length; i += 3) { let bi = -1, bd = 1e9;
      for (let j = 0; j < ref.length; j += 4) { const d = r[i].distanceToSquared(ref[j]); if (d < bd) { bd = d; bi = j; } }
      if (Math.sqrt(bd) > 0.06) continue; const db = refP[bi].clone().sub(ref[bi]); if (db.length() < 0.01) continue;
      errs.push(p[i].clone().sub(r[i]).sub(db).length()); } }
  if (!errs.length) {
    console.log(label.padEnd(16), "INCONCLUSIVE - no comparable body vertices moved.");
    return;
  }
  errs.sort((a, b) => a - b);
  const ok = errs.filter(e => e < 0.05).length;
  console.log(label.padEnd(16), "pts:", errs.length, "median err", errs[errs.length >> 1].toFixed(3), "m  within 5cm:", (100 * ok / errs.length).toFixed(0) + "%");
}
console.log("\nFOLLOW-THE-BODY CHECK (noisy near joints; confirm visually)");
follow("left arm 90", "leftArm", 90); follow("right leg 40", "rightLeg", 40); follow("left elbow 90", "leftElbow", 90); follow("waist twist 30", "waist", 30); follow("head turn 40", "head", 40);
process.exit(failures ? 3 : 0);
