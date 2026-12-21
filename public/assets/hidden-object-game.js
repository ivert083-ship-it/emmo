/* Emmo's Hidden Treasures — illustrated scenes, adaptive difficulty and mobile-first touch play. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const canvas = $("hiddenObjectCanvas");
  const board = $("hiddenObjectBoard");
  const ctx = canvas?.getContext("2d", { alpha: false });
  if (!canvas || !board || !ctx) return;

  const scenes = [
    {name:"Rang Mahal Bedroom",kind:"bedroom",wall:"#ead4c8",floor:"#9d705f",accent:"#b45d68",targets:[["Chabi","🗝️"],["Chai cup","☕"],["Sitara","⭐"],["Joota","👞"],["Gulab","🌹"],["Kanghi","🪮"],["Itar","🧴"],["Payal","🔔"]]},
    {name:"Lahore Sunday Bazaar",kind:"bazaar",wall:"#f0d8a8",floor:"#9a6543",accent:"#c65c42",targets:[["Aam","🥭"],["Patang","🪁"],["Dhol","🥁"],["Topi","🧢"],["Gajra","🌼"],["Churi","💍"],["Jalebi","🥨"],["Pankha","🪭"]]},
    {name:"Gulabi Rooftop Garden",kind:"garden",wall:"#d9e8d0",floor:"#8ca77a",accent:"#c77b91",targets:[["Titli","🦋"],["Seb","🍎"],["Moti","⚪"],["Pani can","🚿"],["Chaand","🌙"],["Guitar","🎸"],["Matka","🏺"],["Parinda","🐦"]]},
    {name:"Purani Kitaabon ki Dukaan",kind:"library",wall:"#dfc8a7",floor:"#785944",accent:"#9a754e",targets:[["Chashma","👓"],["Feather","🪶"],["Clock","🕰️"],["Key","🔑"],["Mug","☕"],["Book","📕"],["Stamp","📮"],["Candle","🕯️"]]},
    {name:"Shaam ka Mehfil Courtyard",kind:"courtyard",wall:"#d9c8e4",floor:"#866b87",accent:"#b98b55",targets:[["Sitara","⭐"],["Dholki","🥁"],["Diya","🪔"],["Phool","🌺"],["Kangan","💫"],["Chaand","🌙"],["Jhumka","📿"],["Tikka","💎"]]},
    {name:"Eid Celebration Lounge",kind:"eid",wall:"#f0d7d2",floor:"#a87a68",accent:"#b78a45",targets:[["Lantern","🏮"],["Mithai","🍬"],["Eidi","💌"],["Cushion","🛋️"],["Chand","🌙"],["Ribbon","🎀"],["Tasbeeh","📿"],["Khussa","🥿"]]},
    {name:"Beach Picnic",kind:"beach",wall:"#bfe2e8",floor:"#d8bd8a",accent:"#3d9eaa",targets:[["Shell","🐚"],["Ball","🏐"],["Juice","🧃"],["Kite","🪁"],["Sunglasses","🕶️"],["Starfish","⭐"],["Crab","🦀"],["Sandcastle","🏰"]]},
    {name:"Little Bakery",kind:"bakery",wall:"#f4d8bd",floor:"#bd8e69",accent:"#c76b58",targets:[["Cupcake","🧁"],["Whisk","🥣"],["Donut","🍩"],["Rolling Pin","🪵"],["Cherry","🍒"],["Cookie","🍪"],["Teapot","🫖"],["Macaron","🍡"]]},
    {name:"Magic Library",kind:"magic",wall:"#c9c4e6",floor:"#63577f",accent:"#8e75b8",targets:[["Magic Book","📘"],["Crystal","🔮"],["Owl","🦉"],["Potion","🧪"],["Key","🗝️"],["Moon","🌙"],["Wand","🪄"],["Scroll","📜"]]},
    {name:"Spring Flower Park",kind:"park",wall:"#d8ebd3",floor:"#8fb58b",accent:"#df8fa2",targets:[["Tulip","🌷"],["Butterfly","🦋"],["Watering Can","🚿"],["Nest","🪺"],["Strawberry","🍓"],["Rainbow","🌈"],["Bee","🐝"],["Ladybug","🐞"]]}
  ];
  const clutter = ["🌸","🌼","🌻","🍃","🌿","🪴","🧺","🪟","🪔","🧸","📚","🧿","🪭","🍊","🍉","🎀","💎","🪷","🕯️","🎐","🍋","🌷","🐦","🪺","🪵","🥐","🍓","🥛","🍰","🍫","🍞","🫖","🪄","🧙","📜","🪶","🦋","🧪","⭐","🌙","🧵","🪡","🧶","🪙","🧴","🧼","🪞","🧦","👒","🧢","🥿","👠","🧤","🧣","🧳","🔔","🪕","🎻","🎺","🥁","🪘","🎨","🖼️","🧩","🪁","🧃","🍬","🍪","🍩","🥭","🍎","🥕","🫐","🥥","🪸","🐚","🐠","🦀","🐞","🐝","🌈","☀️","☁️","⏳","🗝️","🔑","📕","📗","📘","📙"];
  const modes = {
    easy:{label:"Easy",targets:6,decoys:28,size:34,seconds:0,hints:5,missLimit:0},
    normal:{label:"Normal",targets:8,decoys:48,size:30,seconds:360,hints:3,missLimit:0},
    hard:{label:"Hard",targets:8,decoys:76,size:26,seconds:240,hints:2,missLimit:0},
    expert:{label:"Expert",targets:8,decoys:108,size:23,seconds:180,hints:1,missLimit:5}
  };
  const BEST_KEY="emmo_hidden_best_v2";
  const PROGRESS_KEY="emmo_hidden_progress_v2";
  const MODE_KEY="emmo_hidden_mode_v2";
  const ROUND_KEY="emmo_hidden_round_v2";
  const read=(key,fallback)=>{try{const v=localStorage.getItem(key);return v===null?fallback:v;}catch(_){return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,String(value));}catch(_){}};
  let savedRound=null;try{savedRound=JSON.parse(read(ROUND_KEY,"null"));}catch(_){}
  let level=Math.max(0,Math.min(scenes.length-1,Number(savedRound?.level ?? read(PROGRESS_KEY,"0"))||0));
  let modeName=read(MODE_KEY,"hard");
  if(!modes[modeName])modeName="hard";
  let mode=modes[modeName],found=new Set(),objects=[],running=false,complete=false;
  let score=0,best=Number(read(BEST_KEY,"0"))||0,misses=0,streak=0,hints=mode.hints;
  let remaining=mode.seconds,deadline=0,timer=null,hintObject=null,hintTimer=null;
  let cw=0,ch=0,dpr=1,zoom=1,expanded=false,pendingRound=false;

  function roundRect(x,y,w,h,r,fill,stroke){
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
    else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);}
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  }
  function resizeCanvas(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    dpr=Math.min(window.devicePixelRatio||1,2);
    const width=Math.round(rect.width*dpr),height=Math.round(rect.height*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const oldW=cw,oldH=ch;
    ctx.setTransform(dpr,0,0,dpr,0,0);cw=rect.width;ch=rect.height;
    if(pendingRound){pendingRound=false;buildRound();return;}
    if(oldW&&oldH&&objects.length){
      const sx=cw/oldW,sy=ch/oldH;
      objects.forEach(o=>{o.x*=sx;o.y*=sy;o.size=(o.baseSize||mode.size)*zoom;});
    }
    draw();
  }
  function drawWindow(x,y,w,h){
    const glass=ctx.createLinearGradient(x,y,x+w,y+h);glass.addColorStop(0,"#c9e8ee");glass.addColorStop(1,"#729eae");
    roundRect(x-7,y-7,w+14,h+14,9,"#754e3e");
    roundRect(x,y,w,h,5,glass,"#f7e8cf");
    ctx.strokeStyle="#f7e8cf";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h);ctx.moveTo(x,y+h*.52);ctx.lineTo(x+w,y+h*.52);ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,.25)";ctx.beginPath();ctx.moveTo(x+8,y+10);ctx.lineTo(x+w*.42,y+10);ctx.lineTo(x+w*.22,y+h*.42);ctx.lineTo(x+8,y+h*.42);ctx.closePath();ctx.fill();
  }
  function drawPlant(x,y,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    roundRect(-22,-2,44,28,7,"#a95643","#743b36");
    for(let i=0;i<7;i++){const a=(-Math.PI*.9)+(i/6)*Math.PI*.8;ctx.strokeStyle="#47764e";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(a)*22,-35,Math.cos(a)*32,-54-Math.sin(i)*9);ctx.stroke();ctx.fillStyle=["#6d9a64","#8db16e","#547d58"][i%3];ctx.beginPath();ctx.ellipse(Math.cos(a)*32,-54-Math.sin(i)*9,8,17,a,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  function drawBooks(x,y,count=5){
    const colors=["#8b3d45","#d0a04e","#3f6970","#73538a","#b86c45"];
    for(let i=0;i<count;i++){const h=25+(i%3)*8;roundRect(x+i*19,y-h,16,h,2,colors[i%colors.length],"rgba(45,25,20,.35)");ctx.fillStyle="rgba(255,255,255,.3)";ctx.fillRect(x+i*19+3,y-h+4,2,h-8);}
  }
  function drawLamp(x,y){
    ctx.strokeStyle="#77563d";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-62);ctx.stroke();
    ctx.fillStyle="#e8c47a";ctx.beginPath();ctx.moveTo(x-28,y-62);ctx.lineTo(x+28,y-62);ctx.lineTo(x+18,y-91);ctx.lineTo(x-18,y-91);ctx.closePath();ctx.fill();
    const glow=ctx.createRadialGradient(x,y-76,3,x,y-76,55);glow.addColorStop(0,"rgba(255,224,142,.38)");glow.addColorStop(1,"rgba(255,224,142,0)");ctx.fillStyle=glow;ctx.fillRect(x-58,y-135,116,116);
  }
  function drawBackground(){
    const s=scenes[level],wall=ctx.createLinearGradient(0,0,0,ch*.72);wall.addColorStop(0,s.wall);wall.addColorStop(1,"#f3dfc8");ctx.fillStyle=wall;ctx.fillRect(0,0,cw,ch);
    ctx.globalAlpha=.13;ctx.strokeStyle=s.accent;ctx.lineWidth=1;
    for(let y=18;y<ch*.68;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cw,y);ctx.stroke();}
    for(let x=18;x<cw;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,ch*.68);ctx.stroke();}
    ctx.globalAlpha=1;
    ctx.fillStyle="#805a47";ctx.fillRect(0,ch*.69,cw,ch*.31);
    const floor=ctx.createLinearGradient(0,ch*.69,0,ch);floor.addColorStop(0,s.floor);floor.addColorStop(1,"#4b342c");ctx.fillStyle=floor;ctx.fillRect(0,ch*.69,cw,ch*.31);
    ctx.strokeStyle="rgba(255,230,198,.18)";ctx.lineWidth=2;
    for(let y=ch*.73;y<ch;y+=ch*.08){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cw,y+4);ctx.stroke();}
    for(let x=0;x<cw;x+=cw*.12){ctx.beginPath();ctx.moveTo(x,ch*.69);ctx.lineTo(x-cw*.05,ch);ctx.stroke();}
    ctx.fillStyle="#f4e2cb";ctx.fillRect(0,ch*.66,cw,8);
    drawWindow(cw*.08,ch*.11,cw*.22,ch*.35);
    ctx.fillStyle=s.accent;ctx.globalAlpha=.85;roundRect(cw*.055,ch*.08,cw*.27,ch*.4,12,null,s.accent);ctx.globalAlpha=1;
    ctx.fillStyle=s.accent;ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(cw*.05,ch*.08);ctx.quadraticCurveTo(cw*.12,ch*.52,cw*.07,ch*.62);ctx.quadraticCurveTo(cw*.14,ch*.52,cw*.15,ch*.08);ctx.fill();ctx.beginPath();ctx.moveTo(cw*.3,ch*.08);ctx.quadraticCurveTo(cw*.23,ch*.52,cw*.28,ch*.62);ctx.quadraticCurveTo(cw*.35,ch*.52,cw*.35,ch*.08);ctx.fill();ctx.globalAlpha=1;
    // Framed wall art and patterned wall trim.
    for(let i=0;i<3;i++){const x=cw*(.43+i*.17),y=ch*.1;roundRect(x,y,cw*.12,ch*.2,6,"#8b6149");roundRect(x+5,y+5,cw*.12-10,ch*.2-10,3,"#f2dcb8");ctx.strokeStyle=s.accent;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+cw*.06,y+ch*.1,Math.min(cw,ch)*.035,0,Math.PI*2);ctx.stroke();}
    // Back wall shelves with miniature decor.
    for(let row=0;row<2;row++){const y=ch*(.42+row*.13);roundRect(cw*.42,y,cw*.52,7,3,"#6e4936");for(let i=0;i<8;i++){const x=cw*(.44+i*.061);ctx.fillStyle=["#a34d56","#d3a65b","#447a76","#775c9c"][i%4];roundRect(x,y-22-(i%3)*4,13,22+(i%3)*4,2,ctx.fillStyle);}}
    drawBooks(cw*.45,ch*.42,6);drawBooks(cw*.7,ch*.55,5);drawPlant(cw*.93,ch*.65,.75);drawLamp(cw*.38,ch*.67);
    // Main furniture changes per room family.
    if(["bedroom","eid"].includes(s.kind)){
      roundRect(cw*.13,ch*.51,cw*.39,ch*.22,18,"#875b49","#5c3b32");roundRect(cw*.16,ch*.47,cw*.33,ch*.15,16,"#f5e7d9");roundRect(cw*.17,ch*.5,cw*.1,ch*.09,10,"#c78c91");roundRect(cw*.34,ch*.5,cw*.1,ch*.09,10,"#e5c8aa");
    }else if(["bazaar","bakery"].includes(s.kind)){
      roundRect(cw*.13,ch*.52,cw*.68,ch*.16,14,"#8a5738","#5a3b2c");roundRect(cw*.1,ch*.47,cw*.74,ch*.07,10,"#d8a35e");for(let i=0;i<7;i++){ctx.fillStyle=["#bb5445","#e6c16e","#6e9770"][i%3];ctx.beginPath();ctx.arc(cw*(.18+i*.09),ch*.49,Math.min(cw,ch)*.025,0,Math.PI*2);ctx.fill();}
    }else if(["library","magic"].includes(s.kind)){
      roundRect(cw*.12,ch*.35,cw*.22,ch*.38,8,"#79533e");roundRect(cw*.145,ch*.39,cw*.19,ch*.025,3,"#d3a45b");roundRect(cw*.145,ch*.51,cw*.19,ch*.025,3,"#d3a45b");roundRect(cw*.145,ch*.63,cw*.19,ch*.025,3,"#d3a45b");drawBooks(cw*.16,ch*.39,7);drawBooks(cw*.16,ch*.51,7);drawBooks(cw*.16,ch*.63,7);
    }else if(["garden","park","beach"].includes(s.kind)){
      drawPlant(cw*.17,ch*.68,1.2);drawPlant(cw*.82,ch*.7,1.1);ctx.fillStyle="#6c9b68";for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(cw*(.45+i*.035),ch*(.52+(i%2)*.08),Math.min(cw,ch)*.035,0,Math.PI*2);ctx.fill();}
    }else{
      roundRect(cw*.15,ch*.5,cw*.7,ch*.18,18,"#80553f");roundRect(cw*.18,ch*.47,cw*.64,ch*.12,12,"#d7b18a");
    }
    // Foreground rug with fine woven borders.
    ctx.save();ctx.translate(cw*.52,ch*.82);ctx.scale(cw*.36,ch*.11);ctx.fillStyle="rgba(47,28,29,.38)";ctx.beginPath();ctx.ellipse(0,0,1,1,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=s.accent;ctx.beginPath();ctx.ellipse(0,0,.94,.88,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#f4dca8";ctx.lineWidth=.035;ctx.beginPath();ctx.ellipse(0,0,.84,.76,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(-.7+i*.12,-.35);ctx.lineTo(-.7+i*.12,.35);ctx.stroke();}ctx.restore();
    // Warm light and edge vignette.
    const glow=ctx.createRadialGradient(cw*.5,ch*.35,20,cw*.5,ch*.4,Math.max(cw,ch)*.8);glow.addColorStop(0,"rgba(255,245,220,.12)");glow.addColorStop(1,"rgba(25,17,28,.24)");ctx.fillStyle=glow;ctx.fillRect(0,0,cw,ch);
  }
  function randomPosition(occupied){
    for(let tries=0;tries<180;tries++){const x=cw*(.035+Math.random()*.93),y=ch*(.09+Math.random()*.83);if(occupied.every(p=>Math.hypot((p.x-x)/cw,(p.y-y)/ch)>.045))return{x,y};}
    return{x:cw*(.05+Math.random()*.9),y:ch*(.12+Math.random()*.78)};
  }
  function buildRound(){
    found=new Set();complete=false;misses=0;streak=0;hints=mode.hints;remaining=mode.seconds;hintObject=null;score=0;
    if(!cw||!ch){objects=[];pendingRound=true;render();return;}
    if(restoreRound()){pendingRound=false;draw();render();return;}
    const s=scenes[level],targets=s.targets.slice(0,mode.targets),occupied=[];
    objects=targets.map(([name,emoji],i)=>{const p=randomPosition(occupied);occupied.push(p);const baseSize=mode.size+Math.random()*4;return{id:"t"+i,name,emoji,target:true,x:p.x,y:p.y,baseSize,size:baseSize*zoom,rotation:(Math.random()-.5)*.35,alpha:.84+Math.random()*.16};});
    for(let i=0;i<mode.decoys;i++){const p=randomPosition(occupied);occupied.push(p);const emoji=clutter[Math.floor(Math.random()*clutter.length)];const baseSize=mode.size*(.72+Math.random()*.65);objects.push({id:"d"+i,emoji,target:false,x:p.x,y:p.y,baseSize,size:baseSize*zoom,rotation:(Math.random()-.5)*.9,alpha:.62+Math.random()*.38});}
    objects.sort((a,b)=>a.y-b.y);draw();render();saveState();
  }
  function drawObject(o){
    ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rotation);ctx.globalAlpha=o.alpha;
    ctx.font=""+o.size+"px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.shadowColor="rgba(20,12,18,.38)";ctx.shadowBlur=Math.max(2,o.size*.16);ctx.shadowOffsetY=Math.max(1,o.size*.09);
    ctx.fillText(o.emoji,0,0);
    ctx.shadowColor="transparent";ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    if(hintObject===o.id){ctx.beginPath();ctx.arc(0,0,o.size*.78,0,Math.PI*2);ctx.strokeStyle="#ffe07b";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="rgba(255,219,111,.14)";ctx.fill();}
    ctx.restore();
  }
  function draw(){
    if(!cw||!ch)return;drawBackground();
    objects.forEach(o=>{if(!o.target||!found.has(o.name))drawObject(o);});
    // Top vignette keeps the scene polished without hiding searchable detail.
    const shade=ctx.createLinearGradient(0,0,0,ch);shade.addColorStop(0,"rgba(20,15,24,.04)");shade.addColorStop(1,"rgba(20,15,24,.10)");ctx.fillStyle=shade;ctx.fillRect(0,0,cw,ch);
  }
  function timeText(seconds){const n=Math.max(0,seconds);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
  function updateHUD(){
    const s=scenes[level];if($("hiddenLevelLabel"))$("hiddenLevelLabel").textContent="Scene "+(level+1)+" / "+scenes.length+" · "+s.name;
    if($("hiddenFoundCount"))$("hiddenFoundCount").textContent=found.size+" / "+Math.min(mode.targets,s.targets.length)+" found";
    if($("hiddenTimer"))$("hiddenTimer").textContent=mode.seconds?timeText(remaining):timeText(elapsedSeconds());
    if($("hiddenMistakes"))$("hiddenMistakes").textContent="Misses "+misses;
    if($("hiddenStreak"))$("hiddenStreak").textContent="Streak "+streak;
    if($("hiddenHintsLeft"))$("hiddenHintsLeft").textContent="Hints "+hints;
    if($("hiddenScore"))$("hiddenScore").textContent="Score "+score;
    if($("hiddenProgressBar"))$("hiddenProgressBar").style.width=(found.size/Math.min(mode.targets,s.targets.length)*100)+"%";
    if($("hiddenBest"))$("hiddenBest").textContent="Best "+best;
  }
  let startedAt=0,pausedMs=0;
  function elapsedSeconds(){return startedAt?Math.floor((Date.now()-startedAt-pausedMs)/1000):0;}
  function renderTargets(){
    const host=$("hiddenTargetList");if(!host)return;host.replaceChildren();
    scenes[level].targets.slice(0,mode.targets).forEach(([name,emoji])=>{
      const item=document.createElement("div");item.className="hidden-target"+(found.has(name)?" found":"");
      const icon=document.createElement("span");icon.textContent=found.has(name)?"✓":emoji;
      const label=document.createElement("span");label.textContent=name;
      item.append(icon,label);host.append(item);
    });
  }
  function render(){renderTargets();updateHUD();}
  function saveState(){
    write(PROGRESS_KEY,Math.max(Number(read(PROGRESS_KEY,"0"))||0,level));
    write(MODE_KEY,modeName);
    write(ROUND_KEY,JSON.stringify({level,modeName,found:[...found],score,misses,streak,hints,remaining,complete,objects:objects.map(o=>({id:o.id,name:o.name,emoji:o.emoji,target:o.target,nx:cw?o.x/cw:0,ny:ch?o.y/ch:0,baseSize:o.baseSize||mode.size,rotation:o.rotation,alpha:o.alpha}))}));
  }
  function restoreRound(){
    if(!cw||!ch)return false;
    try{
      const data=JSON.parse(read(ROUND_KEY,"null"));
      if(!data||data.level!==level||data.modeName!==modeName||!Array.isArray(data.objects)||!data.objects.length)return false;
      found=new Set(Array.isArray(data.found)?data.found:[]);
      score=Number(data.score)||0;misses=Number(data.misses)||0;streak=Number(data.streak)||0;
      hints=Number.isFinite(data.hints)?data.hints:mode.hints;remaining=Number.isFinite(data.remaining)?data.remaining:mode.seconds;
      complete=!!data.complete;
      objects=data.objects.map(o=>({...o,x:o.nx*cw,y:o.ny*ch,size:(Number(o.baseSize)||mode.size)*zoom}));
      return true;
    }catch(_){return false;}
  }
  function clearSavedRound(){try{localStorage.removeItem(ROUND_KEY);}catch(_){}}
  function setStatus(message){const node=$("hiddenStatus");if(node)node.textContent=message;}
  function stopTimer(){
    if(timer){clearInterval(timer);timer=null;}
    if(running&&mode.seconds){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));}
    running=false;updateHUD();saveState();
  }
  function start(){
    if(complete){setStatus("Scene complete! Next Scene unlock ho chuki hai.");return;}
    if(mode.missLimit&&misses>=mode.missLimit){setStatus("Expert run fail ho chuki hai. Retry Scene dabao.");return;}
    if(mode.seconds&&remaining<=0){setStatus("Time up! Retry Scene dabao.");return;}
    if(running)return;
    resizeCanvas();
    if(!startedAt)startedAt=Date.now();
    if(mode.seconds){deadline=Date.now()+remaining*1000;timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));updateHUD();if(remaining%5===0)saveState();if(remaining<=0){stopTimer();setStatus("⏱️ Time up! Scene dobara try karo.");}},250);}
    running=true;setStatus("🔎 Scene mein dhyan se dekho — chhoti details aur milte-julte decoys bhi hain.");window.EMMO_GAMEPLAY?.enter($("arcadePlayOverlay"),true);
  }
  function pick(e){
    if(!running||complete)return;
    const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left),y=(e.clientY-rect.top);
    let pick=null,bestDistance=Infinity;
    for(const o of objects){if(!o.target||found.has(o.name))continue;const dist=Math.hypot(x-o.x,y-o.y);const radius=Math.max(17,o.size*.62);if(dist<=radius&&dist<bestDistance){pick=o;bestDistance=dist;}}
    if(!pick){misses++;streak=0;score=Math.max(0,score-8);setStatus("❌ Ye target nahi tha. Scene ke clues ko dhyan se dekho.");if(mode.missLimit&&misses>=mode.missLimit){stopTimer();setStatus("Expert run failed — 5 wrong taps! Retry Scene dabao.");}updateHUD();saveState();return;}
    found.add(pick.name);streak++;score+=100+Math.min(50,(streak-1)*10);draw();render();
    setStatus("✨ "+pick.name+" mil gaya! +"+(100+Math.min(50,(streak-1)*10))+" points.");
    saveState();if(found.size===Math.min(mode.targets,scenes[level].targets.length))finish();
  }
  function finish(){
    complete=true;stopTimer();const bonus=mode.seconds?Math.max(0,remaining)*2:Math.max(0,180-elapsedSeconds());score+=bonus;best=Math.max(best,score);write(BEST_KEY,best);
    const unlocked=Math.max(Number(read(PROGRESS_KEY,"0"))||0,Math.min(scenes.length-1,level+1));write(PROGRESS_KEY,unlocked);saveState();
    setStatus("🏆 "+scenes[level].name+" complete! "+score+" points · "+bonus+" time bonus. Next scene unlocked.");render();
  }
  function giveHint(){
    if(!running){setStatus("Pehle Play / Resume dabao.");return;}
    if(hints<=0){setStatus("Hints khatam — ab scene khud solve karo.");return;}
    const next=objects.find(o=>o.target&&!found.has(o.name));if(!next)return;
    hints--;score=Math.max(0,score-60);hintObject=next.id;draw();render();saveState();setStatus("💡 Hint: golden ring kuch lamhon ke liye target ke gird hai. -60 points.");
    clearTimeout(hintTimer);hintTimer=setTimeout(()=>{hintObject=null;draw();},1400);
  }
  function next(){
    if(!complete){setStatus("Pehle tamam listed objects dhoondo.");return;}
    if(level>=scenes.length-1){setStatus("🏆 Saari 10 scenes complete! Restart Campaign se dobara khelo.");return;}
    clearSavedRound();level++;startedAt=0;pausedMs=0;buildRound();setStatus("New scene unlocked! Play dabao aur dhoondo.");
  }
  function retry(){
    stopTimer();clearSavedRound();startedAt=0;pausedMs=0;buildRound();setStatus("Current scene fresh layout ke saath retry ke liye ready hai.");
  }
  function reset(){
    stopTimer();clearSavedRound();level=0;startedAt=0;pausedMs=0;buildRound();setStatus("Campaign restart ho gayi. Hard mode default hai.");
  }
  function setMode(value){
    if(!modes[value])return;stopTimer();clearSavedRound();modeName=value;mode=modes[value];startedAt=0;pausedMs=0;buildRound();setStatus(mode.label+" mode ready — scene fresh layout ke saath reset hui.");
  }
  function zoomBy(delta){
    zoom=Math.max(1,Math.min(1.8,Math.round((zoom+delta)*10)/10));
    const width=board.clientWidth*zoom,height=board.clientHeight*zoom;
    canvas.style.width=width+"px";canvas.style.height=height+"px";resizeCanvas();
  }
  async function toggleFullscreen(){
    if(document.fullscreenElement===board){try{await document.exitFullscreen();}catch(_){}return;}
    zoom=1;canvas.style.width="100%";canvas.style.height="100%";
    if(board.requestFullscreen){try{await board.requestFullscreen();return;}catch(_){}}
    expanded=!expanded;board.classList.toggle("hidden-object-expanded",expanded);resizeCanvas();
  }
  canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;try{canvas.setPointerCapture(e.pointerId);}catch(_){}pick(e);});
  canvas.addEventListener("pointercancel",()=>{});
  $("hiddenDifficulty")?.addEventListener("change",e=>setMode(e.target.value));
  $("hiddenZoomIn")?.addEventListener("click",()=>zoomBy(.1));
  $("hiddenZoomOut")?.addEventListener("click",()=>zoomBy(-.1));
  $("hiddenFullscreen")?.addEventListener("click",toggleFullscreen);
  document.addEventListener("fullscreenchange",()=>{zoom=1;canvas.style.width="100%";canvas.style.height="100%";resizeCanvas();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&running)stopTimer();});
  if(typeof ResizeObserver!=="undefined"){const observer=new ResizeObserver(()=>resizeCanvas());observer.observe(board);}
  window.addEventListener("resize",resizeCanvas);
  window.startHiddenObjectGame=start;
  window.pauseHiddenObjectGame=stopTimer;
  window.hintHiddenObject=giveHint;
  window.nextHiddenScene=next;
  window.resetHiddenObjectGame=reset;
  window.retryHiddenObjectScene=retry;
  window.setHiddenObjectDifficulty=setMode;
  document.addEventListener("DOMContentLoaded",()=>{if($("hiddenDifficulty"))$("hiddenDifficulty").value=modeName;buildRound();resizeCanvas();});
  if(document.readyState!=="loading"){if($("hiddenDifficulty"))$("hiddenDifficulty").value=modeName;buildRound();resizeCanvas();}
})();