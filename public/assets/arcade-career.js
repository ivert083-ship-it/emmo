/* EMMO Arcade Career: local XP, ranks, daily quests and streaks.
   All records remain on this browser/device; no login or network is required. */
(() => {
  "use strict";
  const KEY = "emmo_arcade_career_v1";
  const $ = id => document.getElementById(id);
  const dateKey = () => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date());

  function readStore() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      return data && typeof data === "object" ? data : {};
    } catch (_) { return {}; }
  }
  function writeStore() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (_) { return false; }
  }
  const state = Object.assign({
    xp: 0, lifetimePlays: 0, lifetimeWins: 0, lifetimeScore: 0,
    streak: 0, lastActive: "", badges: [],
    daily: { date: "", games: [], plays: 0, score: 0, wins: 0, claimed: [] }
  }, readStore());
  state.daily = Object.assign({ date: "", games: [], plays: 0, score: 0, wins: 0, claimed: [] }, state.daily || {});

  const today = dateKey();
  if (state.daily.date !== today) {
    state.daily = { date: today, games: [], plays: 0, score: 0, wins: 0, claimed: [] };
  }

  const QUESTS = [
    { id: "variety", title: "Do mukhtalif games khelo", target: 2, reward: 45, icon: "🎮", value: d => d.games.length, unit: "games" },
    { id: "score", title: "500 points collect karo", target: 500, reward: 55, icon: "⭐", value: d => d.score, unit: "pts" },
    { id: "win", title: "Aaj ek match ya mission jeeto", target: 1, reward: 70, icon: "🏆", value: d => d.wins, unit: "win" }
  ];

  function xpForLevel(level) { return 120 + Math.max(0, level - 1) * 35; }
  function getLevel(totalXp) {
    let level = 1, remaining = Math.max(0, totalXp);
    while (remaining >= xpForLevel(level)) {
      remaining -= xpForLevel(level);
      level++;
      if (level > 999) break;
    }
    return { level, into: remaining, needed: xpForLevel(level) };
  }
  function rankForLevel(level) {
    if (level >= 30) return { name: "Arcade Legend", icon: "👑" };
    if (level >= 20) return { name: "Mythic Player", icon: "💎" };
    if (level >= 12) return { name: "Pro Champion", icon: "🏆" };
    if (level >= 7) return { name: "Star Player", icon: "🌟" };
    if (level >= 3) return { name: "Rising Gamer", icon: "⚡" };
    return { name: "New Challenger", icon: "🎮" };
  }
  function reward(amount, reason) {
    state.xp += amount;
    state.lifetimeScore = Math.max(0, Number(state.lifetimeScore) || 0);
    announce("+" + amount + " XP • " + reason);
  }
  function announce(message) {
    const node = $("arcadeCareerToast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("show");
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(() => node.classList.remove("show"), 2600);
  }
  function updateStreak() {
    if (state.lastActive === today) return;
    const yesterday = new Date(Date.now() - 86400000);
    const previous = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(yesterday);
    state.streak = state.lastActive === previous ? state.streak + 1 : 1;
    state.lastActive = today;
    if (state.streak === 3 && !state.badges.includes("three-day-streak")) {
      state.badges.push("three-day-streak");
      reward(30, "3-day streak bonus");
    }
  }
  function updateQuests() {
    for (const quest of QUESTS) {
      const value = quest.value(state.daily);
      if (value >= quest.target && !state.daily.claimed.includes(quest.id)) {
        state.daily.claimed.push(quest.id);
        reward(quest.reward, quest.title + " complete");
      }
    }
  }
  function handleEvent(event) {
    const detail = event.detail || {};
    const type = detail.type;
    const game = String(detail.game || "game").slice(0, 28);
    if (type === "start") {
      updateStreak();
      state.daily.plays++;
      if (!state.daily.games.includes(game)) state.daily.games.push(game);
      state.lifetimePlays++;
      reward(5, "game session");
      updateQuests();
      writeStore(); render();
      return;
    }
    if (type === "finish") {
      updateStreak();
      const score = Math.max(0, Math.floor(Number(detail.score) || 0));
      const won = Boolean(detail.won);
      state.daily.score += score;
      state.lifetimeScore += score;
      if (won) { state.daily.wins++; state.lifetimeWins++; }
      const earned = 20 + Math.min(60, Math.floor(score / 25)) + (won ? 40 : 0);
      reward(earned, won ? "mission completed" : "round finished");
      updateQuests();
      writeStore(); render();
      return;
    }
    if (type === "badge") {
      const id = String(detail.id || detail.title || "badge").slice(0, 80);
      if (!state.badges.includes(id)) {
        state.badges.push(id);
        reward(15, "badge unlocked");
        writeStore(); render();
      }
    }
    if (type === "daily") {
      updateStreak();
      writeStore(); render();
    }
  }

  function render() {
    const level = getLevel(state.xp);
    const rank = rankForLevel(level.level);
    const fill = Math.max(0, Math.min(100, level.into / level.needed * 100));
    const xpFill = $("arcadeCareerXpFill");
    if (xpFill) xpFill.style.width = fill + "%";
    const xpText = $("arcadeCareerXpText");
    if (xpText) xpText.textContent = state.xp.toLocaleString() + " XP • " + level.into + " / " + level.needed + " to next level";
    const rankNode = $("arcadeCareerRank");
    if (rankNode) rankNode.textContent = rank.icon + " " + rank.name;
    const levelNode = $("arcadeCareerLevel");
    if (levelNode) levelNode.textContent = "LEVEL " + level.level;
    const streakNode = $("arcadeCareerStreak");
    if (streakNode) streakNode.textContent = "🔥 " + state.streak + " day streak";
    const stats = $("arcadeCareerStats");
    if (stats) stats.innerHTML = [
      ["🎮", state.lifetimePlays.toLocaleString(), "Sessions"],
      ["🏆", state.lifetimeWins.toLocaleString(), "Wins"],
      ["⭐", state.lifetimeScore.toLocaleString(), "Lifetime points"],
      ["🎖️", state.badges.length.toLocaleString(), "Career badges"]
    ].map(x => '<div class="career-stat"><span>' + x[0] + '</span><strong>' + x[1] + '</strong><small>' + x[2] + '</small></div>').join("");
    const questRoot = $("arcadeCareerQuests");
    if (questRoot) {
      questRoot.innerHTML = QUESTS.map(quest => {
        const value = Math.min(quest.target, quest.value(state.daily));
        const complete = state.daily.claimed.includes(quest.id);
        const percent = Math.round(value / quest.target * 100);
        return '<article class="career-quest' + (complete ? ' is-complete' : '') + '">' +
          '<div class="career-quest-top"><span>' + quest.icon + ' ' + quest.title + '</span><b>' +
          (complete ? 'DONE ✓' : value.toLocaleString() + ' / ' + quest.target.toLocaleString() + ' ' + quest.unit) +
          '</b></div><div class="career-quest-bar"><i style="width:' + percent + '%"></i></div>' +
          '<small>Reward: ' + quest.reward + ' XP</small></article>';
      }).join("");
    }
    const note = $("arcadeCareerFootnote");
    if (note) note.textContent = state.daily.games.length + " unique games played today • " + state.daily.claimed.length + " / " + QUESTS.length + " daily quests complete";
  }

  function mount() {
    const anchor = $("gameQuickNav");
    if (!anchor || $("arcadeCareerHub")) return;
    const panel = document.createElement("section");
    panel.id = "arcadeCareerHub";
    panel.className = "arcade-career-hub";
    panel.innerHTML =
      '<div class="career-head"><div><span class="career-kicker">EMMO ARCADE • CAREER MODE</span><h2>🏆 Player Progress</h2><p>XP, ranks aur daily missions — sab kuch offline isi device par save hota hai.</p></div>' +
      '<div class="career-rank-wrap"><strong id="arcadeCareerRank">🎮 New Challenger</strong><span id="arcadeCareerLevel">LEVEL 1</span><small id="arcadeCareerStreak">🔥 0 day streak</small></div></div>' +
      '<div class="career-xp-track"><div class="career-xp-top"><b>Experience</b><span id="arcadeCareerXpText">0 XP</span></div><div class="career-xp-bar"><i id="arcadeCareerXpFill"></i></div></div>' +
      '<div class="career-stat-grid" id="arcadeCareerStats"></div>' +
      '<div class="career-quest-heading"><strong>🎯 Aaj ke missions</strong><span>Pakistan time</span></div>' +
      '<div class="career-quest-grid" id="arcadeCareerQuests"></div>' +
      '<small id="arcadeCareerFootnote" class="career-footnote"></small>' +
      '<div id="arcadeCareerToast" class="career-toast" aria-live="polite"></div>';
    anchor.insertAdjacentElement("afterend", panel);
    render();
  }

  function dispatch(type, game) {
    window.dispatchEvent(new CustomEvent("emmo:arcade", { detail: { type, game } }));
  }

  // Wrap the existing arcade launch APIs, preserving their original behavior.
  if (typeof window.openArcadePlay === "function") {
    const original = window.openArcadePlay;
    window.openArcadePlay = function (id, startNow) {
      const current = document.body.dataset.arcadeCareerGame || "";
      const result = original.apply(this, arguments);
      if (result && current !== id) {
        document.body.dataset.arcadeCareerGame = id;
        dispatch("start", id);
      }
      return result;
    };
  }
  if (typeof window.closeArcadePlay === "function") {
    const originalClose = window.closeArcadePlay;
    window.closeArcadePlay = function () {
      const result = originalClose.apply(this, arguments);
      delete document.body.dataset.arcadeCareerGame;
      return result;
    };
  }
  if (window.EMMO_HD_ARCADE && typeof window.EMMO_HD_ARCADE.open === "function") {
    const api = window.EMMO_HD_ARCADE;
    const original = api.open;
    api.open = function (id) {
      dispatch("start", "hd-" + id);
      return original.apply(this, arguments);
    };
  }
  window.addEventListener("emmo:arcade", handleEvent);
  document.addEventListener("DOMContentLoaded", mount);
  window.EMMO_ARCADE_CAREER = Object.freeze({
    getSnapshot: () => ({ ...state, daily: { ...state.daily, games: [...state.daily.games], claimed: [...state.daily.claimed] } }),
    reset: () => { localStorage.removeItem(KEY); location.reload(); },
    version: "1.0.0"
  });
})();
