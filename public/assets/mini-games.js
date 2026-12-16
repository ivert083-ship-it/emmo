/* Offline games: levels, challenge targets, AI opponent and local records. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const STORE_KEY = "emmo_local_game_records";
  const CHALLENGE_KEY = "emmo_daily_game_challenge";
  const read = (key,fallback) => {
    try { const v=JSON.parse(localStorage.getItem(key)||"null");return v&&typeof v==="object"?v:fallback; }
    catch (_) { return fallback; }
  };
  const write = (key,value) => { try { localStorage.setItem(key,JSON.stringify(value));return true; } catch (_) { return false; } };
  const todayKey = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Karachi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  let records = read(STORE_KEY,{snake:{best:0,plays:0,wins:0},ttt:{best:0,plays:0,wins:0,losses:0,draws:0},ball:{best:0,bestLevel:1,plays:0,wins:0}});
  function saveRecord(game,score,won,extra) {
    const row=records[game]||(records[game]={best:0,plays:0,wins:0});
    row.plays=(row.plays||0)+1;
    row.best=Math.max(row.best||0,score||0);
    if(won)row.wins=(row.wins||0)+1;
    if(extra&&extra.level)row.bestLevel=Math.max(row.bestLevel||1,extra.level);
    write(STORE_KEY,records);
    renderRecords();
  }
  function gameStat(game) { return records[game]||{}; }
  function renderRecords() {
    const root=$("gamesLeaderboard");
    if(!root)return;
    const list=[
      ["🐍 Snake",gameStat("snake").best||0,gameStat("snake").wins||0],
      ["⭕ Tic-Tac-Toe",gameStat("ttt").wins||0,gameStat("ttt").wins||0],
      ["🏀 Ball Bounce",gameStat("ball").best||0,gameStat("ball").wins||0]
    ];
    root.innerHTML=list.map((x,i)=>'<div class="leaderboard-row"><span class="leaderboard-rank">'+(i+1)+'</span><strong>'+x[0]+'</strong><span>'+x[1]+' pts</span><small>'+x[2]+' wins</small></div>').join("");
    const top=$("gamesTotalPlays");
    if(top)top.textContent=String(["snake","ttt","ball"].reduce((n,k)=>n+(gameStat(k).plays||0),0));
  }
  const daily=read(CHALLENGE_KEY,{date:"",done:[]});
  if(daily.date!==todayKey){daily.date=todayKey;daily.done=[];write(CHALLENGE_KEY,daily);}
  function markDaily(game){
    if(!daily.done.includes(game)){daily.done.push(game);write(CHALLENGE_KEY,daily);}
    const node=$("dailyChallengeProgress");
    if(node)node.textContent=daily.done.length+" / 3 games completed";
  }

  // =========================== SNAKE ===========================
  const snakeCanvas=$("snakeCanvas"), sctx=snakeCanvas?snakeCanvas.getContext("2d"):null;
  const GRID=20,CELL=16;
  let snake=[],snakeFood={x:15,y:10},snakeDir={x:1,y:0},snakeNext={x:1,y:0};
  let snakeScore=0,snakeLevel=1,snakeLives=3,snakeTimer=null,snakeRunning=false,snakeFoodCount=0;
  let snakeRunRecorded=false;
  const snakeSpeed={easy:170,normal:128,hard:94};
  function snakeDifficulty(){return $("snakeDifficulty")?.value||"normal";}
  function snakeMission(){return $("snakeMission")?.value||"endless";}
  function snakeTickMs(){return Math.max(62,snakeSpeed[snakeDifficulty()]-(snakeLevel-1)*7);}
  function snakePlaceFood(){
    let tries=0;
    do{snakeFood={x:Math.floor(Math.random()*GRID),y:Math.floor(Math.random()*GRID)};tries++;}
    while(tries<500&&snake.some(p=>p.x===snakeFood.x&&p.y===snakeFood.y));
  }
  function snakeDraw(){
    if(!sctx)return;
    sctx.fillStyle="#0e1a24";sctx.fillRect(0,0,320,320);
    sctx.strokeStyle="rgba(255,255,255,.055)";
    for(let i=0;i<=GRID;i++){sctx.beginPath();sctx.moveTo(i*CELL,0);sctx.lineTo(i*CELL,320);sctx.stroke();sctx.beginPath();sctx.moveTo(0,i*CELL);sctx.lineTo(320,i*CELL);sctx.stroke();}
    sctx.fillStyle="#fb7185";sctx.beginPath();sctx.arc(snakeFood.x*CELL+8,snakeFood.y*CELL+8,6,0,Math.PI*2);sctx.fill();
    snake.forEach((p,i)=>{sctx.fillStyle=i===0?"#f5c451":"#34d399";sctx.beginPath();sctx.roundRect(p.x*CELL+1,p.y*CELL+1,CELL-2,CELL-2,5);sctx.fill();});
    if(!snakeRunning){sctx.fillStyle="rgba(3,10,18,.36)";sctx.fillRect(0,0,320,320);sctx.fillStyle="#fff";sctx.font="bold 16px sans-serif";sctx.textAlign="center";sctx.fillText(snakeScore?"PAUSE / READY":"SNAKE CHALLENGE",160,160);}
  }
  function snakeHUD(message){
    if($("snakeScore"))$("snakeScore").textContent=String(snakeScore);
    if($("snakeLevel"))$("snakeLevel").textContent="Level "+snakeLevel;
    if($("snakeLives"))$("snakeLives").textContent="❤".repeat(snakeLives)+"♡".repeat(3-snakeLives);
    if($("snakeBest"))$("snakeBest").textContent="Best "+(gameStat("snake").best||0);
    if(message&&$("snakeStatus"))$("snakeStatus").textContent=message;
    const bar=$("snakeLevelProgress");
    if(bar)bar.style.width=Math.min(100,(snakeFoodCount%5)*20)+"%";
  }
  function snakeStop(message,record){
    snakeRunning=false;if(snakeTimer)clearInterval(snakeTimer);snakeTimer=null;
    if(record&&!snakeRunRecorded){saveRecord("snake",snakeScore,false);snakeRunRecorded=true;}
    snakeHUD(message);snakeDraw();
  }
  function snakeReset(){
    if(snakeTimer)clearInterval(snakeTimer);snakeTimer=null;snakeRunning=false;
    snake=[{x:7,y:10},{x:6,y:10},{x:5,y:10}];snakeDir={x:1,y:0};snakeNext={x:1,y:0};
    snakeScore=0;snakeLevel=1;snakeLives=3;snakeFoodCount=0;snakeRunRecorded=false;
    snakePlaceFood();snakeHUD("Mission chuno aur Start dabao.");snakeDraw();
  }
  function snakeChangeLife(){
    snakeLives--;
    if(snakeLives<=0){
      snakeStop("Game over! "+snakeScore+" points. Naya round try karo.",true);
      return;
    }
    snake=[{x:7,y:10},{x:6,y:10},{x:5,y:10}];snakeDir={x:1,y:0};snakeNext={x:1,y:0};snakePlaceFood();
    snakeHUD("Oho! Ek life kam. "+snakeLives+" lives baqi.");
  }
  function snakeTick(){
    snakeDir=snakeNext;
    const head={x:snake[0].x+snakeDir.x,y:snake[0].y+snakeDir.y};
    const grow=head.x===snakeFood.x&&head.y===snakeFood.y;
    const body=grow?snake:snake.slice(0,-1);
    if(head.x<0||head.y<0||head.x>=GRID||head.y>=GRID||body.some(p=>p.x===head.x&&p.y===head.y)){
      snakeChangeLife();
      if(snakeLives<=0)return;
      return;
    }
    snake.unshift(head);
    if(grow){
      snakeScore+=10;snakeFoodCount++;snakePlaceFood();
      const newLevel=Math.floor(snakeFoodCount/5)+1;
      if(newLevel>snakeLevel){snakeLevel=newLevel;snakeHUD("Level "+snakeLevel+" unlocked! Speed barh gayi. ⚡");}
      else snakeHUD("Nice! +10 points");
      if(snakeMission()==="ten"&&snakeFoodCount>=10){
        snakeStop("Mission complete! 10 apples — tum jeet gayi! 🏆",false);
        if(!snakeRunRecorded){saveRecord("snake",snakeScore,true);snakeRunRecorded=true;}markDaily("snake");return;
      }
      if(snakeMission()==="twenty"&&snakeFoodCount>=20){
        snakeStop("Champion! 20 apples complete. 🏆",false);
        if(!snakeRunRecorded){saveRecord("snake",snakeScore,true);snakeRunRecorded=true;}markDaily("snake");return;
      }
      if(snakeTimer){clearInterval(snakeTimer);snakeTimer=setInterval(snakeTick,snakeTickMs());}
    }else snake.pop();
    snakeHUD();snakeDraw();
  }
  window.startSnake=function(){
    if(snakeRunning)return;
    if(!snake.length||snakeLives<=0)snakeReset();
    snakeRunning=true;snakeRunRecorded=false;
    if(snakeTimer)clearInterval(snakeTimer);
    snakeTimer=setInterval(snakeTick,snakeTickMs());
    snakeHUD("Chalo! Food khao aur deewar se bacho.");
    snakeDraw();
  };
  window.pauseSnake=function(){
    if(!snakeRunning){window.startSnake();return;}
    snakeStop("Game pause hai. Resume dabao.",false);
  };
  window.resetSnake=function(){snakeReset();};
  window.snakeTurn=function(way){
    const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    const d=dirs[way];if(!d)return;
    if(d.x===-snakeDir.x&&d.y===-snakeDir.y)return;
    snakeNext=d;if(!snakeRunning)window.startSnake();
  };
  if(snakeCanvas){
    let startX=0,startY=0;
    snakeCanvas.addEventListener("touchstart",e=>{const t=e.changedTouches[0];startX=t.clientX;startY=t.clientY;},{passive:true});
    snakeCanvas.addEventListener("touchend",e=>{const t=e.changedTouches[0],dx=t.clientX-startX,dy=t.clientY-startY;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;if(Math.abs(dx)>Math.abs(dy))window.snakeTurn(dx>0?"right":"left");else window.snakeTurn(dy>0?"down":"up");},{passive:true});
    document.addEventListener("keydown",e=>{if($("gamesTab")?.classList.contains("active")){const m={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"}[e.key];if(m){e.preventDefault();window.snakeTurn(m);}}});
  }
  if($("snakeDifficulty"))$("snakeDifficulty").addEventListener("change",()=>{if(snakeRunning){snakeStop("Difficulty update hui. Resume karo.",false);}});

  // ========================= TIC TAC TOE =========================
  let board=["","","","","","","","",""],tttBusy=false,tttRoundOver=false;
  let series={you:0,cpu:0,draw:0,rounds:0};
  const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function tttMode(){return $("tttMode")?.value||"cpu";}
  function tttDifficulty(){return $("tttDifficulty")?.value||"medium";}
  function tttFormat(){return $("tttFormat")?.value||"single";}
  function winner(b){
    for(const line of lines){const [a,c,d]=line;if(b[a]&&b[a]===b[c]&&b[c]===b[d])return {mark:b[a],line};}
    return b.every(Boolean)?{mark:"draw",line:[]}:null;
  }
  function minimax(b,isMax,depth){
    const result=winner(b);
    if(result){if(result.mark==="O")return 10-depth;if(result.mark==="X")return depth-10;return 0;}
    let best=isMax?-Infinity:Infinity;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=isMax?"O":"X";const s=minimax(b,!isMax,depth+1);b[i]="";best=isMax?Math.max(best,s):Math.min(best,s);}
    return best;
  }
  function findImmediate(mark){
    for(let i=0;i<9;i++)if(!board[i]){board[i]=mark;const r=winner(board);board[i]="";if(r&&r.mark===mark)return i;}
    return -1;
  }
  function computerMove(){
    let choice=-1;
    if(tttDifficulty()==="easy"){
      const available=board.map((v,i)=>v?null:i).filter(v=>v!==null);
      choice=available[Math.floor(Math.random()*available.length)];
    }else if(tttDifficulty()==="medium"){
      choice=findImmediate("O");if(choice<0)choice=findImmediate("X");
      if(choice<0&&!board[4])choice=4;
      if(choice<0){const corners=[0,2,6,8].filter(i=>!board[i]);if(corners.length)choice=corners[Math.floor(Math.random()*corners.length)];}
      if(choice<0){const empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);choice=empty[Math.floor(Math.random()*empty.length)];}
    }else{
      let best=-Infinity;
      for(let i=0;i<9;i++)if(!board[i]){board[i]="O";const s=minimax(board,false,0);board[i]="";if(s>best){best=s;choice=i;}}
    }
    if(choice>=0)board[choice]="O";
  }
  function renderTTT(message,winLine){
    document.querySelectorAll("#tttBoard [data-cell]").forEach((button,i)=>{
      button.textContent=board[i];button.disabled=Boolean(board[i])||tttBusy||tttRoundOver;
      button.classList.toggle("x-cell",board[i]==="X");button.classList.toggle("o-cell",board[i]==="O");
      button.classList.toggle("win-cell",Boolean(winLine&&winLine.includes(i)));
    });
    if(message&&$("tttStatus"))$("tttStatus").textContent=message;
    if($("tttScore"))$("tttScore").textContent="🏆 "+series.you+" — "+series.cpu;
    if($("tttDraws"))$("tttDraws").textContent="Draws "+series.draw;
  }
  function finishRound(){
    const r=winner(board);if(!r)return false;
    tttRoundOver=true;series.rounds++;
    if(r.mark==="X")series.you++;
    else if(r.mark==="O")series.cpu++;
    else series.draw++;
    const win=r.mark==="X"?"Tum jeet gayi! 🎉":r.mark==="O"?(tttMode()==="cpu"?"Computer jeet gaya. Dobara try karo!":"Player O jeet gaya!"):"Match draw ho gaya.";
    const target=tttFormat()==="best3"?2:1;
    const matchDone=series.you>=target||series.cpu>=target||series.rounds>= (tttFormat()==="best3"?3:1);
    renderTTT(matchDone?win+" Match khatam!":"Round complete — "+win+" Agla round khelo.",r.line);
    if(matchDone){
      if($("tttMatchResult"))$("tttMatchResult").textContent=series.you>series.cpu?"🏆 Match tumne jeeta!":series.cpu>series.you?"Computer ne match jeeta.":"Match draw!";
      const stat=gameStat("ttt");
      stat.wins=stat.wins||0;stat.losses=stat.losses||0;stat.draws=stat.draws||0;stat.plays=(stat.plays||0)+1;
      if(series.you>series.cpu)stat.wins++;
      else if(series.cpu>series.you)stat.losses++;
      else stat.draws++;
      stat.best=Math.max(stat.best||0,series.you);
      write(STORE_KEY,records);renderRecords();
      if(series.you>series.cpu)markDaily("ttt");
    }
    return true;
  }
  function playTTT(index){
    if(tttBusy||tttRoundOver||board[index])return;
    const mark=tttMode()==="two"?(board.filter(Boolean).length%2===0?"X":"O"):"X";
    board[index]=mark;
    if(finishRound())return;
    if(tttMode()==="two"){
      const next=board.filter(Boolean).length%2===1?"Player O ki bari — O lagao.":"Player X ki bari — X lagao.";
      renderTTT(next);return;
    }
    tttBusy=true;renderTTT("Computer soch raha hai…");
    setTimeout(()=>{
      computerMove();tttBusy=false;
      if(!finishRound())renderTTT("Tumhari bari — X lagao.");
    },tttDifficulty()==="hard"?350:220);
  }
  window.resetTicTacToe=function(){
    board=["","","","","","","","",""];tttBusy=false;tttRoundOver=false;series={you:0,cpu:0,draw:0,rounds:0};
    if($("tttMatchResult"))$("tttMatchResult").textContent="";
    renderTTT(tttMode()==="two"?"Player X ki bari.":"Tum X ho — computer O.");
  };
  window.nextTicTacToeRound=function(){
    if(!tttRoundOver)return;
    const target=tttFormat()==="best3"?2:1;
    if(series.you>=target||series.cpu>=target||series.rounds>= (tttFormat()==="best3"?3:1)){window.resetTicTacToe();return;}
    board=["","","","","","","","",""];tttRoundOver=false;
    renderTTT(tttMode()==="two"?"Agla round — Player X ki bari.":"Agla round — tumhari bari.");
  };
  if($("tttBoard"))$("tttBoard").addEventListener("click",e=>{const cell=e.target.closest("[data-cell]");if(cell)playTTT(Number(cell.dataset.cell));});
  ["tttMode","tttDifficulty","tttFormat"].forEach(id=>{if($(id))$(id).addEventListener("change",()=>window.resetTicTacToe());});

  // ======================== BALL BOUNCE ========================
  const ballCanvas=$("ballCanvas"),bctx=ballCanvas?ballCanvas.getContext("2d"):null;
  let ball={x:180,y:345,vx:2.5,vy:-3.2,r:7},paddle={x:135,y:386,w:90,h:12};
  let bricks=[],powerups=[],ballScore=0,ballLevel=1,ballLives=3,ballRunning=false,ballRAF=0,lastFrame=0,paddleMove=0,ballRunRecorded=false,ballCombo=0;
  const ballSpeed={easy:.82,normal:1,hard:1.22};
  function ballDifficulty(){return $("ballDifficulty")?.value||"normal";}
  function ballMultiplier(){return ballSpeed[ballDifficulty()]||1;}
  function makeBricks(){
    bricks=[];powerups=[];
    const rows=Math.min(7,4+Math.floor((ballLevel-1)/2));
    for(let row=0;row<rows;row++)for(let col=0;col<8;col++){
      bricks.push({x:10+col*43,y:45+row*25,w:38,h:17,hp:1+(row>=3&&ballLevel>=3?1:0)+(ballLevel>=6?1:0),max:1+(row>=3&&ballLevel>=3?1:0)+(ballLevel>=6?1:0),color:row%5});
    }
  }
  const brickColors=["#f472b6","#f5c451","#34d399","#60a5fa","#b18ad7"];
  function drawBall(){
    if(!bctx)return;
    bctx.fillStyle="#0e1724";bctx.fillRect(0,0,360,420);
    bctx.strokeStyle="rgba(255,255,255,.045)";
    for(let y=0;y<=420;y+=30){bctx.beginPath();bctx.moveTo(0,y);bctx.lineTo(360,y);bctx.stroke();}
    bricks.forEach(b=>{
      if(b.hp<=0)return;
      bctx.fillStyle=brickColors[b.color];bctx.beginPath();bctx.roundRect(b.x,b.y,b.w,b.h,5);bctx.fill();
      if(b.hp>1){bctx.strokeStyle="rgba(20,20,30,.7)";bctx.lineWidth=2;bctx.stroke();}
      bctx.fillStyle="rgba(255,255,255,.2)";bctx.fillRect(b.x+4,b.y+3,b.w-8,3);
    });
    powerups.forEach(p=>{bctx.fillStyle=p.type==="life"?"#fb7185":p.type==="wide"?"#f5c451":"#60a5fa";bctx.beginPath();bctx.arc(p.x,p.y,8,0,Math.PI*2);bctx.fill();bctx.fillStyle="#15202b";bctx.font="bold 9px sans-serif";bctx.textAlign="center";bctx.fillText(p.type==="life"?"+":p.type==="wide"?"W":"S",p.x,p.y+3);});
    bctx.fillStyle="#e7eaf0";bctx.beginPath();bctx.roundRect(paddle.x,paddle.y,paddle.w,paddle.h,7);bctx.fill();
    bctx.fillStyle="#fb7185";bctx.beginPath();bctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);bctx.fill();
    if(!ballRunning){bctx.fillStyle="rgba(5,10,18,.34)";bctx.fillRect(0,0,360,420);bctx.fillStyle="#fff";bctx.font="bold 17px sans-serif";bctx.textAlign="center";bctx.fillText(ballLevel===1&&ballScore===0?"READY?":"PAUSED",180,215);}
  }
  function ballHUD(message){
    if($("ballScore"))$("ballScore").textContent=String(ballScore);
    if($("ballLevel"))$("ballLevel").textContent="Level "+ballLevel+" / 10";
    if($("ballLives"))$("ballLives").textContent="❤".repeat(Math.max(0,Math.min(5,ballLives)))+"♡".repeat(Math.max(0,5-ballLives));
    if($("ballBest"))$("ballBest").textContent="Best "+(gameStat("ball").best||0);
    if(message&&$("ballStatus"))$("ballStatus").textContent=message;
  }
  function resetBallServe(){
    ball={x:paddle.x+paddle.w/2,y:paddle.y-12,vx:(Math.random()>.5?2.5:-2.5),vy:-3.5*ballMultiplier(),r:7};
  }
  function resetBallGameState(){
    ballRunning=false;cancelAnimationFrame(ballRAF);lastFrame=0;paddleMove=0;
    ballScore=0;ballLevel=1;ballLives=3;ballCombo=0;ballRunRecorded=false;paddle={x:135,y:386,w:90,h:12};makeBricks();resetBallServe();ballHUD("10 levels ka challenge — Start dabao.");drawBall();
  }
  function endBall(won,message){
    ballRunning=false;cancelAnimationFrame(ballRAF);
    if(!ballRunRecorded){saveRecord("ball",ballScore,won,{level:ballLevel});ballRunRecorded=true;}
    if(won)markDaily("ball");
    ballHUD(message);drawBall();
  }
  function ballFrame(time){
    if(!ballRunning)return;
    const delta=Math.min(2.2,(time-lastFrame)/16.67||1);lastFrame=time;
    paddle.x=Math.max(0,Math.min(360-paddle.w,paddle.x+paddleMove*5.5*delta));
    ball.x+=ball.vx*delta;ball.y+=ball.vy*delta;
    if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx);}
    if(ball.x>360-ball.r){ball.x=360-ball.r;ball.vx=-Math.abs(ball.vx);}
    if(ball.y<ball.r+18){ball.y=ball.r+18;ball.vy=Math.abs(ball.vy);}
    if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x-2&&ball.x<=paddle.x+paddle.w+2){
      ball.y=paddle.y-ball.r;ball.vy=-Math.abs(ball.vy);
      ball.vx+=((ball.x-(paddle.x+paddle.w/2))/paddle.w)*2.4;
      ball.vx=Math.max(-6,Math.min(6,ball.vx));
    }
    bricks.forEach(b=>{
      if(b.hp<=0)return;
      if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){
        b.hp--;ball.vy*=-1;ballScore+=10;ballCombo++;
        if(b.hp<=0&&Math.random()<.13)powerups.push({x:b.x+b.w/2,y:b.y+b.h/2,vy:2,type:["wide","slow","life"][Math.floor(Math.random()*3)]});
      }
    });
    powerups=powerups.filter(p=>{
      p.y+=p.vy*delta;
      if(p.y>paddle.y-4&&p.x>=paddle.x&&p.x<=paddle.x+paddle.w){
        if(p.type==="wide")paddle.w=Math.min(142,paddle.w+24);
        if(p.type==="slow"){ball.vx*=.78;ball.vy*=.78;}
        if(p.type==="life")ballLives=Math.min(5,ballLives+1);
        ballHUD(p.type==="life"?"Extra life mil gayi!":p.type==="wide"?"Wide paddle power-up!":"Slow ball power-up!");
        return false;
      }
      return p.y<425;
    });
    if(ball.y>425){
      ballLives--;ballCombo=0;
      if(ballLives<=0){endBall(false,"Game over! "+ballScore+" points. Phir se khelo.");return;}
      paddle.w=90;paddle.x=135;resetBallServe();
      ballRunning=false;ballHUD("Ball miss ho gayi. "+ballLives+" lives baqi — Serve dabao.");drawBall();return;
    }
    if(bricks.every(b=>b.hp<=0)){
      ballScore+=100*ballLevel;
      if(ballLevel>=10){endBall(true,"Champion! 10 levels complete. 🏆");return;}
      ballLevel++;paddle.w=90;makeBricks();resetBallServe();ballRunning=false;
      ballHUD("Level "+ballLevel+" unlocked! Bonus +"+(100*(ballLevel-1))+". Serve dabao.");drawBall();return;
    }
    ballHUD();drawBall();ballRAF=requestAnimationFrame(ballFrame);
  }
  window.startBallGame=function(){
    if(ballRunning)return;
    if(ballLives<=0||ballLevel>10)resetBallGameState();
    ballRunning=true;lastFrame=0;ballRunRecorded=false;
    ballHUD("Ball ko paddle se wapas uchhalo!");
    ballRAF=requestAnimationFrame(ballFrame);
  };
  window.pauseBallGame=function(){
    if(!ballRunning){window.startBallGame();return;}
    ballRunning=false;cancelAnimationFrame(ballRAF);ballHUD("Game pause hai. Resume dabao.");drawBall();
  };
  window.resetBallGame=function(){resetBallGameState();};
  window.moveBallPaddle=function(dir){paddleMove=dir;};
  window.stopBallPaddle=function(){paddleMove=0;};
  if(ballCanvas){
    ballCanvas.addEventListener("pointermove",e=>{
      const rect=ballCanvas.getBoundingClientRect();
      paddle.x=Math.max(0,Math.min(360-paddle.w,(e.clientX-rect.left)*(360/rect.width)-paddle.w/2));
      drawBall();
    });
    ballCanvas.addEventListener("pointerdown",e=>{ballCanvas.setPointerCapture?.(e.pointerId);});
    document.addEventListener("keydown",e=>{
      if(!$("gamesTab")?.classList.contains("active"))return;
      if(e.key==="ArrowLeft")paddleMove=-1;
      if(e.key==="ArrowRight")paddleMove=1;
      if(e.key===" "){e.preventDefault();window.startBallGame();}
    });
    document.addEventListener("keyup",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")paddleMove=0;});
  }
  if($("ballDifficulty"))$("ballDifficulty").addEventListener("change",()=>{if(ballRunning)window.pauseBallGame();});

  window.resetAllGameRecords=function(){
    if(!confirm("Saare local game records clear kar dein?"))return;
    records={snake:{best:0,plays:0,wins:0},ttt:{best:0,plays:0,wins:0,losses:0,draws:0},ball:{best:0,bestLevel:1,plays:0,wins:0}};
    write(STORE_KEY,records);renderRecords();
  };
  document.addEventListener("DOMContentLoaded",function(){
    snakeReset();window.resetTicTacToe();resetBallGameState();renderRecords();
    if($("dailyChallengeProgress"))$("dailyChallengeProgress").textContent=daily.done.length+" / 3 games completed";
    if($("snakeBest"))$("snakeBest").textContent="Best "+(gameStat("snake").best||0);
    if($("ballBest"))$("ballBest").textContent="Best "+(gameStat("ball").best||0);
  });
})();