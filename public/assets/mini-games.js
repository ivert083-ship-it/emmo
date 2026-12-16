/* Small offline games for Emmo Ki Pyari Duniya. */
(function () {
  "use strict";
  const $ = function (id) { return document.getElementById(id); };

  // ---------- Tic Tac Toe: minimax opponent ----------
  let ttt = ["","","","","","","","",""];
  let tttBusy = false;
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function tttWinner(board) {
    for (const line of wins) {
      if (board[line[0]] && board[line[0]] === board[line[1]] && board[line[1]] === board[line[2]]) return board[line[0]];
    }
    return board.every(Boolean) ? "draw" : null;
  }
  function renderTTT(message) {
    const cells = document.querySelectorAll("#tttBoard [data-cell]");
    cells.forEach(function (button,index) {
      button.textContent = ttt[index];
      button.disabled = Boolean(ttt[index]) || tttBusy || Boolean(tttWinner(ttt));
      button.classList.toggle("x-cell",ttt[index] === "X");
      button.classList.toggle("o-cell",ttt[index] === "O");
    });
    const status = $("tttStatus");
    if (status && message) status.textContent = message;
  }
  function minimax(board, isMax) {
    const outcome = tttWinner(board);
    if (outcome === "O") return 10;
    if (outcome === "X") return -10;
    if (outcome === "draw") return 0;
    let best = isMax ? -Infinity : Infinity;
    for (let i=0;i<9;i++) {
      if (!board[i]) {
        board[i] = isMax ? "O" : "X";
        const score = minimax(board,!isMax);
        board[i] = "";
        best = isMax ? Math.max(best,score) : Math.min(best,score);
      }
    }
    return best;
  }
  function cpuMove() {
    let best = -Infinity, choice = -1;
    for (let i=0;i<9;i++) {
      if (!ttt[i]) {
        ttt[i] = "O";
        const score = minimax(ttt,false);
        ttt[i] = "";
        if (score > best) { best=score; choice=i; }
      }
    }
    if (choice >= 0) ttt[choice] = "O";
  }
  function finishTTT() {
    const result = tttWinner(ttt);
    if (result === "X") { renderTTT("Wah! Tum jeet gayi! 🎉"); $("tttScore").textContent="Tum jeeti!"; return true; }
    if (result === "O") { renderTTT("Computer jeet gaya — ek aur game? 😊"); $("tttScore").textContent="Computer jeeta"; return true; }
    if (result === "draw") { renderTTT("Game barabar ho gayi. Dobara khelo!"); $("tttScore").textContent="Draw"; return true; }
    return false;
  }
  function playTTT(index) {
    if (tttBusy || ttt[index] || tttWinner(ttt)) return;
    ttt[index] = "X";
    renderTTT("Computer soch raha hai…");
    if (finishTTT()) return;
    tttBusy = true;
    renderTTT("Computer soch raha hai…");
    setTimeout(function () {
      cpuMove();
      tttBusy = false;
      if (!finishTTT()) renderTTT("Tumhari bari — X lagao!");
      else renderTTT($("tttStatus").textContent);
    },260);
  }
  window.resetTicTacToe = function () {
    ttt = ["","","","","","","","",""];
    tttBusy = false;
    if ($("tttScore")) $("tttScore").textContent = "Tum X ho";
    renderTTT("Apni bari — pehla nishan lagao!");
  };
  document.addEventListener("DOMContentLoaded",function () {
    const board = $("tttBoard");
    if (board) board.addEventListener("click",function (event) {
      const cell = event.target.closest("[data-cell]");
      if (cell) playTTT(Number(cell.dataset.cell));
    });
    window.resetTicTacToe();
  });

  // ---------- Snake ----------
  const snakeCanvas = $("snakeCanvas");
  const sctx = snakeCanvas ? snakeCanvas.getContext("2d") : null;
  const GRID = 20, CELL = 16;
  let snake, food, direction, nextDirection, snakeScore=0, snakeTimer=null, snakeRunning=false;
  function resetSnakeState() {
    snake = [{x:8,y:10},{x:7,y:10},{x:6,y:10}];
    direction = {x:1,y:0}; nextDirection = {x:1,y:0};
    snakeScore = 0; placeFood(); drawSnake();
    if ($("snakeScore")) $("snakeScore").textContent = "Score: 0";
  }
  function placeFood() {
    do { food = {x:Math.floor(Math.random()*GRID),y:Math.floor(Math.random()*GRID)}; }
    while (snake && snake.some(function (part) { return part.x===food.x && part.y===food.y; }));
  }
  function drawSnake() {
    if (!sctx) return;
    sctx.clearRect(0,0,320,320);
    sctx.fillStyle="#101d24"; sctx.fillRect(0,0,320,320);
    sctx.strokeStyle="rgba(255,255,255,.045)";
    for (let i=0;i<=GRID;i++) { sctx.beginPath();sctx.moveTo(i*CELL,0);sctx.lineTo(i*CELL,320);sctx.stroke();sctx.beginPath();sctx.moveTo(0,i*CELL);sctx.lineTo(320,i*CELL);sctx.stroke(); }
    sctx.fillStyle="#fb7185"; sctx.beginPath();sctx.arc(food.x*CELL+8,food.y*CELL+8,6,0,Math.PI*2);sctx.fill();
    snake.forEach(function (part,index) {
      sctx.fillStyle=index===0?"#f5c451":"#34d399";
      sctx.beginPath();sctx.roundRect(part.x*CELL+1,part.y*CELL+1,CELL-2,CELL-2,5);sctx.fill();
    });
  }
  function stopSnake(message) {
    snakeRunning=false;
    if (snakeTimer) clearInterval(snakeTimer);
    snakeTimer=null;
    if ($("snakeStatus")) $("snakeStatus").textContent=message;
  }
  function snakeTick() {
    direction=nextDirection;
    const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
    const grows=head.x===food.x && head.y===food.y;
    const body=grows?snake:snake.slice(0,-1);
    if (head.x<0||head.y<0||head.x>=GRID||head.y>=GRID||body.some(function (p) { return p.x===head.x&&p.y===head.y; })) {
      stopSnake("Game over! Score: "+snakeScore+" — Restart dabao.");
      return;
    }
    snake.unshift(head);
    if (grows) { snakeScore+=10;placeFood();if ($("snakeScore")) $("snakeScore").textContent="Score: "+snakeScore; }
    else snake.pop();
    drawSnake();
  }
  window.startSnake=function () {
    if (snakeRunning) return;
    if (!snake) resetSnakeState();
    snakeRunning=true;
    if ($("snakeStatus")) $("snakeStatus").textContent="Chalo! Dots khao aur deewar se bacho.";
    snakeTimer=setInterval(snakeTick,125);
  };
  window.resetSnake=function () { stopSnake("Naya round — Start dabao!");resetSnakeState(); };
  window.snakeTurn=function (way) {
    const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    const d=dirs[way];if(!d)return;
    if(d.x===-direction.x&&d.y===-direction.y)return;
    nextDirection=d;
    if(!snakeRunning) window.startSnake();
  };
  if (snakeCanvas) {
    let sx=0,sy=0;
    snakeCanvas.addEventListener("touchstart",function(e){const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;},{passive:true});
    snakeCanvas.addEventListener("touchend",function(e){const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;if(Math.abs(dx)>Math.abs(dy))window.snakeTurn(dx>0?"right":"left");else window.snakeTurn(dy>0?"down":"up");},{passive:true});
    document.addEventListener("keydown",function(e){if(document.getElementById("gamesTab")?.classList.contains("active")){const k={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"}[e.key];if(k){e.preventDefault();window.snakeTurn(k);}}});
  }

  // ---------- Ball Bounce / Breakout ----------
  const ballCanvas=$("ballCanvas"), bctx=ballCanvas?ballCanvas.getContext("2d"):null;
  let ball={x:160,y:220,vx:2.6,vy:-3.1,r:7}, paddle={x:125,y:274,w:70,h:10}, bricks=[], ballScore=0, ballRunning=false, ballRAF=0, paddleMove=0;
  function makeBricks() {
    bricks=[];
    for(let row=0;row<4;row++) for(let col=0;col<7;col++) bricks.push({x:8+col*44,y:24+row*23,w:38,h:14,alive:true});
  }
  function drawBall() {
    if(!bctx)return;
    bctx.clearRect(0,0,320,300);bctx.fillStyle="#111c2a";bctx.fillRect(0,0,320,300);
    bricks.forEach(function(b){if(!b.alive)return;bctx.fillStyle="#"+["f472b6","f5c451","34d399","60a5fa"][Math.floor((b.y-24)/23)];bctx.beginPath();bctx.roundRect(b.x,b.y,b.w,b.h,4);bctx.fill();});
    bctx.fillStyle="#e2e8f0";bctx.beginPath();bctx.roundRect(paddle.x,paddle.y,paddle.w,paddle.h,6);bctx.fill();
    bctx.fillStyle="#fb7185";bctx.beginPath();bctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);bctx.fill();
  }
  function resetBallState() {
    ball={x:160,y:220,vx:2.6,vy:-3.1,r:7};paddle.x=125;ballScore=0;makeBricks();drawBall();
    if($("ballScore"))$("ballScore").textContent="Score: 0";
  }
  function ballFrame() {
    if(!ballRunning)return;
    paddle.x=Math.max(0,Math.min(320-paddle.w,paddle.x+paddleMove*5));
    ball.x+=ball.vx;ball.y+=ball.vy;
    if(ball.x<ball.r||ball.x>320-ball.r)ball.vx*=-1;
    if(ball.y<ball.r)ball.vy=Math.abs(ball.vy);
    if(ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x&&ball.x<=paddle.x+paddle.w&&ball.vy>0){
      ball.vy=-Math.abs(ball.vy);ball.vx+=((ball.x-(paddle.x+paddle.w/2))/paddle.w)*2.2;
    }
    bricks.forEach(function(b){
      if(!b.alive)return;
      if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){b.alive=false;ball.vy*=-1;ballScore+=5;if($("ballScore"))$("ballScore").textContent="Score: "+ballScore;}
    });
    if(ball.y>310){ballRunning=false;if($("ballStatus"))$("ballStatus").textContent="Ball gir gayi! Score: "+ballScore+" — dobara try karo.";return;}
    if(bricks.every(function(b){return !b.alive;})){ballRunning=false;if($("ballStatus"))$("ballStatus").textContent="Wah! Saare blocks khatam. Tum jeet gayi! 🎉";return;}
    drawBall();ballRAF=requestAnimationFrame(ballFrame);
  }
  window.startBallGame=function(){if(ballRunning)return;ballRunning=true;if($("ballStatus"))$("ballStatus").textContent="Ball ko paddle se wapas bhejo!";ballRAF=requestAnimationFrame(ballFrame);};
  window.resetBallGame=function(){ballRunning=false;cancelAnimationFrame(ballRAF);paddleMove=0;resetBallState();if($("ballStatus"))$("ballStatus").textContent="Naya round — Start dabao!";};
  window.moveBallPaddle=function(dir){paddleMove=dir;};
  window.stopBallPaddle=function(){paddleMove=0;};
  if(ballCanvas){
    ballCanvas.addEventListener("pointermove",function(e){const r=ballCanvas.getBoundingClientRect();paddle.x=Math.max(0,Math.min(320-paddle.w,(e.clientX-r.left)*(320/r.width)-paddle.w/2));drawBall();});
    ballCanvas.addEventListener("pointerdown",function(e){ballCanvas.setPointerCapture?.(e.pointerId);});
  }

  document.addEventListener("DOMContentLoaded",function(){
    if(snakeCanvas){resetSnakeState();if($("snakeStatus"))$("snakeStatus").textContent="Start dabao aur dots khao!";}
    if(ballCanvas){resetBallState();if($("ballStatus"))$("ballStatus").textContent="Ball ko paddle se wapas uchhalo!";}
  });
})();