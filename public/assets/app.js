
    /* =========================================================
       1. EMBEDDED GALLERY DATA (20 ORIGINAL + 4 STUDIO EDITED)
       ========================================================= */
    const GALLERY_DATA = window.GALLERY_DATA || [];
    const DEFAULT_CONTEXT = `Family context (use only when relevant): Ahmad is a caring brother. His sister's name is Imama and her affectionate nickname is Emmo; family jokes include "Matlab dramay bhi ap kren, aur naraz bhi ap ho", "Kyu Emmo?", "tapr tapr chup kr", "chal teri mummy bula rhi", "le shaib tha", and "Guru 🎀". Ahmad wants the space to feel warm, funny and supportive. Do not assume every visitor is Ahmad or Imama. Do not force this context into unrelated questions.`;

    const ISLAMIC_DUAS = [
      {
        title: "🤲 Behan Ki Hifazat Aur Nazar-e-Bad Se Bachao",
        arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
        roman: "A'udhu bi kalimatillahit-tammati min sharri ma khalaq.",
        meaning: "Ya Allah! Meri pyari behan Imama (Emmo) ko har buri nazar, hasad aur har takleef se apni hifazat mein rakh. Ameen! ❤️"
      },
      {
        title: "✨ Kamyabi, Ilm Aur Asani Ki Dua",
        arabic: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",
        roman: "Rabbi ishrah li sadri wa yassir li amri.",
        meaning: "Aye mere Rabb! Emmo ka seena khol de aur uske har kaam, imtehan aur zindagi ke har safar ko asaan farma de. Ameen! 🌟"
      },
      {
        title: "🌸 Duniya Aur Akhirat Ki Bhalai",
        arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
        roman: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar.",
        meaning: "Ya Allah! Imama (Emmo) ko duniya mein bhi behtareen khushiyan aur kamyabiyan ata farma aur akhirat mein bhi. Ameen! 💖"
      },
      {
        title: "👑 Bhai-Behan Ke Pyaar Aur Barkat Ki Dua",
        arabic: "اللَّهُمَّ بَارِكْ لِي فِي أُخْتِي إِمَامَة وَاحْفَظْهَا بِحِفْظِكَ",
        roman: "Allahumma barik li fi ukhti Imama wahfaz-ha bi-hifzik.",
        meaning: "Ya Allah meri behan Imama (Emmo) ki umar, sehat aur muskurahat mein be-shumar barkat daal aur hamara bhai-behan ka pyaar hamesha salamat rakh. Ameen! 🤲"
      },
      {
        title: "🌙 Dil Ke Sukoon Aur Khushi Ki Dua",
        arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ لَهَا الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",
        roman: "Allahumma inni as'aluka lahal-'afwa wal-'afiyata fid-dunya wal-akhirah.",
        meaning: "Ya Allah! Meri laadli behan Emmo ko hamesha sehat, sukoon-e-qalb aur lambi khushiyon bhari zindagi ata farma. Ameen! ✨"
      },
      {
        title: "💎 Rizq, Izzat Aur Buland Muqam Ki Dua",
        arabic: "رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا",
        roman: "Rabbi zidni 'ilman warzuqni fahma.",
        meaning: "Ya Allah! Emmo ko behtareen ilm, samajh aur har maidan mein izzat aur kamyabi ata farma. Ahmad bhai ki taraf se dher saari duayein! 🎓❤️"
      }
    ];


    ISLAMIC_DUAS[0].reference = "Sahih Muslim 2708";
    ISLAMIC_DUAS[1].reference = "Qur’an • Surah Taha 20:25–28";
    ISLAMIC_DUAS[2].reference = "Qur’an • Surah Al-Baqarah 2:201";
    ISLAMIC_DUAS[3].reference = "Personal dua wording • Ahmad bhai";
    ISLAMIC_DUAS[4].reference = "Personal dua wording";
    ISLAMIC_DUAS[5].reference = "Qur’an • Surah Taha 20:114 (opening phrase)";
    ISLAMIC_DUAS.push(
      {title:"🌿 Dil Ko Hidayat Par Qaim Rakhne Ki Dua",arabic:"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ",roman:"Rabbana la tuzigh qulubana ba'da idh hadaytana wa hab lana min ladunka rahmah, innaka antal-Wahhab.",meaning:"Aye hamare Rabb! Hidayat dene ke baad hamare dil tedhay na hone de aur apni taraf se rehmat ata farma.",reference:"Qur’an • Surah Aal-e-Imran 3:8"},
      {title:"👨‍👩‍👧 Ghar Walon Ki Aankhon Ki Thandak",arabic:"رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",roman:"Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama.",meaning:"Ya Allah! Hamare ghar walon ko aankhon ki thandak bana aur humein muttaqi logon ke liye achhi misaal bana.",reference:"Qur’an • Surah Al-Furqan 25:74"},
      {title:"🛡️ Mushkil Waqt Mein Sabr",arabic:"رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",roman:"Rabbana afrigh 'alayna sabran wa thabbit aqdamana wansurna 'alal-qawmil-kafirin.",meaning:"Aye hamare Rabb! Hum par sabr undail de, hamare qadam mazboot rakh aur humein kamyabi ata farma.",reference:"Qur’an • Surah Al-Baqarah 2:250"},
      {title:"🤲 Allah Hamare Liye Kaafi Hai",arabic:"حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",roman:"Hasbunallahu wa ni'mal-wakil.",meaning:"Allah hamare liye kaafi hai aur woh behtareen kaarsaaz hai.",reference:"Qur’an • Surah Aal-e-Imran 3:173"},
      {title:"🐳 Gham Aur Pareshani Se Nijaat",arabic:"لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",roman:"La ilaha illa anta subhanaka inni kuntu minaz-zalimin.",meaning:"Tere siwa koi mabood nahi; Tu paak hai. Beshak mujh se hi kotahi hui.",reference:"Qur’an • Surah Al-Anbiya 21:87"},
      {title:"🌸 Takleef Mein Rehmat Ki Dua",arabic:"أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ",roman:"Anni massaniyad-durru wa anta arhamur-rahimin.",meaning:"Mujhe takleef pohanchi hai aur Tu sab se zyada reham karne wala hai.",reference:"Qur’an • Surah Al-Anbiya 21:83"},
      {title:"💗 Ghaltiyon Ki Maafi",arabic:"رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا",roman:"Rabbana la tu'akhidhna in nasina aw akhta'na. Rabbana wa la tahmil 'alayna isran kama hamaltahu 'alal-ladhina min qablina.",meaning:"Aye hamare Rabb! Bhool ya ghalti par hamari pakar na farma aur hum par bhaari bojh na rakh.",reference:"Qur’an • Surah Al-Baqarah 2:286 (part)"},
      {title:"🌧️ Allah Ki Ata Ka Mohtaj Hoon",arabic:"رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ",roman:"Rabbi inni lima anzalta ilayya min khayrin faqir.",meaning:"Aye mere Rabb! Jo bhi bhalai Tu meri taraf nazil farmaye, main us ka mohtaj hoon.",reference:"Qur’an • Surah Al-Qasas 28:24"},
      {title:"👪 Walidain Ke Liye Maghfirat",arabic:"رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",roman:"Rabbanaghfir li wa liwalidayya wa lil-mu'minina yawma yaqumul-hisab.",meaning:"Aye hamare Rabb! Mujhe, mere walidain ko aur momineen ko hisaab ke din bakhsh de.",reference:"Qur’an • Surah Ibrahim 14:41"},
      {title:"🕋 Nek Amal Ki Qabooliyat",arabic:"رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ",roman:"Rabbana taqabbal minna innaka antas-Sami'ul-'Alim.",meaning:"Aye hamare Rabb! Hum se ye amal qabool farma. Beshak Tu sab kuch sunne aur jaanne wala hai.",reference:"Qur’an • Surah Al-Baqarah 2:127"},
      {title:"✨ Noor Aur Maghfirat",arabic:"رَبَّنَا أَتْمِمْ لَنَا نُورَنَا وَاغْفِرْ لَنَا ۖ إِنَّكَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",roman:"Rabbana atmim lana nurana waghfir lana innaka 'ala kulli shay'in qadir.",meaning:"Aye hamare Rabb! Hamara noor mukammal farma aur humein bakhsh de. Beshak Tu har cheez par qadir hai.",reference:"Qur’an • Surah At-Tahrim 66:8"},
      {title:"🌼 Apne Aap Par Zulm Ki Maafi",arabic:"رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",roman:"Rabbana zalamna anfusana wa illam taghfir lana wa tarhamna lanakunanna minal-khasirin.",meaning:"Aye hamare Rabb! Hum ne apne upar zulm kiya; agar Tu humein na bakhshe aur reham na kare to hum nuqsan uthane walon mein honge.",reference:"Qur’an • Surah Al-A'raf 7:23"},
      {title:"🌟 Ilm Mein Izafa",arabic:"رَّبِّ زِدْنِي عِلْمًا",roman:"Rabbi zidni 'ilma.",meaning:"Aye mere Rabb! Mere ilm mein izafa farma.",reference:"Qur’an • Surah Taha 20:114"}
    );

    /* =========================================================
       2. STATE MANAGEMENT
       ========================================================= */
    let responseLibrary = [];
    let responseLibraryLoading = false;
    let responseVisibleCount = 18;

    let state = {
      model: ["gemini-3.8-flash","gemini-3.1-flash-lite"].includes(localStorage.getItem("emmo_model")) ? localStorage.getItem("emmo_model") : "gemini-3.8-flash",
      imageModel: ["gemini-nano-banana-3","gemini-3.1-flash-image","gemini-3.1-flash-lite-image"].includes(localStorage.getItem("emmo_image_model")) ? localStorage.getItem("emmo_image_model") : "gemini-nano-banana-3",
      apiConfigured: false,
      context: localStorage.getItem("emmo_context") || DEFAULT_CONTEXT,
      theme: localStorage.getItem("emmo_theme") || "theme-emerald",
      ameenCount: parseInt(localStorage.getItem("emmo_ameen") || "108", 10),
      imageMode: false,
      attachedImage: null,
      chatHistory: [],
      vault: [...GALLERY_DATA],
      editor: {
        baseSrc: GALLERY_DATA[5]?.src || "",
        filter: "gold",
        text: "Tu Laadli Behan Hai Meri ❤️",
        emoji: "🎀"
      }
    };

    /* =========================================================
       3. INITIALIZATION
       ========================================================= */
    window.addEventListener("DOMContentLoaded", () => {
      // Apply saved theme
      document.documentElement.className = state.theme;
      document.getElementById("headerAvatar").src = GALLERY_DATA[8].src; // "Kyu Emmo" cat avatar
      document.getElementById("customContextInput").value = state.context;
      document.getElementById("modelSelect").value = state.model;
      document.getElementById("imageModelSelect").value = state.imageModel;
      document.getElementById("ameenCount").textContent = state.ameenCount;
      updateModelLabel();
      refreshApiStatus();
      if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      }

      renderSidebarStickers();
      renderSkillHub();
      renderGallery("all");
      renderDuas();
      initEditor();
      addWelcomeMessage();

      // Bind core chat/image actions explicitly (avoid fragile inline handlers).
      window.handleSend = handleSend;
      window.toggleImageMode = toggleImageMode;
      document.getElementById("sendBtn")?.addEventListener("click", handleSend);
      ["nanoModePill", "headerImgBtn"].forEach(id => {
        document.getElementById(id)?.addEventListener("click", () => toggleImageMode());
      });

      // Enter key to send
      const chatInput = document.getElementById("chatInput");
      chatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });
      window.__EMMO_APP_READY__ = true;
    });

    function renderSkillHub() {
      const grid = document.getElementById("skillGrid");
      if (!grid || !Array.isArray(window.EMMO_SKILLS)) return;
      const query = (document.getElementById("skillSearch")?.value || "").toLowerCase().trim();
      const skills = window.EMMO_SKILLS.filter(skill =>
        !query || [skill.title, skill.category, skill.description].join(" ").toLowerCase().includes(query)
      );
      grid.innerHTML = skills.length ? skills.map(skill => `
        <article class="skill-card">
          <div style="font-size:1.65rem;">${skill.icon}</div>
          <span class="reference-pill">${skill.category}</span>
          <h3>${skill.title}</h3>
          <p>${skill.description}</p>
          <button class="btn-luxury" onclick="launchSkill('${skill.id}')">Use This Skill →</button>
        </article>
      `).join("") : `<div class="empty-state">No skill matched your search.</div>`;
    }

    function launchSkill(skillId) {
      const skill = (window.EMMO_SKILLS || []).find(item => item.id === skillId);
      if (!skill) return;
      toggleImageMode(false);
      switchTab("chatTab", document.querySelector('.nav-tab[data-tab="chatTab"]'));
      const input = document.getElementById("chatInput");
      input.value = skill.prompt;
      input.focus();
      showToast(skill.title + " shuru ho raha hai ✨");
      handleSend();
    }


    function loadResponseLibrary() {
      if (responseLibrary.length || responseLibraryLoading) return;
      responseLibraryLoading = true;
      const status = document.getElementById("responseLibraryStatus");
      try {
        const source = window.EMMO_RESPONSE_LIBRARY;
        if (!source || source.count !== 5000) throw new Error("Response library bundle missing.");
        responseLibrary = source.getEntries();
        const select = document.getElementById("responseDomain");
        if (select) {
          select.innerHTML = '<option value="">All domains</option>';
          for (const domain of source.domains) {
            const option = document.createElement("option");
            option.value = domain;
            option.textContent = domain;
            select.appendChild(option);
          }
        }
        if (status) status.textContent = "✅ " + responseLibrary.length.toLocaleString() + " playbooks loaded • " + source.domainCount + " domains • " + source.levelNames.length + " answer depths";
        renderResponseLibrary(true);
      } catch (error) {
        if (status) status.textContent = "Response library unavailable: " + error.message;
      } finally { responseLibraryLoading = false; }
    }

    function responseTokens(value) {
      const stop = new Set(["the","and","for","with","this","that","your","you","are","how","what","when","where","why","please","help","about","mera","meri","mujhe","kya","hai","hain","aur","ke","ka","ki"]);
      return [...new Set((String(value || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter(x => !stop.has(x)))];
    }

    function rankResponsePlaybooks(query, limit = 2) {
      if (!responseLibrary.length || !String(query || "").trim()) return [];
      const tokens = responseTokens(query), ranked = [];
      for (const item of responseLibrary) {
        let score = 0;
        for (const word of [...item.keywords, item.domain, item.intent, item.level]) {
          const term = String(word).toLowerCase();
          if (tokens.includes(term)) score += 2;
          else if (term.includes(" ") && query.toLowerCase().includes(term)) score += 4;
        }
        if (score > 1.5) ranked.push({ item, score });
      }
      ranked.sort((a,b) => b.score - a.score);
      const chosen = [], used = new Set();
      for (const row of ranked) {
        const key = row.item.domain + "|" + row.item.intentId;
        if (used.has(key)) continue;
        used.add(key); chosen.push(row.item);
        if (chosen.length >= limit) break;
      }
      return chosen;
    }

    function getResponsePlaybookContext(query) {
      if (!responseLibrary.length) loadResponseLibrary();
      const matches = rankResponsePlaybooks(query, 2);
      if (!matches.length) return "";
      return "\n\nRelevant response playbooks (format guidance only, NOT factual sources):\n" +
        matches.map((x,i) => (i+1) + ". " + x.domain + " — " + x.title + ": " + x.instruction).join("\n") +
        "\nVerify facts independently; never invent citations.";
    }

    function renderResponseLibrary(reset = true) {
      const grid = document.getElementById("responseGrid");
      if (!grid) return;
      if (!responseLibrary.length) { loadResponseLibrary(); if (!responseLibrary.length) return; }
      if (reset) responseVisibleCount = 18; else responseVisibleCount += 18;
      const query = (document.getElementById("responseSearch")?.value || "").trim().toLowerCase();
      const domain = document.getElementById("responseDomain")?.value || "";
      const level = document.getElementById("responseLevel")?.value || "";
      const tokens = responseTokens(query);
      const filtered = responseLibrary.filter(item => {
        if (domain && item.domain !== domain) return false;
        if (level && item.level !== level) return false;
        if (!query) return true;
        const hay = (item.title + " " + item.domain + " " + item.intent + " " + item.summary + " " + item.keywords.join(" ")).toLowerCase();
        return hay.includes(query) || tokens.some(token => hay.includes(token));
      });
      const shown = filtered.slice(0, responseVisibleCount);
      grid.replaceChildren();
      for (const item of shown) {
        const card = document.createElement("article");
        card.className = "response-card";
        const top = document.createElement("div"); top.className = "response-card-top";
        const category = document.createElement("span"); category.textContent = item.domainIcon + " " + item.domain;
        const depth = document.createElement("span"); depth.textContent = item.level;
        top.append(category, depth);
        const title = document.createElement("h3"); title.textContent = item.title;
        const summary = document.createElement("p"); summary.textContent = item.summary;
        const example = document.createElement("small"); example.textContent = item.example;
        const button = document.createElement("button"); button.className = "btn-luxury"; button.textContent = "Use this playbook →";
        button.addEventListener("click", () => launchResponsePlaybook(item.id));
        card.append(top, title, summary, example, button); grid.appendChild(card);
      }
      const counter = document.getElementById("responseResultCount");
      if (counter) counter.textContent = filtered.length.toLocaleString() + " matching playbooks • showing " + shown.length.toLocaleString();
      const more = document.getElementById("responseLoadMore");
      if (more) more.hidden = responseVisibleCount >= filtered.length;
    }

    function launchResponsePlaybook(id) {
      const item = responseLibrary.find(x => x.id === id);
      if (!item) return;
      toggleImageMode(false);
      switchTab("chatTab", document.querySelector('.nav-tab[data-tab="chatTab"]'));
      const input = document.getElementById("chatInput");
      input.value = "Use this " + item.level.toLowerCase() + " " + item.domain + " response playbook: " + item.instruction + "\n\nMy question/task: ";
      input.focus();
      showToast(item.title + " loaded into AI Chat ✨");
    }

    function showToast(msg) {
      const t = document.getElementById("toast");
      t.textContent = msg;
      t.classList.add("show");
      setTimeout(() => t.classList.remove("show"), 2800);
    }

    function setTheme(themeClass, btnEl) {
      state.theme = themeClass;
      document.documentElement.className = themeClass;
      localStorage.setItem("emmo_theme", themeClass);
      document.querySelectorAll(".theme-dot").forEach(d => d.classList.remove("active"));
      if (btnEl) btnEl.classList.add("active");
      showToast("Theme Updated ✨");
    }

    function goToStudioTab(tabId) {
      const button = document.querySelector('.nav-tab[data-tab="' + tabId + '"]');
      switchTab(tabId, button);
      if (tabId === "dollTab" && typeof window.loadGuriyaLookGallery === "function") window.loadGuriyaLookGallery();
      if (tabId === "paintingStudioTab" && typeof window.emmoPaintInit === "function") window.emmoPaintInit();
      if (typeof toggleAppMenu === "function") toggleAppMenu(false);
    }

    function switchTab(tabId, btnEl) {
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      const panel = document.getElementById(tabId);
      if (!panel) return;
      panel.classList.add("active");
      document.querySelectorAll(".nav-tab").forEach(b => b.classList.remove("active"));
      if (btnEl) btnEl.classList.add("active");
      if (tabId === "responsesTab") loadResponseLibrary();
    }

    function openModal(id) { document.getElementById(id).classList.add("open"); }
    function closeModal(id) { document.getElementById(id).classList.remove("open"); }
    function closeModalOnBg(e, id) { if (e.target.id === id) closeModal(id); }

    function saveSelectedModel() {
      state.model = document.getElementById("modelSelect").value;
      localStorage.setItem("emmo_model", state.model);
      updateModelLabel();
      showToast('Settings save ho gayi.');
    }

    function saveSelectedImageModel() {
      state.imageModel = document.getElementById("imageModelSelect").value;
      localStorage.setItem("emmo_image_model", state.imageModel);
      showToast('Tasveer ki settings save ho gayi.');
    }

    function updateModelLabel() {
      const label = document.getElementById("activeModelLabel");
      if (label) label.textContent = "Ahmad ka Smart Dost — apni baat likho 💗";
    }

    async function refreshApiStatus() {
      const statusEls = [document.getElementById("apiStatus"), document.getElementById("aboutApiStatus")].filter(Boolean);
      statusEls.forEach(el => { el.textContent = "Secure AI backend check ho raha hai…"; el.className = "status-line"; });
      try {
        const response = await fetch("/api/health", { headers: { "Accept": "application/json" }, cache: "no-store" });
        const data = await response.json();
        state.apiConfigured = Boolean(response.ok && data.configured);
        const message = state.apiConfigured
          ? `Server par ${data.availableKeys} Gemini key(s) configured hain. Google se live connection abhi verify nahi hui — Test Google Connection dabao.`
          : "GEMINI_API_KEY server par missing hai. Vercel Environment Variables mein add karke redeploy karo.";
        statusEls.forEach(el => { el.textContent = message; el.className = `status-line ${state.apiConfigured ? "good" : "bad"}`; });
      } catch (error) {
        state.apiConfigured = false;
        statusEls.forEach(el => { el.textContent = "AI backend /api/health tak pohanch nahi rahi. Vercel ya Netlify deployment par app kholo; local HTML se server API nahi chalegi."; el.className = "status-line bad"; });
      }
      updateModelLabel();
    }

    async function testAIConnection() {
      const statusEls = [document.getElementById("apiStatus"), document.getElementById("aboutApiStatus")].filter(Boolean);
      const secretInput = document.getElementById("aiDiagnosticsSecret");
      const secret = secretInput?.value?.trim() || window.prompt("Enter the AI_DIAGNOSTICS_SECRET configured on the server. Never enter an API key here.");
      if (!secret) return;
      statusEls.forEach(el => { el.textContent = "Running protected Gemini connection diagnostics…"; el.className = "status-line"; });
      const checklist = document.getElementById("aiDiagnosticsChecklist");
      if (checklist) checklist.textContent = "Checking configured keys, model access, text generation and image generation…";
      try {
        const response = await fetch("/api/health?deep=1", { headers: { "Accept": "application/json", "x-emmo-diagnostics-secret": secret }, cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.deep) throw new Error(data.message || "Diagnostics failed (HTTP " + response.status + ").");
        const summary = data.deep.summary || {};
        state.apiConfigured = Boolean(summary.keysPresent);
        const rows = [
          ["Keys present", summary.keysPresent > 0],
          ["Key valid", Boolean(summary.keysValid)],
          ["Model available", Boolean(summary.textModelsAvailable && summary.imageModelsAvailable)],
          ["Text works", Boolean(summary.textWorks)],
          ["Image works", Boolean(summary.imageWorks)]
        ];
        if (checklist) {
          checklist.innerHTML = rows.map(([label, ok]) =>
            '<div class="ai-diagnostic-row ' + (ok ? "pass" : "fail") + '"><span>' + (ok ? "✓" : "✕") + " " + label + '</span><strong>' + (ok ? "PASS" : "FAIL") + "</strong></div>"
          ).join("") + (data.deep.keys || []).filter(key => key.present).map(key => {
            const text = key.textTest || {};
            const image = key.imageTest || {};
            const esc = value => String(value || "Not available").replace(/[&<>"]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
            return '<div class="ai-diagnostic-last-error"><strong>' + esc(key.label) + ':</strong> Text ' +
              esc(text.model) + ' · HTTP ' + esc(text.status) + ' · ' + esc(text.latencyMs) +
              'ms; Image ' + esc(image.model) + ' · HTTP ' + esc(image.status) + ' · ' + esc(image.latencyMs) + 'ms</div>';
          }).join("") + '<div class="ai-diagnostic-last-error"><strong>Last error:</strong> ' +
            (summary.lastError ? String(summary.lastError).replace(/[&<>"]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch])) : "None") + "</div>";
        }
        const reportText = rows.map(([label, ok]) => (ok ? "✓ " : "✕ ") + label).join(" · ");
        statusEls.forEach(el => { el.textContent = reportText; el.className = "status-line " + (rows.every(row => row[1]) ? "good" : "bad"); });
        window.showToast?.(rows.every(row => row[1]) ? "Gemini text and image diagnostics passed." : "Gemini diagnostics found issues. See checklist.");
      } catch (error) {
        state.apiConfigured = false;
        const message = error?.message || "Gemini diagnostics failed.";
        if (checklist) checklist.textContent = "✕ Diagnostics could not complete: " + message;
        statusEls.forEach(el => { el.textContent = message; el.className = "status-line bad"; });
        window.showToast?.("AI diagnostics failed: " + message);
      }
      updateModelLabel();
    }

    function saveSettings() {
      saveSelectedModel();
      saveSelectedImageModel();
      closeModal("settingsModal");
      refreshApiStatus();
    }

    function saveContext() {
      state.context = document.getElementById("customContextInput").value.trim() || DEFAULT_CONTEXT;
      localStorage.setItem("emmo_context", state.context);
      closeModal("contextModal");
      showToast("Ahmad & Emmo Context Saved 💖");
    }

    function resetDefaultContext() {
      state.context = DEFAULT_CONTEXT;
      document.getElementById("customContextInput").value = DEFAULT_CONTEXT;
      localStorage.setItem("emmo_context", DEFAULT_CONTEXT);
      showToast("Default Context Restored ✨");
    }

    /* =========================================================
       4. LOVE BLAST & AMEEN COUNTER
       ========================================================= */
    function triggerLoveBlast() {
      const icons = ["❤️", "🤲", "✨", "🎀", "💖", "🌙", "👑"];
      for (let i = 0; i < 22; i++) {
        setTimeout(() => {
          const el = document.createElement("div");
          el.className = "floating-particle";
          el.textContent = icons[Math.floor(Math.random() * icons.length)];
          el.style.left = (8 + Math.random() * 84) + "vw";
          el.style.bottom = (10 + Math.random() * 25) + "vh";
          document.body.appendChild(el);
          setTimeout(() => el.remove(), 2300);
        }, i * 65);
      }
      showToast("Allah Imama (Emmo) ko hamesha khush rakhe! Ameen 🤲❤️");
    }

    function incrementAmeen() {
      state.ameenCount += 1;
      localStorage.setItem("emmo_ameen", String(state.ameenCount));
      document.getElementById("ameenCount").textContent = state.ameenCount;
      triggerLoveBlast();
    }

    /* =========================================================
       5. CHATBOT & NANO BANANA IMAGE GENERATION/EDITING
       ========================================================= */
    function addWelcomeMessage() {
      const welcomeHtml = `
        <strong>Assalam-o-Alaikum, Emmo! 💗</strong><br><br>
        Yeh tumhari apni pyari si jagah hai. Jo baat poochhni ho likho — padhai, English, ideas, writing ya rozmarra ki madad, sab ke liye main yahan hoon.<br><br>
        🎨 Tasveer ko naya andaaz do, 🎀 stickers banao, 🤲 duaein parho aur apni choti choti yaadein sambhalo.<br><br>
        <em>Chalo, aaj kya karna hai?</em>
      `;
      appendMessage("ai", welcomeHtml, GALLERY_DATA[5]?.src || null, "Welcome ✨");
    }

    function clearChat() {
      state.chatHistory = [];
      document.getElementById("chatMessages").innerHTML = "";
      addWelcomeMessage();
      showToast("Fresh Chat Ready ✨");
    }

    function toggleImageMode(forceState) {
      state.imageMode = typeof forceState === "boolean" ? forceState : !state.imageMode;
      const pill = document.getElementById("nanoModePill");
      const headerBtn = document.getElementById("headerImgBtn");
      const input = document.getElementById("chatInput");
      const sendBtn = document.getElementById("sendBtn");
      if (pill) {
        pill.classList.toggle("img-active", state.imageMode);
        pill.textContent = state.imageMode ? "🍌 Image Mode: ON" : "🍌 Image Mode: OFF";
        pill.setAttribute("aria-pressed", String(state.imageMode));
      }
      if (headerBtn) {
        headerBtn.classList.toggle("active", state.imageMode);
        headerBtn.textContent = state.imageMode ? "🍌 Image Mode: ON" : "🍌 Image Mode: OFF";
        headerBtn.setAttribute("aria-pressed", String(state.imageMode));
      }
      if (sendBtn) sendBtn.textContent = state.imageMode ? "Generate image 🎨" : "Send 🚀";
      if (input) input.placeholder = state.imageMode
        ? "Describe the image to generate or how to edit your uploaded photo…"
        : "Ask anything — Roman Urdu, English or another language…";
      if (state.imageMode) showToast("Image Mode ON — next message generates an image.");
    }

    function attachDataUrl(dataUrl, label) {
      const parts = dataUrl.split(",");
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      state.attachedImage = {
        dataUrl,
        mimeType,
        base64: parts[1],
        label: label || "Selected Image"
      };
      document.getElementById("attachPreviewImg").src = dataUrl;
      document.getElementById("attachPreview").classList.add("show");
      showToast(`Attached: ${state.attachedImage.label} 📎`);
    }

    function clearAttachment() {
      state.attachedImage = null;
      document.getElementById("attachPreview").classList.remove("show");
      document.getElementById("chatFileInput").value = "";
    }

    async function handleChatFileUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        showToast("Please choose a JPG, PNG or WebP image."); e.target.value = ""; return;
      }
      try {
        showToast("Compressing image for secure upload…");
        const bitmap = await createImageBitmap(file);
        const maxSide = 1800;
        let width = Math.max(1, Math.round(bitmap.width * Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))));
        let height = Math.max(1, Math.round(bitmap.height * Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))));
        let blob = null;
        for (let attempt = 0; attempt < 7; attempt += 1) {
          const canvas = document.createElement("canvas");
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext("2d", { alpha: false });
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(bitmap, 0, 0, width, height);
          const quality = Math.max(0.48, 0.84 - attempt * 0.06);
          blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
          if (blob && blob.size <= 2_700_000) break;
          width = Math.max(1, Math.round(width * 0.82));
          height = Math.max(1, Math.round(height * 0.82));
        }
        bitmap.close?.();
        if (!blob || blob.size > 2_700_000) throw new Error("Image could not be compressed below the upload limit.");
        const reader = new FileReader();
        reader.onload = () => attachDataUrl(reader.result, file.name + " (compressed)");
        reader.onerror = () => showToast("Could not read this image. Try another file.");
        reader.readAsDataURL(blob);
      } catch (error) {
        showToast(error.message || "Image compression failed. Please choose another photo.");
      } finally {
        e.target.value = "";
      }
    }
    function renderSidebarStickers() {
      const wrap = document.getElementById("sidebarStickers");
      const picks = [0, 1, 4, 5, 8, 9, 11, 13];
      wrap.innerHTML = picks.map(idx => {
        const item = GALLERY_DATA[idx];
        return `<div class="sticker-mini" title="${item.title}" onclick="attachDataUrl('${item.src}', '${item.title.replace(/'/g, "")}')">
          <img src="${item.src}" alt="${item.title}" />
        </div>`;
      }).join("");
    }

    function sendQuickPrompt(text) {
      toggleImageMode(false);
      document.getElementById("chatInput").value = text;
      handleSend();
    }

    function sendQuickImage(promptText) {
      toggleImageMode(true);
      document.getElementById("chatInput").value = promptText;
      handleSend();
    }

    function formatMarkdown(text) {
      return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/`(.*?)`/g, "<code style='background:rgba(0,0,0,0.28);padding:2px 6px;border-radius:6px;'>$1</code>")
        .replace(/\n/g, "<br>");
    }

    function appendMessage(role, htmlContent, imgSrc = null, imgCaption = "", statusText = "") {
      const container = document.getElementById("chatMessages");
      const row = document.createElement("div");
      row.className = `msg-row ${role}`;

      const avatar = document.createElement("div");
      avatar.className = "msg-avatar";
      if (role === "ai") {
        const avatarImage = document.createElement("img");
        avatarImage.src = GALLERY_DATA[8]?.src || "";
        avatarImage.alt = "Studio AI";
        avatar.appendChild(avatarImage);
      } else {
        avatar.textContent = "You";
      }

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";
      const content = document.createElement("div");
      content.innerHTML = htmlContent; // All model/user text passes through formatMarkdown() which escapes HTML.
      bubble.appendChild(content);
      if (statusText) {
        const status = document.createElement("small");
        status.className = "chat-message-status";
        status.textContent = statusText;
        bubble.appendChild(status);
      }

      if (imgSrc) {
        const imageWrap = document.createElement("div");
        const image = document.createElement("img");
        image.src = imgSrc;
        image.alt = imgCaption || "Shared image";
        image.className = "chat-img";
        image.addEventListener("click", () => openLightbox(imgSrc, imgCaption || "Image", "Generated / shared in chat"));
        imageWrap.appendChild(image);

        const actions = document.createElement("div");
        actions.style.cssText = "display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;";
        const download = document.createElement("a");
        download.href = imgSrc;
        download.download = "Emmo_Studio_Art.png";
        download.className = "chip-btn";
        download.style.textDecoration = "none";
        download.textContent = "⬇️ Download";
        const save = document.createElement("button");
        save.className = "chip-btn";
        save.textContent = "💖 Save to Vault";
        save.addEventListener("click", () => saveDataUrlToVault(imgSrc, imgCaption || "Emmo Studio Creation ✨"));
        actions.append(download, save);
        imageWrap.appendChild(actions);
        bubble.appendChild(imageWrap);
      }

      const meta = document.createElement("div");
      meta.className = "msg-meta";
      const label = document.createElement("span");
      label.textContent = role === "ai" ? "Emmo Studio AI ✨" : "You";
      const time = document.createElement("span");
      time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      meta.append(label, time);
      bubble.appendChild(meta);
      row.append(avatar, bubble);
      container.appendChild(row);
      container.scrollTop = container.scrollHeight;
    }

    // Offline companion: compositional library creates 65,536+ friendly variants without pretending to be live AI.
    // 500,000+ deterministic combinations, assembled from human-written phrase banks.
    // This is a local comfort fallback, not a substitute for live AI or verified facts.
    const OFFLINE_BITS = {
      open:[
        "Babli, zara sa sabr meri jaan 💗","Oho Babli, signal ne aaj chhutti le li 😅","Aray meri Babli, main yahin hoon 🎀","Babli ji, connection thora nakhre kar raha hai 🙈","Suno Babli, pehle ek pyari si muskurahat 😊",
        "Hayee Babli, intezar ka test chal raha hai 🌸","Babli, tension ko chai pila kar bithao ☕","Meri pyari Babli, himmat nahi haarni 🤍","Babli madam, network ko dhoondne nikli hoon 😂","Awww Babli, ek virtual jhappi lo 🤗",
        "Oye Babli, main gayab nahi hui 😄","Babli rani, thori si technical susti hai ✨","Meri dost Babli, dil chhota mat karo 🌷","Babli, chalo is lamhe ko halka karte hain 💞","Suno ji Babli, sab theek ho jayega inshaAllah 🤲",
        "Babli superstar, loading ko sharam aa rahi hai 😎","Emmo ki dost, zara sa pause kar lo 💕","Babli, tumhara message VIP line mein hai 👑","Aray wah Babli, network phir hide and seek khel raha hai 🙃","Meri taraf se ek warm hug, Babli 🤗",
        "Babli, aaj internet ka mood off hai 😂","Suno meri jaan, main koshish jaari rakhti hoon 🌼","Babli cutie, bas thori si technical rukawat hai 🧸","Emmo, itni jaldi naraz nahi hotay 😜","Babli ji, umeed ka Wi-Fi full signal par rakho 💖"
      ],
      middle:[
        "Tumhara sawal samajh aa gaya; live AI ka jawab abhi ruk gaya hai.","Main chhota local jawab de sakti hoon, lekin live facts verify nahi kar sakti.","Server se baat nahi ban rahi, magar tumhein khaali screen nahi dungi.","Thori dair baad dobara try karna; tab tak araam se saans lo.","Agar zaroori kaam hai to sawal ko chhote hisson mein bhej do.",
        "Main tumhari baat ignore nahi kar rahi; connection bas sust hai.","Chalo pehle basic idea sochte hain, phir live jawab le lenge.","Aaj internet ka mood 'main nahi khel raha' wala hai 😂","Message mil gaya; AI service tak raasta slow hai.","Yeh temporary rukawat lagti hai, tumhari ghalti nahi.",
        "Live service ka darwaza abhi nahi khul raha; main jhoota dawa nahi karungi.","Thora network check kar lo, phir hum dobara koshish karenge.","Agar sawal urgent ya important hai to trusted source se confirm karna.","Main tumhein wait ka reason bata rahi hoon, bas itni si baat hai.","Lagta hai request ko server tak pohanchne mein dair ho rahi hai.",
        "Quota ya server busy ho sakta hai; kuch dair baad retry karna.","Tumhara mood kharab karna maqsad nahi, Babli; bas service slow hai.","Yeh local friendly reply hai; detailed AI help connection aane par milegi.","Aik chhota break lete hain, phir fresh try karenge.","Babli, tumhara sawal important hai; connection theek hotay hi is par wapas aate hain."
      ],
      advice:[
        "Ek glass pani bhi pee lena, Babli. 💧","Thora waqt do aur phir dobara bhej dena.","Agar masla urgent hai to official source se bhi confirm kar lena.","Main yahin chat mein hoon; message dobara bhejna asaan rahega.","Allah tumhare kaam mein asani aur barkat de. Ameen. 🤲",
        "Babli, apni smile ka Wi-Fi on rakho 😄","Chhota break lo; har loading screen zindagi ka final boss nahi hoti 😂","Jab connection aaye ga to live AI se detail mein pooch lenge.","Mobile data aur Wi-Fi ek dafa check kar lena.","App ko refresh karna bhi kabhi kabhi kaam kar jata hai.",
        "Apna khayal rakhna; tumhari wellbeing pehle hai. 💗","Dil bhaari ho to kisi apne se baat kar lena.","Aaj apne aap par thori narmi karna, Babli. 🌷","Ek gehri saans lo; sab kuch ek hi pal mein solve nahi hota.","Allah tumhari pareshani ko asani mein badal de. Ameen. 🤲",
        "Chalo is delay ko mini tea break bana dete hain ☕","Agar dobara bhejo to sawal ka context bhi saath rakhna.","Kisi bhi zaroori faislay mein sirf is fallback par bharosa na karna.","Apni hansi sambhal ke rakhna, Babli; network ko jalan hogi 😂","Main live jawab ka intezar karungi, tum fikr na karo. ✨"
      ],
      end:[
        "InshaAllah agla try behtar hoga. 💗","Aur haan Babli, tum bohat qeemti ho. 🌷","Chal ab naraz mat hona, Babli! 🎀","Allah tumhein khush, mehfooz aur kamyab rakhe. Ameen. 🤲","Main tumhein blank screen ke hawale nahi karungi. 💞",
        "Babli, tapr tapr nahi—pyaar se retry karna 😂","Bas thori si dair, meri jaan. ✨","Dua hai aaj tumhare chehre par muskurahat rahe. Ameen. 🤍","Tumhari smile ka intezar rahega, Babli. 😊","Allah har mushkil asaan farmaye. Ameen. 🌸",
        "Emmo, ab itna bhi attitude nahi dikhana 😜","Babli, tum jeeto aur buffering haare! 🏆","Chalo ji, aglay round mein network ko harayenge 😂","Ek virtual hug aur dher sara pyaar. 🤗","Khush raho, salamat raho, Babli. 💖",
        "Allah tumhare dil ko sukoon ata farmaye. Ameen. 🤲","Tum akeli nahi ho; apne logon se rabta rakho. 💕","Ab muskurana lazmi hai, warna fine lagega 😄","Babli, tumhari baat suni gayi hai. 💌","Dua hai tumhara din roshan guzray. ☀️",
        "Network ko bolo Babli wait nahi karti 😎","Acha chalo, ek aur koshish baad mein karte hain. 🌼","Allah tumhare rizq aur ilm mein barkat de. Ameen.","Babli, drama network kar raha hai, tum nahi 😂","Apna khayal rakhna meri pyari dost. 🧸",
        "InshaAllah sab behtar hoga, ek qadam ek waqt par. 🤍","Tumhari patience ko salaam, Babli madam! 👑","Chalo ab thori si chai aur thora sa sabr. ☕","Allah tumhein buri nazar aur har takleef se bachaye. Ameen.","Main yahin hoon jab tum dobara try karna chaho. 🎀",
        "Babli, loading ko bhi thora tameez seekhni chahiye 😂","Dil chhota nahi karna, meri jaan. 💗","Allah tumhari har jaiz dua qabool farmaye. Ameen. 🤲","Aaj ki taraf se ek extra smile tumhare naam. 😊","Tumhari himmat buffering se zyada strong hai! 💪",
        "Chal Babli, ab narazgi ko bye bye bolo 👋","Dua hai ghar mein khushi aur aman rahe. Ameen.","Jab service wapas aaye gi, phir full detail se baat hogi. ✨","Babli, tumhari value kisi loading icon se kam nahi. 💎","Allah tumhare qadam qadam par asani farmaye. Ameen.",
        "Ek pyari si jhappi, aur phir retry. 🤗","Network ko bhi kabhi kabhi neend aa jati hai 😂","Khush raho aur apni roshni barkarar rakho. 🌟","Babli, tumhari team tumhare saath hai. 💞","InshaAllah agla message behtar waqt par pohanchay ga. 🌷",
        "Babli, Allah tumhari zindagi mein rehmat aur noor bhar de. Ameen. 🤲","Tumhari hansi EMMO ki favourite notification hai! 🔔","Chalo, agli baar network ko bhi saath bithayenge 😂","Sabr ka phal meetha hota hai, aur chai ke saath aur bhi ☕","Babli, tumhari khushi ke liye ek aur dua. Ameen. 💖"
      ]
    };
    const OFFLINE_REPLY_VARIANTS = OFFLINE_BITS.open.length * OFFLINE_BITS.middle.length * OFFLINE_BITS.advice.length * OFFLINE_BITS.end.length;
    let offlineReplySequence = 0;
    function makeOfflineReply(userText, error, wantsImage = false) {
      const raw = String(userText || "").toLowerCase();
      const hash = [...raw].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
      const index = (hash + (++offlineReplySequence * 7919)) % OFFLINE_REPLY_VARIANTS;
      let topic = "Tumhara sawal";
      if (/sad|udaas|rona|pareshan|tension|gham|dil/.test(raw)) topic = "Dil ki baat";
      else if (/dua|allah|ameen|namaz|islam/.test(raw)) topic = "Dua wali baat";
      else if (/love|pyar|mohabbat|behan|sister|emmo|babli/.test(raw)) topic = "Pyaar bhari baat";
      else if (/study|parhai|exam|homework|math|english/.test(raw)) topic = "Parhai ka sawal";
      else if (/game|gaming|khelo|level/.test(raw)) topic = "Gaming wala sawal";
      else if (/code|website|app|html|css|javascript|sql/.test(raw)) topic = "Tech wala sawal";
      const openN = OFFLINE_BITS.open.length, middleN = OFFLINE_BITS.middle.length, adviceN = OFFLINE_BITS.advice.length;
      const parts = [
        OFFLINE_BITS.open[index % openN],
        topic + " samajh aa gayi. " + OFFLINE_BITS.middle[Math.floor(index / openN) % middleN],
        OFFLINE_BITS.advice[Math.floor(index / (openN * middleN)) % adviceN],
        OFFLINE_BITS.end[Math.floor(index / (openN * middleN * adviceN)) % OFFLINE_BITS.end.length]
      ];
      if (wantsImage) parts[1] = "Tasveer banane wali service abhi connect nahi ho rahi; main jhooti generated image ka dawa nahi karungi. " + OFFLINE_BITS.middle[index % middleN];
      if (/quota|rate.?limit|429|resource.?exhausted/i.test(String(error?.message || error || ""))) parts[1] = "AI service par filhal bohat requests hain. " + OFFLINE_BITS.middle[index % middleN];
      const offlineEngine = window.EMMO_OFFLINE_RESPONSES;
      if (offlineEngine && typeof offlineEngine.build === "function") {
        const depth = document.getElementById("responseDepth")?.value || "auto";
        return offlineEngine.build(userText, { sequence: offlineReplySequence, error, wantsImage, depth });
      }
      return parts.join("\n\n");
    }

    function showTyping() {
      const offlineStatus = document.getElementById("offlineVaultStatus");
      if (offlineStatus && window.EMMO_OFFLINE_RESPONSES) {
        offlineStatus.textContent = "Offline Reply Vault ready • " + window.EMMO_OFFLINE_RESPONSES.variantCount.toLocaleString() + " local combinations";
      }
      const container = document.getElementById("chatMessages");
      const row = document.createElement("div");
      row.className = "msg-row ai";
      row.id = "typingIndicator";
      row.innerHTML = `
        <div class="msg-avatar"><img src="${GALLERY_DATA[8].src}" alt="AI" /></div>
        <div class="msg-bubble">
          <div class="typing-dots"><span></span><span></span><span></span></div>
          <small class="chat-connection-hint" id="typingConnectionHint">Babli, jawab aa raha hai… 💗</small>
        </div>
      `;
      container.appendChild(row);
      container.scrollTop = container.scrollHeight;
    }

    function removeTyping() {
      const el = document.getElementById("typingIndicator");
      if (el) el.remove();
    }

    function isImageIntent(text) {
      if (state.imageMode) return true;
      const lower = text.toLowerCase();
      const triggers = ["image bana", "pic bana", "picture bana", "photo bana", "edit kar", "edit image", "edit this photo", "restyle", "generate image", "generate a picture", "draw ", "create an image", "sticker bana"];
      return triggers.some(t => lower.includes(t));
    }

    async function handleSend() {
      const input = document.getElementById("chatInput");
      const text = input.value.trim();
      if (!text && !state.attachedImage) return;

      const currentAttachment = state.attachedImage ? { ...state.attachedImage } : null;
      const wantsImage = state.imageMode || isImageIntent(text);
      appendMessage("user", formatMarkdown(text || "Is pic ko dekho / edit karo! ✨"),
        currentAttachment ? currentAttachment.dataUrl : null,
        currentAttachment ? currentAttachment.label : "");
      input.value = "";
      clearAttachment();
      showTyping();
      const delayHint = setTimeout(() => {
        const hint = document.getElementById("typingConnectionHint");
        if (hint) hint.textContent = "Babli, thora network delay hai… main koshish kar rahi hoon 🌸";
      }, 1800);

      try {
        if (navigator.onLine === false) {
          removeTyping();
          showOfflineReply(text, new Error("Your browser reports that it is offline."), wantsImage);
        } else if (wantsImage) {
          await generateOrEditWithNanoBanana(text || "Create a polished illustration.", currentAttachment);
        } else {
          await generateChatReply(text, currentAttachment);
        }
      } catch (err) {
        removeTyping();
        showAiFailure(err, text, wantsImage, currentAttachment);
      } finally {
        clearTimeout(delayHint);
      }
    }

    function aiErrorCategory(error) {
      if (error?.category) return error.category;
      const status = Number(error?.status || 0);
      const message = String(error?.message || "").toLowerCase();
      if (/not configured|missing.*key/.test(message)) return "not_configured";
      if (status === 401 || status === 403 || /key rejected|api key/.test(message)) return "key_rejected";
      if (status === 404 || /model.*(unavailable|not found)/.test(message)) return "model_unavailable";
      if (status === 429 || /quota|rate.?limit/.test(message)) return "quota_reached";
      if (status === 408 || /timed out|timeout/.test(message)) return "timed_out";
      if (status === 0 || /failed to fetch|networkerror/.test(message)) return "network_offline";
      return "provider_error";
    }

    function aiErrorLabel(category) {
      return ({
        not_configured: "AI not configured",
        key_rejected: "Key rejected",
        model_unavailable: "Model unavailable",
        quota_reached: "Quota reached",
        network_offline: "Network offline",
        timed_out: "Timed out",
        provider_error: "AI service error"
      })[category] || "AI service error";
    }

    function showOfflineReply(text, error, wantsImage) {
      const message = makeOfflineReply(text, error, wantsImage);
      appendMessage("ai", formatMarkdown(message), null, "",
        "OFFLINE REPLY VAULT • Local prepared response • Not a live AI answer");
    }

    function showAiFailure(error, text, wantsImage, attachment) {
      const category = aiErrorCategory(error);
      const title = aiErrorLabel(category);
      const detail = String(error?.message || "The AI request failed. Please retry.").slice(0, 260);
      appendMessage("ai",
        '<div class="ai-error-chip" role="status"><strong>' + title + '</strong><br>' + formatMarkdown(detail) + '</div>',
        null, "", "Live AI request failed • no offline answer was substituted");
      const row = document.getElementById("chatMessages")?.lastElementChild;
      const bubble = row?.querySelector(".msg-bubble");
      if (!bubble) return;
      const actions = document.createElement("div");
      actions.className = "ai-error-actions";
      actions.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;";
      const retry = document.createElement("button");
      retry.className = "chip-btn";
      retry.textContent = "Retry";
      retry.addEventListener("click", () => retryAiRequest(text, wantsImage, attachment));
      const offline = document.createElement("button");
      offline.className = "chip-btn";
      offline.textContent = "Use offline reply instead";
      offline.addEventListener("click", () => showOfflineReply(text, error, wantsImage));
      actions.append(retry, offline);
      bubble.appendChild(actions);
    }

    async function retryAiRequest(text, wantsImage, attachment) {
      showTyping();
      try {
        if (navigator.onLine === false) {
          removeTyping();
          showOfflineReply(text, new Error("Your browser reports that it is offline."), wantsImage);
        } else if (wantsImage) {
          await generateOrEditWithNanoBanana(text || "Create a polished illustration.", attachment);
        } else {
          await generateChatReply(text, attachment);
        }
      } catch (error) {
        removeTyping();
        showAiFailure(error, text, wantsImage, attachment);
      }
    }

    async function postStudioApi(path, payload) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 58_000);
      try {
        const response = await fetch(path, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error(data.message || `AI request failed (HTTP ${response.status}).`);
          error.status = response.status;
          error.category = data.details?.category || data.category || aiErrorCategory(error);
          throw error;
        }
        return data;
      } catch (error) {
        if (error.name === "AbortError") {
          const timeoutError = new Error("The AI request timed out. Please retry.");
          timeoutError.category = "timed_out";
          timeoutError.status = 408;
          throw timeoutError;
        }
        if (error instanceof TypeError && !error.category) error.category = "network_offline";
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    }

    async function generateChatReply(userText, attachment) {
      const mood = document.getElementById("personaMood").value;
      const moodMap = {
        funny_caring: "Keep a friendly, warm and lightly witty style. Use playful sibling humour only when the user asks for it or the family context is relevant.",
        roast_emmo: "When the user is explicitly asking about Ahmad and Imama (Emmo), use playful, affectionate sibling teasing based on the saved inside jokes. Never be cruel or insulting.",
        emotional_dua: "When a dua or family message is requested, be heartfelt and gentle. Distinguish Qur'anic or Hadith duas from personal wording; never invent a religious source.",
        study_helper: "Act as a patient study and English coach. Explain concepts step by step with examples and simple wording."
      };
      const familyContextRelevant = /\b(ahmad|imama|emmo)\b|my sister|meri behan|meri behn|meri sister|my brother|mera bhai|tapr tapr/i.test(userText || "");
      const selectiveContext = familyContextRelevant
        ? state.context
        : "Family-specific personal context is not relevant to this request. Do not mention Ahmad, Imama or Emmo unless the user brings them up.";
      const variationCues = [
        "Is dafa jawab ka opening bilkul fresh rakho; purani phrasing repeat na karo.",
        "Agar mauqa munasib ho to ek chhota clever joke ya playful one-liner shamil karo.",
        "Is baar practical examples aur natural conversational flow ko tarjeeh do.",
        "Agar user casual hai to halka sa funny andaaz rakho; serious sawal par serious raho.",
        "Sentence structure aur examples pichlay jawab se mukhtalif rakho.",
        "Kabhi concise, kabhi tafseeli: user ke sawal ki zaroorat ke mutabiq natural variation rakho.",
        "Warm, lively aur thora witty raho, magar zabardasti jokes na banao."
      ];
      const turnVariation = variationCues[Math.floor(Math.random() * variationCues.length)];
      const systemPrompt = `${selectiveContext}

General assistant requirements:
- You are a capable general-purpose assistant. Answer the actual question on any topic; do not force the Emmo/Ahmad family story into unrelated replies.
- Do not assume the visitor's identity. Use Roman Urdu with natural English technical terms when the user does, otherwise mirror their language.
- Be accurate, direct and useful. Clearly flag uncertainty; never invent facts, citations, live results or image outputs.
- For time-sensitive facts, say when live verification is needed.
- For Islamic content, be respectful and label Qur'an/Hadith references accurately.
Conversation style:
- Mirror the user's current language, Roman Urdu vocabulary, casual rhythm and level of formality; keep English technical terms where they use them.
- Notice whether the user writes short, playful, emotional or detailed messages and adapt naturally. Do not copy spelling mistakes deliberately.
- Use Babli naturally when the user uses that affectionate style, but do not force it into every sentence. Keep family jokes affectionate and context-relevant.
- Vary wording, examples, sentence openings and structure across turns; avoid repeating the same canned intro or conclusion.
- Make every answer genuinely responsive to the latest message; do not recycle previous answers. Use light humour occasionally when the topic and user mood allow it, never force jokes into serious, sensitive or religious answers.
- Per-turn creative direction: ${turnVariation}
- Give a substantial, well-organised answer when the user asks for detail or writes a multi-part request. Use headings, examples and steps where helpful; do not pad simple answers.
- Continue the current conversation using recent turns and acknowledge the exact point the user is following up on.
Answer depth: ${document.getElementById("responseDepth")?.value || "auto"}. If Detailed, explain reasoning and examples; if Bohat tafseeli, provide a complete structured answer with practical steps, edge cases and a concise recap. If auto, infer useful length from the request.
Current tone: ${moodMap[mood]}${getResponsePlaybookContext(userText || "")}`;
      const previous = state.chatHistory.slice(-10).map(m => ({ role: m.role, text: m.text }));
      const payload = {
        model: state.model,
        systemInstruction: systemPrompt,
        history: previous,
        message: userText || "Please inspect the attached image and describe it helpfully.",
        image: attachment ? { mimeType: attachment.mimeType, base64: attachment.base64 } : null
      };
      const result = await postStudioApi("/api/chat", payload);
      if (!result.text) throw new Error("Abhi jawab tayyar nahi ho saka. Dobara koshish karo.");
      state.chatHistory.push({ role: "user", text: userText || "Please inspect the attached image." });
      state.chatHistory.push({ role: "model", text: result.text });
      if (state.chatHistory.length > 20) state.chatHistory = state.chatHistory.slice(-20);
      removeTyping();
      const activeLabel = document.getElementById("activeModelLabel");
      if (activeLabel) activeLabel.textContent = 'Jawab mil gaya 💗';
      appendMessage("ai", formatMarkdown(result.text));
    }

    async function generateOrEditWithNanoBanana(promptText, attachment) {
      const result = await postStudioApi("/api/image", {
        model: state.imageModel,
        prompt: promptText || "Create a beautiful, polished, high-quality illustration.",
        image: attachment ? { mimeType: attachment.mimeType, base64: attachment.base64 } : null
      });
      if (!result.image || !result.image.data) {
        throw new Error("Abhi tasveer nahi ban saki. Photo ya likha hua prompt check karke dobara koshish karo.");
      }
      const imageUrl = `data:${result.image.mimeType || "image/png"};base64,${result.image.data}`;
      removeTyping();
      const activeLabel = document.getElementById("activeModelLabel");
      if (activeLabel) activeLabel.textContent = 'Tasveer tayyar hai 🎀';
      appendMessage(
        "ai",
        formatMarkdown(result.text || "Tumhari tasveer tayyar hai! ✨"),
        imageUrl,
        promptText.slice(0, 42) || "AI tasveer"
      );
    }

    /* =========================================================
       6. VOICE INPUT (WEB SPEECH API)
       ========================================================= */
    function startVoiceInput() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        showToast("Is browser mein awaaz se likhne ka option available nahi 😅");
        return;
      }
      const rec = new SpeechRecognition();
      rec.lang = "ur-PK";
      rec.interimResults = false;
      showToast("🎙️ Bolain Emmo / Ahmad bhai...");
      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        document.getElementById("chatInput").value = transcript;
        showToast("Voice captured ✅");
      };
      rec.onerror = () => showToast("Voice capture cancelled");
      rec.start();
    }

    /* =========================================================
       7. MEME & STICKER VAULT RENDERING
       ========================================================= */
    function renderGallery(filterCat) {
      const grid = document.getElementById("galleryGrid");
      const items = filterCat === "all"
        ? state.vault
        : state.vault.filter(item => item.cat === filterCat);

      grid.innerHTML = items.map((item, index) => `
        <article class="meme-card">
          <div class="meme-img-wrap" onclick="openLightboxById('${item.id}')">
            <img src="${item.src}" alt="${item.title}" loading="lazy" />
            <span class="meme-badge">${item.tag}</span>
          </div>
          <div class="meme-body">
            <h3>${item.title}</h3>
            <p>${item.caption}</p>
            <div class="meme-actions">
              <button class="btn-glass" style="padding:7px 8px; font-size:0.76rem;" onclick="sendGalleryItemToChat('${item.id}')">💬 Chat Mein</button>
              <button class="btn-luxury" style="padding:7px 8px; font-size:0.76rem;" onclick="openInEditor('${item.id}')">🎨 Edit Pic</button>
            </div>
          </div>
        </article>
      `).join("");
    }

    function filterGallery(cat, btnEl) {
      document.querySelectorAll("#galleryTab .gallery-toolbar .btn-glass").forEach(b => b.classList.remove("active"));
      if (btnEl) btnEl.classList.add("active");
      renderGallery(cat);
    }

    function openLightboxById(id) {
      const item = state.vault.find(x => x.id === id);
      if (!item) return;
      openLightbox(item.src, item.title, item.caption, item.id);
    }

    function openLightbox(src, title, caption, itemId = null) {
      document.getElementById("lightboxImg").src = src;
      document.getElementById("lightboxTitle").textContent = title;
      document.getElementById("lightboxCaption").textContent = caption;
      document.getElementById("lightboxEditBtn").onclick = () => {
        closeModal("lightboxModal");
        if (itemId) openInEditor(itemId);
        else {
          state.editor.baseSrc = src;
          switchTab("editorTab", document.querySelector('.nav-tab[data-tab="editorTab"]'));
          renderEditorCanvas();
        }
      };
      document.getElementById("lightboxRemixBtn").onclick = () => {
        closeModal("lightboxModal");
        attachDataUrl(src, title);
        toggleImageMode(true);
        switchTab("chatTab", document.querySelector('.nav-tab[data-tab="chatTab"]'));
        document.getElementById("chatInput").value = "Is image ko 3D Pixar cute sticker style mein remix karo with sparkles!";
      };
      openModal("lightboxModal");
    }

    function sendGalleryItemToChat(id) {
      const item = state.vault.find(x => x.id === id);
      if (!item) return;
      attachDataUrl(item.src, item.title);
      switchTab("chatTab", document.querySelector('.nav-tab[data-tab="chatTab"]'));
      document.getElementById("chatInput").focus();
    }

    function saveDataUrlToVault(dataUrl, title) {
      state.vault.unshift({
        id: "custom_" + Date.now(),
        title: title || "Emmo AI Creation ✨",
        cat: "cute",
        tag: "AI Created 🍌",
        caption: "Photo Corner mein banayi gayi special tasveer!",
        src: dataUrl
      });
      renderGallery("all");
      showToast("Saved to Meme & Sticker Vault 💖");
    }

    /* =========================================================
       8. KHUD SE PHOTO & STICKER EDITOR (HTML5 CANVAS)
       ========================================================= */
    function initEditor() {
      const sel = document.getElementById("editorPhotoSelect");
      sel.innerHTML = state.vault.map((item, idx) =>
        `<option value="${item.id}" ${idx === 5 ? "selected" : ""}>${item.title}</option>`
      ).join("");
      renderEditorCanvas();
    }

    function openInEditor(id) {
      const item = state.vault.find(x => x.id === id);
      if (!item) return;
      state.editor.baseSrc = item.src;
      const sel = document.getElementById("editorPhotoSelect");
      if ([...sel.options].some(o => o.value === id)) sel.value = id;
      switchTab("editorTab", document.querySelector('.nav-tab[data-tab="editorTab"]'));
      renderEditorCanvas();
    }

    function selectEditorBaseImage() {
      const id = document.getElementById("editorPhotoSelect").value;
      const item = state.vault.find(x => x.id === id);
      if (item) {
        state.editor.baseSrc = item.src;
        renderEditorCanvas();
      }
    }

    function loadCustomEditorImage(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.editor.baseSrc = reader.result;
        renderEditorCanvas();
        showToast("Custom Photo Loaded 🎨");
      };
      reader.readAsDataURL(file);
    }

    function setEditorFilter(f) {
      state.editor.filter = f;
      renderEditorCanvas();
    }

    function setEditorPresetText(txt) {
      document.getElementById("editorText").value = txt;
      renderEditorCanvas();
    }

    function setEditorEmoji(em) {
      state.editor.emoji = em;
      renderEditorCanvas();
    }

    function renderEditorCanvas() {
      const canvas = document.getElementById("stickerCanvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        // Background gradient frame
        const palettes = {
          none: ["#1e293b", "#0f172a"],
          gold: ["#f59e0b", "#ec4899"],
          pastel: ["#ff6eb4", "#c084fc"],
          emerald: ["#10b981", "#f5c451"],
          cyber: ["#06b6d4", "#6366f1"],
          warm: ["#f97316", "#e11d48"]
        };
        const [c1, c2] = palettes[state.editor.filter] || palettes.gold;
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, c1);
        bgGrad.addColorStop(1, c2);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Filter effects
        const filterCss = {
          none: "none",
          gold: "contrast(1.08) saturate(1.22) brightness(1.04)",
          pastel: "contrast(1.04) saturate(1.32) brightness(1.08)",
          emerald: "contrast(1.10) saturate(1.18)",
          cyber: "contrast(1.18) saturate(1.40) hue-rotate(12deg)",
          warm: "sepia(0.18) contrast(1.08) saturate(1.25)"
        };

        const pad = state.editor.filter === "none" ? 0 : 22;
        ctx.save();
        ctx.filter = filterCss[state.editor.filter] || "none";
        ctx.drawImage(img, pad, pad, W - pad * 2, H - pad * 2);
        ctx.restore();

        if (pad > 0) {
          ctx.strokeStyle = "rgba(255, 250, 235, 0.85)";
          ctx.lineWidth = 4;
          ctx.strokeRect(pad - 3, pad - 3, W - (pad - 3) * 2, H - (pad - 3) * 2);
        }

        // Sticker Caption Pill at Bottom
        const textVal = document.getElementById("editorText").value.trim();
        if (textVal) {
          ctx.save();
          ctx.font = "700 25px 'Fredoka', 'Outfit', sans-serif";
          const metrics = ctx.measureText(textVal);
          const boxW = Math.min(W - 44, metrics.width + 44);
          const boxH = 50;
          const boxX = (W - boxW) / 2;
          const boxY = H - 76;

          ctx.fillStyle = "rgba(10, 15, 28, 0.84)";
          ctx.beginPath();
          ctx.roundRect(boxX, boxY, boxW, boxH, 25);
          ctx.fill();

          ctx.strokeStyle = c1;
          ctx.lineWidth = 3;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(textVal, W / 2, boxY + boxH / 2 + 1, boxW - 24);
          ctx.restore();
        }

        // Corner Emoji Stamp
        if (state.editor.emoji) {
          ctx.save();
          ctx.font = "54px serif";
          ctx.fillText(state.editor.emoji, W - 82, 74);
          ctx.restore();
        }
      };
      img.src = state.editor.baseSrc;
    }

    function downloadEditedImage() {
      const canvas = document.getElementById("stickerCanvas");
      const link = document.createElement("a");
      link.download = `Emmo_Ahmad_Sticker_${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Sticker Downloaded ⬇️✨");
    }

    function saveEditedToVault() {
      const canvas = document.getElementById("stickerCanvas");
      const title = document.getElementById("editorText").value.trim() || "Emmo Custom Sticker ✨";
      saveDataUrlToVault(canvas.toDataURL("image/jpeg", 0.9), title);
    }

    function sendCanvasToNanoBanana() {
      const canvas = document.getElementById("stickerCanvas");
      const dataUrl = canvas.toDataURL("image/png");
      attachDataUrl(dataUrl, "Sticker Studio Pic");
      toggleImageMode(true);
      switchTab("chatTab", document.querySelector('.nav-tab[data-tab="chatTab"]'));
      document.getElementById("chatInput").value = "Is sticker ko 3D glossy chibi art style mein aur bhi pyara bana do with sparkles!";
    }

    /* =========================================================
       9. ISLAMIC DUAS RENDERING
       ========================================================= */
    function renderDuas() {
      const grid = document.getElementById("duasGrid");
      const query = (document.getElementById("duaSearch")?.value || "").toLowerCase().trim();
      const matches = ISLAMIC_DUAS.map((d, index) => ({...d, index})).filter(d =>
        !query || [d.title, d.arabic, d.roman, d.meaning, d.reference].join(" ").toLowerCase().includes(query)
      );
      grid.innerHTML = matches.length ? matches.map(d => `
        <div class="dua-card">
          <div>
            <div style="font-size:0.78rem;font-weight:700;color:var(--accent);margin-bottom:8px;">${d.title}</div>
            <div class="dua-arabic" style="font-size:1.35rem;text-align:right;direction:rtl;">${d.arabic}</div>
            <div style="font-style:italic;font-size:0.82rem;color:var(--text-main);margin:6px 0;">“${d.roman}”</div>
            <div style="font-size:0.84rem;color:var(--text-muted);line-height:1.5;">${d.meaning}</div>
            <span class="reference-pill">${d.reference || "Personal dua wording"}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button class="btn-glass" style="flex:1;font-size:0.8rem;" onclick="copyDua(${d.index})">📋 Copy Dua</button>
            <button class="btn-luxury" style="flex:1;font-size:0.8rem;" onclick="incrementAmeen()">🤲 Ameen ❤️</button>
          </div>
        </div>
      `).join("") : `<div class="empty-state">No dua matched your search. Try another word.</div>`;
    }

    function copyDua(idx) {
      const d = ISLAMIC_DUAS[idx];
      const txt = `${d.title}\n${d.arabic}\n${d.roman}\n${d.meaning}\n${d.reference || "Personal dua wording"}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast("Dua copied! WhatsApp pe share karein 🤲✨")).catch(() => showToast("Clipboard permission nahi mili; dua select karke copy karein."));
      } else {
        showToast("Secure HTTPS page par clipboard copy available hogi.");
      }
    }
  