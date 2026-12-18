/* EMMO HD Arcade — original, self-contained canvas games. No CDN or external assets. */
(() => {
 "use strict";
 const $ = id => document.getElementById(id);
 const STORE = "emmo_hd_arcade_v1";
 const PREF = "emmo_hd_arcade_prefs";
 const games = [
  {id:"breakout",name:"Neon Breakout",tag:"ARCADE",icon:"🧱",desc:"Glow bricks todo, paddle se control karo aur power-ups pakro.",color:"#9b8cff"},
  {id:"space",name:"Star Defender",tag:"SPACE SHOOTER",icon:"🚀",desc:"Apne ship se waves ko rokho, stars collect karo aur boss tak pohancho.",color:"#59d9ff"},
  {id:"racer",name:"Neon Rush",tag:"ENDLESS RACER",icon:"🏎️",desc:"Traffic dodge karo, coins lo aur speed ke saath survive karo.",color:"#ffb86b"},
  {id:"bubble",name:"Bubble Pop",tag:"REFLEX CHALLENGE",icon:"🫧",desc:"Glow bubbles ko tap karo, combo banao aur timer se pehle high score lo.",color:"#ff79bd"}
 ];
 let best = safeRead(STORE,{});
 let prefs = Object.assign({sound:true,difficulty:"normal"},safeRead(PREF,{}));
 let current = null, raf = 0, last = 0, state = null, audio = null, overlay = null, canvas = null, ctx = null, keys = {};
 const W=960,H=540;
 function safeRead(k,f){try{return JSON.parse(localStorage.getItem(k)||"null")||f;}catch(_){return f;}}
 function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
 function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function mount(){
  const tab=$("gamesTab"), anchor=$("gameQuickNav");
  if(!tab||!anchor||$("hdArcadeHub"))return;
  const hub=document.createElement("section");hub.id="hdArcadeHub";hub.className="hd-arcade-hub";
  hub.innerHTML='<div class="hd-arcade-heading"><div><span class="hd-kicker">EMMO • PREMIUM GAME ROOM</span><h2>✨ HD Arcade Collection</h2><p>Original glow games • Smooth animation • Mobile touch • Offline play</p></div><div class="hd-live-tag"><i></i> LOCAL ARCADE</div></div><div class="hd-arcade-toolbar"><label>Difficulty <select id="hdDifficulty"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option></select></label><label class="hd-sound-toggle"><input id="hdSound" type="checkbox"> Sound effects</label><span id="hdArcadeBestSummary">Your best scores are saved on this device</span></div><div class="hd-arcade-grid">'+games.map(g=>'<button class="hd-game-tile" type="button" data-hd-game="'+g.id+'" style="--hd-accent:'+g.color+'"><span class="hd-game-art hd-art-'+g.id+'"><b>'+g.icon+'</b><i></i><i></i></span><span class="hd-game-meta"><small>'+g.tag+'</small><strong>'+g.name+'</strong><em>'+g.desc+'</em><span class="hd-game-best" id="hdBest-'+g.id+'">BEST '+(best[g.id]||0)+'</span></span><span class="hd-play-chip">PLAY ↗</span></button>').join("")+'</div><div class="hd-arcade-foot"><span>🏆 Personal bests save automatically</span><span>📱 Touch + keyboard</span><span>⚡ HD canvas rendering</span></div>';
  anchor.insertAdjacentElement("afterend",hub);
  overlay=document.createElement("div");overlay.id="hdArcadeOverlay";overlay.className="hd-arcade-overlay";overlay.setAttribute("aria-hidden","true");
  overlay.innerHTML='<div class="hd-arcade-shell"><header class="hd-arcade-top"><div><small>EMMO HD ARCADE</small><strong id="hdGameTitle">Game</strong></div><div class="hd-top-actions"><span id="hdLiveScore">SCORE 0</span><button type="button" class="emmo-game-fullscreen-button" id="hdFullscreenBtn" aria-label="Toggle fullscreen" title="Fullscreen">⛶</button><button type="button" id="hdPauseBtn">Ⅱ</button><button type="button" id="hdCloseBtn" aria-label="Close game">✕</button></div></header><div class="hd-stage-wrap"><canvas id="hdGameCanvas" width="960" height="540" aria-label="HD arcade game"></canvas><div class="hd-overlay-message" id="hdMessage"><strong>Ready?</strong><span>Tap Play to start</span><button id="hdStartBtn" type="button">▶ PLAY NOW</button></div></div><div class="hd-arcade-bottom"><span id="hdGameHint">Drag or use arrow keys</span><div><button type="button" data-hd-action="left">◀</button><button type="button" data-hd-action="action">●</button><button type="button" data-hd-action="right">▶</button></div><button type="button" id="hdRestartBtn">↻ Restart</button></div></div>';
  document.body.appendChild(overlay);canvas=$("hdGameCanvas");ctx=canvas.getContext("2d",{alpha:false,desynchronized:true});
  $("hdDifficulty").value=prefs.difficulty;$("hdSound").checked=prefs.sound;
  $("hdDifficulty").addEventListener("change",e=>{prefs.difficulty=e.target.value;save(PREF,prefs);});
  $("hdSound").addEventListener("change",e=>{prefs.sound=e.target.checked;save(PREF,prefs);});
  hub.addEventListener("click",e=>{const b=e.target.closest("[data-hd-game]");if(b)openGame(b.dataset.hdGame);});
  $("hdStartBtn").addEventListener("click",startGame);$("hdRestartBtn").addEventListener("click",()=>{initState();startGame();});
  $("hdPauseBtn").addEventListener("click",togglePause);$("hdCloseBtn").addEventListener("click",closeGame);$("hdFullscreenBtn").addEventListener("click",()=>window.EMMO_GAMEPLAY?.toggle(overlay,true));
  overlay.querySelectorAll("[data-hd-action]").forEach(b=>{
   const action=b.dataset.hdAction;
   b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}keys[action]=true;});
   ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>keys[action]=false));
  });
  canvas.addEventListener("pointermove",onPointerMove);
  canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;try{canvas.setPointerCapture(e.pointerId);}catch(_){}onPointerDown(e);});
  canvas.addEventListener("contextmenu",e=>e.preventDefault());
  const releaseCanvasPointer=e=>{try{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}catch(_){}};
  canvas.addEventListener("pointerup",releaseCanvasPointer);
  canvas.addEventListener("pointercancel",releaseCanvasPointer);
  canvas.addEventListener("lostpointercapture",()=>{keys.left=false;keys.right=false;keys.action=false;});
  document.addEventListener("keydown",e=>{if(!current)return;if(["ArrowLeft","ArrowRight"," ","a","d","A","D"].includes(e.key)){keys[e.key==="ArrowLeft"||e.key.toLowerCase()==="a"?"left":e.key==="ArrowRight"||e.key.toLowerCase()==="d"?"right":"action"]=true;if(e.key===" ")e.preventDefault();}});
  document.addEventListener("keyup",e=>{if(["ArrowLeft","ArrowRight"," ","a","d","A","D"].includes(e.key))keys[e.key==="ArrowLeft"||e.key.toLowerCase()==="a"?"left":e.key==="ArrowRight"||e.key.toLowerCase()==="d"?"right":"action"]=false;});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&current&&!state?.over)pauseGame(true);});
  renderBest();
 }
 function renderBest(){games.forEach(g=>{const el=$("hdBest-"+g.id);if(el)el.textContent="BEST "+(best[g.id]||0);});const summary=$("hdArcadeBestSummary");if(summary)summary.textContent=games.reduce((n,g)=>n+(best[g.id]||0),0)+" total best-score points";}
 function openGame(id){const g=games.find(x=>x.id===id);if(!g)return;current=id;overlay.classList.add("is-open");overlay.setAttribute("aria-hidden","false");document.body.classList.add("hd-arcade-playing");$("hdGameTitle").textContent=g.name;$("hdGameHint").textContent=hint(id);initState();fitCanvas();draw();$("hdMessage").classList.remove("is-hidden");$("hdMessage").querySelector("strong").textContent=g.name;$("hdMessage").querySelector("span").textContent=hint(id);$("hdStartBtn").textContent="▶ PLAY NOW";$("hdPauseBtn").textContent="Ⅱ";}
 function closeGame(){window.EMMO_GAMEPLAY?.exit(overlay);stopLoop();current=null;overlay.classList.remove("is-open");overlay.setAttribute("aria-hidden","true");document.body.classList.remove("hd-arcade-playing");keys={};}
 function hint(id){return ({breakout:"Move your finger to control the paddle • Tap to launch",space:"Drag to steer • Hold FIRE or tap the action button",racer:"Swipe or use left/right to dodge traffic",bubble:"Tap glowing bubbles quickly • Build a combo"})[id];}
 function fitCanvas(){if(!canvas)return;const box=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(box.width*dpr));canvas.height=Math.max(1,Math.round(box.height*dpr));ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);draw();}
 window.addEventListener("resize",()=>{if(current)fitCanvas();});
 function initState(){
  const diff=prefs.difficulty,scale=diff==="easy"?.82:diff==="hard"?1.28:1;
  state={score:0,lives:3,over:false,paused:false,time:0,elapsed:0,scale,particles:[],shake:0,combo:0,lastHit:0};
  if(current==="breakout"){
   state.paddle={x:W/2,y:492,w:150,h:15};state.ball={x:W/2,y:465,vx:3.8*scale,vy:-4.2*scale,r:10,launched:false};state.bricks=[];
   for(let row=0;row<5;row++)for(let col=0;col<10;col++)state.bricks.push({x:62+col*84,y:86+row*31,w:72,h:20,hp:row<2?2:1,hue:(row*44+col*17)%360});
  } else if(current==="space"){
   state.ship={x:W/2,y:465};state.bullets=[];state.enemies=[];state.spawn=0;state.fire=0;state.stars=Array.from({length:90},()=>({x:Math.random()*W,y:Math.random()*H,z:.5+Math.random()*2}));
  } else if(current==="racer"){
   state.lane=1;state.road=[];state.coins=[];state.spawn=0;state.speed=240*scale;state.carY=440;state.distance=0;state.laneCooldown=0;
  } else if(current==="bubble"){
   state.bubbles=[];state.spawn=0;state.timeLeft=35;state.combo=0;
  }
 }
 function startGame(){if(!current)return;window.EMMO_GAMEPLAY?.enter(overlay,true);if(state.over)initState();state.paused=false;state.over=false;state.started=true;$("hdMessage").classList.add("is-hidden");$("hdPauseBtn").textContent="Ⅱ";last=performance.now();stopLoop();raf=requestAnimationFrame(loop);tone(540,.08);}
 function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;}
 function togglePause(){if(!current||state.over)return;if(state.paused){state.paused=false;last=performance.now();raf=requestAnimationFrame(loop);$("hdPauseBtn").textContent="Ⅱ";$("hdMessage").classList.add("is-hidden");}else pauseGame(false);}
 function pauseGame(hidden){if(!current||state.over||state.paused)return;state.paused=true;stopLoop();$("hdPauseBtn").textContent="▶";$("hdMessage").classList.remove("is-hidden");$("hdMessage").querySelector("strong").textContent=hidden?"Game paused":"Paused";$("hdMessage").querySelector("span").textContent=hidden?"App background mein thi. Wapas aakar resume karo.":"Thora sa break le lo!";$("hdStartBtn").textContent="▶ RESUME";}
 function loop(now){if(!current||state.paused||state.over)return;const dt=Math.min(.034,(now-last)/1000||0);last=now;update(dt);draw();if(!state.over)raf=requestAnimationFrame(loop);}
 function update(dt){state.elapsed+=dt;state.time+=dt;if(current==="breakout")updateBreakout(dt);if(current==="space")updateSpace(dt);if(current==="racer")updateRacer(dt);if(current==="bubble")updateBubble(dt);updateParticles(dt);$("hdLiveScore").textContent="SCORE "+state.score+"  •  ♥ "+state.lives;}
 function updateBreakout(dt){
  const p=state.paddle,b=state.ball,speed=430*state.scale;
  if(keys.left)p.x-=speed*dt;if(keys.right)p.x+=speed*dt;p.x=Math.max(p.w/2+12,Math.min(W-p.w/2-12,p.x));
  if(!b.launched){b.x=p.x;b.y=p.y-28;if(keys.action){b.launched=true;tone(420,.06);}return;}
  b.x+=b.vx*dt*60;b.y+=b.vy*dt*60;
  if(b.x<b.r||b.x>W-b.r){b.vx*=-1;impact(b.x,b.y,"#65e6ff");}
  if(b.y<b.r+30){b.vy=Math.abs(b.vy);impact(b.x,b.y,"#65e6ff");}
  if(b.y>H+20){state.lives--;if(state.lives<=0)return finish();b.launched=false;b.vy=-Math.abs(b.vy);return;}
  if(b.vy>0&&b.y+b.r>=p.y&&b.y-b.r<=p.y+p.h&&b.x>=p.x-p.w/2&&b.x<=p.x+p.w/2){b.vy=-Math.abs(b.vy);b.vx=((b.x-p.x)/(p.w/2))*5.2;impact(b.x,b.y,"#ff83c7");tone(620,.035);}
  for(const brick of state.bricks){if(brick.hp<=0)continue;if(b.x+b.r>brick.x&&b.x-b.r<brick.x+brick.w&&b.y+b.r>brick.y&&b.y-b.r<brick.y+brick.h){brick.hp--;b.vy*=-1;state.score+=10;impact(b.x,b.y,"hsl("+brick.hue+" 95% 70%)");tone(700+brick.hue,.025);break;}}
  if(state.bricks.every(x=>x.hp<=0)){state.score+=250;state.bricks.forEach(x=>x.hp=1);state.lives=Math.min(5,state.lives+1);}
 }
 function updateSpace(dt){
  const s=state.ship,move=420*state.scale;if(keys.left)s.x-=move*dt;if(keys.right)s.x+=move*dt;s.x=Math.max(35,Math.min(W-35,s.x));
  state.fire-=dt;if(keys.action&&state.fire<=0){state.bullets.push({x:s.x,y:s.y-28});state.fire=.19;tone(920,.025);}
  state.bullets.forEach(b=>b.y-=600*dt);state.bullets=state.bullets.filter(b=>b.y>-10);
  state.spawn-=dt;if(state.spawn<=0){state.enemies.push({x:40+Math.random()*(W-80),y:-35,r:17+Math.random()*10,v:100+Math.random()*80+state.score*.08,hue:Math.random()*360});state.spawn=Math.max(.3,1.1/state.scale-state.score*.0003);}
  state.enemies.forEach(e=>{e.y+=e.v*dt;e.x+=Math.sin((state.elapsed+e.y)*.012)*32*dt;});
  for(const e of state.enemies){for(const b of state.bullets){if(!b.dead&&Math.hypot(e.x-b.x,e.y-b.y)<e.r+8){e.dead=true;b.dead=true;state.score+=15;impact(e.x,e.y,"hsl("+e.hue+" 95% 68%)");tone(540+e.hue,.04);}}if(!e.dead&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+18){e.dead=true;state.lives--;state.shake=8;impact(s.x,s.y,"#ff638f");if(state.lives<=0)finish();}}
  state.enemies=state.enemies.filter(e=>!e.dead&&e.y<H+40);state.bullets=state.bullets.filter(b=>!b.dead);
  state.stars.forEach(a=>{a.y+=(45+a.z*80)*dt;if(a.y>H){a.y=0;a.x=Math.random()*W;}});
 }
 function updateRacer(dt){
  const lanes=[W*.31,W*.5,W*.69];state.laneCooldown-=dt;if(state.laneCooldown<=0&&(keys.left||keys.right)){state.lane=Math.max(0,Math.min(2,state.lane+(keys.left?-1:1)));state.laneCooldown=.22;}
  state.distance+=state.speed*dt;state.score=Math.floor(state.distance/12);
  state.spawn-=dt;if(state.spawn<=0){state.road.push({lane:Math.floor(Math.random()*3),y:-80,kind:Math.random()<.24?"coin":"car",hue:Math.random()*360});state.spawn=Math.max(.34,.8/state.scale-state.score*.00015);}
  state.road.forEach(o=>o.y+=state.speed*dt);for(const o of state.road){if(o.dead)continue;if(o.lane===state.lane&&o.y>state.carY-35&&o.y<state.carY+48){if(o.kind==="coin"){o.dead=true;state.score+=50;impact(lanes[state.lane],o.y,"#ffe17b");tone(820,.05);}else{o.dead=true;state.lives--;state.shake=10;impact(lanes[state.lane],o.y,"#ff6c91");tone(130,.12);if(state.lives<=0)finish();}}}
  state.road=state.road.filter(o=>!o.dead&&o.y<H+100);state.speed=Math.min(480*state.scale,240*state.scale+state.elapsed*4);
 }
 function updateBubble(dt){
  state.timeLeft-=dt;if(state.timeLeft<=0){finish();return;}state.spawn-=dt;
  if(state.spawn<=0){const r=22+Math.random()*28;state.bubbles.push({x:50+r+Math.random()*(W-100-2*r),y:H+50,r,vy:100+Math.random()*100,hue:Math.random()*360,life:5});state.spawn=.35+Math.random()*.45;}
  state.bubbles.forEach(b=>{b.y-=b.vy*dt;b.life-=dt;});state.bubbles=state.bubbles.filter(b=>b.y>-80&&b.life>0);
  $("hdGameHint").textContent="TIME "+Math.ceil(state.timeLeft)+"s  •  COMBO "+state.combo;
 }
 function updateParticles(dt){state.particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=80*dt;p.life-=dt;});state.particles=state.particles.filter(p=>p.life>0);state.shake=Math.max(0,state.shake-dt*24);}
 function impact(x,y,color){for(let i=0;i<9;i++){const a=Math.random()*Math.PI*2,v=45+Math.random()*180;state.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.3+Math.random()*.45,color});}}
 function draw(){
  if(!ctx||!state)return;ctx.save();if(state.shake)ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);
  const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#080d25");bg.addColorStop(.55,"#10183b");bg.addColorStop(1,"#08182b");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(130,160,255,.08)";ctx.lineWidth=1;for(let x=0;x<W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  if(current==="breakout")drawBreakout();if(current==="space")drawSpace();if(current==="racer")drawRacer();if(current==="bubble")drawBubble();
  state.particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(p.x,p.y,3+p.life*3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;ctx.restore();
 }
 function glowRect(x,y,w,h,r,color){ctx.save();ctx.shadowColor=color;ctx.shadowBlur=18;const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,color);g.addColorStop(1,"#17244b");ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();ctx.restore();}
 function drawBreakout(){const p=state.paddle,b=state.ball;ctx.fillStyle="#b9c8ff";ctx.font="800 18px system-ui";ctx.fillText("NEON BREAKOUT",28,38);state.bricks.forEach(x=>{if(x.hp>0)glowRect(x.x,x.y,x.w,x.h,6,"hsl("+x.hue+" 90% "+(x.hp>1?72:62)+"%)");});glowRect(p.x-p.w/2,p.y,p.w,p.h,9,"#62eaff");ctx.save();ctx.shadowColor="#fff";ctx.shadowBlur=22;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.restore();if(!b.launched)textCenter("TAP ● TO LAUNCH",420,"#dce7ff",18);}
 function drawSpace(){ctx.fillStyle="#fff";state.stars.forEach(a=>{ctx.globalAlpha=.25+a.z*.25;ctx.fillRect(a.x,a.y,a.z*2,a.z*2);});ctx.globalAlpha=1;textCenter("STAR DEFENDER",38,"#bdeaff",18);const s=state.ship;ctx.save();ctx.translate(s.x,s.y);ctx.shadowColor="#61e8ff";ctx.shadowBlur=24;ctx.fillStyle="#63dfff";ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(24,23);ctx.lineTo(0,13);ctx.lineTo(-24,23);ctx.closePath();ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(0,-4,6,0,Math.PI*2);ctx.fill();ctx.restore();state.bullets.forEach(b=>glowRect(b.x-3,b.y-12,6,20,4,"#fff"));state.enemies.forEach(e=>{ctx.save();ctx.shadowColor="hsl("+e.hue+" 90% 65%)";ctx.shadowBlur=20;ctx.fillStyle="hsl("+e.hue+" 90% 62%)";ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,Math.PI*2);ctx.fill();ctx.fillStyle="#10152f";ctx.beginPath();ctx.arc(e.x-6,e.y-3,3,0,Math.PI*2);ctx.arc(e.x+6,e.y-3,3,0,Math.PI*2);ctx.fill();ctx.restore();});}
 function drawRacer(){const lanes=[W*.31,W*.5,W*.69];ctx.fillStyle="#101d3b";ctx.beginPath();ctx.moveTo(W*.18,0);ctx.lineTo(W*.82,0);ctx.lineTo(W*.96,H);ctx.lineTo(W*.04,H);ctx.closePath();ctx.fill();ctx.strokeStyle="#7c8cff";ctx.lineWidth=4;ctx.setLineDash([32,24]);ctx.lineDashOffset=-state.distance*.5;[W*.4,W*.6].forEach(x=>{ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(W/2+(x-W/2)*1.8,H);ctx.stroke();});ctx.setLineDash([]);for(const o of state.road){if(o.kind==="coin"){ctx.save();ctx.shadowColor="#ffe17b";ctx.shadowBlur=18;ctx.fillStyle="#ffe17b";ctx.beginPath();ctx.arc(lanes[o.lane],o.y,13,0,Math.PI*2);ctx.fill();ctx.restore();}else glowRect(lanes[o.lane]-25,o.y-35,50,68,12,"hsl("+o.hue+" 85% 62%)");}glowRect(lanes[state.lane]-29,state.carY-40,58,90,15,"#67e7ff");ctx.fillStyle="#fff";ctx.fillRect(lanes[state.lane]-18,state.carY-24,36,10);textCenter("NEON RUSH",38,"#c6d0ff",18);}
 function drawBubble(){textCenter("BUBBLE POP",38,"#ffd6ef",18);textCenter("TIME "+Math.ceil(state.timeLeft)+"s",72,"#fff",22);state.bubbles.forEach(b=>{const g=ctx.createRadialGradient(b.x-b.r*.3,b.y-b.r*.4,2,b.x,b.y,b.r);g.addColorStop(0,"#fff");g.addColorStop(.25,"hsla("+b.hue+",100%,85%,.95)");g.addColorStop(1,"hsla("+b.hue+",90%,48%,.25)");ctx.save();ctx.shadowColor="hsl("+b.hue+" 95% 70%)";ctx.shadowBlur=24;ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(255,255,255,.85)";ctx.lineWidth=2;ctx.stroke();ctx.restore();});}
 function textCenter(t,y,c,size){ctx.fillStyle=c;ctx.font="900 "+size+"px system-ui";ctx.textAlign="center";ctx.fillText(t,W/2,y);ctx.textAlign="left";}
 function onPointerMove(e){if(!current||!state||state.paused||state.over)return;const p=point(e);if(current==="breakout")state.paddle.x=p.x;if(current==="space")state.ship.x=p.x;if(current==="racer"){const lanes=[W*.31,W*.5,W*.69];state.lane=lanes.reduce((a,x,i)=>Math.abs(x-p.x)<Math.abs(lanes[a]-p.x)?i:a,0);}}
 function onPointerDown(e){if(!current||!state||state.paused||state.over)return;const p=point(e);if(current==="breakout"){state.paddle.x=p.x;if(!state.ball.launched){state.ball.launched=true;tone(500,.05);}}else if(current==="space"){state.ship.x=p.x;state.bullets.push({x:p.x,y:state.ship.y-28});tone(850,.03);}else if(current==="racer"){const lanes=[W*.31,W*.5,W*.69];state.lane=lanes.reduce((a,x,i)=>Math.abs(x-p.x)<Math.abs(lanes[a]-p.x)?i:a,0);}else if(current==="bubble"){let hit=-1,dist=Infinity;state.bubbles.forEach((b,i)=>{const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<b.r+12&&d<dist){hit=i;dist=d;}});if(hit>=0){const b=state.bubbles.splice(hit,1)[0];state.combo++;state.score+=10+Math.min(50,state.combo*2);impact(b.x,b.y,"hsl("+b.hue+" 95% 75%)");tone(550+state.combo*18,.04);}else state.combo=0;}}
 function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
 function finish(){if(state.over)return;state.over=true;stopLoop();best[current]=Math.max(best[current]||0,state.score);save(STORE,best);renderBest();window.dispatchEvent(new CustomEvent("emmo:arcade",{detail:{type:"finish",game:"hd-"+current,score:state.score,won:false}}));$("hdMessage").classList.remove("is-hidden");$("hdMessage").querySelector("strong").textContent="ROUND COMPLETE";$("hdMessage").querySelector("span").textContent="Score "+state.score+" • Best "+best[current]+" • Dobara khelo!";$("hdStartBtn").textContent="↻ PLAY AGAIN";$("hdLiveScore").textContent="FINAL "+state.score;tone(240,.18);if(navigator.vibrate)navigator.vibrate([35,40,75]);}
 function tone(freq,duration){if(!prefs.sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.value=freq;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch(_){}}
 document.addEventListener("DOMContentLoaded",mount);
 window.EMMO_HD_ARCADE={games:games.map(g=>g.id),version:"1.0.0",open:openGame,close:closeGame};
})();