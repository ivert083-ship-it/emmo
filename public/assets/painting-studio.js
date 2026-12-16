/* Offline touch-first painting studio. No network calls; drawings stay on-device. */
(() => {
 let canvas,ctx,down=false,last=null,undo=[];
 const $=id=>document.getElementById(id);
 function snapshot(){try{undo.push(ctx.getImageData(0,0,canvas.width,canvas.height));if(undo.length>20)undo.shift();}catch{}}
 function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
 function init(){canvas=$("emmoPaintCanvas");if(!canvas)return;ctx=canvas.getContext("2d",{alpha:false});ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);canvas.addEventListener("pointerdown",e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);snapshot();down=true;last=point(e);ctx.beginPath();ctx.arc(last.x,last.y,Math.max(1,Number($("paintSize")?.value||8)/2),0,Math.PI*2);ctx.fillStyle=$("paintColor")?.value||"#ec4899";ctx.fill();});canvas.addEventListener("pointermove",e=>{if(!down)return;e.preventDefault();const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=Number($("paintSize")?.value||8);ctx.strokeStyle=$("paintEraser")?.dataset.on==="1"?"#ffffff":$("paintColor")?.value||"#ec4899";ctx.stroke();last=p;});const end=()=>{down=false;last=null;};canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("lostpointercapture",end);}
 window.addEventListener("DOMContentLoaded",init);
 window.emmoPaintUndo=()=>{const image=undo.pop();if(image)ctx.putImageData(image,0,0);};
 window.emmoPaintClear=()=>{snapshot();ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);};
 window.emmoPaintEraser=()=>{const b=$("paintEraser");if(!b)return;const on=b.dataset.on!=="1";b.dataset.on=on?"1":"0";b.textContent=on?"🧽 Eraser ON":"🖌️ Brush ON";};
 window.emmoPaintSave=()=>{const a=document.createElement("a");a.download="Emmo-Painting.png";a.href=canvas.toDataURL("image/png");a.click();};
})();