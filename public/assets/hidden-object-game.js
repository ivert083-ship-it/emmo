/* Emmo's Hidden Treasures — original, offline-friendly hidden-object game. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const scenes = [
    {name:"Rang Mahal Bedroom",targets:["Chabi","Chai cup","Sitara","Joota","Gulab","Kanghi"],items:[["🗝️",.13,.23,"Chabi"],["☕",.72,.25,"Chai cup"],["⭐",.44,.16,"Sitara"],["👞",.83,.77,"Joota"],["🌹",.25,.73,"Gulab"],["🪮",.57,.82,"Kanghi"],["🪔",.11,.79],["🧸",.38,.55],["🪟",.5,.29],["🧺",.9,.56],["🪴",.06,.55],["📚",.68,.6],["🧿",.3,.3],["🪭",.8,.44]]},
    {name:"Lahore Sunday Bazaar",targets:["Aam","Patang","Dhol","Topi","Gajra","Churi"],items:[["🥭",.72,.23,"Aam"],["🪁",.45,.13,"Patang"],["🥁",.84,.72,"Dhol"],["🧢",.22,.78,"Topi"],["🌼",.58,.82,"Gajra"],["💍",.14,.28,"Churi"],["🧿",.1,.66],["🍊",.34,.34],["🪔",.9,.42],["🎀",.52,.38],["🧺",.68,.58],["🍉",.39,.72],["💎",.82,.32],["🪷",.16,.48]]},
    {name:"Gulabi Rooftop Garden",targets:["Titli","Seb","Moti","Pani can","Chaand","Guitar"],items:[["🦋",.18,.2,"Titli"],["🍎",.73,.24,"Seb"],["⚪",.46,.14,"Moti"],["🚿",.84,.76,"Pani can"],["🌙",.27,.76,"Chaand"],["🎸",.58,.82,"Guitar"],["🌻",.1,.58],["🪴",.38,.38],["🐦",.9,.42],["🍋",.67,.54],["🌷",.22,.43],["🧺",.48,.63],["🪺",.77,.43],["🍃",.12,.83]]},
    {name:"Purani Kitaabon ki Dukaan",targets:["Chashma","Feather","Clock","Key","Mug","Book"],items:[["👓",.13,.23,"Chashma"],["🪶",.72,.25,"Feather"],["🕰️",.45,.16,"Clock"],["🔑",.83,.77,"Key"],["☕",.25,.73,"Mug"],["📕",.57,.82,"Book"],["📚",.1,.56],["🪴",.38,.5],["🧸",.9,.55],["🗞️",.5,.31],["🪟",.68,.43],["🧺",.32,.82],["🕯️",.78,.6],["🪭",.06,.4]]},
    {name:"Shaam ka Mehfil Courtyard",targets:["Sitara","Dholki","Diya","Phool","Kangan","Chaand"],items:[["⭐",.13,.2,"Sitara"],["🥁",.72,.25,"Dholki"],["🪔",.45,.16,"Diya"],["🌺",.83,.77,"Phool"],["💫",.25,.73,"Kangan"],["🌙",.57,.82,"Chaand"],["🎐",.1,.56],["🪴",.38,.5],["🧿",.9,.55],["🪷",.5,.31],["🪟",.68,.43],["🧺",.32,.82],["🕯️",.78,.6],["🎀",.06,.4]]},
    {name:"Eid Celebration Lounge",targets:["Lantern","Mithai","Eidi","Cushion","Chand","Ribbon"],items:[["🏮",.15,.22,"Lantern"],["🍬",.72,.25,"Mithai"],["💌",.45,.16,"Eidi"],["🛋️",.83,.77,"Cushion"],["🌙",.25,.73,"Chand"],["🎀",.57,.82,"Ribbon"],["🪔",.1,.56],["🪴",.38,.5],["🧿",.9,.55],["🌸",.5,.31],["🪟",.68,.43],["🧺",.32,.82],["🕯️",.78,.6],["📿",.06,.4]]},
    {name:"Beach Picnic",targets:["Shell","Ball","Juice","Kite","Sunglasses","Starfish"],items:[["🐚",.15,.22,"Shell"],["🏐",.72,.25,"Ball"],["🧃",.45,.16,"Juice"],["🪁",.83,.77,"Kite"],["🕶️",.25,.73,"Sunglasses"],["⭐",.57,.82,"Starfish"],["🦀",.1,.56],["🌴",.38,.5],["🐠",.9,.55],["🍉",.5,.31],["🩴",.68,.43],["🧺",.32,.82],["☀️",.78,.6],["🪸",.06,.4]]},
    {name:"Little Bakery",targets:["Cupcake","Whisk","Donut","Rolling Pin","Cherry","Cookie"],items:[["🧁",.15,.22,"Cupcake"],["🥣",.72,.25,"Whisk"],["🍩",.45,.16,"Donut"],["🪵",.83,.77,"Rolling Pin"],["🍒",.25,.73,"Cherry"],["🍪",.57,.82,"Cookie"],["🥐",.1,.56],["🍓",.38,.5],["🥛",.9,.55],["🍰",.5,.31],["🫖",.68,.43],["🍫",.32,.82],["🍋",.78,.6],["🍞",.06,.4]]},
    {name:"Magic Library",targets:["Magic Book","Crystal","Owl","Potion","Key","Moon"],items:[["📘",.15,.22,"Magic Book"],["🔮",.72,.25,"Crystal"],["🦉",.45,.16,"Owl"],["🧪",.83,.77,"Potion"],["🗝️",.25,.73,"Key"],["🌙",.57,.82,"Moon"],["🪄",.1,.56],["🕯️",.38,.5],["⭐",.9,.55],["🧙",.5,.31],["🧿",.68,.43],["📜",.32,.82],["🪶",.78,.6],["🦋",.06,.4]]},
    {name:"Spring Flower Park",targets:["Tulip","Butterfly","Watering Can","Nest","Strawberry","Rainbow"],items:[["🌷",.15,.22,"Tulip"],["🦋",.72,.25,"Butterfly"],["🚿",.45,.16,"Watering Can"],["🪺",.83,.77,"Nest"],["🍓",.25,.73,"Strawberry"],["🌈",.57,.82,"Rainbow"],["🌻",.1,.56],["🐝",.38,.5],["🐞",.9,.55],["🌼",.5,.31],["🪴",.68,.43],["🍃",.32,.82],["🐦",.78,.6],["🌱",.06,.4]]}
  ];
  let level=0,found=new Set(),running=false,started=0,elapsed=0,clock=null,points=0,best=Number(localStorage.getItem("emmo_hidden_best")||0),hint=-1;
  const canvas=$("hiddenObjectCanvas"),ctx=canvas&&canvas.getContext("2d");
  function box(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function draw(){
    if(!ctx)return;const s=scenes[level],w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);ctx.fillStyle=["#f8e9df","#f7e9c8","#e9f1df","#f2e8d5","#f1e3ed","#f7e5d7","#dcecf3","#f4e6d8","#e8e3f4","#e3f1df"][level%10];ctx.fillRect(0,0,w,h);
    ctx.fillStyle=["#c99b82","#c78b54","#9ab18e","#a88b68","#927b9d","#c58e73","#72a9b7","#c99b82","#8e80a8","#8eaf82"][level%10];ctx.fillRect(0,390,w,170);
    ctx.strokeStyle="rgba(100,70,60,.12)";ctx.lineWidth=2;
    for(let x=55;x<880;x+=110){ctx.beginPath();ctx.moveTo(x,390);ctx.lineTo(x-22,560);ctx.stroke();}
    box(80,270,220,145,18,"#9c6d57");box(100,245,180,45,12,"#c89a75");
    box(340,300,220,110,16,"#b98565");box(365,278,170,34,10,"#e5c6a2");
    box(620,245,190,170,14,"#a77a62");box(640,220,150,35,10,"#d4ad8b");
    box(370,55,160,140,12,"#b8d9e4");ctx.strokeStyle="#fff8e9";ctx.lineWidth=10;ctx.strokeRect(370,55,160,140);
    ctx.beginPath();ctx.moveTo(450,60);ctx.lineTo(450,190);ctx.moveTo(375,125);ctx.lineTo(525,125);ctx.stroke();
    s.items.forEach((it,i)=>{if(it[3]&&found.has(it[3]))return;ctx.font="38px 'Apple Color Emoji','Segoe UI Emoji',sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(it[0],it[1]*w,it[2]*h);if(i===hint){ctx.beginPath();ctx.arc(it[1]*w,it[2]*h,28,0,Math.PI*2);ctx.strokeStyle="#e0a52e";ctx.lineWidth=5;ctx.stroke();}});
    ctx.fillStyle="rgba(72,42,64,.78)";ctx.font="bold 22px system-ui";ctx.textAlign="left";ctx.fillText(s.name,28,535);
  }
  function timeLabel(n){return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
  function updateClock(){const n=elapsed+(running?Math.floor((Date.now()-started)/1000):0);$("hiddenTimer").textContent=timeLabel(n);}
  function stop(){if(clock)clearInterval(clock);clock=null;if(running){elapsed+=Math.floor((Date.now()-started)/1000);running=false;}updateClock();}
  function render(){
    const s=scenes[level];$("hiddenTargetList").innerHTML=s.targets.map(t=>'<div class="hidden-target '+(found.has(t)?"found":"")+'">'+(found.has(t)?"✓":"🔍")+" "+t+"</div>").join("");
    $("hiddenLevelLabel").textContent="Scene "+(level+1)+" / "+scenes.length;
    $("hiddenFoundCount").textContent=found.size+" / "+s.targets.length+" found";
    $("hiddenProgressBar").style.width=(found.size/s.targets.length*100)+"%";
    $("hiddenBest").textContent="Best "+best;$("hiddenNavBest").textContent="Find "+best;
  }
  function start(){if(found.size===scenes[level].targets.length)return;if(running)return;running=true;started=Date.now();clock=setInterval(updateClock,1000);$("hiddenStatus").textContent="Shabash! Scene mein objects par tap karo.";}
  function click(e){
    if(!running)start();const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    let pick=null,dist=.052;scenes[level].items.forEach((it,i)=>{if(!it[3]||found.has(it[3]))return;const d=Math.hypot(x-it[1],y-it[2]);if(d<dist){dist=d;pick={it,i};}});
    if(!pick){$("hiddenStatus").textContent="Qareeb ho! Thora aur dhyan se dekho. 💗";return;}
    found.add(pick.it[3]);points+=100;hint=-1;draw();render();$("hiddenStatus").textContent="Mil gaya: "+pick.it[3]+"! +100 points ✨";
    if(found.size===scenes[level].targets.length){stop();points+=Math.max(0,300-elapsed);best=Math.max(best,points);localStorage.setItem("emmo_hidden_best",String(best));$("hiddenStatus").textContent="🏆 Scene complete! "+scenes[level].name+" — "+points+" points. Next Scene unlock ho gayi.";render();}
  }
  function giveHint(){const i=scenes[level].items.findIndex((it)=>it[3]&&!found.has(it[3]));if(i<0){$("hiddenStatus").textContent="Saare objects mil gaye!";return;}hint=i;draw();$("hiddenStatus").textContent="💡 Hint: "+scenes[level].items[i][3]+" ke aas paas golden ring dekho.";setTimeout(()=>{hint=-1;draw();},1800);}
  function next(){if(found.size!==scenes[level].targets.length){$("hiddenStatus").textContent="Pehle current scene complete karo.";return;}stop();level=(level+1)%scenes.length;found=new Set();elapsed=0;points=0;hint=-1;draw();render();$("hiddenStatus").textContent="Nayi jagah! Start dabao aur chhupi cheezein dhoondo.";}
  function reset(){stop();level=0;found=new Set();elapsed=0;points=0;hint=-1;draw();render();$("hiddenStatus").textContent="Naya adventure ready hai. Start dabao!";}
  if(canvas){canvas.style.touchAction="none";let lastPointer=null;canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;lastPointer=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch(_){}click(e);e.preventDefault();});canvas.addEventListener("pointerup",e=>{if(e.pointerId===lastPointer)lastPointer=null;});canvas.addEventListener("pointercancel",e=>{if(e.pointerId===lastPointer)lastPointer=null;});canvas.addEventListener("lostpointercapture",()=>{lastPointer=null;});}
  window.startHiddenObjectGame=start;window.pauseHiddenObjectGame=stop;window.hintHiddenObject=giveHint;window.nextHiddenScene=next;window.resetHiddenObjectGame=reset;
  document.addEventListener("DOMContentLoaded",()=>{draw();render();});
})();