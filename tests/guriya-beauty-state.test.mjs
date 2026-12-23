import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
function loadBridge(){
 const listeners=new Map(),store=new Map();
 const window={addEventListener(t,f){const s=listeners.get(t)||new Set();s.add(f);listeners.set(t,s);},removeEventListener(t,f){listeners.get(t)?.delete(f);},dispatchEvent(e){for(const f of listeners.get(e.type)||[])f(e);},localStorage:{getItem(k){return store.has(k)?store.get(k):null;},setItem(k,v){store.set(k,String(v));}},};
 window.CustomEvent=class{constructor(type,init={}){this.type=type;this.detail=init.detail;}};
 vm.runInNewContext(fs.readFileSync("public/assets/guriya/beauty-state.js","utf8"),{window,localStorage:window.localStorage,CustomEvent:window.CustomEvent,console,JSON,Date});return window;
}
test("persists selected model identity and original URL",()=>{const w=loadBridge();assert.equal(w.EMMO_GURIYA_BEAUTY.setModel({id:"riggedFormal",src:"/assets/guriya/wardrobe/formal.glb",title:"Formal"}),true);const m=JSON.parse(JSON.stringify(w.EMMO_GURIYA_BEAUTY.getModel()));assert.equal(m.id,"riggedFormal");assert.equal(m.src,"/assets/guriya/wardrobe/formal.glb");});
test("persists full makeup state",()=>{const w=loadBridge();const s={lipstick:"bridal-red",eyeLook:"smoky-kajal",blush:"peach-glow",nosePin:"gold-stud",skin:"honey-almond"};assert.equal(w.EMMO_GURIYA_BEAUTY.setMakeup(s),true);assert.deepEqual(JSON.parse(JSON.stringify(w.EMMO_GURIYA_BEAUTY.getMakeup().state)),s);});
test("rejects invalid model and safely handles corrupt storage",()=>{const w=loadBridge();assert.equal(w.EMMO_GURIYA_BEAUTY.setModel({src:"/x.glb"}),false);w.localStorage.setItem(w.EMMO_GURIYA_BEAUTY.makeupKey,"broken");assert.deepEqual(JSON.parse(JSON.stringify(w.EMMO_GURIYA_BEAUTY.getMakeup())),{});});