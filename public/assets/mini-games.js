/* Emmo Arcade v3 — mobile-first local games with level packs, sound and saved progress. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const read = (key,fallback) => {
    try { const value=JSON.parse(localStorage.getItem(key)||"null");return value&&typeof value==="object"?value:fallback; }
    catch (_) { return fallback; }
  };
  const write = (key,value) => { try { localStorage.setItem(key,JSON.stringify(value));return true; } catch (_) { return false; } };
  const PACKS = {
    snake: window.EMMO_SNAKE_PACK || {worlds:{},skins:{},maps:[[]],stages:[],achievements:[]},
    ttt: window.EMMO_TTT_PACK || {achievements:[],challenges:[]},
    ball: window.EMMO_BALL_PACK || {worlds:{},stages:[],powerups:[],achievements:[]}
  };
  const STORE_KEY = "emmo_local_game_records_v3";
  const ACHIEVEMENT_KEY = "emmo_arcade_badges_v3";
  const PREF_KEY = "emmo_arcade_preferences";
  const DAILY_KEY = "emmo_arcade_daily";
  const todayKey = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Karachi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const defaultRecords = {
    snake:{best:0,plays:0,wins:0,maxLevel:1,apples:0},
    ttt:{best:0,plays:0,wins:0,losses:0,draws:0,streak:0,bestStreak:0},
    ball:{best:0,plays:0,wins:0,maxLevel:1,bricks:0}
  };
  let records = Object.assign({},defaultRecords,read(STORE_KEY,{}));
  Object.keys(defaultRecords).forEach(k=>{records[k]=Object.assign({},defaultRecords[k],records[k]||{});});
  let badges = read(ACHIEVEMENT_KEY,{});
  let prefs = Object.assign({sound:true,haptics:true},read(PREF_KEY,{}));
  let daily = read(DAILY_KEY,{date:"",done:[]});
  if(daily.date!==todayKey){daily={date:todayKey,done:[]};write(DAILY_KEY,daily);}
  let audioContext = null;
  function careerEvent(type, detail = {}) {
    try { window.dispatchEvent(new CustomEvent("emmo:arcade", { detail: Object.assign({ type }, detail) })); }
    catch (_) {}
  }

  function persistRecords(){write(STORE_KEY,records);renderRecords();}
  function gameStat(id){return records[id]||{};}
  function saveRecord(id,score,won,extra){
    const row=gameStat(id);
    row.plays=(row.plays||0)+1;
    row.best=Math.max(row.best||0,score||0);
    if(won)row.wins=(row.wins||0)+1;
    if(extra){
      if(extra.level)row.maxLevel=Math.max(row.maxLevel||1,extra.level);
      if(extra.apples)row.apples=(row.apples||0)+extra.apples;
      if(extra.bricks)row.bricks=(row.bricks||0)+extra.bricks;
      if(extra.loss)row.losses=(row.losses||0)+1;
      if(extra.draw)row.draws=(row.draws||0)+1;
    }
    persistRecords();
    careerEvent("finish", { game: id, score: Number(score) || 0, won: Boolean(won), extra: extra || {} });
  }
  function unlockBadge(id,title,icon){
    if(badges[id])return;
    badges[id]={title:title,icon:icon||"🏅",date:todayKey};
    careerEvent("badge", { id, title, icon: icon || "🏅" });
    write(ACHIEVEMENT_KEY,badges);
    renderBadges();
    sound("badge");
    vibrate([35,45,70]);
    const status=$("arcadeBadgeToast");
    if(status){status.textContent=(icon||"🏅")+" Naya badge: "+title;status.classList.add("show");}
  }
  function renderBadges(){
    const root=$("arcadeAchievementShelf");if(!root)return;
    const list=Object.keys(badges).map(id=>badges[id]);
    root.innerHTML=list.length?list.slice(-12).reverse().map(x=>'<span class="arcade-badge" title="'+escapeHTML(x.title)+'">'+x.icon+' '+escapeHTML(x.title)+'</span>').join(""):'<span class="small-muted">Pehla badge jeetne ke liye game shuru karo! 🏅</span>';
  }
  function escapeHTML(value){
    return String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function markDaily(id){
    if(!daily.done.includes(id)){daily.done.push(id);write(DAILY_KEY,daily);}
    careerEvent("daily", { game: id });
    const node=$("dailyChallengeProgress");if(node)node.textContent=daily.done.length+" / 3 games completed";
  }
  function renderRecords(){
    const root=$("gamesLeaderboard");if(!root)return;
    const list=[
      ["🐍 Snake",gameStat("snake").best||0,gameStat("snake").wins||0],
      ["⭕ Tic-Tac-Toe",gameStat("ttt").wins||0,gameStat("ttt").wins||0],
      ["🏀 Ball Bounce",gameStat("ball").best||0,gameStat("ball").wins||0]
    ];
    root.innerHTML=list.map((x,i)=>'<div class="leaderboard-row"><span class="leaderboard-rank">'+(i+1)+'</span><strong>'+x[0]+'</strong><span>'+x[1]+' pts</span><small>'+x[2]+' wins</small></div>').join("");
    const top=$("gamesTotalPlays");if(top)top.textContent=String(["snake","ttt","ball"].reduce((n,k)=>n+(gameStat(k).plays||0),0));
    const sb=$("snakeBest");if(sb)sb.textContent="Best "+(gameStat("snake").best||0);
    const tb=$("tttNavBest");if(tb)tb.textContent=(gameStat("ttt").wins||0)+" Wins";
    const bb=$("ballBest");if(bb)bb.textContent="Best "+(gameStat("ball").best||0);
    const sn=$("snakeNavBest");if(sn)sn.textContent="Best "+(gameStat("snake").best||0);
    const bn=$("ballNavBest");if(bn)bn.textContent="Best "+(gameStat("ball").best||0);
  }

  // Sound is generated locally with Web Audio; no audio files are downloaded.
  function sound(kind){
    if(!prefs.sound)return;
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
      if(!audioContext)audioContext=new Ctx();
      if(audioContext.state==="suspended")audioContext.resume();
      const tones={eat:[560,780],bonus:[720,940,1180],hit:[180,120],level:[520,700,900],win:[620,780,980,1240],badge:[740,930],tap:[360]};
      const notes=tones[kind]||tones.tap;
      notes.forEach((hz,i)=>{
        const osc=audioContext.createOscillator(),gain=audioContext.createGain();
        osc.type=kind==="hit"?"triangle":"sine";osc.frequency.value=hz;
        gain.gain.setValueAtTime(0.0001,audioContext.currentTime+i*.065);
        gain.gain.exponentialRampToValueAtTime(0.055,audioContext.currentTime+i*.065+.012);
        gain.gain.exponentialRampToValueAtTime(0.0001,audioContext.currentTime+i*.065+.11);
        osc.connect(gain);gain.connect(audioContext.destination);
        osc.start(audioContext.currentTime+i*.065);osc.stop(audioContext.currentTime+i*.065+.12);
      });
    }catch(_){}
  }
  function vibrate(pattern){
    if(!prefs.haptics||!navigator.vibrate)return;
    try{navigator.vibrate(pattern);}catch(_){}
  }
  window.toggleArcadeSound=function(){
    prefs.sound=!prefs.sound;write(PREF_KEY,prefs);renderGlobalPrefs();
    if(prefs.sound)sound("tap");
  };
  window.toggleArcadeHaptics=function(){
    prefs.haptics=!prefs.haptics;write(PREF_KEY,prefs);renderGlobalPrefs();
    if(prefs.haptics)vibrate(25);
  };
  function renderGlobalPrefs(){
    const s=$("arcadeSoundButton"),h=$("arcadeHapticButton");
    if(s){s.textContent=prefs.sound?"🔊 Sound On":"🔇 Sound Off";s.setAttribute("aria-pressed",String(prefs.sound));}
    if(h){h.textContent=prefs.haptics?"📳 Vibration On":"📴 Vibration Off";h.setAttribute("aria-pressed",String(prefs.haptics));}
  }

  // One-game focus view on mobile keeps play controls easy to reach.
  // Full-viewport play layer. Existing game nodes move into a fixed stage/dock
  // and return to their cards when the player closes the game.
  let arcadeCurrentGame = null;
  let arcadeMovedNodes = [];
  const arcadeGameTitles = {snake:"🐍 Snake Challenge",ttt:"⭕ Tic-Tac-Toe Arena",ball:"🏀 Ball Bounce",hidden:"🔎 Hidden Treasures",memory:"🧠 Memory Garden"};
  function moveArcadeNode(node,target){
    if(!node||!target||!node.parentNode)return;
    const marker=document.createComment("arcade-node-restore");
    node.parentNode.insertBefore(marker,node);
    target.appendChild(node);
    arcadeMovedNodes.push({node:node,marker:marker});
  }
  function renderArcadeGuide(id){
    const guide=window.EMMO_ARCADE_GUIDES&&window.EMMO_ARCADE_GUIDES.games&&window.EMMO_ARCADE_GUIDES.games[id];
    if(!guide)return;
    const title=$("arcadeGuideTitle"),objective=$("arcadeGuideObjective"),controls=$("arcadeGuideControls"),tip=$("arcadeGuideTip");
    if(title)title.textContent=guide.title;
    if(objective)objective.textContent=guide.objective;
    if(controls)controls.textContent=guide.controls;
    if(tip)tip.textContent=guide.tip;
    const more=$("arcadeGuideMore");
    if(more)more.textContent=[guide.levels,guide.rewards,(guide.modes||[]).join(" • "),...(guide.detailedTips||[])].filter(Boolean).join("  ");
  }
  window.openArcadePlay=function(id,startNow){
    if(!["snake","ttt","ball","hidden","memory"].includes(id))return false;
    const overlay=$("arcadePlayOverlay"),stage=$("arcadeOverlayStage"),dock=$("arcadeOverlayDock");
    if(!overlay||!stage||!dock)return false;
    if(arcadeCurrentGame===id&&overlay.classList.contains("is-open")){
      if(startNow&&id==="snake")window.startSnake();
      if(startNow&&id==="ball")window.startBallGame();
      return true;
    }
    if(arcadeCurrentGame)window.closeArcadePlay();
    const card=$(id+"GameCard");
    if(!card)return false;
    stage.replaceChildren();dock.replaceChildren();arcadeMovedNodes=[];
    const stageSelectors=id==="ttt"
      ?[".ttt-score-strip",".ttt-streak-banner","#tttScore","#tttBoard","#tttStatus"]
      :id==="hidden"
        ?[".hidden-object-toolbar",".hidden-object-settings",".hidden-object-progress","#hiddenObjectBoard","#hiddenStatus","#hiddenTargetList"]
        :id==="memory"
          ?[".game-mini-stats",".game-settings-row","#memoryBoard","#memoryStatus",".game-hint-row"]
          :[".game-mini-stats",".game-progress",id==="snake"?"#snakeCanvas":"#ballCanvas",id==="snake"?"#snakeStatus":"#ballStatus"];
    stageSelectors.forEach(selector=>moveArcadeNode(card.querySelector(selector),stage));
    const dockSelectors=id==="snake"?[".game-actions",".game-pad"]:id==="ball"?[".game-actions",".ball-controls"]:id==="hidden"?[".hidden-object-actions"]:[".game-actions"];
    dockSelectors.forEach(selector=>moveArcadeNode(card.querySelector(selector),dock));
    const title=$("arcadePlayTitle");if(title)title.textContent=arcadeGameTitles[id];
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden","false");
    document.body.classList.add("arcade-play-active");
    arcadeCurrentGame=id;
    renderArcadeGuide(id);
    window.EMMO_GAMEPLAY?.enter(overlay,true);
    if(startNow&&id==="snake")window.startSnake();
    if(startNow&&id==="ball")window.startBallGame();
    return true;
  };
  window.closeArcadePlay=function(){
    const overlay=$("arcadePlayOverlay");
    if(!overlay||!arcadeCurrentGame)return;
    if(arcadeCurrentGame==="snake"&&snakeRunning)snakePauseInternal("Game pause hai. Dobara Start karo.");
    if(arcadeCurrentGame==="ball"&&ballRunning){
      ballRunning=false;cancelAnimationFrame(ballRAF);ballHUD("Game pause hai. Dobara Serve karo.");drawBall();
    }
    if(arcadeCurrentGame==="hidden"&&window.pauseHiddenObjectGame)window.pauseHiddenObjectGame();
    if(arcadeCurrentGame==="memory"&&window.pauseMemoryGame)window.pauseMemoryGame();
    window.EMMO_GAMEPLAY?.exit(overlay);
    for(let i=arcadeMovedNodes.length-1;i>=0;i--){
      const item=arcadeMovedNodes[i];
      if(item.marker.parentNode)item.marker.parentNode.insertBefore(item.node,item.marker);
      item.marker.remove();
    }
    arcadeMovedNodes=[];
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden","true");
    document.body.classList.remove("arcade-play-active");
    arcadeCurrentGame=null;
  };
  window.startBallPaddle=function(event,direction){
    if(!arcadeCurrentGame)window.openArcadePlay("ball",false);
    try{event.currentTarget.setPointerCapture(event.pointerId);}catch(_){}
    window.moveBallPaddle(direction);
    if(!ballRunning)window.startBallGame();
  };

  window.selectArcadeGame=function(id,scroll){
    const valid=["snake","ttt","ball","hidden","memory"];if(!valid.includes(id))return;
    if(arcadeCurrentGame&&arcadeCurrentGame!==id)window.closeArcadePlay();
    renderArcadeGuide(id);
    document.querySelectorAll("[data-game-select]").forEach(btn=>btn.classList.toggle("active",btn.dataset.gameSelect===id));
    document.querySelectorAll("[data-game-card]").forEach(card=>{
      const match=card.dataset.gameCard===id;
      card.classList.toggle("mobile-game-hidden",!match);
      card.classList.toggle("mobile-game-active",match);
    });
    if(scroll!==false){
      const card=$(id+"GameCard");
      if(card&&window.matchMedia("(max-width: 760px)").matches)card.scrollIntoView({behavior:"smooth",block:"start"});
    }
    sound("tap");
  };
  window.toggleGameFullscreen=async function(id){
    const card=$(id);if(!card)return;
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(card.requestFullscreen)await card.requestFullscreen();
      else if(card.webkitRequestFullscreen)card.webkitRequestFullscreen();
    }catch(_){
      if($("arcadeBadgeToast")){$("arcadeBadgeToast").textContent="Full-screen is browser support par depend karta hai."; $("arcadeBadgeToast").classList.add("show");}
    }
  };
  window.resetAllGameRecords=function(){
    if(!confirm("Saare game records aur badges clear kar dein?"))return;
    records=JSON.parse(JSON.stringify(defaultRecords));badges={};daily={date:todayKey,done:[]};
    write(STORE_KEY,records);write(ACHIEVEMENT_KEY,badges);write(DAILY_KEY,daily);
    renderRecords();renderBadges();if($("dailyChallengeProgress"))$("dailyChallengeProgress").textContent="0 / 3 games completed";
  };

  // ==========================================================
  // SNAKE: 30-stage procedural arcade, world skins, bonus food
  // ==========================================================
  const snakeCanvas=$("snakeCanvas"),sctx=snakeCanvas?snakeCanvas.getContext("2d"):null;
  const SGRID=20,SCELL=18,SIZE=360;
  const snakeSpeed={easy:165,normal:128,hard:94,pro:76};
  let snake=[],snakeFood={x:15,y:10},snakeBonus=null,snakeWalls=[],snakeDirection={x:1,y:0},snakeNext={x:1,y:0};
  let snakeScore=0,snakeLevel=1,snakeLives=3,snakeFoods=0,snakeCombo=0,snakeTimer=null,snakeRunning=false,snakeRecorded=false,snakeShield=0,snakeStartAt=0,snakeFoodTotal=0;
  let snakeWorld="garden",snakeSkin="mint";
  function snakeDiff(){return $("snakeDifficulty")?.value||"normal";}
  function snakeMission(){return $("snakeMission")?.value||"endless";}
  function snakeWorldData(){return PACKS.snake.worlds[snakeWorld]||PACKS.snake.worlds.garden||{background:"#10251f",grid:"#244238",snake:"#45d6a4",head:"#b8ffe6",food:"#ff718d",bonus:"#ffd166"};}
  function snakeTickRate(){
    const base=snakeSpeed[snakeDiff()]||128,stage=PACKS.snake.stages[Math.min(snakeLevel-1,(PACKS.snake.stages||[]).length-1)]||{};
    return Math.max(55,base-(stage.speedBoost||0)*100);
  }
  function snakeBuildWalls(){
    const maps=PACKS.snake.maps||[[]],stage=(PACKS.snake.stages||[])[(snakeLevel-1)%Math.max(1,(PACKS.snake.stages||[]).length)]||{};
    const wallMap=maps[stage.wallMap||0]||[];
    snakeWalls=wallMap.map(p=>({x:p[0],y:p[1]}));
  }
  function snakeFreeCell(){
    let point,attempt=0;
    do{
      point={x:Math.floor(Math.random()*SGRID),y:Math.floor(Math.random()*SGRID)};
      attempt++;
    }while(attempt<500&&(snake.some(p=>p.x===point.x&&p.y===point.y)||snakeWalls.some(p=>p.x===point.x&&p.y===point.y)||(snakeBonus&&snakeBonus.x===point.x&&snakeBonus.y===point.y)));
    return point;
  }
  function snakeDraw(){
    if(!sctx)return;
    const theme=snakeWorldData(),skin=PACKS.snake.skins[snakeSkin]||PACKS.snake.skins.mint;
    sctx.clearRect(0,0,SIZE,SIZE);sctx.fillStyle=theme.background;sctx.fillRect(0,0,SIZE,SIZE);
    sctx.strokeStyle=theme.grid;sctx.lineWidth=1;
    for(let i=0;i<=SGRID;i++){
      sctx.beginPath();sctx.moveTo(i*SCELL,0);sctx.lineTo(i*SCELL,SIZE);sctx.stroke();
      sctx.beginPath();sctx.moveTo(0,i*SCELL);sctx.lineTo(SIZE,i*SCELL);sctx.stroke();
    }
    snakeWalls.forEach(p=>{
      sctx.fillStyle="rgba(5,12,24,.75)";sctx.beginPath();sctx.roundRect(p.x*SCELL+1,p.y*SCELL+1,SCELL-2,SCELL-2,4);sctx.fill();
      sctx.strokeStyle="rgba(255,255,255,.12)";sctx.stroke();
    });
    sctx.fillStyle=theme.food;sctx.shadowColor=theme.food;sctx.shadowBlur=12;sctx.beginPath();sctx.arc(snakeFood.x*SCELL+9,snakeFood.y*SCELL+9,6,0,Math.PI*2);sctx.fill();sctx.shadowBlur=0;
    if(snakeBonus){
      sctx.fillStyle=theme.bonus;sctx.shadowColor=theme.bonus;sctx.shadowBlur=18;sctx.beginPath();sctx.arc(snakeBonus.x*SCELL+9,snakeBonus.y*SCELL+9,7,0,Math.PI*2);sctx.fill();sctx.shadowBlur=0;
      sctx.fillStyle="#18212e";sctx.font="bold 10px sans-serif";sctx.textAlign="center";sctx.fillText("★",snakeBonus.x*SCELL+9,snakeBonus.y*SCELL+12);
    }
    snake.forEach((p,i)=>{
      const body=i===0?(skin.head||theme.head):(skin.body||theme.snake);
      sctx.fillStyle=body;sctx.shadowColor=body;sctx.shadowBlur=i===0?9:3;sctx.beginPath();sctx.roundRect(p.x*SCELL+1,p.y*SCELL+1,SCELL-2,SCELL-2,i===0?7:5);sctx.fill();sctx.shadowBlur=0;
      if(i===0){
        sctx.fillStyle="#10202a";
        if(snakeDirection.x!==0){
          sctx.beginPath();sctx.arc(p.x*SCELL+10,p.y*SCELL+6,1.6,0,Math.PI*2);sctx.arc(p.x*SCELL+10,p.y*SCELL+12,1.6,0,Math.PI*2);sctx.fill();
        }else{
          sctx.beginPath();sctx.arc(p.x*SCELL+6,p.y*SCELL+10,1.6,0,Math.PI*2);sctx.arc(p.x*SCELL+12,p.y*SCELL+10,1.6,0,Math.PI*2);sctx.fill();
        }
      }
    });
    if(!snakeRunning){
      sctx.fillStyle="rgba(4,10,20,.42)";sctx.fillRect(0,0,SIZE,SIZE);
      sctx.fillStyle="#fff";sctx.textAlign="center";sctx.font="800 18px system-ui";
      sctx.fillText(snakeScore?"PAUSE / READY":"SNAKE CHALLENGE",SIZE/2,SIZE/2);
      sctx.font="12px system-ui";sctx.fillText("Swipe ya arrow buttons use karo",SIZE/2,SIZE/2+24);
    }
  }
  function snakeHUD(message){
    if($("snakeScore"))$("snakeScore").textContent=snakeScore+" pts";
    if($("snakeLevel"))$("snakeLevel").textContent="Level "+snakeLevel;
    if($("snakeLives"))$("snakeLives").textContent="❤".repeat(Math.max(0,snakeLives))+"♡".repeat(Math.max(0,3-snakeLives));
    if($("snakeBest"))$("snakeBest").textContent="Best "+(gameStat("snake").best||0);
    if($("snakeCombo"))$("snakeCombo").textContent="Combo ×"+Math.max(1,snakeCombo);
    if($("snakeLevelProgress"))$("snakeLevelProgress").style.width=(snakeFoods%5)*20+"%";
    if(message&&$("snakeStatus"))$("snakeStatus").textContent=message;
  }
  function snakePlaceFood(){
    snakeFood=snakeFreeCell();
    if(snakeFoods>0&&snakeFoods%4===3)snakeBonus=Object.assign(snakeFreeCell(),{expires:Date.now()+6500});
    else snakeBonus=null;
  }
  function snakeNewPosition(){
    snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10}];
    snakeDirection={x:1,y:0};snakeNext={x:1,y:0};
    snakeBonus=null;snakeBuildWalls();snakePlaceFood();
  }
  function snakeReset(){
    if(snakeTimer)clearInterval(snakeTimer);snakeTimer=null;snakeRunning=false;
    snakeScore=0;snakeLevel=1;snakeLives=3;snakeFoods=0;snakeCombo=0;snakeShield=0;snakeStartAt=Date.now();snakeRecorded=false;snakeFoodTotal=0;
    snakeWorld=$("snakeWorld")?.value||"garden";snakeSkin=$("snakeSkin")?.value||"mint";
    snakeNewPosition();snakeHUD("Mission chuno aur Start dabao.");snakeDraw();
  }
  function snakePauseInternal(text){
    snakeRunning=false;if(snakeTimer)clearInterval(snakeTimer);snakeTimer=null;snakeHUD(text||"Game pause hai. Resume dabao.");snakeDraw();
  }
  function snakeFinish(won,text){
    snakePauseInternal(text);
    if(!snakeRecorded){saveRecord("snake",snakeScore,won,{level:snakeLevel,apples:snakeFoods});snakeRecorded=true;}
    if(won){markDaily("snake");sound("win");vibrate([40,50,90]);}
  }
  function snakeCrash(){
    if(snakeShield>Date.now()){
      snakeShield=0;snakeNewPosition();sound("bonus");vibrate(25);snakeHUD("Shield ne bacha liya! 🛡");return;
    }
    snakeLives--;snakeCombo=0;sound("hit");vibrate([35,35,35]);
    if(snakeLives<=0){snakeFinish(false,"Game over! "+snakeScore+" points. Naya round try karo.");return;}
    snakeNewPosition();snakeHUD("Ek life kam — "+snakeLives+" lives baqi. Himmat!");snakeDraw();
  }
  function snakeTick(){
    if(snakeMission()==="survival"&&Date.now()-snakeStartAt>=90000){snakeFinish(true,"90 seconds survival mission complete!");return;}
    snakeDirection=snakeNext;
    if(snakeBonus&&Date.now()>snakeBonus.expires)snakeBonus=null;
    const head={x:snake[0].x+snakeDirection.x,y:snake[0].y+snakeDirection.y};
    const ate=head.x===snakeFood.x&&head.y===snakeFood.y;
    const body=ate?snake:snake.slice(0,-1);
    const hitWall=snakeWalls.some(p=>p.x===head.x&&p.y===head.y);
    if(head.x<0||head.y<0||head.x>=SGRID||head.y>=SGRID||hitWall||body.some(p=>p.x===head.x&&p.y===head.y)){snakeCrash();return;}
    snake.unshift(head);
    if(ate){
      snakeFoods++;snakeFoodTotal++;snakeCombo=Math.min(5,snakeCombo+1);
      const points=10*Math.max(1,snakeCombo);snakeScore+=points;
      snakePlaceFood();sound("eat");vibrate(12);
      if(snakeFoods===1)unlockBadge("snake-first","Pehla Apple","🍎");
      if(snakeScore>=100)unlockBadge("snake-100","Century","💯");
      if(snakeFoods>=10&&snakeLives===3)unlockBadge("snake-survive","Survivor","🛡");
      if(snakeScore>=500)unlockBadge("snake-500","Snake Champion","🏆");
      if(snakeMission()==="ten"&&snakeFoods>=10){snakeFinish(true,"10 apples mission complete! 🏆");return;}
      if(snakeMission()==="twenty"&&snakeFoods>=20){snakeFinish(true,"20 apples champion! 👑");return;}
      if(snakeMission()==="survival"&&Date.now()-snakeStartAt>=90000){snakeFinish(true,"90 seconds survival complete!");return;}
      if(snakeFoods%5===0){
        snakeLevel++;snakeBuildWalls();snakeNewPosition();sound("level");
        if(snakeLevel>=5)unlockBadge("snake-five","Speed Star","⚡");
        snakeHUD("Level "+snakeLevel+" unlocked! Ab maze aur tez hai.");
        if(snakeTimer){clearInterval(snakeTimer);snakeTimer=setInterval(snakeTick,snakeTickRate());}
      }else snakeHUD("+"+points+" points! "+(snakeCombo>1?"Combo ×"+snakeCombo:""));
    }else snake.pop();
    if(snakeBonus&&head.x===snakeBonus.x&&head.y===snakeBonus.y){
      snakeScore+=50;snakeBonus=null;snakeShield=Date.now()+6500;sound("bonus");vibrate([20,35,50]);snakeHUD("Golden fruit! +50 aur shield mil gaya ✨");
    }
    snakeHUD();snakeDraw();
  }
  function snakeStart(){
    if(snakeRunning)return;
    if(!snake.length||snakeLives<=0)snakeReset();
    snakeRunning=true;snakeRecorded=false;
    if(snakeTimer)clearInterval(snakeTimer);
    snakeTimer=setInterval(snakeTick,snakeTickRate());snakeHUD("Chalo! Food khao aur walls se bacho.");snakeDraw();sound("tap");
  }
  window.startSnake=snakeStart;
  window.pauseSnake=function(){if(snakeRunning)snakePauseInternal("Game pause hai. Resume dabao.");else snakeStart();};
  window.resetSnake=snakeReset;
  window.snakeTurn=function(way){
    if(!arcadeCurrentGame)window.openArcadePlay("snake",false);
    const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    const d=dirs[way];if(!d)return;
    if(d.x===-snakeDirection.x&&d.y===-snakeDirection.y)return;
    snakeNext=d;if(!snakeRunning)snakeStart();sound("tap");
  };
  if(snakeCanvas){
    let swipePointer=null,swipeX=0,swipeY=0;
    snakeCanvas.addEventListener("pointerdown",event=>{
      if(event.pointerType==="mouse"&&event.button!==0)return;
      swipePointer=event.pointerId;swipeX=event.clientX;swipeY=event.clientY;
      if(!arcadeCurrentGame)window.openArcadePlay("snake",false);
      try{snakeCanvas.setPointerCapture(event.pointerId);}catch(_){}
      if(!snakeRunning)snakeStart();
      event.preventDefault();
    },{passive:false});
    snakeCanvas.addEventListener("pointerup",event=>{
      if(swipePointer!==event.pointerId)return;
      const dx=event.clientX-swipeX,dy=event.clientY-swipeY;
      if(Math.max(Math.abs(dx),Math.abs(dy))>=18){
        if(Math.abs(dx)>Math.abs(dy))window.snakeTurn(dx>0?"right":"left");
        else window.snakeTurn(dy>0?"down":"up");
      }
      swipePointer=null;event.preventDefault();
      try{snakeCanvas.releasePointerCapture(event.pointerId);}catch(_){}
    },{passive:false});
    snakeCanvas.addEventListener("pointercancel",event=>{if(swipePointer===event.pointerId)swipePointer=null;});
    snakeCanvas.addEventListener("lostpointercapture",()=>{swipePointer=null;});
  }
  ["snakeDifficulty","snakeMission","snakeWorld","snakeSkin"].forEach(id=>{
    if($(id))$(id).addEventListener("change",()=>{
      if(id==="snakeWorld"||id==="snakeSkin")snakeDraw();
      if(id==="snakeDifficulty"&&snakeRunning){snakePauseInternal("Speed badal di. Resume dabao.");}
      write(PREF_KEY,Object.assign(prefs,{[id]:$(id).value}));
    });
  });

  // ==========================================================
  // TIC-TAC-TOE: expert AI, two-player, 3/5 match series
  // ==========================================================
  let board=["","","","","","","","",""],tttBusy=false,tttRoundOver=false,tttTurn="X";
  let series={you:0,cpu:0,draw:0,rounds:0},tttStreak=gameStat("ttt").streak||0;
  const winLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function tttMode(){return $("tttMode")?.value||"cpu";}
  function tttDifficulty(){return $("tttDifficulty")?.value||"medium";}
  function tttFormat(){return $("tttFormat")?.value||"single";}
  function tttTarget(){return tttFormat()==="best5"?3:tttFormat()==="best3"?2:1;}
  function tttMaxRounds(){return tttFormat()==="best5"?5:tttFormat()==="best3"?3:1;}
  function tttWinner(b){
    for(const line of winLines){const [a,c,d]=line;if(b[a]&&b[a]===b[c]&&b[c]===b[d])return {mark:b[a],line};}
    return b.every(Boolean)?{mark:"draw",line:[]}:null;
  }
  function minimax(b,isMax,depth){
    const result=tttWinner(b);
    if(result){if(result.mark==="O")return 10-depth;if(result.mark==="X")return depth-10;return 0;}
    let best=isMax?-Infinity:Infinity;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=isMax?"O":"X";const score=minimax(b,!isMax,depth+1);b[i]="";best=isMax?Math.max(best,score):Math.min(best,score);}
    return best;
  }
  function findImmediate(mark){
    for(let i=0;i<9;i++)if(!board[i]){board[i]=mark;const result=tttWinner(board);board[i]="";if(result&&result.mark===mark)return i;}
    return -1;
  }
  function computerMove(){
    const free=board.map((v,i)=>v?null:i).filter(v=>v!==null);
    if(!free.length)return;
    let choice=-1;
    if(tttDifficulty()==="easy"){choice=free[Math.floor(Math.random()*free.length)];}
    else if(tttDifficulty()==="medium"){
      choice=findImmediate("O");if(choice<0)choice=findImmediate("X");
      if(choice<0&&!board[4])choice=4;
      if(choice<0){const corners=[0,2,6,8].filter(i=>!board[i]);choice=corners.length?corners[Math.floor(Math.random()*corners.length)]:free[Math.floor(Math.random()*free.length)];}
    }else{
      let best=-Infinity;
      for(const i of free){board[i]="O";const score=minimax(board,false,0);board[i]="";if(score>best){best=score;choice=i;}}
    }
    if(choice>=0)board[choice]="O";
  }
  function renderTTT(message,winningLine){
    document.querySelectorAll("#tttBoard [data-cell]").forEach((button,i)=>{
      button.textContent=board[i];button.disabled=Boolean(board[i])||tttBusy||tttRoundOver;
      button.classList.toggle("x-cell",board[i]==="X");button.classList.toggle("o-cell",board[i]==="O");
      button.classList.toggle("win-cell",Boolean(winningLine&&winningLine.includes(i)));
    });
    if($("tttStatus")&&message)$("tttStatus").textContent=message;
    if($("tttScore"))$("tttScore").textContent="🏆 "+series.you+" — "+series.cpu;
    if($("tttDraws"))$("tttDraws").textContent="Draws "+series.draw;
    if($("tttStreak"))$("tttStreak").textContent="Winning streak: "+tttStreak+" 🔥";
  }
  function finishTTT(){
    const result=tttWinner(board);if(!result)return false;
    tttRoundOver=true;series.rounds++;
    if(result.mark==="X")series.you++;
    else if(result.mark==="O")series.cpu++;
    else series.draw++;
    sound(result.mark==="draw"?"tap":"win");vibrate(result.mark==="X"?[35,45,90]:25);
    const matchDone=series.you>=tttTarget()||series.cpu>=tttTarget()||series.rounds>=tttMaxRounds();
    let lineMessage=result.mark==="X"?"Tum jeet gayi! 🎉":result.mark==="O"?(tttMode()==="cpu"?"Computer jeet gaya. Dobara try karo!":"Player O jeeta!"):"Match draw ho gaya.";
    renderTTT((matchDone?lineMessage+" Match complete!":"Round complete — "+lineMessage+" Next Round dabao."),result.line);
    if(matchDone){
      const won=series.you>series.cpu,draw=series.you===series.cpu;
      if($("tttMatchResult"))$("tttMatchResult").textContent=won?"🏆 Match tumne jeeta!":draw?"Match draw!":"Computer ne match jeeta.";
      const row=gameStat("ttt");row.plays=(row.plays||0)+1;
      if(won){row.wins=(row.wins||0)+1;row.streak=(row.streak||0)+1;row.bestStreak=Math.max(row.bestStreak||0,row.streak);tttStreak=row.streak;unlockBadge("ttt-first","First Win","🥇");markDaily("ttt");}
      else if(draw){row.draws=(row.draws||0)+1;if(tttDifficulty()==="hard")unlockBadge("ttt-perfect","Perfect Draw","⭕");}
      else {row.losses=(row.losses||0)+1;row.streak=0;tttStreak=0;}
      if(won&&tttDifficulty()==="hard")unlockBadge("ttt-expert","Expert Ko Harao","🧠");
      if(won&&tttFormat()==="best5")unlockBadge("ttt-five","Match Master","🏆");
      if(row.streak>=3)unlockBadge("ttt-streak3","Hat-trick","🔥");
      records.ttt=row;persistRecords();
      careerEvent("finish", { game: "ttt", score: series.you * 100 + series.draw * 25, won, extra: { wins: series.you, draws: series.draw } });
    }
    return true;
  }
  function playTTT(index){
    if(!arcadeCurrentGame)window.openArcadePlay("ttt",false);
    if(tttBusy||tttRoundOver||board[index])return;
    if(tttMode()==="two"){
      const mark=tttTurn;board[index]=mark;tttTurn=mark==="X"?"O":"X";
      if(!finishTTT())renderTTT(tttTurn==="X"?"Player X ki bari — X lagao.":"Player O ki bari — O lagao.");
      sound("tap");vibrate(15);return;
    }
    board[index]="X";sound("tap");vibrate(12);
    if(finishTTT())return;
    tttBusy=true;renderTTT("Computer soch raha hai…");
    setTimeout(()=>{computerMove();tttBusy=false;if(!finishTTT())renderTTT("Tumhari bari — X lagao.");},tttDifficulty()==="hard"?300:180);
  }
  window.resetTicTacToe=function(){
    board=["","","","","","","","",""];tttBusy=false;tttRoundOver=false;tttTurn="X";series={you:0,cpu:0,draw:0,rounds:0};
    if($("tttMatchResult"))$("tttMatchResult").textContent="";renderTTT(tttMode()==="two"?"Player X ki bari.":"Tum X ho — computer O.");
  };
  window.nextTicTacToeRound=function(){
    if(!tttRoundOver)return;
    const matchDone=series.you>=tttTarget()||series.cpu>=tttTarget()||series.rounds>=tttMaxRounds();
    if(matchDone){window.resetTicTacToe();return;}
    board=["","","","","","","","",""];tttBusy=false;tttRoundOver=false;tttTurn="X";
    renderTTT(tttMode()==="two"?"Agla round — Player X ki bari.":"Agla round — tumhari bari.");
  };
  if($("tttBoard"))$("tttBoard").addEventListener("click",e=>{const cell=e.target.closest("[data-cell]");if(cell)playTTT(Number(cell.dataset.cell));});
  ["tttMode","tttDifficulty","tttFormat"].forEach(id=>{if($(id))$(id).addEventListener("change",()=>window.resetTicTacToe());});

  // ==========================================================
  // BALL BOUNCE: 20 levels, armored bricks, moving rails, powerups
  // ==========================================================
  const ballCanvas=$("ballCanvas"),bctx=ballCanvas?ballCanvas.getContext("2d"):null;
  const BW=360,BH=440;
  let ball={x:180,y:385,vx:2.7,vy:-3.8,r:7},paddle={x:134,y:409,w:92,h:12};
  let bricks=[],powerups=[],rail={x:45,vx:1.6},ballScore=0,ballLevel=1,ballLives=3,ballRunning=false,ballRAF=0,lastFrame=0,paddleMove=0,ballRecorded=false,ballShield=0,ballBricksHit=0,ballPowerCounts={},ballCombo=0;
  const ballSpeed={easy:.8,normal:1,hard:1.22,pro:1.42};
  function ballDiff(){return $("ballDifficulty")?.value||"normal";}
  function ballStage(){return PACKS.ball.stages[Math.min(ballLevel-1,PACKS.ball.stages.length-1)]||PACKS.ball.stages[0];}
  function ballTheme(){return PACKS.ball.worlds[$("ballWorld")?.value||"classic"]||PACKS.ball.worlds.classic;}
  function ballResetServe(){
    ball={x:paddle.x+paddle.w/2,y:paddle.y-12,vx:(Math.random()>.5?2.7:-2.7),vy:-3.8*(ballSpeed[ballDiff()]||1),r:7};
  }
  function buildBricks(){
    bricks=[];powerups=[];const stage=ballStage();
    stage.rows.forEach((row,r)=>row.forEach((hp,c)=>{
      if(!hp)return;
      bricks.push({x:9+c*43,y:54+r*25,w:38,h:17,hp:hp,max:hp,color:(r+c+ballLevel)%5});
    }));
    rail={x:32,vx:stage.railSpeed||1.5};
  }
  function drawBall(){
    if(!bctx)return;
    const theme=ballTheme();bctx.clearRect(0,0,BW,BH);bctx.fillStyle=theme.background;bctx.fillRect(0,0,BW,BH);
    bctx.strokeStyle=theme.grid;bctx.lineWidth=1;
    for(let y=20;y<BH;y+=30){bctx.beginPath();bctx.moveTo(0,y);bctx.lineTo(BW,y);bctx.stroke();}
    for(let i=0;i<26;i++){const x=(i*67+ballLevel*13)%BW,y=(i*43+ballLevel*19)%BH;bctx.fillStyle="rgba(255,255,255,.22)";bctx.fillRect(x,y,1.4,1.4);}
    const stage=ballStage();
    if(stage.movingRail){
      bctx.fillStyle="rgba(255,255,255,.18)";bctx.fillRect(rail.x,stage.railY,112,6);
      bctx.fillStyle="#fff";bctx.fillRect(rail.x+8,stage.railY,96,2);
    }
    bricks.forEach(b=>{
      if(b.hp<=0)return;
      const color=theme.bricks[b.color]||"#f5c451";
      const grad=bctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h);grad.addColorStop(0,color);grad.addColorStop(1,"#1a2437");
      bctx.fillStyle=grad;bctx.beginPath();bctx.roundRect(b.x,b.y,b.w,b.h,4);bctx.fill();
      bctx.strokeStyle=color;bctx.lineWidth=1.1;bctx.stroke();
      if(b.hp>1){bctx.fillStyle="#fff";bctx.font="bold 9px system-ui";bctx.textAlign="center";bctx.fillText(String(b.hp),b.x+b.w/2,b.y+12);}
      bctx.fillStyle="rgba(255,255,255,.32)";bctx.fillRect(b.x+4,b.y+3,b.w-8,2);
    });
    powerups.forEach(p=>{
      bctx.fillStyle=p.color;bctx.shadowColor=p.color;bctx.shadowBlur=10;bctx.beginPath();bctx.arc(p.x,p.y,8,0,Math.PI*2);bctx.fill();bctx.shadowBlur=0;
      bctx.fillStyle="#142033";bctx.font="bold 10px system-ui";bctx.textAlign="center";bctx.fillText(p.icon,p.x,p.y+3);
    });
    if(ballShield>Date.now()){
      bctx.strokeStyle="#55d6a4";bctx.lineWidth=4;bctx.beginPath();bctx.moveTo(0,432);bctx.lineTo(BW,432);bctx.stroke();
    }
    bctx.fillStyle=theme.paddle;bctx.shadowColor=theme.paddle;bctx.shadowBlur=10;bctx.beginPath();bctx.roundRect(paddle.x,paddle.y,paddle.w,paddle.h,7);bctx.fill();bctx.shadowBlur=0;
    bctx.fillStyle=theme.ball;bctx.shadowColor=theme.ball;bctx.shadowBlur=16;bctx.beginPath();bctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);bctx.fill();bctx.shadowBlur=0;
    if(!ballRunning){
      bctx.fillStyle="rgba(5,10,18,.37)";bctx.fillRect(0,0,BW,BH);
      bctx.fillStyle="#fff";bctx.textAlign="center";bctx.font="800 18px system-ui";bctx.fillText(ballLives<=0?"GAME OVER":"READY?",BW/2,BH/2);
      bctx.font="12px system-ui";bctx.fillText(ballLives<=0?"New Game dabao":"Serve dabao aur bricks todo",BW/2,BH/2+24);
    }
  }
  function ballHUD(message){
    if($("ballScore"))$("ballScore").textContent=ballScore+" pts";
    if($("ballLevel"))$("ballLevel").textContent="Level "+ballLevel+" / "+PACKS.ball.stages.length;
    if($("ballLives"))$("ballLives").textContent="❤".repeat(Math.max(0,ballLives))+"♡".repeat(Math.max(0,3-ballLives));
    if($("ballBest"))$("ballBest").textContent="Best "+(gameStat("ball").best||0);
    if($("ballLevelProgress"))$("ballLevelProgress").style.width=Math.max(0,100-bricks.filter(b=>b.hp>0).length/Math.max(1,bricks.length)*100)+"%";
    if(message&&$("ballStatus"))$("ballStatus").textContent=message;
    if($("ballPowerStatus"))$("ballPowerStatus").textContent=ballShield>Date.now()?"🛡 Shield active": "Power-ups ready";
  }
  function resetBallGameState(){
    ballRunning=false;cancelAnimationFrame(ballRAF);lastFrame=0;paddleMove=0;
    ballScore=0;ballLevel=1;ballLives=3;ballRecorded=false;ballShield=0;ballBricksHit=0;ballPowerCounts={};paddle={x:134,y:409,w:92,h:12};
    buildBricks();ballResetServe();ballHUD("20 levels ka challenge — Serve dabao.");drawBall();
  }
  function ballStop(message,won){
    ballRunning=false;cancelAnimationFrame(ballRAF);
    if(!ballRecorded){saveRecord("ball",ballScore,won,{level:ballLevel,bricks:ballBricksHit});ballRecorded=true;}
    if(won){markDaily("ball");unlockBadge("ball-twenty","Arcade Legend","👑");sound("win");vibrate([40,50,90]);}
    ballHUD(message);drawBall();
  }
  function ballPowerup(type,x,y){
    const data=(PACKS.ball.powerups||[]).find(p=>p.id===type)||{name:type,icon:"★",color:"#fff"};
    powerups.push({type:type,x:x,y:y,vy:2.2,icon:data.icon,color:data.color});
  }
  function applyBallPower(p){
    ballPowerCounts[p.type]=(ballPowerCounts[p.type]||0)+1;
    if(p.type==="wide")paddle.w=Math.min(160,paddle.w+30);
    if(p.type==="slow"){ball.vx*=.75;ball.vy*=.75;}
    if(p.type==="life")ballLives=Math.min(5,ballLives+1);
    if(p.type==="shield")ballShield=Date.now()+12000;
    if(p.type==="blast"){
      bricks.forEach(b=>{if(b.hp>0&&Math.abs(b.x+19-p.x)<100&&Math.abs(b.y+8-p.y)<90){b.hp=0;ballScore+=15;ballBricksHit++;}});
    }
    sound("bonus");vibrate([20,30,45]);
    if(Object.keys(ballPowerCounts).length>=5)unlockBadge("ball-power","Power Player","✨");
    ballHUD((PACKS.ball.powerups.find(x=>x.id===p.type)||{}).name+" power-up mil gaya!");
  }
  function ballBrickCollision(){
    let hit=false;
    bricks.forEach(b=>{
      if(b.hp<=0)return;
      const closestX=Math.max(b.x,Math.min(ball.x,b.x+b.w)),closestY=Math.max(b.y,Math.min(ball.y,b.y+b.h));
      const dx=ball.x-closestX,dy=ball.y-closestY;
      if(dx*dx+dy*dy<=ball.r*ball.r){
        b.hp--;ballBricksHit++;ballScore+=10;
        if(Math.abs(dx)>Math.abs(dy))ball.vx*=-1;else ball.vy*=-1;
        if(b.hp<=0&&Math.random()<ballStage().powerChance){
          const types=["wide","slow","life","shield","blast"];
          ballPowerup(types[Math.floor(Math.random()*types.length)],b.x+b.w/2,b.y+b.h/2);
        }
        hit=true;return;
      }
    });
    return hit;
  }
  function ballFrame(time){
    if(!ballRunning)return;
    const delta=Math.min(2.3,(time-lastFrame)/16.67||1);lastFrame=time;
    paddle.x=Math.max(0,Math.min(BW-paddle.w,paddle.x+paddleMove*5.4*delta));
    const stage=ballStage();
    if(stage.movingRail){
      rail.x+=rail.vx*delta;
      if(rail.x<5||rail.x>BW-117)rail.vx*=-1;
    }
    ball.x+=ball.vx*delta;ball.y+=ball.vy*delta;
    if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx);}
    if(ball.x>BW-ball.r){ball.x=BW-ball.r;ball.vx=-Math.abs(ball.vx);}
    if(ball.y<ball.r+15){ball.y=ball.r+15;ball.vy=Math.abs(ball.vy);}
    if(stage.movingRail&&ball.y+ball.r>stage.railY&&ball.y-ball.r<stage.railY+6&&ball.x>rail.x&&ball.x<rail.x+112){
      ball.vy=Math.abs(ball.vy);ball.y=stage.railY+6+ball.r;sound("hit");
    }
    if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x-3&&ball.x<=paddle.x+paddle.w+3){
      ball.y=paddle.y-ball.r;ball.vy=-Math.abs(ball.vy);
      ball.vx+=((ball.x-(paddle.x+paddle.w/2))/paddle.w)*3.2;
      ball.vx=Math.max(-7.2,Math.min(7.2,ball.vx));ballCombo=0;sound("hit");vibrate(8);
    }
    ballBrickCollision();
    powerups=powerups.filter(p=>{
      p.y+=p.vy*delta;
      if(p.y+8>=paddle.y&&p.x>=paddle.x&&p.x<=paddle.x+paddle.w){applyBallPower(p);return false;}
      return p.y<BH;
    });
    if(ball.y>BH+8){
      if(ballShield>Date.now()){ballShield=0;ballResetServe();ballRunning=false;ballHUD("Shield ne ball bacha li! Serve dobara karo.");drawBall();return;}
      ballLives--;sound("hit");vibrate([35,35]);
      if(ballLives<=0){ballStop("Game over! "+ballScore+" points. Dobara try karo.",false);return;}
      paddle.w=92;paddle.x=134;ballResetServe();ballRunning=false;ballHUD("Ball miss! "+ballLives+" lives baqi — Serve dabao.");drawBall();return;
    }
    if(bricks.every(b=>b.hp<=0)){
      const bonus=ballStage().bonus||100;ballScore+=bonus; 
      if(ballLevel>=PACKS.ball.stages.length){
        unlockBadge("ball-twenty","Arcade Legend","👑");ballStop("Champion! 20 levels complete. 👑 Total "+ballScore+" points.",true);return;
      }
      ballLevel++;
      if(ballLevel===5)unlockBadge("ball-five","Level 5","⚡");
      if(ballLevel===10)unlockBadge("ball-ten","Half Way","🏅");
      paddle.w=92;paddle.x=134;buildBricks();ballResetServe();ballRunning=false;ballRecorded=false;
      sound("level");ballHUD("Level "+ballLevel+" — "+ballStage().name+"! +"+bonus+" bonus. Serve dabao.");drawBall();return;
    }
    ballHUD();drawBall();ballRAF=requestAnimationFrame(ballFrame);
  }
  window.startBallGame=function(){
    if(ballRunning)return;
    if(ballLives<=0||ballLevel>PACKS.ball.stages.length)resetBallGameState();
    ballRunning=true;lastFrame=0;ballRecorded=false;ballHUD("Bricks todo aur paddle ko move karte raho.");ballRAF=requestAnimationFrame(ballFrame);sound("tap");
  };
  window.pauseBallGame=function(){
    if(!ballRunning){window.startBallGame();return;}
    ballRunning=false;cancelAnimationFrame(ballRAF);ballHUD("Game pause hai. Resume dabao.");drawBall();
  };
  window.resetBallGame=resetBallGameState;
  window.moveBallPaddle=function(dir){paddleMove=dir;};
  window.stopBallPaddle=function(){paddleMove=0;};
  if(ballCanvas){
    let ballPointerId=null;
    function movePaddleToPointer(e){
      const rect=ballCanvas.getBoundingClientRect();
      paddle.x=Math.max(0,Math.min(BW-paddle.w,(e.clientX-rect.left)*(BW/rect.width)-paddle.w/2));
      drawBall();
    }
    ballCanvas.addEventListener("pointermove",e=>{
      if(e.pointerType==="mouse"||e.pointerId===ballPointerId)movePaddleToPointer(e);
    });
    ballCanvas.addEventListener("pointerdown",e=>{
      if(e.pointerType==="mouse"&&e.button!==0)return;
      if(!arcadeCurrentGame)window.openArcadePlay("ball",false);
      ballPointerId=e.pointerId;
      try{ballCanvas.setPointerCapture(e.pointerId);}catch(_){}
      movePaddleToPointer(e);
      if(!ballRunning&&ballLives>0)window.startBallGame();
      e.preventDefault();
    },{passive:false});
    ballCanvas.addEventListener("pointerup",e=>{if(e.pointerId===ballPointerId)ballPointerId=null;});
    ballCanvas.addEventListener("pointercancel",e=>{if(e.pointerId===ballPointerId)ballPointerId=null;});
    ballCanvas.addEventListener("lostpointercapture",()=>{ballPointerId=null;});
    document.addEventListener("keydown",e=>{
      if(!$("gamesTab")?.classList.contains("active"))return;
      if(e.key==="ArrowLeft")paddleMove=-1;
      if(e.key==="ArrowRight")paddleMove=1;
      if(e.key===" "){e.preventDefault();window.startBallGame();}
    });
    document.addEventListener("keyup",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")paddleMove=0;});
  }
  ["ballDifficulty","ballWorld"].forEach(id=>{
    if($(id))$(id).addEventListener("change",()=>{if(id==="ballWorld")drawBall();if(ballRunning)window.pauseBallGame();});
  });

  // Pause animations automatically when the visitor leaves the tab or app.
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      if(snakeRunning)snakePauseInternal("App background mein chali gayi — game pause hai.");
      if(ballRunning)window.pauseBallGame();
    }
  });
  document.addEventListener("fullscreenchange",()=>{
    document.body.classList.toggle("arcade-fullscreen",Boolean(document.fullscreenElement));
  });

  document.addEventListener("DOMContentLoaded",function(){
    renderGlobalPrefs();renderRecords();renderBadges();
    if($("dailyChallengeProgress"))$("dailyChallengeProgress").textContent=daily.done.length+" / 3 games completed";
    if(snakeCanvas)snakeReset();
    window.resetTicTacToe();
    if(ballCanvas)resetBallGameState();
    const saved=read(PREF_KEY,{});
    ["snakeDifficulty","snakeMission","snakeWorld","snakeSkin","ballDifficulty","ballWorld"].forEach(id=>{
      const el=$(id);if(el&&saved[id])el.value=saved[id];
    });
    window.selectArcadeGame("snake",false);
  });
})();