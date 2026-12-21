/* EMMO Secret Arcade: six original, offline-first mini-games. */
(() => {
  "use strict";
  const KEY="emmo_secret_arcade_v1";
  const GAMES=[
    {id:"bubble",name:"Bubble Pop",icon:"🫧",tag:"REFLEX",desc:"Tap glowing bubbles before the clock runs out.",unlock:0},
    {id:"memory",name:"Memory Garden",icon:"🌷",tag:"MEMORY",desc:"Match all hidden pairs with as few moves as possible.",unlock:0},
    {id:"color",name:"Color Dash",icon:"🎨",tag:"FOCUS",desc:"Find the exact target colour as rounds speed up.",unlock:0},
    {id:"stars",name:"Star Catcher",icon:"🌟",tag:"ARCADE",desc:"Move the basket and catch falling stars.",unlock:1},
    {id:"treasure",name:"Treasure Vault",icon:"🗝️",tag:"HIDDEN",desc:"Open chests, find three gems and avoid empty boxes.",unlock:3},
    {id:"pattern",name:"Magic Pattern",icon:"✨",tag:"SECRET",desc:"Remember and repeat a growing colour sequence.",unlock:5}
  ];
  const PAIRS=["🌙","🌸","🦋","🍓","🧁","🐣","🌈","💎"], COLORS=["#fb7185","#38bdf8","#a78bfa","#34d399"];
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(_){return{};}};
  let save=Object.assign({wins:0,stars:0,plays:0,best:{},unlocked:[],recent:[]},read()),active=null,lastGameId=null,timer=null,frame=0;
  const $=id=>document.getElementById(id);
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(_){}}
  function unlocked(g){return save.wins>=g.unlock;}
  function stop(){if(timer){clearTimeout(timer);timer=null;}if(frame){cancelAnimationFrame(frame);frame=0;}if(active&&active.cleanup)active.cleanup();active=null;}
  function mount(){
    const anchor=$("gameQuickNav");if(!anchor||$("secretArcadeSection"))return;
    const style=document.createElement("style");
    style.textContent=[
      ".secret-arcade{margin:22px 0;padding:clamp(14px,2.5vw,24px);border:1px solid #a78bfa55;border-radius:24px;background:radial-gradient(circle at 5% 0%,#8b5cf633,transparent 42%),linear-gradient(145deg,#0f172af5,#1e1b4bee);color:#f8fafc}",
      ".secret-arcade-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}.secret-arcade-head h2{font:800 clamp(1.2rem,3vw,1.8rem) 'Outfit',sans-serif;margin:5px 0}.secret-arcade-head p{color:#cbd5e1;font-size:.84rem;margin:0;max-width:650px}.secret-arcade-kicker{color:#c4b5fd;font-size:.65rem;font-weight:900;letter-spacing:.18em}.secret-arcade-stats{display:flex;gap:8px;flex-wrap:wrap}.secret-arcade-stats span{border:1px solid #ffffff24;background:#ffffff0b;padding:8px 11px;border-radius:12px;font-size:.72rem;color:#e2e8f0}",
      ".secret-arcade-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin-top:16px}.secret-game-tile{min-width:0;text-align:left;border:1px solid #ffffff20;border-radius:17px;background:linear-gradient(145deg,#ffffff13,#ffffff06);color:#f8fafc;padding:14px;cursor:pointer;display:grid;gap:7px;transition:transform .18s,border-color .18s}.secret-game-tile:hover{transform:translateY(-3px);border-color:#c4b5fd88}.secret-game-tile:focus-visible,.secret-game-stage button:focus-visible{outline:3px solid #f0abfc;outline-offset:3px}.secret-game-tile .tile-icon{font-size:1.8rem}.secret-game-tile strong{font:800 .98rem 'Outfit',sans-serif}.secret-game-tile small{font-size:.7rem;line-height:1.45;color:#cbd5e1}.secret-game-tile .tile-tag{font-size:.58rem;letter-spacing:.14em;font-weight:900;color:#c4b5fd}.secret-game-tile.is-locked{opacity:.68;background:linear-gradient(145deg,#334155aa,#0f172aaa);border-style:dashed}.secret-game-tile .tile-lock{font-size:.68rem;color:#fcd34d;font-weight:800}",
      ".secret-arcade-modal{position:fixed;inset:0;z-index:1200;display:none;align-items:center;justify-content:center;padding:12px;background:#020617dd;backdrop-filter:blur(12px)}.secret-arcade-modal.open{display:flex}.secret-arcade-shell{width:min(760px,100%);max-height:min(92dvh,900px);overflow:auto;border:1px solid #a78bfa66;border-radius:22px;background:linear-gradient(155deg,#111827,#1e1b4b);color:#f8fafc;box-shadow:0 24px 90px #0009;padding:clamp(14px,3vw,24px)}.secret-arcade-bar{display:flex;align-items:center;justify-content:space-between;gap:10px}.secret-arcade-bar strong{font:800 1.12rem 'Outfit',sans-serif}.secret-arcade-bar button,.secret-game-stage button{border:1px solid #ffffff28;border-radius:12px;background:#ffffff12;color:#fff;min-height:44px;padding:9px 14px;font-weight:800;cursor:pointer;touch-action:manipulation}.secret-arcade-meta{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:12px 0;color:#cbd5e1;font-size:.8rem}.secret-game-stage{min-height:310px;border:1px solid #ffffff1c;border-radius:18px;padding:14px;background:radial-gradient(circle at 50% 0%,#312e8166,transparent 70%),#0b1020;display:grid;place-items:center;align-content:center;gap:12px;overflow:hidden}.secret-game-stage canvas{display:block;width:min(100%,520px);height:auto;touch-action:none;border-radius:14px;background:#111827}.secret-game-stage .game-grid{display:grid;grid-template-columns:repeat(4,minmax(52px,1fr));gap:9px;width:min(100%,420px)}.secret-game-stage .game-grid button{min-height:64px;font-size:1.5rem;background:#ffffff12}.secret-game-stage .color-grid{grid-template-columns:repeat(3,minmax(70px,1fr));max-width:390px}.secret-game-stage .color-grid button{min-height:76px;border:2px solid #ffffff40}.secret-game-stage .pattern-grid{grid-template-columns:repeat(2,minmax(90px,1fr));max-width:330px}.secret-game-stage .pattern-grid button{min-height:95px;border:3px solid #ffffff40}.secret-game-stage .pattern-grid button.active{filter:brightness(1.65);box-shadow:0 0 25px currentColor;transform:scale(.96)}.secret-game-stage .memory-card{font-size:1.65rem}.secret-game-stage .treasure-grid{grid-template-columns:repeat(4,minmax(55px,1fr));max-width:450px}.secret-game-stage .treasure-grid button{font-size:1.5rem;min-height:68px}.secret-game-stage .stage-instruction{color:#e2e8f0;text-align:center;font-size:.88rem}.secret-game-stage .stage-result{font:800 1.2rem 'Outfit',sans-serif;color:#fcd34d;text-align:center}.secret-arcade-foot{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;color:#94a3b8;font-size:.7rem}.secret-arcade-foot button{border:1px solid #ffffff22;background:#ffffff0d;color:#e2e8f0;padding:8px 12px;border-radius:10px}",
      "@media(max-width:760px){.secret-arcade-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.secret-arcade-modal{padding:0;align-items:stretch}.secret-arcade-shell{max-height:100dvh;height:100dvh;border-radius:0;border:0;padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))}.secret-game-stage{min-height:260px}.secret-game-stage .game-grid{gap:7px}.secret-game-stage .game-grid button{min-height:56px}.secret-arcade-bar button,.secret-game-stage button{min-height:48px}}@media(max-width:380px){.secret-arcade-grid{grid-template-columns:1fr}.secret-game-stage .treasure-grid{grid-template-columns:repeat(3,minmax(55px,1fr))}}"
    ].join("");
    document.head.append(style);
    const section=document.createElement("section");section.id="secretArcadeSection";section.className="secret-arcade";
    section.innerHTML='<div class="secret-arcade-head"><div><span class="secret-arcade-kicker">DISCOVERY ARCADE · OFFLINE READY</span><h2>🗝️ Hidden Game Vault</h2><p>Chhupay huay mini-games discover karo. Har win se stars milte hain aur naye secret rooms unlock hote hain.</p></div><div class="secret-arcade-stats"><span id="secretWins">🏆 0 wins</span><span id="secretStars">⭐ 0 stars</span><span id="secretPlays">🎮 0 plays</span></div></div><div class="secret-arcade-grid" id="secretGameGrid"></div>';
    anchor.insertAdjacentElement("afterend",section);
    const modal=document.createElement("div");modal.className="secret-arcade-modal";modal.id="secretArcadeModal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","Hidden mini game");
    modal.innerHTML='<div class="secret-arcade-shell"><header class="secret-arcade-bar"><strong id="secretGameTitle">Secret Game</strong><button type="button" id="secretGameClose" aria-label="Close game">✕ Close</button></header><div class="secret-arcade-meta"><span id="secretGameObjective">Ready?</span><strong id="secretGameScore">Score 0</strong></div><div class="secret-game-stage" id="secretGameStage"></div><div class="secret-arcade-foot"><span>Progress saves on this device · Sound optional</span><button type="button" id="secretGameAgain">↻ Play again</button></div></div>';
    document.body.append(modal);
    $("secretGameGrid").addEventListener("click",e=>{const b=e.target.closest("[data-secret-game]");if(b)launch(b.dataset.secretGame);});
    $("secretGameClose").addEventListener("click",close);$("secretGameAgain").addEventListener("click",()=>lastGameId&&launch(lastGameId));
    modal.addEventListener("click",e=>{if(e.target===modal)close();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))close();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&active)close();});
    render();
  }
  function render(){
    $("secretWins").textContent="🏆 "+save.wins+" wins";$("secretStars").textContent="⭐ "+save.stars+" stars";$("secretPlays").textContent="🎮 "+save.plays+" plays";
    $("secretGameGrid").innerHTML=GAMES.map(g=>save.wins>=g.unlock
      ?'<button class="secret-game-tile" type="button" data-secret-game="'+g.id+'"><span class="tile-tag">'+g.tag+'</span><span class="tile-icon">'+g.icon+'</span><strong>'+g.name+'</strong><small>'+g.desc+'</small><small>Best: '+Number(save.best[g.id]||0)+'</small></button>'
      :'<div class="secret-game-tile is-locked" aria-label="'+g.name+' locked"><span class="tile-tag">LOCKED ROOM</span><span class="tile-icon">🔒</span><strong>'+g.name+'</strong><small>'+g.desc+'</small><span class="tile-lock">Unlock after '+g.unlock+' wins</span></div>').join("");
  }
  function launch(id){
    const game=GAMES.find(g=>g.id===id);if(!game||save.wins<game.unlock)return;
    stop();lastGameId=id;active={id:id,score:0};save.plays++;persist();
    $("secretGameTitle").textContent=game.icon+" "+game.name;$("secretGameScore").textContent="Score 0";$("secretGameObjective").textContent=game.desc;$("secretArcadeModal").classList.add("open");document.body.style.overflow="hidden";
    const stage=$("secretGameStage");stage.replaceChildren();
    const say=m=>$("secretGameObjective").textContent=m,score=n=>{active.score=n;$("secretGameScore").textContent="Score "+n;};
    const finish=(won,points,extra)=>{
      if(!active||active.id!==id)return;stop();const final=Math.max(0,Number(points)||0);
      if(won){const stars=final>=20?3:final>=10?2:1;save.wins++;save.stars+=stars;save.best[id]=Math.max(save.best[id]||0,final);save.recent=[{id:id,score:final,at:Date.now()},...save.recent].slice(0,12);persist();say("🎉 Jeet gaye! "+stars+" stars. "+extra);stage.insertAdjacentHTML("beforeend",'<div class="stage-result">⭐ '+stars+' stars · '+final+' points</div>');window.dispatchEvent(new CustomEvent("emmo:arcade",{detail:{type:"finish",game:"secret-"+id,score:final,won:true}}));}
      else{say("Round complete · "+extra);stage.insertAdjacentHTML("beforeend",'<div class="stage-result">'+final+' points · Dobara khelo!</div>');persist();}
      render();
    };
    const button=(label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);return b;};
    const grid=cls=>{const el=document.createElement("div");el.className="game-grid "+cls;stage.append(el);return el;};
    const instruction=txt=>{const p=document.createElement("p");p.className="stage-instruction";p.textContent=txt;stage.append(p);return p;};
    if(id==="bubble")startBubble(stage,say,score,finish);
    if(id==="stars")startStars(stage,say,score,finish);
    if(id==="memory")startMemory(stage,say,score,finish,grid,button);
    if(id==="color")startColor(stage,say,score,finish,grid,button);
    if(id==="treasure")startTreasure(stage,say,score,finish,grid,button);
    if(id==="pattern")startPattern(stage,say,score,finish,grid,button,instruction);
  }
  function startBubble(stage,say,score,finish){
    const c=document.createElement("canvas");c.width=520;c.height=340;stage.append(c);const ctx=c.getContext("2d");let bubbles=[],points=0,seconds=30,last=performance.now(),running=true,level=1;
    const spawn=()=>bubbles.push({x:30+Math.random()*460,y:30+Math.random()*280,r:Math.max(8,13+Math.random()*18-level*1.2),h:Math.random()*300});for(let i=0;i<12;i++)spawn();
    say("Level 1 · bubbles tap karo. Har 10 pops par speed barhegi.");
    c.addEventListener("pointerdown",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.width,y=(e.clientY-r.top)/r.height*c.height;for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];if(Math.hypot(x-b.x,y-b.y)<b.r+8){bubbles.splice(i,1);points++;score(points);spawn();if(navigator.vibrate)navigator.vibrate(12);break;}}});
    function loop(now){if(!running||!active||active.id!=="bubble")return;const dt=Math.min(.05,(now-last)/1000);last=now;seconds-=dt;level=1+Math.floor(points/10);ctx.clearRect(0,0,520,340);ctx.fillStyle="#111827";ctx.fillRect(0,0,520,340);bubbles.forEach((b,i)=>{b.y-=(22+level*5)*dt;b.x+=Math.sin(now/400+i)*10*dt;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fillStyle="hsla("+b.h+",85%,65%,.72)";ctx.fill();ctx.strokeStyle="#ffffffaa";ctx.lineWidth=3;ctx.stroke();if(b.y<-30){bubbles.splice(i,1);spawn();}});ctx.fillStyle="#fff";ctx.font="bold 19px sans-serif";ctx.fillText("TIME "+Math.max(0,Math.ceil(seconds)),18,28);ctx.fillText("SCORE "+points,410,28);ctx.fillText("LEVEL "+level,18,58);if(seconds<=0){running=false;finish(points>=10,points,points+" bubbles · level "+level);return;}frame=requestAnimationFrame(loop);}
    frame=requestAnimationFrame(loop);active.cleanup=()=>{running=false;};
  }
    function startStars(stage,say,score,finish){
    const c=document.createElement("canvas");c.width=520;c.height=340;stage.append(c);const ctx=c.getContext("2d");let x=260,points=0,seconds=35,last=performance.now(),drops=[],running=true,level=1;
    const move=e=>{const r=c.getBoundingClientRect();x=Math.max(35,Math.min(485,(e.clientX-r.left)/r.width*520));};c.addEventListener("pointermove",move);c.addEventListener("pointerdown",move);
    say("Basket ko finger se left/right move karo aur falling stars pakro.");
    function loop(now){if(!running||!active||active.id!=="stars")return;const dt=Math.min(.05,(now-last)/1000);last=now;seconds-=dt;level=1+Math.floor(points/5);if(Math.random()<.055+level*.004)drops.push({x:20+Math.random()*480,y:-15,v:80+Math.random()*90+level*12});drops.forEach((d,i)=>{d.y+=d.v*dt;if(d.y>270&&d.y<310&&Math.abs(d.x-x)<34){points++;score(points);drops.splice(i,1);}else if(d.y>355)drops.splice(i,1);});ctx.clearRect(0,0,520,340);ctx.fillStyle="#0f172a";ctx.fillRect(0,0,520,340);ctx.fillStyle="#fde68a";ctx.font="bold 22px sans-serif";drops.forEach(d=>ctx.fillText("⭐",d.x,d.y));ctx.fillStyle="#c4b5fd";ctx.fillRect(x-38,300,76,16);ctx.fillStyle="#fff";ctx.font="bold 18px sans-serif";ctx.fillText("TIME "+Math.ceil(seconds),16,25);ctx.fillText("SCORE "+points,420,25);ctx.fillText("LEVEL "+level,16,52);if(seconds<=0){running=false;finish(points>=8,points,"Stars caught: "+points+" · level "+level);return;}frame=requestAnimationFrame(loop);}
    frame=requestAnimationFrame(loop);active.cleanup=()=>{running=false;c.removeEventListener("pointermove",move);};
  }
    function startMemory(stage,say,score,finish,grid,button){
    const el=grid("memory-grid");let level=1,moves=0,deck=[],open=[],matched=new Set(),lock=false;
    function newBoard(){
      deck=[...PAIRS,...PAIRS].sort(()=>Math.random()-.5);open=[];matched=new Set();el.replaceChildren();
      say("Level "+level+" / 3 · 16 cards mein 8 pairs dhoondo.");
      deck.forEach((emoji,i)=>{const b=button("❔",()=>{if(lock||matched.has(i)||open.includes(i))return;b.textContent=emoji;b.classList.add("memory-card");open.push(i);if(open.length===2){moves++;if(deck[open[0]]===deck[open[1]]){open.forEach(n=>matched.add(n));open=[];score((level-1)*30+matched.size/2*10);if(matched.size===16){if(level<3){say("Level "+level+" complete! Agla garden khul raha hai…");lock=true;timer=setTimeout(()=>{level++;lock=false;newBoard();},750);}else finish(true,Math.max(10,120-moves*2),moves+" moves · all 3 levels complete");}}else{lock=true;const pair=[...open];timer=setTimeout(()=>{pair.forEach(n=>{if(!matched.has(n))el.children[n].textContent="❔";});open=[];lock=false;},650);}}});el.append(b);});
    }
    newBoard();active.cleanup=()=>{lock=true;};
  }
    function startColor(stage,say,score,finish,grid,button){
    const el=grid("color-grid");let points=0,seconds=30,ended=false,level=1;const target=document.createElement("div");target.className="stage-instruction";stage.append(target);
    function round(){if(ended)return;level=1+Math.floor(points/5);const correct=Math.floor(Math.random()*9),hue=Math.floor(Math.random()*360);target.textContent="LEVEL "+level+" · target colour match karo";el.replaceChildren();for(let i=0;i<9;i++){const gap=Math.max(8,35-level*4+Math.random()*100),delta=i===correct?0:gap*(Math.random()<.5?-1:1),color="hsl("+((hue+delta+360)%360)+" 82% 58%)";const b=button(" ",()=>{if(ended)return;if(i===correct){points++;score(points);round();}else{points=Math.max(0,points-1);score(points);b.animate?.([{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"translateX(0)"}],{duration:160});}});b.style.background=color;b.setAttribute("aria-label","Colour option");el.append(b);}target.style.color="hsl("+hue+" 82% 72%)";target.textContent="LEVEL "+level+" · Find this colour: ●";}
    const countdown=()=>{if(ended)return;seconds--;say("Level "+level+" · time "+seconds+"s · correct matches "+points);if(seconds<=0){ended=true;finish(points>=10,points,"Correct matches: "+points+" · level "+level);return;}timer=setTimeout(countdown,1000);};round();countdown();active.cleanup=()=>{ended=true;};
  }
    function startTreasure(stage,say,score,finish,grid,button){
    const el=grid("treasure-grid");let level=1,found=0,totalMiss=0,mapMiss=0,gems=new Set();
    function newMap(){
      found=0;mapMiss=0;gems=new Set();while(gems.size<3)gems.add(Math.floor(Math.random()*12));el.replaceChildren();
      say("Map "+level+" / 3 · 12 chests mein 3 gems dhoondo. 6 misses allowed.");
      for(let i=0;i<12;i++){const b=button("📦",()=>{if(b.disabled)return;b.disabled=true;if(gems.has(i)){found++;b.textContent="💎";score((level-1)*30+found*10);say("Gem mil gaya! Map "+level+" · "+found+" / 3");if(found===3){if(level<3){say("Map "+level+" complete! Next treasure map…");timer=setTimeout(()=>{level++;newMap();},700);}else finish(true,Math.max(10,90-totalMiss*3),"All 3 maps cleared!");}}else{mapMiss++;totalMiss++;b.textContent="🪵";say("Empty chest. Is map par misses "+mapMiss+" / 6");if(mapMiss>=6)finish(false,(level-1)*30+found*10,"Map "+level+" missed. Try again.");}});el.append(b);}
    }
    newMap();active.cleanup=()=>{};
  }
    function startPattern(stage,say,score,finish,grid,button,instruction){
    const el=grid("pattern-grid"),seq=[];let level=1,accept=false,points=0;const names=["Rose","Sky","Violet","Mint"];
    const flash=i=>{const b=el.children[i];b.classList.add("active");setTimeout(()=>b.classList.remove("active"),260);};
    const next=()=>{accept=false;const input=[];seq.push(Math.floor(Math.random()*4));say("Level "+level+" · sequence dekho, phir repeat karo.");let n=0;const show=()=>{if(n>=seq.length){accept=true;say("Ab sequence repeat karo · Level "+level);return;}flash(seq[n++]);timer=setTimeout(show,520);};timer=setTimeout(show,350);
      names.forEach((name,i)=>{if(!el.children[i])return;});
    };
    names.forEach((name,i)=>{const b=button(name,()=>{if(!accept)return;flash(i);const step=window.__emmoPatternStep||0;const expected=seq[step];if(i!==expected){window.__emmoPatternStep=0;accept=false;finish(false,points,"Sequence toot gayi. Level reached: "+level);return;}window.__emmoPatternStep=step+1;if(window.__emmoPatternStep===seq.length){window.__emmoPatternStep=0;points=level*10;score(points);if(level>=8){finish(true,points,"8 patterns completed!");return;}level++;timer=setTimeout(next,450);}});b.style.background=COLORS[i];b.style.color="#111827";el.append(b);});
    instruction("Har level par pattern ek colour lamba hota hai.");window.__emmoPatternStep=0;next();active.cleanup=()=>{accept=false;window.__emmoPatternStep=0;};
  }
  function close(){stop();$("secretArcadeModal")?.classList.remove("open");document.body.style.overflow="";}
  document.addEventListener("DOMContentLoaded",mount);
  window.EMMO_SECRET_ARCADE=Object.freeze({version:"1.0.0",games:GAMES.map(g=>g.id),getProgress:()=>({...save,best:{...save.best},unlocked:[...save.unlocked]}),open:launch});
})();