/* EMMO Challenge Arcade — four original offline brain/reflex games. */
(() => {
  "use strict";
  const STORE = "emmo_challenge_arcade_v1";
  const GAMES = [
    { id: "math", icon: "🧮", name: "Math Sprint", note: "45 seconds mein jitne sums solve kar sako." },
    { id: "words", icon: "🔤", name: "Word Scramble", note: "Mixed letters ko sahi word mein badlo." },
    { id: "reflex", icon: "⚡", name: "Reflex Lab", note: "Green signal par sab se tez tap karo." },
    { id: "pattern", icon: "🧠", name: "Pattern Memory", note: "Barhta hua light sequence yaad rakho." }
  ];
  const WORDS = [
    ["GARDEN","GARDEN"],["PLANET","PLANET"],["PURPLE","PURPLE"],["POCKET","POCKET"],
    ["BRIDGE","BRIDGE"],["FLOWER","FLOWER"],["CASTLE","CASTLE"],["JUNGLE","JUNGLE"],
    ["SILVER","SILVER"],["ORANGE","ORANGE"],["PUZZLE","PUZZLE"],["BOTTLE","BOTTLE"],
    ["MARKET","MARKET"],["FRIEND","FRIEND"],["SUNSET","SUNSET"],["CANDLE","CANDLE"],
    ["ROCKET","ROCKET"],["GUITAR","GUITAR"],["WINDOW","WINDOW"],["PLANET","PLANET"],
    ["THUNDER","THUNDER"],["RAINBOW","RAINBOW"],["KITCHEN","KITCHEN"],["DIAMOND","DIAMOND"]
  ];
  const $ = id => document.getElementById(id);
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORE) || "null");
      return value && typeof value === "object" ? value : { played: 0, records: {}, daily: {} };
    } catch (_) { return { played: 0, records: {}, daily: {} }; }
  };
  let data = read(), timers = [], active = null, cleanup = () => {};
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (_) {} };
  const dayKey = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const dailyId = () => {
    const key = dayKey();
    return GAMES[key.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % GAMES.length].id;
  };
  const timer = (fn, ms) => { const id = setInterval(fn, ms); timers.push(id); return id; };
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const stopTimers = () => { timers.forEach(clearInterval); timers.forEach(clearTimeout); timers = []; };
  const el = (tag, attrs = {}, text = "") => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === "className") node.className = value;
      else if (key.startsWith("aria-") || key === "type" || key === "inputMode" || key === "placeholder") node.setAttribute(key, value);
      else node[key] = value;
    });
    if (text) node.textContent = text;
    return node;
  };
  const style = document.createElement("style");
  style.textContent = `
    #challengeArcade{margin:28px 0;padding:clamp(16px,3vw,26px);border:1px solid var(--border,#dbe2ea);border-radius:22px;background:var(--surface,#fff);color:var(--text-main,#172033)}
    #challengeArcade .ca-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}
    #challengeArcade h2{margin:5px 0;font-size:clamp(1.35rem,3vw,2rem)}
    #challengeArcade .ca-muted{color:var(--text-muted,#718096);line-height:1.55}
    #challengeArcade .ca-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:16px 0}
    #challengeArcade .ca-stat{padding:12px;border:1px solid var(--border,#dbe2ea);border-radius:14px;background:var(--surface-elevated,#f7f8fc)}
    #challengeArcade .ca-stat b{display:block;font-size:1.25rem}
    #challengeArcade .ca-stat small{color:var(--text-muted,#718096)}
    #challengeArcade .ca-daily{padding:12px 14px;border-radius:14px;background:linear-gradient(120deg,#172d50,#334b78);color:#fff;margin:12px 0}
    #challengeArcade .ca-daily small{display:block;color:#d8e5ff}
    #challengeArcade .ca-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
    #challengeArcade .ca-card{min-width:0;min-height:138px;padding:13px;border:1px solid var(--border,#dbe2ea);border-radius:16px;background:var(--surface-elevated,#fff);color:inherit;text-align:left;display:flex;flex-direction:column;gap:7px;cursor:pointer;touch-action:manipulation}
    #challengeArcade .ca-card[aria-pressed=true]{border-color:var(--accent,#8b6bc1);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent,#8b6bc1) 22%,transparent)}
    #challengeArcade .ca-icon{font-size:1.8rem}#challengeArcade .ca-card small{color:var(--text-muted,#718096);line-height:1.4}
    #challengeArcade .ca-play{margin-top:15px;padding:16px;border-radius:17px;background:var(--surface-elevated,#f7f8fc);border:1px solid var(--border,#dbe2ea);min-height:190px}
    #challengeArcade .ca-play h3{margin:0 0 8px}#challengeArcade .ca-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}
    #challengeArcade button,#challengeArcade input{font:inherit}
    #challengeArcade .ca-btn{min-height:44px;padding:10px 15px;border:0;border-radius:12px;background:var(--accent,#7654a7);color:white;font-weight:800;cursor:pointer;touch-action:manipulation}
    #challengeArcade .ca-btn.secondary{background:var(--surface,#fff);color:inherit;border:1px solid var(--border,#cbd5e1)}
    #challengeArcade .ca-btn:disabled{opacity:.5;cursor:not-allowed}
    #challengeArcade .ca-question{font-size:clamp(1.8rem,6vw,3rem);font-weight:900;text-align:center;margin:16px 0}
    #challengeArcade .ca-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;max-width:440px;margin:auto}
    #challengeArcade .ca-options button{min-height:52px;border:1px solid var(--border,#cbd5e1);border-radius:13px;background:var(--surface,#fff);color:inherit;font-weight:900;font-size:1.1rem}
    #challengeArcade .ca-input{width:min(100%,360px);min-height:48px;padding:10px 13px;border:1px solid var(--border,#cbd5e1);border-radius:12px;background:var(--surface,#fff);color:inherit}
    #challengeArcade .ca-feedback{min-height:28px;margin:10px 0;color:var(--text-muted,#718096);font-weight:700;text-align:center}
    #challengeArcade .ca-reflex{width:min(100%,420px);min-height:145px;border:0;border-radius:18px;background:#334155;color:white;font-size:1.25rem;font-weight:900}
    #challengeArcade .ca-reflex.ready{background:#16a34a}#challengeArcade .ca-reflex.wait{background:#b45309}
    #challengeArcade .ca-pattern{display:grid;grid-template-columns:repeat(3,minmax(65px,95px));justify-content:center;gap:9px;margin:14px auto}
    #challengeArcade .ca-pattern button{aspect-ratio:1;border:1px solid #ffffff25;border-radius:14px;background:#334155;color:white;font-size:1.4rem}
    #challengeArcade .ca-pattern button.lit{background:#fbbf24;color:#422006;transform:scale(.96)}
    #challengeArcade :is(button,input):focus-visible{outline:3px solid var(--accent,#8b6bc1);outline-offset:3px}
    @media(max-width:800px){#challengeArcade .ca-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:420px){#challengeArcade .ca-stats{gap:6px}#challengeArcade .ca-stat{padding:9px}#challengeArcade .ca-stat b{font-size:1.05rem}#challengeArcade .ca-card{min-height:128px;padding:11px}}
    @media(prefers-reduced-motion:reduce){#challengeArcade *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
  `;
  document.head.append(style);

  function renderStats() {
    const best = Object.keys(data.records || {}).length;
    $("caPlayed").textContent = String(data.played || 0);
    $("caBest").textContent = String(best);
    $("caDailyStatus").textContent = data.daily?.[dayKey()] === dailyId() ? "Aaj ka challenge complete! 🎉" : "Aaj ka mission: " + GAMES.find(g => g.id === dailyId()).name;
    $("caDailyStatus").setAttribute("data-complete", String(data.daily?.[dayKey()] === dailyId()));
    document.querySelectorAll("#challengeArcade .ca-card").forEach(card => {
      const id = card.dataset.id, record = data.records?.[id];
      const value = record?.best ? (id === "reflex" ? record.best + " ms" : "Best " + record.best) : "Abhi record nahi";
      card.querySelector("small.ca-record").textContent = value;
      card.setAttribute("aria-pressed", String(active === id));
    });
  }
  function finish(id, score, metric = "max") {
    data.played = (Number(data.played) || 0) + 1;
    data.records ||= {};
    const old = data.records[id] || { best: 0, plays: 0 };
    old.plays = (old.plays || 0) + 1;
    old.best = metric === "min" ? (old.best ? Math.min(old.best, score) : score) : Math.max(old.best || 0, score);
    data.records[id] = old;
    if (id === dailyId()) {
      data.daily ||= {};
      data.daily[dayKey()] = id;
    }
    save(); renderStats();
  }
  function setGame(id) {
    stopTimers(); cleanup(); active = id;
    const game = GAMES.find(g => g.id === id); if (!game) return;
    const panel = $("caPlay"); panel.replaceChildren();
    panel.append(el("h3", {}, game.icon + " " + game.name), el("p", { className: "ca-muted" }, game.note));
    const feedback = el("p", { className: "ca-feedback", "aria-live": "polite" }, "Start dabao aur khelna shuru karo.");
    panel.append(feedback);
    const actions = el("div", { className: "ca-actions" }); panel.append(actions);
    const button = (label, fn, secondary = false) => { const b = el("button", { className: "ca-btn" + (secondary ? " secondary" : ""), type: "button" }, label); b.addEventListener("click", fn); actions.append(b); return b; };
    button("⛶ Fullscreen", () => window.EMMO_GAMEPLAY?.toggle(panel, false), true);
    if (id === "math") {
      const question = el("div", { className: "ca-question", "aria-live": "polite" }, "Ready?");
      const options = el("div", { className: "ca-options" }); panel.insertBefore(question, feedback); panel.insertBefore(options, feedback);
      let score = 0, seconds = 45, answer = 0, running = false, locked = false;
      const next = () => {
        const a = 2 + Math.floor(Math.random() * 19), b = 2 + Math.floor(Math.random() * 12), op = Math.random() < .55 ? "+" : "×";
        answer = op === "+" ? a + b : a * b; question.textContent = a + " " + op + " " + b + " = ?";
        const choices = new Set([answer]); while (choices.size < 4) choices.add(Math.max(1, answer + Math.floor(Math.random() * 15) - 7));
        options.replaceChildren(); [...choices].sort(() => Math.random() - .5).forEach(value => { const choice = el("button", {}, String(value)); choice.addEventListener("click", () => { if (!running || locked) return; locked = true; if (value === answer) { score += 10; feedback.textContent = "Bilkul sahi! +" + 10 + " · Score " + score; } else { feedback.textContent = "Sahi jawab " + answer + " tha · Score " + score; } later(() => { locked = false; if (running) next(); }, 320); }); options.append(choice); });
      };
      button("Start 45 sec", () => { if (running) return; score = 0; seconds = 45; running = true; next(); feedback.textContent = "Time: 45 sec · Score: 0"; timer(() => { seconds--; feedback.textContent = "Time: " + seconds + " sec · Score: " + score; if (seconds <= 0) { running = false; stopTimers(); question.textContent = "Time up!"; options.replaceChildren(); feedback.textContent = "Final score: " + score; button("Play again", () => setGame("math"), true); finish(id, score); } }, 1000); });
    } else if (id === "words") {
      const prompt = el("div", { className: "ca-question" }, "Ready?");
      const input = el("input", { className: "ca-input", type: "text", inputMode: "text", placeholder: "Sahi word likho", "aria-label": "Unscrambled word" });
      const counter = el("p", { className: "ca-muted" }, "10 words ka round");
      panel.insertBefore(prompt, feedback); panel.insertBefore(counter, feedback); panel.insertBefore(input, feedback);
      let order = [], index = 0, score = 0, current = null;
      const next = () => { current = order[index]; let scrambled = current[0].split(""); for (let i = scrambled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]]; } if (scrambled.join("") === current[0]) scrambled.push(scrambled.shift()); prompt.textContent = scrambled.join("  "); input.value = ""; counter.textContent = "Word " + (index + 1) + " / 10 · Score " + score; input.focus(); };
      const check = () => { if (!current) return; if (input.value.trim().toUpperCase() === current[1]) { score += 10; feedback.textContent = "Correct! 🌟"; } else { feedback.textContent = "Jawab: " + current[1]; } index++; if (index >= 10) { current = null; prompt.textContent = "Round complete!"; counter.textContent = "10 words · Score " + score; finish(id, score); button("Play again", () => setGame("words"), true); } else next(); };
      button("Start 10 words", () => { order = [...WORDS].sort(() => Math.random() - .5).slice(0, 10); index = 0; score = 0; next(); feedback.textContent = "Har sahi jawab par 10 points."; });
      button("Check answer", check); input.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    } else if (id === "reflex") {
      const target = el("button", { className: "ca-reflex", type: "button" }, "Start test");
      panel.insertBefore(target, feedback);
      let phase = "idle", startAt = 0, best = 0;
      target.addEventListener("click", () => {
        if (phase === "idle" || phase === "done") { phase = "wait"; target.className = "ca-reflex wait"; target.textContent = "Wait for green…"; feedback.textContent = "Abhi tap mat karna!"; later(() => { if (phase !== "wait") return; phase = "go"; startAt = performance.now(); target.className = "ca-reflex ready"; target.textContent = "TAP NOW!"; }, 1300 + Math.random() * 2200); }
        else if (phase === "wait") { phase = "done"; stopTimers(); target.className = "ca-reflex"; target.textContent = "Too soon! Try again"; feedback.textContent = "Signal se pehle tap ho gaya — false start."; }
        else if (phase === "go") { const ms = Math.round(performance.now() - startAt); best = best ? Math.min(best, ms) : ms; phase = "done"; target.className = "ca-reflex"; target.textContent = ms + " ms · Again"; feedback.textContent = "Reaction time: " + ms + " ms · Best: " + best + " ms"; finish(id, ms, "min"); }
      });
    } else if (id === "pattern") {
      const board = el("div", { className: "ca-pattern", role: "group", "aria-label": "Pattern memory buttons" });
      const cells = Array.from({ length: 9 }, (_, i) => { const b = el("button", { type: "button", "aria-label": "Tile " + (i + 1) }, "✦"); board.append(b); return b; });
      const level = el("div", { className: "ca-question" }, "Level 0"); panel.insertBefore(level, feedback); panel.insertBefore(board, feedback);
      let sequence = [], step = 0, showing = false, best = 0;
      const flash = i => { cells[i].classList.add("lit"); later(() => cells[i].classList.remove("lit"), 260); };
      const playSequence = () => { showing = true; step = 0; feedback.textContent = "Pattern dekho…"; sequence.forEach((v, i) => later(() => { flash(v); if (i === sequence.length - 1) later(() => { showing = false; feedback.textContent = "Ab wahi pattern repeat karo."; }, 360); }, i * 520 + 250)); };
      const start = () => { stopTimers(); sequence = []; best = 0; level.textContent = "Level 0"; sequence.push(Math.floor(Math.random() * 9)); playSequence(); };
      cells.forEach((cell, i) => cell.addEventListener("click", () => { if (showing || !sequence.length) return; flash(i); if (sequence[step] !== i) { const reached = Math.max(0, sequence.length - 1); feedback.textContent = "Game over · Level " + reached; finish(id, reached); sequence = []; button("Try again", start, true); return; } step++; if (step === sequence.length) { best = sequence.length; level.textContent = "Level " + best; sequence.push(Math.floor(Math.random() * 9)); playSequence(); } }));
      button("Start pattern", start);
    }
    renderStats();
  }
  function init() {
    const host = $("gamesTab"); if (!host || $("challengeArcade")) return;
    const section = el("section", { id: "challengeArcade", "aria-labelledby": "caTitle" });
    section.innerHTML = '<div class="ca-head"><div><span class="pill-tag">EMMO • DAILY BRAIN CLUB</span><h2 id="caTitle">🧩 Brain & Reflex Challenge</h2><p class="ca-muted">4 extra original games — offline, touch-friendly aur har device par local records ke saath.</p></div><span class="pill-tag">NO ADS • NO DOWNLOADS</span></div><div class="ca-stats"><div class="ca-stat"><b id="caPlayed">0</b><small>Total rounds</small></div><div class="ca-stat"><b id="caBest">0</b><small>Games with saved records</small></div><div class="ca-stat"><b>4</b><small>New mini games</small></div></div><div class="ca-daily"><small>AAJ KA DAILY MISSION</small><strong id="caDailyStatus">Loading…</strong></div><div class="ca-grid" id="caGrid"></div><div class="ca-play" id="caPlay"><h3>Apni game select karo</h3><p class="ca-muted">Math Sprint, Word Scramble, Reflex Lab ya Pattern Memory mein se koi ek chuno.</p></div>';
    host.append(section);
    const grid = $("caGrid");
    GAMES.forEach(game => { const card = el("button", { className: "ca-card", type: "button" }); card.dataset.id = game.id; card.innerHTML = '<span class="ca-icon">' + game.icon + '</span><strong>' + game.name + '</strong><small>' + game.note + '</small><small class="ca-record">Abhi record nahi</small>'; card.addEventListener("click", () => setGame(game.id)); grid.append(card); });
    renderStats();
    const daily = GAMES.find(g => g.id === dailyId());
    $("caDailyStatus").textContent = data.daily?.[dayKey()] === daily.id ? daily.name + " complete! 🎉" : daily.name + " khelo aur aaj ka mission complete karo.";
    window.EMMO_CHALLENGE_ARCADE = { version: "1.0.0", games: GAMES.map(g => g.id), dailyId, getStats: () => ({ played: data.played || 0, records: data.records || {}, daily: data.daily || {} }) };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true }); else init();
})();
