/* Emmo Ki Pyari Duniya — calendar, doll, messages and memories.
   Pakistan 2027 Hijri starts use PMD's probable lunar calendar.
   Ruet-e-Hilal announcements remain final. */
(function () {
  "use strict";

  const HIJRI_MONTH_STARTS = [
    { date: "2026-11-12", month: "Jumada al-Thani", year: 1448 },
    { date: "2026-12-10", month: "Rajab", year: 1448 },
    { date: "2027-01-10", month: "Sha'ban", year: 1448 },
    { date: "2027-02-08", month: "Ramadan", year: 1448 },
    { date: "2027-03-10", month: "Shawwal", year: 1448 },
    { date: "2027-04-09", month: "Dhul Qadah", year: 1448 },
    { date: "2027-05-08", month: "Dhul Hijjah", year: 1448 },
    { date: "2027-06-06", month: "Muharram", year: 1449 },
    { date: "2027-07-06", month: "Safar", year: 1449 },
    { date: "2027-08-04", month: "Rabi al-Awwal", year: 1449 },
    { date: "2027-09-03", month: "Rabi al-Thani", year: 1449 },
    { date: "2027-10-03", month: "Jumada al-Awwal", year: 1449 },
    { date: "2027-11-01", month: "Jumada al-Thani", year: 1449 },
    { date: "2027-11-30", month: "Rajab", year: 1449 },
    { date: "2027-12-30", month: "Sha'ban", year: 1449 }
  ];

  const OCCASIONS = [
    ["2027-01-05", "Shab-e-Meraj", "27 Rajab 1448 — expected"],
    ["2027-01-24", "Shab-e-Barat", "15 Sha'ban 1448 — expected"],
    ["2027-02-08", "Ramzan ka aaghaz", "1 Ramadan 1448 — expected"],
    ["2027-03-06", "Shab-e-Qadr (27th night)", "27 Ramadan 1448 — expected"],
    ["2027-03-10", "Eid-ul-Fitr", "1 Shawwal 1448 — expected"],
    ["2027-05-16", "Youm-e-Arafah", "9 Dhul Hijjah 1448 — expected"],
    ["2027-05-17", "Eid-ul-Adha", "10 Dhul Hijjah 1448 — expected"],
    ["2027-06-06", "Islamic Naya Saal", "1 Muharram 1449 — expected"],
    ["2027-06-15", "Youm-e-Ashura", "10 Muharram 1449 — expected"],
    ["2027-08-15", "12 Rabi-ul-Awwal", "1449 AH — expected"],
    ["2027-12-26", "Shab-e-Meraj", "27 Rajab 1449 — expected"]
  ];

  const LOVE_MESSAGES = [
    "Emmo, tum sirf meri behan nahi, meri zindagi ki bohat pyari khushi ho. Allah tumhein hamesha hansta muskurata rakhe. ❤️",
    "Chahe kitni bhi nok-jhok ho, Ahmad ka pyaar aur dua tumhare saath hamesha rahegi. 🤲",
    "Meri laadli behan, apne khwabon par yaqeen rakhna. Tum bohat kuch kar sakti ho. 🌷",
    "Allah tumhare naseeb achay kare, dil ko sukoon de aur har mushkil asaan farmaye. Ameen. ✨",
    "Gussa bhi kar lena, shararat bhi kar lena, bas apni pyari si muskurahat kabhi mat khona. 😊",
    "Emmo, tumhari khushi mere liye bohat qeemti hai. Allah tumhein buri nazar se mehfooz rakhe. 💗",
    "Jab bhi dil udaas ho, yaad rakhna tum akeli nahi. Tumhara bhai tumhare liye dua karta hai. 🤍",
    "Tumhari choti choti kamyabiyan bhi bohat special hain. Har qadam par Allah ka shukar aur apni mehnat jaari rakhna. 🌟",
    "Meri taraf se ek virtual hug aur dher sara pyaar. Khush raho, meri guriya. 🎀",
    "Allah tumhein ilm, sehat, izzat, kamyabi aur dono jahan ki bhalai ata farmaye. Ameen summa ameen. 🤲",
    "Bhai ki daant thori der ki hoti hai, lekin behan ke liye pyaar hamesha ka. 😂❤️",
    "Emmo, tum ghar ki ronak ho. Allah tumhari zindagi ko khushiyon se bhar de. 🌸"
  ];

  const DOLL_DEFAULTS = { hair: "🎀", face: "👧🏻", dress: "👗", accessory: "🦋", background: "pink" };
  let dollState = loadJSON("emmo_doll_look", DOLL_DEFAULTS);
  let calendarMonthIndex = 0;
  let selectedCalendarDate = "";

  function loadJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value && typeof value === "object" ? value : Object.assign({}, fallback);
    } catch (_) { return Object.assign({}, fallback); }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  }
  function escapeHTML(value) {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) { return map[ch]; });
  }
  function makeISO(year, monthIndex, day) {
    return [year, String(monthIndex + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
  }
  function dateUTC(iso) { return new Date(iso + "T00:00:00Z"); }
  function dayDifference(fromISO, toISO) {
    return Math.floor((dateUTC(toISO).getTime() - dateUTC(fromISO).getTime()) / 86400000);
  }
  function getHijri(iso) {
    let start = null;
    for (const item of HIJRI_MONTH_STARTS) {
      if (item.date <= iso) start = item;
      else break;
    }
    if (!start) return null;
    return { day: dayDifference(start.date, iso) + 1, month: start.month, year: start.year };
  }
  function getPakistanTodayISO() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const p = {};
    parts.forEach(function (x) { p[x.type] = x.value; });
    return p.year + "-" + p.month + "-" + p.day;
  }
  function prettyLocal(iso, long) {
    return new Intl.DateTimeFormat("en-PK", {
      timeZone: "UTC", weekday: long ? "long" : undefined, day: "numeric", month: "short", year: "numeric"
    }).format(dateUTC(iso));
  }
  function monthLabel(index) {
    const d = new Date(Date.UTC(2026, 11 + index, 1));
    return new Intl.DateTimeFormat("en-PK", { month: "long", year: "numeric", timeZone: "UTC" }).format(d);
  }
  function monthParts(index) {
    const d = new Date(Date.UTC(2026, 11 + index, 1));
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth(),
      count: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
    };
  }
  function readEvents() {
    const items = loadJSON("emmo_calendar_events", { items: [] });
    return Array.isArray(items.items) ? items.items : [];
  }

  window.toggleAppMenu = function (force) {
    const menu = document.getElementById("appSidebar");
    const scrim = document.getElementById("sidebarScrim");
    if (!menu || !scrim) return;
    const open = typeof force === "boolean" ? force : !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    scrim.classList.toggle("show", open);
    document.body.classList.toggle("menu-open", open);
  };

  window.changeCalendarMonth = function (delta) {
    window.setCalendarMonth(calendarMonthIndex + Number(delta || 0));
  };
  window.setCalendarMonth = function (index) {
    calendarMonthIndex = Math.max(0, Math.min(12, Number(index) || 0));
    renderCalendar();
  };
  window.goToCalendarToday = function () {
    const iso = getPakistanTodayISO();
    const d = dateUTC(iso);
    const index = (d.getUTCFullYear() - 2026) * 12 + d.getUTCMonth() - 11;
    calendarMonthIndex = Math.max(0, Math.min(12, index));
    selectedCalendarDate = iso;
    renderCalendar();
    const input = document.getElementById("calendarEventDate");
    if (input && iso >= "2026-12-01" && iso <= "2027-12-31") input.value = iso;
  };
  window.pickCalendarDay = function (iso) {
    selectedCalendarDate = iso;
    const input = document.getElementById("calendarEventDate");
    if (input) input.value = iso;
    renderCalendar();
  };
  window.renderCalendar = renderCalendar;

  function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    const select = document.getElementById("calendarMonthSelect");
    if (!grid || !select) return;
    const parts = monthParts(calendarMonthIndex);
    const year = parts.year, month = parts.month, count = parts.count;
    select.value = String(calendarMonthIndex);
    const title = document.getElementById("calendarMonthTitle");
    if (title) title.textContent = monthLabel(calendarMonthIndex);
    const hijriDates = [];
    const eventDates = new Set(readEvents().map(function (x) { return x.date; }));
    const today = getPakistanTodayISO();
    const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
    let markup = "";
    for (let i = 0; i < firstWeekday; i++) markup += '<div class="calendar-day empty" aria-hidden="true"></div>';
    for (let day = 1; day <= count; day++) {
      const iso = makeISO(year, month, day);
      const hijri = getHijri(iso);
      if (hijri) hijriDates.push(hijri);
      const selectedClass = selectedCalendarDate === iso ? " selected" : "";
      const todayClass = today === iso ? " today" : "";
      const eventMark = eventDates.has(iso) ? '<i class="calendar-event-mark" title="Saved event"></i>' : "";
      let hijriLabel = "—";
      let accessibleHijri = "Hijri date unavailable";
      if (hijri) {
        hijriLabel = hijri.day + " " + hijri.month.replace("Jumada al-", "J. ").replace("Dhul ", "D. ").replace("Rabi al-", "R. ");
        accessibleHijri = hijri.day + " " + hijri.month + " " + hijri.year + " AH";
      }
      markup += '<button type="button" class="calendar-day' + todayClass + selectedClass + '" onclick="pickCalendarDay(\'' + iso + '\')" aria-label="' + escapeHTML(prettyLocal(iso, true) + ", " + accessibleHijri) + '">' +
        eventMark + '<span class="calendar-local-day">' + day + '</span><span class="calendar-hijri-day">' + escapeHTML(hijriLabel) + '</span></button>';
    }
    grid.innerHTML = markup;
    const unique = [];
    hijriDates.forEach(function (item) {
      const label = item.month + " " + item.year + " AH";
      if (unique.indexOf(label) === -1) unique.push(label);
    });
    const range = document.getElementById("calendarHijriRange");
    if (range) range.textContent = unique.join(" → ");
    updateCalendarToday();
    renderCalendarOccasions(year, month);
    renderCalendarEvents();
  }

  function updateCalendarToday() {
    const iso = getPakistanTodayISO();
    const date = document.getElementById("calendarTodayLocal");
    const hijriNode = document.getElementById("calendarTodayHijri");
    if (date) date.textContent = prettyLocal(iso, true);
    const hijri = getHijri(iso);
    const hijriText = hijri ? hijri.day + " " + hijri.month + " " + hijri.year + " AH*" : "Not available";
    if (hijriNode) hijriNode.textContent = hijriText;
    const sideDate = document.getElementById("sidebarLocalDate");
    const sideHijri = document.getElementById("sidebarHijriDate");
    if (sideDate) sideDate.textContent = prettyLocal(iso, true);
    if (sideHijri) sideHijri.textContent = hijriText;
  }

  function renderCalendarOccasions(year, month) {
    const root = document.getElementById("calendarOccasions");
    if (!root) return;
    const list = OCCASIONS.filter(function (item) {
      const d = dateUTC(item[0]);
      return d.getUTCFullYear() === year && d.getUTCMonth() === month;
    });
    root.innerHTML = list.length ? list.map(function (item) {
      return '<article class="calendar-occasion"><strong>' + escapeHTML(item[1]) + '</strong><span>' +
        escapeHTML(prettyLocal(item[0])) + ' · ' + escapeHTML(item[2]) + '</span></article>';
    }).join("") : '<p class="small-muted">Is mahine ke liye koi expected Islamic occasion listed nahi.</p>';
  }

  window.saveCalendarEvent = function (event) {
    event.preventDefault();
    const date = document.getElementById("calendarEventDate") ? document.getElementById("calendarEventDate").value : "";
    const title = document.getElementById("calendarEventTitle") ? document.getElementById("calendarEventTitle").value.trim() : "";
    const note = document.getElementById("calendarEventNote") ? document.getElementById("calendarEventNote").value.trim() : "";
    if (!date || !title || date < "2026-12-01" || date > "2027-12-31") return;
    const events = readEvents();
    events.push({ id: String(Date.now()), date: date, title: title, note: note });
    saveJSON("emmo_calendar_events", { items: events });
    document.getElementById("calendarEventTitle").value = "";
    document.getElementById("calendarEventNote").value = "";
    selectedCalendarDate = date;
    renderCalendar();
  };
  window.deleteCalendarEvent = function (id) {
    const events = readEvents().filter(function (item) { return item.id !== id; });
    saveJSON("emmo_calendar_events", { items: events });
    renderCalendar();
  };
  function renderCalendarEvents() {
    const root = document.getElementById("calendarEventsList");
    if (!root) return;
    const events = readEvents().sort(function (a,b) { return a.date.localeCompare(b.date); });
    root.innerHTML = events.length ? events.map(function (item) {
      return '<article class="saved-event"><div><strong>' + escapeHTML(item.title) + '</strong><small>' +
        escapeHTML(prettyLocal(item.date)) + '</small>' + (item.note ? '<p>' + escapeHTML(item.note) + '</p>' : '') +
        '</div><button type="button" class="delete-local-item" onclick="deleteCalendarEvent(\'' + escapeHTML(item.id) + '\')">Delete</button></article>';
    }).join("") : '<p class="empty-state">Abhi koi event save nahi. Apna pehla khaas din add karo. 💗</p>';
  }

  window.chooseDollPart = function (part, value) {
    if (!Object.prototype.hasOwnProperty.call(DOLL_DEFAULTS, part) && part !== "background") return;
    dollState[part] = value;
    saveJSON("emmo_doll_look", dollState);
    renderDoll();
  };
  window.saveDollLook = function () {
    const ok = saveJSON("emmo_doll_look", dollState);
    const message = document.getElementById("dollSavedNote");
    if (message) message.textContent = ok ? "Tumhari guriya ka look save ho gaya. 💗" : "Browser storage available nahi.";
  };
  window.randomDollLook = function () {
    function choose(list) { return list[Math.floor(Math.random() * list.length)]; }
    dollState = {
      hair: choose(["🎀","👑","🌸","💇🏻‍♀️"]), face: "👧🏻",
      dress: choose(["👗","🥻","👚","🧥","🩰"]),
      accessory: choose(["🦋","💖","🌼","✨","🧸"]),
      background: choose(["pink","lavender","mint","gold"])
    };
    saveJSON("emmo_doll_look", dollState);
    renderDoll();
    const message = document.getElementById("dollSavedNote");
    if (message) message.textContent = "Surprise! Naya look try karo. 🎀";
  };
  window.resetDollLook = function () {
    dollState = Object.assign({}, DOLL_DEFAULTS);
    saveJSON("emmo_doll_look", dollState);
    renderDoll();
  };
  function renderDoll() {
    const ids = { hair: "dollHair", face: "dollFace", dress: "dollDress", accessory: "dollAccessory" };
    Object.keys(ids).forEach(function (key) {
      const node = document.getElementById(ids[key]);
      if (node) node.textContent = dollState[key] || DOLL_DEFAULTS[key];
    });
    const stage = document.getElementById("dollStage");
    if (stage) stage.dataset.bg = dollState.background || "pink";
  }

  window.nextLoveMessage = function () {
    const node = document.getElementById("dailyLoveMessage");
    if (!node) return;
    const current = Number(node.dataset.index || 0);
    const next = (current + 1) % LOVE_MESSAGES.length;
    node.dataset.index = String(next);
    node.textContent = LOVE_MESSAGES[next];
  };
  window.copyLoveMessage = async function () {
    const node = document.getElementById("dailyLoveMessage");
    const value = node ? node.textContent : LOVE_MESSAGES[0];
    try {
      await navigator.clipboard.writeText(value + "\n\n— Ahmad Bhai");
      const button = document.querySelector(".love-note-actions .btn-glass");
      if (button) button.textContent = "Copied ✓";
    } catch (_) {
      window.prompt("Paigham copy karne ke liye:", value + "\n\n— Ahmad Bhai");
    }
  };

  window.saveMemory = function () {
    const title = document.getElementById("memoryTitle") ? document.getElementById("memoryTitle").value.trim() : "";
    const body = document.getElementById("memoryText") ? document.getElementById("memoryText").value.trim() : "";
    if (!title || !body) return;
    const memories = loadJSON("emmo_memories", { items: [] });
    const items = Array.isArray(memories.items) ? memories.items : [];
    items.unshift({ id: String(Date.now()), title: title, body: body, date: getPakistanTodayISO() });
    saveJSON("emmo_memories", { items: items.slice(0, 200) });
    document.getElementById("memoryTitle").value = "";
    document.getElementById("memoryText").value = "";
    renderMemories();
  };
  window.deleteMemory = function (id) {
    const memories = loadJSON("emmo_memories", { items: [] });
    const items = Array.isArray(memories.items) ? memories.items : [];
    saveJSON("emmo_memories", { items: items.filter(function (item) { return item.id !== id; }) });
    renderMemories();
  };
  function renderMemories() {
    const root = document.getElementById("memoryList");
    if (!root) return;
    const store = loadJSON("emmo_memories", { items: [] });
    const items = Array.isArray(store.items) ? store.items : [];
    root.innerHTML = items.length ? items.map(function (item) {
      return '<article class="memory-item"><div><strong>' + escapeHTML(item.title) + '</strong><small>' +
        escapeHTML(prettyLocal(item.date)) + '</small><p>' + escapeHTML(item.body) +
        '</p></div><button type="button" class="delete-local-item" onclick="deleteMemory(\'' + escapeHTML(item.id) + '\')">Delete</button></article>';
    }).join("") : '<p class="empty-state">Abhi sandook khaali hai. Pehli pyari yaad likho. 💗</p>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    const select = document.getElementById("calendarMonthSelect");
    if (select) {
      select.innerHTML = Array.from({ length: 13 }, function (_,i) {
        return '<option value="' + i + '">' + escapeHTML(monthLabel(i)) + '</option>';
      }).join("");
      const today = getPakistanTodayISO();
      const d = dateUTC(today);
      const index = (d.getUTCFullYear() - 2026) * 12 + d.getUTCMonth() - 11;
      calendarMonthIndex = Math.max(0, Math.min(12, index));
      selectedCalendarDate = today;
      const eventDate = document.getElementById("calendarEventDate");
      if (eventDate && today >= "2026-12-01" && today <= "2027-12-31") eventDate.value = today;
      renderCalendar();
    }
    renderDoll();
    renderMemories();
  });

  let selectedMood = "";
  function renderTasbeeh() {
    const store = loadJSON("emmo_tasbeeh", { phrase:"SubhanAllah", count:0, target:33 });
    const select = document.getElementById("tasbeehPhrase");
    const count = document.getElementById("tasbeehCount");
    const target = document.getElementById("tasbeehTarget");
    if (select) select.value = store.phrase;
    if (count) count.textContent = String(store.count);
    if (target) target.textContent = store.target + " mein se " + (store.count % store.target);
  }
  window.selectTasbeehPhrase = function () {
    const phrase = document.getElementById("tasbeehPhrase").value;
    const old = loadJSON("emmo_tasbeeh", { count:0, target:33 });
    saveJSON("emmo_tasbeeh", { phrase:phrase, count:0, target:old.target || 33 });
    renderTasbeeh();
  };
  window.incrementTasbeeh = function () {
    const old = loadJSON("emmo_tasbeeh", { phrase:"SubhanAllah", count:0, target:33 });
    old.count = Number(old.count || 0) + 1;
    saveJSON("emmo_tasbeeh", old);
    const goal = Math.max(1, Number(old.target) || 33);
    if (old.count % goal === 0) window.EMMO_REWARD?.("tasbeeh");
    renderTasbeeh();
  };
  window.resetTasbeeh = function () {
    const old = loadJSON("emmo_tasbeeh", { phrase:"SubhanAllah", count:0, target:33 });
    old.count = 0;
    saveJSON("emmo_tasbeeh", old);
    renderTasbeeh();
  };
  window.setTasbeehTarget = function (value) {
    const old = loadJSON("emmo_tasbeeh", { phrase:"SubhanAllah", count:0, target:33 });
    old.target = Number(value) === 100 ? 100 : 33;
    saveJSON("emmo_tasbeeh", old);
    renderTasbeeh();
  };
  window.chooseMood = function (value) {
    selectedMood = value;
    const root = document.getElementById("selectedMood");
    if (root) root.textContent = "Aaj ka mood: " + value;
  };
  window.saveMood = function () {
    const note = document.getElementById("moodNote");
    const items = loadJSON("emmo_mood_entries", { items:[] });
    const list = Array.isArray(items.items) ? items.items : [];
    if (!selectedMood && !(note && note.value.trim())) return;
    list.unshift({ id:String(Date.now()), mood:selectedMood || "Mood note", note:note ? note.value.trim() : "", date:getPakistanTodayISO() });
    saveJSON("emmo_mood_entries", { items:list.slice(0,120) });
    selectedMood = "";
    if (note) note.value = "";
    const root = document.getElementById("selectedMood");
    if (root) root.textContent = "Aaj ka mood save ho gaya. 💗";
    renderMoodHistory();
  };
  function renderMoodHistory() {
    const root = document.getElementById("moodHistory");
    if (!root) return;
    const store = loadJSON("emmo_mood_entries", { items:[] });
    const list = Array.isArray(store.items) ? store.items : [];
    root.innerHTML = list.map(function (item) {
      return '<article class="memory-item"><div><strong>' + escapeHTML(item.mood) + '</strong><small>' + escapeHTML(prettyLocal(item.date)) + '</small>' + (item.note ? '<p>' + escapeHTML(item.note) + '</p>' : '') + '</div></article>';
    }).join("") || '<p class="small-muted">Abhi koi mood save nahi hua.</p>';
  }
  document.addEventListener("DOMContentLoaded", function () {
    renderTasbeeh();
    renderMoodHistory();
  });

})();