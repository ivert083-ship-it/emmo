/* EMMO Offline Arcade — local-only, lazy game launch. */
(() => {
  "use strict";
  const GAMES = [
    ["snake","🐍","Neon Snake","Arcade","Swipe to turn; collect food and beat your best."],
    ["tetris","🧱","Tetris","Puzzle","Swipe to move, tap to rotate, swipe down to drop."],
    ["bubble-shooter","🫧","Bubble Shooter","Arcade","Aim with your finger and clear matching bubbles."],
    ["doodle-jump","🚀","Doodle Jump","Action","Move your finger left and right to keep climbing."],
    ["pac-man","🟡","Pac-Man","Arcade","Swipe through the maze and collect every dot."],
    ["frogger","🐸","Frogger","Action","Tap or swipe to cross safely."],
    ["asteroids","☄️","Asteroids","Action","Touch zones steer, thrust and fire."],
    ["breakout","🏓","Breakout","Arcade","Drag along the bottom to keep the ball in play."],
    ["maze","🧭","Maze Escape","Puzzle","Swipe one step at a time; beat each level."],
    ["flappy-bird","🐤","Flappy Bird","Action","Tap anywhere to flap through the gates."],
    ["space-invaders","👾","Space Invaders","Action","Move and fire with simple touch controls."],
    ["whack-a-mole","🔨","Whack-a-Mole","Quick","Tap the targets before time runs out."]
  ];
  const $ = id => document.getElementById(id);
  function init() {
    const grid = $("offlineGameGrid");
    const frameHost = $("offlineGamePlayer");
    if (!grid || !frameHost) return;
    grid.innerHTML = GAMES.map(([id,icon,title,category,desc]) => `
      <button class="offline-game-card" type="button" data-game="${id}">
        <span class="offline-game-icon" aria-hidden="true">${icon}</span>
        <span class="offline-game-card-copy"><strong>${title}</strong><small>${category} · Offline</small><span>${desc}</span></span>
        <span class="offline-game-play">Play</span>
      </button>`).join("");
    grid.addEventListener("click", event => {
      const card = event.target.closest("[data-game]");
      if (!card) return;
      const id = card.dataset.game;
      const game = GAMES.find(item => item[0] === id);
      if (!game) return;
      frameHost.innerHTML = `
        <div class="offline-game-player-head">
          <div><strong>${game[2]}</strong><small>Offline game · Touch controls enabled</small></div>
          <button type="button" id="closeOfflineGame" class="btn-glass">✕ Close</button>
        </div>
        <iframe class="offline-game-frame" title="${game[2]}" src="/free-games/extra/${id}.html" allow="fullscreen" loading="eager"></iframe>`;
      frameHost.hidden = false;
      grid.hidden = true;
      $("closeOfflineGame").addEventListener("click", closeGame);
      frameHost.scrollIntoView({behavior:"smooth",block:"start"});
    });
    function closeGame() {
      frameHost.innerHTML = "";
      frameHost.hidden = true;
      grid.hidden = false;
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();
