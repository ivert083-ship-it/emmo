/* EMMO Creative Paint Lab — pressure-aware offline drawing engine. */
import { PaintingLayerStack } from "./painting-layer-engine.mjs";
(()=>{
"use strict";
const $=id=>document.getElementById(id),KEY="emmo-pocket-paint-v3",OLD="emmo-pocket-paint-v2",W=1600,H=1000,LIMIT=12;
const TOOLS={brush:"Round Brush",pencil:"Precision Pencil",marker:"Marker",highlighter:"Highlighter",eraser:"Soft Eraser",spray:"Spray Paint",airbrush:"Airbrush",watercolor:"Watercolour",calligraphy:"Calligraphy",bucket:"Paint Bucket",eyedropper:"Colour Picker",line:"Straight Line",rect:"Rectangle",ellipse:"Ellipse",arrow:"Arrow",text:"Text",pointer:"Pointer"};
let canvas,ctx,displayCtx,board,layerStack,tool="brush",drawing=false,panning=false,panOrigin=null,start=null,last=null,before=null,undoStack=[],redoStack=[];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const opts=()=>({color:$("paintColor").value,size:+$("paintSize").value,opacity:+$("paintOpacity").value/100,flow:+$("paintFlow").value/100,smooth:+$("paintSmoothing").value/100,tip:$("paintBrushType").value,filled:$("paintFilled").checked});
const snap=()=>layerStack.snapshot(),restore=data=>{ctx.putImageData(data,0,0);renderComposite()};
function renderComposite(){if(!displayCtx||!layerStack)return;layerStack.composite(displayCtx);}
function renderLayerPanel(){const list=$("paintLayersList");if(!list||!layerStack)return;list.replaceChildren();layerStack.layers.forEach((layer,index)=>{const row=document.createElement("div");row.className="paint-layer-row"+(layer.id===layerStack.activeId?" active":"");row.dataset.layerId=layer.id;const select=document.createElement("button");select.type="button";select.className="paint-layer-name";select.dataset.layerAction="select";select.textContent=layer.name;select.setAttribute("aria-pressed",String(layer.id===layerStack.activeId));const eye=document.createElement("button");eye.type="button";eye.className="paint-layer-eye";eye.dataset.layerAction="visibility";eye.textContent=layer.visible?"◉":"○";eye.setAttribute("aria-label",layer.visible?"Hide layer":"Show layer");const opacity=document.createElement("input");opacity.type="range";opacity.min="0";opacity.max="100";opacity.value=String(Math.round(layer.opacity*100));opacity.dataset.layerAction="opacity";opacity.setAttribute("aria-label",layer.name+" opacity");const up=document.createElement("button");up.type="button";up.dataset.layerAction="up";up.textContent="↑";up.disabled=index===layerStack.layers.length-1;up.setAttribute("aria-label","Move layer up");const down=document.createElement("button");down.type="button";down.dataset.layerAction="down";down.textContent="↓";down.disabled=index===0;down.setAttribute("aria-label","Move layer down");const remove=document.createElement("button");remove.type="button";remove.dataset.layerAction="delete";remove.textContent="×";remove.disabled=layerStack.layers.length===1;remove.setAttribute("aria-label","Delete layer");row.append(select,eye,opacity,up,down,remove);list.append(row);});$("paintLayerCount").textContent=layerStack.layers.length+" layers";buttons();}
function point(e){const r=canvas.getBoundingClientRect(),raw=e.pointerType==="mouse"?0.62:(Number.isFinite(e.pressure)&&e.pressure>0?e.pressure:0.5);return{x:clamp((e.clientX-r.left)*W/r.width,0,W),y:clamp((e.clientY-r.top)*H/r.height,0,H),pressure:clamp(raw,0.12,1),tiltX:Number(e.tiltX)||0,tiltY:Number(e.tiltY)||0,pointerType:e.pointerType||"mouse"}}
function buttons(){const active=layerStack?.active;$("paintUndo").disabled=!(active?.undo.length);$("paintRedo").disabled=!(active?.redo.length)}
function remember(image){layerStack.commit(image);buttons()}
function persist(){const result=layerStack.persist();if(!result.ok)window.showToast?.(result.quota?"Storage full — PNG export se artwork backup kar lein.":"Artwork save nahi ho saka.");}
function finish(previous){remember(previous);renderComposite();persist()}
function selectTool(next){if(!TOOLS[next])return;tool=next;document.querySelectorAll("[data-paint-tool]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.paintTool===next)));$("paintToolLabel").textContent=TOOLS[next];canvas.style.cursor=next==="pointer"?"grab":next==="eyedropper"?"copy":"crosshair"}
function stamp(p,size,o,angle){
 const erase=tool==="eraser",marker=tool==="marker",highlight=tool==="highlighter";
 ctx.save();
 ctx.globalCompositeOperation=erase?"destination-out":"source-over";
 ctx.globalAlpha=erase?1:tool==="watercolor"?o.opacity*o.flow*0.16:marker?o.opacity*o.flow*0.58:highlight?o.opacity*o.flow*0.30:o.opacity*o.flow;
 const r=Math.max(0.6,size/2),tip=o.tip||"round";
 if(!erase&&(tip==="soft"||tool==="airbrush")){
  const grad=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  grad.addColorStop(0,o.color);grad.addColorStop(0.48,o.color);grad.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=grad;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
 }else if(!erase&&(tip==="calligraphy"||tool==="calligraphy")){
  ctx.translate(p.x,p.y);ctx.rotate(angle+Math.PI/4);ctx.fillStyle=o.color;
  ctx.beginPath();ctx.ellipse(0,0,r*1.35,Math.max(1,r*0.2),0,0,Math.PI*2);ctx.fill();
 }else if(!erase&&(tip==="chisel"||marker||highlight)){
  // Marker/highlighter use a real flat nib, not a round stamp.
  const heading=Number.isFinite(angle)?angle:0,wide=highlight?Math.max(2,r*0.78):Math.max(1.5,r*0.62);
  const length=highlight?Math.max(3,r*5.2):Math.max(3,r*3.1);
  ctx.translate(p.x,p.y);ctx.rotate(heading);ctx.fillStyle=o.color;
  ctx.fillRect(-length/2,-wide/2,length,wide);
 }else if(!erase&&tip==="square"){
  ctx.translate(p.x,p.y);ctx.rotate(angle||0);ctx.fillStyle=o.color;ctx.fillRect(-r,-r,r*2,r*2);
 }else{
  ctx.fillStyle=erase?"#000":o.color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function spray(p,o,soft){const count=soft?Math.max(22,o.size):Math.max(16,o.size*1.6);ctx.save();ctx.fillStyle=o.color;ctx.globalAlpha=o.opacity*o.flow*(soft?0.18:0.75);for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,d=Math.sqrt(Math.random())*o.size*(soft?1.1:1.35),s=soft?1+Math.random()*2:1.4+Math.random()*1.3;ctx.fillRect(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,s,s)}ctx.restore()}
function segment(a,b,o){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),steps=Math.max(1,Math.ceil(d/Math.max(1.4,Math.min(o.size*0.17,7)))),angle=Math.atan2(dy,dx)+(Math.hypot(b.tiltX||0,b.tiltY||0)>2?Math.atan2(b.tiltY,b.tiltX)*0.35:0);for(let i=0;i<=steps;i++){const t=i/steps,p={x:a.x+dx*t,y:a.y+dy*t,pressure:a.pressure+((b.pressure||a.pressure)-a.pressure)*t},width=o.size*(0.32+p.pressure*0.68);if(tool==="spray")spray(p,o,false);else if(tool==="airbrush")spray(p,o,true);else if(tool==="watercolor"){stamp({x:p.x-1.4,y:p.y+1.2},width*1.35,o,angle);stamp(p,width*1.65,o,angle)}else stamp(p,tool==="pencil"?Math.max(1,width*0.34):tool==="highlighter"?width*2.8:tool==="marker"?width*1.55:tool==="calligraphy"?width*1.4:width,o,angle)}}
function shape(a,b,o){ctx.save();ctx.globalAlpha=o.opacity*o.flow;ctx.strokeStyle=o.color;ctx.fillStyle=o.color;ctx.lineWidth=o.size;ctx.lineCap="round";ctx.beginPath();if(tool==="line"||tool==="arrow"){const angle=Math.atan2(b.y-a.y,b.x-a.x);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();if(tool==="arrow"){const h=Math.max(12,o.size*3);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-Math.cos(angle-0.48)*h,b.y-Math.sin(angle-0.48)*h);ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-Math.cos(angle+0.48)*h,b.y-Math.sin(angle+0.48)*h);ctx.stroke()}}else if(tool==="rect"){ctx.rect(a.x,a.y,b.x-a.x,b.y-a.y);o.filled?ctx.fill():ctx.stroke()}else{ctx.ellipse((a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.abs(b.x-a.x)/2),Math.max(1,Math.abs(b.y-a.y)/2),0,0,Math.PI*2);o.filled?ctx.fill():ctx.stroke()}ctx.restore()}
function preview(p,constrain=false){
 restore(before);
 if(constrain&&start){
  let dx=p.x-start.x,dy=p.y-start.y;
  if(tool==="line"||tool==="arrow"){
   const length=Math.hypot(dx,dy),angle=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4);
   p={...p,x:start.x+Math.cos(angle)*length,y:start.y+Math.sin(angle)*length};
  }else if(tool==="rect"||tool==="ellipse"){
   const side=Math.max(Math.abs(dx),Math.abs(dy));
   p={...p,x:start.x+Math.sign(dx||1)*side,y:start.y+Math.sign(dy||1)*side};
  }
 }
 shape(start,p,opts());renderComposite();
}
function rgb(hex){return[0,2,4].map(i=>parseInt(hex.replace("#","").slice(i,i+2),16))}
function flood(p,o){const x=clamp(Math.floor(p.x),0,W-1),y=clamp(Math.floor(p.y),0,H-1),im=ctx.getImageData(0,0,W,H),px=im.data,k=(y*W+x)*4,target=[px[k],px[k+1],px[k+2],px[k+3]],fill=rgb(o.color),alpha=Math.round(o.opacity*255);if(target[0]===fill[0]&&target[1]===fill[1]&&target[2]===fill[2]&&target[3]===alpha)return false;const total=W*H,seen=new Uint8Array(total),q=new Uint32Array(total);let read=0,write=0,first=y*W+x;q[write++]=first;seen[first]=1;const match=n=>{const i=n*4;if(target[3]<16)return px[i+3]<16;return px[i+3]>=16&&Math.abs(px[i]-target[0])<=34&&Math.abs(px[i+1]-target[1])<=34&&Math.abs(px[i+2]-target[2])<=34};while(read<write){const n=q[read++];if(!match(n))continue;const i=n*4;px[i]=fill[0];px[i+1]=fill[1];px[i+2]=fill[2];px[i+3]=alpha;const cx=n%W,cy=Math.floor(n/W),ns=[];if(cx)ns.push(n-1);if(cx<W-1)ns.push(n+1);if(cy)ns.push(n-W);if(cy<H-1)ns.push(n+W);for(const v of ns)if(!seen[v]){seen[v]=1;if(match(v))q[write++]=v}}ctx.putImageData(im,0,0);return write>0}
function picker(p){const d=ctx.getImageData(clamp(Math.floor(p.x),0,W-1),clamp(Math.floor(p.y),0,H-1),1,1).data;$("paintColor").value=d[3]<10?"#ffffff":"#"+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,"0")).join("");$("paintToolLabel").textContent="Picked "+$("paintColor").value.toUpperCase()}
function addText(p){const txt=window.prompt("Canvas par kya likhna hai?");if(!txt)return;const prev=snap(),o=opts();ctx.save();ctx.globalAlpha=o.opacity;ctx.fillStyle=o.color;ctx.textBaseline="top";ctx.font="700 "+$("paintFontSize").value+"px "+$("paintFontFamily").value;ctx.fillText(txt.slice(0,160),p.x,p.y,W-p.x-24);ctx.restore();finish(prev)}
function begin(e){if(tool==="pointer"){e.preventDefault();panning=true;canvas.setPointerCapture?.(e.pointerId);panOrigin={x:e.clientX,y:e.clientY,left:board.scrollLeft,top:board.scrollTop};canvas.style.cursor="grabbing";return}e.preventDefault();const p=point(e);if(tool==="eyedropper"){picker(p);return}if(tool==="text"){addText(p);return}if(tool==="bucket"){const prev=snap();if(flood(p,opts()))finish(prev);return}canvas.setPointerCapture?.(e.pointerId);drawing=true;start=last=p;before=snap();if(!["line","rect","ellipse","arrow"].includes(tool))segment(p,p,opts());renderComposite()}
function move(e){if(panning&&panOrigin){e.preventDefault();board.scrollLeft=panOrigin.left-(e.clientX-panOrigin.x);board.scrollTop=panOrigin.top-(e.clientY-panOrigin.y);return}if(!drawing)return;e.preventDefault();const p=point(e),o=opts(),mix=o.smooth*0.82,s={x:last.x*mix+p.x*(1-mix),y:last.y*mix+p.y*(1-mix),pressure:p.pressure,tiltX:p.tiltX,tiltY:p.tiltY};if(["line","rect","ellipse","arrow"].includes(tool))preview(s,e.shiftKey);else segment(last,s,o);renderComposite();last=s}
function end(e){if(panning){panning=false;panOrigin=null;canvas.style.cursor="grab";return}if(!drawing)return;if(["line","rect","ellipse","arrow"].includes(tool))preview(e?point(e):last,!!e?.shiftKey);else if(e){const p=point(e);if(Math.hypot(p.x-last.x,p.y-last.y)>0.5)segment(last,p,opts())}drawing=false;finish(before);renderComposite();before=start=last=null}
function zoom(v){const z=clamp(+v||100,50,160);canvas.style.width=z+"%";canvas.style.height="auto";$("paintZoomValue").textContent=z+"%";if(board&&z<=100){board.scrollLeft=0;board.scrollTop=0}}
function exportPng(){const output=document.createElement("canvas");output.width=W;output.height=H;const c=output.getContext("2d");if(!$("paintTransparentExport").checked){c.fillStyle="#fff";c.fillRect(0,0,W,H)}c.drawImage(canvas,0,0);output.toBlob(blob=>{if(!blob){window.showToast?.("PNG export nahi ho saki.");return}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Emmo-Painting-"+Date.now()+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);window.showToast?.("PNG artwork save ho gayi 🎨")},"image/png")}
function importImage(e){const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith("image/")||file.size>12*1024*1024){window.showToast?.("12 MB se chhoti valid image select karo.");e.target.value="";return}const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const prev=snap();ctx.clearRect(0,0,W,H);const k=Math.min(W/img.width,H/img.height),w=img.width*k,h=img.height*k;ctx.drawImage(img,(W-w)/2,(H-h)/2,w,h);URL.revokeObjectURL(url);finish(prev)};img.onerror=()=>{URL.revokeObjectURL(url);window.showToast?.("Image open nahi ho saki.")};img.src=url;e.target.value=""}
function clear(){const prev=snap();ctx.clearRect(0,0,W,H);finish(prev)}
function undo(){if(!layerStack.undo())return;renderComposite();persist();buttons()}
function redo(){if(!layerStack.redo())return;renderComposite();persist();buttons()}
async function load(){const result=await layerStack.load();ctx=layerStack.activeContext;renderComposite();renderLayerPanel();if(!result.ok)window.showToast?.("Saved artwork load nahi ho saki; new canvas ready hai.");else if(result.migrated)window.showToast?.("Purani painting ko layers format mein upgrade kar diya.");}
async function init(){canvas=$("emmoPaintCanvas");board=$("emmoPaintBoard");if(!canvas||!board)return;board.style.overflow="auto";board.style.maxWidth="100%";canvas.style.touchAction="none";displayCtx=canvas.getContext("2d",{alpha:true,desynchronized:true});if(!displayCtx)return;canvas.width=W;canvas.height=H;canvas.tabIndex=0;layerStack=new PaintingLayerStack({width:W,height:H,maxHistory:LIMIT});ctx=layerStack.activeContext;await load();canvas.addEventListener("pointerdown",begin);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",()=>end(null));canvas.addEventListener("lostpointercapture",()=>{if(drawing||panning)end(null)});document.querySelectorAll("[data-paint-tool]").forEach(b=>b.addEventListener("click",()=>selectTool(b.dataset.paintTool)));document.querySelectorAll("[data-paint-color]").forEach(b=>b.addEventListener("click",()=>{$("paintColor").value=b.dataset.paintColor;document.querySelectorAll("[data-paint-color]").forEach(x=>x.classList.toggle("active",x===b))}));$("paintUndo").addEventListener("click",undo);$("paintRedo").addEventListener("click",redo);$("paintAddLayer").addEventListener("click",()=>{layerStack.add();ctx=layerStack.activeContext;renderComposite();renderLayerPanel();persist()});$("paintDuplicateLayer").addEventListener("click",()=>{layerStack.duplicate();ctx=layerStack.activeContext;renderComposite();renderLayerPanel();persist()});$("paintLayersList").addEventListener("click",e=>{const action=e.target.closest("[data-layer-action]");if(!action)return;const row=action.closest("[data-layer-id]"),id=row?.dataset.layerId;if(!id||action.dataset.layerAction==="opacity")return;switch(action.dataset.layerAction){case "select":layerStack.select(id);ctx=layerStack.activeContext;break;case "visibility":layerStack.setVisible(id,!layerStack.layers.find(x=>x.id===id).visible);break;case "up":layerStack.move(id,layerStack.layers.findIndex(x=>x.id===id)+1);break;case "down":layerStack.move(id,layerStack.layers.findIndex(x=>x.id===id)-1);break;case "delete":layerStack.remove(id);ctx=layerStack.activeContext;break;}renderComposite();renderLayerPanel();persist()});$("paintLayersList").addEventListener("input",e=>{if(e.target.dataset.layerAction!=="opacity")return;const id=e.target.closest("[data-layer-id]")?.dataset.layerId;layerStack.setOpacity(id,+e.target.value/100);renderComposite()});$("paintLayersList").addEventListener("change",e=>{if(e.target.dataset.layerAction==="opacity")persist()});$("paintClear").addEventListener("click",clear);$("paintSave").addEventListener("click",exportPng);$("paintImport").addEventListener("change",importImage);$("paintText").addEventListener("click",()=>addText({x:W/2-140,y:H/2-30}));[["paintSize","paintSizeValue"," px"],["paintOpacity","paintOpacityValue","%"],["paintFlow","paintFlowValue","%"],["paintSmoothing","paintSmoothingValue","%"]].forEach(([id,out,suffix])=>$(id).addEventListener("input",e=>$(out).textContent=e.target.value+suffix));$("paintZoom").addEventListener("input",e=>zoom(e.target.value));$("paintGrid").addEventListener("change",e=>$("emmoPaintBoard").classList.toggle("show-grid",e.target.checked));$("paintResetView").addEventListener("click",()=>{$("paintZoom").value="100";zoom(100)});canvas.addEventListener("keydown",e=>{
 const tag=e.target?.tagName?.toLowerCase();
 if(tag==="input"||tag==="select"||tag==="textarea")return;
 const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(mod){
  if(key==="z"){e.preventDefault();e.shiftKey?redo():undo();return}
  if(key==="y"){e.preventDefault();redo();return}
  if(key==="s"){e.preventDefault();exportPng();return}
 }
 if(key==="["||key==="]"){e.preventDefault();const input=$("paintSize");input.value=clamp(+input.value+(key==="]"?2:-2),1,120);$("paintSizeValue").textContent=input.value+" px";return}
 const shortcuts={b:"brush",p:"pencil",m:"marker",h:"highlighter",e:"eraser",a:"airbrush",w:"watercolor",c:"calligraphy",l:"line",r:"rect",o:"ellipse",v:"pointer"};
 if(shortcuts[key]&&!mod&&!e.altKey){e.preventDefault();selectTool(shortcuts[key])}
 if(key==="escape"){drawing=false;panning=false;before=start=last=panOrigin=null;canvas.style.cursor="crosshair"}
});zoom(100);selectTool("brush");buttons();window.emmoPaintSetColor=v=>{if(/^#[0-9a-f]{6}$/i.test(v))$("paintColor").value=v};window.emmoPaintSave=exportPng;canvas.dataset.ready="true";window.dispatchEvent(new Event("emmo:painting-studio-ready"))}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();