/* EMMO Painting Studio — independent transparent layer engine. */
export const PAINT_LAYER_STORAGE_KEY = "emmo-paint-layers-v1";
export const PAINT_LEGACY_STORAGE_KEY = "emmo-pocket-paint-v3";
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const makeId = () => "layer-" + Math.random().toString(36).slice(2, 10);

export class PaintingLayerStack {
  constructor({ width = 1600, height = 1000, storage = globalThis.localStorage, documentRef = globalThis.document, maxHistory = 12 } = {}) {
    if (!documentRef?.createElement) throw new Error("Painting layers require a browser canvas document.");
    this.width = width; this.height = height; this.storage = storage; this.document = documentRef;
    this.maxHistory = maxHistory; this.layers = []; this.activeId = null; this.revision = 0;
    this.add("Background");
  }
  createLayer(name = "Layer") {
    const canvas = this.document.createElement("canvas"); canvas.width = this.width; canvas.height = this.height;
    const context = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
    if (!context) throw new Error("2D canvas context unavailable.");
    return { id: makeId(), name: String(name).trim().slice(0, 48) || "Layer", visible: true, opacity: 1, canvas, context, undo: [], redo: [] };
  }
  get active() { return this.layers.find(layer => layer.id === this.activeId) || this.layers[this.layers.length - 1] || null; }
  get activeContext() { return this.active?.context || null; }
  add(name) { const layer = this.createLayer(name || ("Layer " + (this.layers.length + 1))); this.layers.push(layer); this.activeId = layer.id; this.revision++; return layer; }
  select(id) { if (!this.layers.some(layer => layer.id === id)) return false; this.activeId = id; return true; }
  rename(id, name) { const layer = this.layers.find(x => x.id === id); if (!layer) return false; layer.name = String(name).trim().slice(0,48) || layer.name; this.revision++; return true; }
  remove(id) { if (this.layers.length <= 1) return false; const index = this.layers.findIndex(x => x.id === id); if (index < 0) return false; this.layers.splice(index,1); if (this.activeId === id) this.activeId = this.layers[Math.min(index,this.layers.length-1)].id; this.revision++; return true; }
  duplicate(id = this.activeId) { const source = this.layers.find(x => x.id === id); if (!source) return null; const copy = this.createLayer(source.name + " copy"); copy.visible = source.visible; copy.opacity = source.opacity; copy.context.drawImage(source.canvas,0,0); const at=this.layers.indexOf(source); this.layers.splice(at+1,0,copy); this.activeId=copy.id; this.revision++; return copy; }
  move(id, toIndex) { const from=this.layers.findIndex(x=>x.id===id); if(from<0)return false; const target=clamp(Math.trunc(toIndex),0,this.layers.length-1); if(from===target)return true; const [layer]=this.layers.splice(from,1); this.layers.splice(target,0,layer); this.revision++; return true; }
  setVisible(id, visible) { const layer=this.layers.find(x=>x.id===id); if(!layer)return false; layer.visible=!!visible; this.revision++; return true; }
  setOpacity(id, opacity) { const layer=this.layers.find(x=>x.id===id); if(!layer)return false; layer.opacity=clamp(Number(opacity)||0,0,1); this.revision++; return true; }
  snapshot(id=this.activeId) { const layer=this.layers.find(x=>x.id===id); if(!layer)return null; return layer.context.getImageData(0,0,this.width,this.height); }
  commit(before, id=this.activeId) { const layer=this.layers.find(x=>x.id===id); if(!layer||!before)return; layer.undo.push(before); if(layer.undo.length>this.maxHistory)layer.undo.shift(); layer.redo.length=0; this.revision++; }
  undo(id=this.activeId) { const layer=this.layers.find(x=>x.id===id); if(!layer||!layer.undo.length)return false; layer.redo.push(layer.context.getImageData(0,0,this.width,this.height)); layer.context.putImageData(layer.undo.pop(),0,0); this.revision++; return true; }
  redo(id=this.activeId) { const layer=this.layers.find(x=>x.id===id); if(!layer||!layer.redo.length)return false; layer.undo.push(layer.context.getImageData(0,0,this.width,this.height)); if(layer.undo.length>this.maxHistory)layer.undo.shift(); layer.context.putImageData(layer.redo.pop(),0,0); this.revision++; return true; }
  composite(targetContext, { background = null } = {}) { targetContext.clearRect(0,0,this.width,this.height); if(background){targetContext.save();targetContext.fillStyle=background;targetContext.fillRect(0,0,this.width,this.height);targetContext.restore();} for(const layer of this.layers){if(!layer.visible||layer.opacity<=0)continue;targetContext.save();targetContext.globalAlpha=layer.opacity;targetContext.drawImage(layer.canvas,0,0);targetContext.restore();} }
  serialize() { return { version:1, width:this.width, height:this.height, activeId:this.activeId, layers:this.layers.map(layer=>({id:layer.id,name:layer.name,visible:layer.visible,opacity:layer.opacity,image:layer.canvas.toDataURL("image/png")})) }; }
  persist() { try { const data=JSON.stringify(this.serialize()); this.storage?.setItem(PAINT_LAYER_STORAGE_KEY,data); return {ok:true}; } catch(error) { return {ok:false,error,quota:error?.name==="QuotaExceededError"}; } }
  async restoreImage(layer, source) { const image=new this.document.defaultView.Image(); await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error("Saved painting layer could not be decoded."));image.src=source;}); layer.context.clearRect(0,0,this.width,this.height); layer.context.drawImage(image,0,0,this.width,this.height); }
  async load() {
    let raw; try { raw=this.storage?.getItem(PAINT_LAYER_STORAGE_KEY); } catch(error) { return {ok:false,error}; }
    if(raw){try{const data=JSON.parse(raw);if(data.version!==1||!Array.isArray(data.layers)||!data.layers.length)throw new Error("Unsupported painting layer save.");const restored=[];for(const item of data.layers){const layer=this.createLayer(item.name);layer.id=item.id||layer.id;layer.visible=item.visible!==false;layer.opacity=clamp(Number(item.opacity??1),0,1);await this.restoreImage(layer,item.image);restored.push(layer);}this.layers=restored;this.activeId=restored.some(x=>x.id===data.activeId)?data.activeId:restored[restored.length-1].id;return {ok:true,migrated:false};}catch(error){return {ok:false,error};}}
    let legacy;try{legacy=this.storage?.getItem(PAINT_LEGACY_STORAGE_KEY)||this.storage?.getItem("emmo-pocket-paint-v2");}catch(error){return {ok:false,error};}
    if(legacy){try{await this.restoreImage(this.active,legacy);this.persist();return {ok:true,migrated:true};}catch(error){return {ok:false,error};}}
    return {ok:true,migrated:false,empty:true};
  }
}
