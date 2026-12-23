import test from "node:test";
import assert from "node:assert/strict";
import { PaintingLayerStack, PAINT_LAYER_STORAGE_KEY, PAINT_LEGACY_STORAGE_KEY } from "../public/assets/painting-layer-engine.mjs";

function environment() {
  const store = new Map();
  const storage = { getItem:key=>store.has(key)?store.get(key):null, setItem:(key,value)=>store.set(key,String(value)) };
  class FakeImage { set src(value){this._src=value;queueMicrotask(()=>this.onload?.());} get src(){return this._src;} }
  const documentRef = { defaultView:{Image:FakeImage}, createElement(tag) {
    assert.equal(tag,"canvas");
    const canvas={width:0,height:0,state:0,toDataURL:()=> "data:image/png;base64,layer"+canvas.state};
    const context={
      canvas, globalAlpha:1, operations:[],
      clearRect(){canvas.state=0;this.operations.push(["clear"]);},
      fillRect(){this.operations.push(["fill"]);},
      drawImage(source){canvas.state=Number(source?.state)||canvas.state+1;this.operations.push(["draw",canvas.state]);},
      getImageData(){return {data:new Uint8ClampedArray([canvas.state,0,0,255]),width:1,height:1};},
      putImageData(image){canvas.state=image.data[0];this.operations.push(["put",canvas.state]);},
      save(){},restore(){},
    };
    canvas.getContext=()=>context;
    return canvas;
  }};
  return {storage,documentRef,store};
}

test("layer stack adds, selects, renames, duplicates, reorders and protects final layer",()=>{
  const env=environment(),stack=new PaintingLayerStack({width:10,height:10,...env});
  const first=stack.active,second=stack.add("Ink");
  assert.equal(stack.layers.length,2);
  assert.equal(stack.select(first.id),true);
  assert.equal(stack.rename(first.id,"Background art"),true);
  const copy=stack.duplicate(first.id);
  assert.equal(copy.name,"Background art copy");
  assert.equal(stack.layers[1].id,copy.id);
  assert.equal(stack.move(second.id,0),true);
  assert.equal(stack.layers[0].id,second.id);
  assert.equal(stack.remove(first.id),true);
  assert.equal(stack.remove(second.id),true);
  assert.equal(stack.layers.length,1);
  assert.equal(stack.remove(copy.id),false);
});

test("visibility and opacity are independent per layer and composite only visible layers",()=>{
  const env=environment(),stack=new PaintingLayerStack({width:10,height:10,...env});
  const a=stack.active,b=stack.add("Top");
  a.context.canvas.state=11;b.context.canvas.state=22;
  stack.setOpacity(b.id,.35);stack.setVisible(a.id,false);
  const target={calls:[],clearRect(){this.calls=[]},save(){},restore(){},drawImage(canvas){this.calls.push({state:canvas.state,alpha:this.globalAlpha??1})}};
  stack.composite(target);
  assert.equal(target.calls.length,1);
  assert.equal(target.calls[0].state,22);
  assert.equal(b.opacity,.35);
  assert.equal(a.visible,false);
});

test("undo and redo histories are isolated to the selected layer",()=>{
  const env=environment(),stack=new PaintingLayerStack({width:10,height:10,...env});
  const a=stack.active,b=stack.add("Second");
  const beforeA=a.context.getImageData();a.context.canvas.state=7;stack.commit(beforeA,a.id);
  const beforeB=b.context.getImageData();b.context.canvas.state=9;stack.commit(beforeB,b.id);
  assert.equal(stack.undo(b.id),true);
  assert.equal(b.canvas.state,0);
  assert.equal(a.canvas.state,7);
  assert.equal(stack.undo(a.id),true);
  assert.equal(a.canvas.state,0);
  assert.equal(stack.redo(b.id),true);
  assert.equal(b.canvas.state,9);
  assert.equal(a.canvas.state,0);
});

test("layer persistence stores independent image data and restores layer metadata",async()=>{
  const env=environment(),stack=new PaintingLayerStack({width:10,height:10,...env});
  stack.active.canvas.state=3;
  const second=stack.add("Foreground");second.canvas.state=8;stack.setOpacity(second.id,.6);
  assert.equal(stack.persist().ok,true);
  assert.ok(env.store.has(PAINT_LAYER_STORAGE_KEY));
  const restored=new PaintingLayerStack({width:10,height:10,...env});
  const result=await restored.load();
  assert.equal(result.ok,true);
  assert.equal(restored.layers.length,2);
  assert.equal(restored.layers[1].name,"Foreground");
  assert.equal(restored.layers[1].opacity,.6);
  assert.equal(restored.activeId,second.id);
});

test("legacy single-canvas artwork is migrated into the first independent layer",async()=>{
  const env=environment();env.storage.setItem(PAINT_LEGACY_STORAGE_KEY,"data:image/png;base64,legacy");
  const stack=new PaintingLayerStack({width:10,height:10,...env});
  const result=await stack.load();
  assert.equal(result.ok,true);
  assert.equal(result.migrated,true);
  assert.ok(env.store.has(PAINT_LAYER_STORAGE_KEY));
  assert.equal(stack.layers.length,1);
});

test("Painting Studio connects the layer engine, touch controls and offline cache",async()=>{
  const {readFile}=await import("node:fs/promises");
  const [html,studio,worker]=await Promise.all([
    readFile(new URL("../public/index.html",import.meta.url),"utf8"),
    readFile(new URL("../public/assets/painting-studio.js",import.meta.url),"utf8"),
    readFile(new URL("../public/sw.js",import.meta.url),"utf8")
  ]);
  assert.match(html,/<script type="module" src="\/assets\/painting-studio.js"><\/script>/);
  for(const id of ["paintLayersList","paintAddLayer","paintDuplicateLayer","paintLayerCount"])assert.ok(html.includes('id="'+id+'"'));
  assert.match(studio,/import \{ PaintingLayerStack \} from "\.\/painting-layer-engine\.mjs"/);
  for(const action of ["setVisible","setOpacity","duplicate","move","remove","undo","redo","composite","persist"])assert.ok(studio.includes(action));
  assert.ok(worker.includes('"/assets/painting-layer-engine.mjs"'));
});
