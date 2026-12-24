/* EMMO Deen Companion — verified text/API content, device cache, explicit actions only. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const DB_NAME = "emmo-deen-cache-v1";
  const STORE = "records";
  const QURAN_BASE = "https://api.alquran.cloud/v1";
  const HADITH_BASE = "https://hadeethenc.com/api/v1";
  const ALADHAN_BASE = "https://api.aladhan.com/v1";
  const AUDIO_BASE = "https://cdn.islamic.network/quran/audio-surah/64/ar.alafasy/";
  const DUA_VERSES = [
    {surah:2,ayah:201,name:"Al-Baqarah"},
    {surah:3,ayah:8,name:"Aal-e-Imran"},
    {surah:7,ayah:23,name:"Al-Araf"},
    {surah:14,ayah:41,name:"Ibrahim"},
    {surah:20,ayah:114,name:"Taha"},
    {surah:21,ayah:87,name:"Al-Anbiya"},
    {surah:23,ayah:118,name:"Al-Muminun"},
    {surah:59,ayah:10,name:"Al-Hashr"}
  ];
  const HADITH_TERMS = ["نیت","رحمت","نماز","علم","صبر","شکر","اخلاق","سلام","والدین","آسانی"];
  let db = null;
  let currentSurah = null;
  let currentPage = 0;
  let audioUrl = "";
  let currentDaily = null;

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const toast = message => {
    const node = $("toast");
    if (node) { node.textContent = message; node.classList.add("show"); setTimeout(() => node.classList.remove("show"), 2800); }
  };
  const todayKey = () => new Intl.DateTimeFormat("en-CA", {
    timeZone:"Asia/Karachi", year:"numeric", month:"2-digit", day:"2-digit"
  }).format(new Date());
  const apiDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone:"Asia/Karachi", day:"2-digit", month:"2-digit", year:"numeric"
    }).formatToParts(new Date());
    const get = type => parts.find(part => part.type === type)?.value || "";
    return get("day") + "-" + get("month") + "-" + get("year");
  };
  const dayIndex = length => {
    const parts = todayKey().split("-");
    const n = Number(parts[2] + parts[1] + parts[0]);
    return length ? n % length : 0;
  };
  function openDb() {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open(DB_NAME,1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE,{keyPath:"id"});
      };
      request.onsuccess = () => { db=request.result; resolve(db); };
      request.onerror = () => reject(request.error || new Error("Local storage unavailable."));
    });
  }
  function getRecord(id) {
    return new Promise((resolve,reject) => {
      const req=db.transaction(STORE,"readonly").objectStore(STORE).get(id);
      req.onsuccess=()=>resolve(req.result || null);
      req.onerror=()=>reject(req.error);
    });
  }
  function putRecord(id,data) {
    return new Promise((resolve,reject) => {
      const tx=db.transaction(STORE,"readwrite");
      tx.objectStore(STORE).put({id,data,updatedAt:new Date().toISOString()});
      tx.oncomplete=()=>resolve(true);
      tx.onerror=()=>reject(tx.error || new Error("Save failed."));
      tx.onabort=()=>reject(tx.error || new Error("Save cancelled."));
    });
  }
  function deleteRecord(id) {
    return new Promise((resolve,reject) => {
      const tx=db.transaction(STORE,"readwrite");
      tx.objectStore(STORE).delete(id);
      tx.oncomplete=()=>resolve(true);
      tx.onerror=()=>reject(tx.error);
    });
  }
  async function getData(id) {
    const record=await getRecord(id);
    return record ? record.data : null;
  }
  async function saveData(id,data) { return putRecord(id,data); }
  async function requestJson(url) {
    const response = await fetch(url,{headers:{Accept:"application/json"},cache:"no-store"});
    if(!response.ok) throw new Error("Network response " + response.status);
    const json = await response.json();
    if(json && typeof json.code==="number" && json.code!==200) throw new Error(json.status || "Source unavailable");
    return json;
  }
  function addStyle() {
    if($("emmo-deen-css"))return;
    const style=document.createElement("style");
    style.id="emmo-deen-css";
    style.textContent =
      ".deen-shell{margin:12px 0 22px;padding:clamp(14px,2.5vw,22px);border:1px solid var(--border);border-radius:20px;background:var(--surface-elevated);color:var(--text-main)}"+
      ".deen-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}.deen-head h2{margin:0 0 4px}.deen-head p{margin:0;color:var(--text-muted);font-size:.82rem}"+
      ".deen-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.deen-tile{min-height:112px;border:1px solid var(--border);border-radius:16px;background:var(--surface);color:var(--text-main);display:grid;place-items:center;align-content:center;gap:7px;padding:12px;cursor:pointer;font:inherit}.deen-tile span{font-size:2rem}.deen-tile strong{font-size:.9rem}"+
      ".deen-back,.deen-button{border:1px solid var(--border);border-radius:11px;padding:9px 12px;background:var(--surface);color:var(--text-main);font:inherit;font-size:.82rem;cursor:pointer}.deen-primary{background:var(--accent);color:#fff;border-color:var(--accent)}"+
      ".deen-form{display:grid;gap:10px;max-width:620px}.deen-form label{display:grid;gap:5px;font-size:.82rem;font-weight:700}.deen-form input,.deen-form select{width:100%;min-width:0;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-main);padding:10px;font:inherit}"+
      ".deen-note{padding:11px;border:1px solid var(--border);border-radius:12px;background:var(--surface);color:var(--text-muted);font-size:.8rem;line-height:1.5;margin:10px 0}.deen-status{font-size:.82rem;color:var(--text-muted);margin:9px 0;line-height:1.5}"+
      ".deen-prayer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.deen-prayer-item{padding:12px;border:1px solid var(--border);border-radius:12px;background:var(--surface);display:flex;justify-content:space-between;gap:8px}.deen-prayer-item strong{font-size:.92rem}.deen-prayer-item span{font-variant-numeric:tabular-nums;font-weight:700}"+
      ".deen-qibla{display:flex;align-items:center;gap:14px;padding:14px;border:1px solid var(--border);border-radius:14px;background:var(--surface);margin:12px 0}.deen-compass{width:92px;height:92px;border:2px solid var(--border);border-radius:50%;display:grid;place-items:center;position:relative;flex:0 0 92px;background:radial-gradient(circle,var(--surface-elevated),var(--surface))}.deen-needle{font-size:2.8rem;line-height:1;transform-origin:center}.deen-north{position:absolute;top:3px;font-size:.58rem;font-weight:800;color:var(--text-muted)}"+
      ".deen-surah-select{width:100%;padding:11px;border:1px solid var(--border);border-radius:11px;background:var(--surface);color:var(--text-main);font:inherit;margin:8px 0}.deen-reader{display:grid;gap:10px;margin-top:12px}.deen-ayah{padding:13px;border:1px solid var(--border);border-radius:14px;background:var(--surface)}.deen-ayah-top{display:flex;justify-content:space-between;align-items:center;gap:8px}.deen-ayah-number{font-size:.74rem;color:var(--text-muted);font-weight:800}.deen-ayah-ar{font-family:'Amiri',serif;font-size:1.55rem;line-height:2.1;text-align:right;direction:rtl;white-space:pre-wrap;margin:10px 0}.deen-ayah-ur{font-size:1rem;line-height:1.8;direction:rtl;text-align:right;white-space:pre-wrap;margin:0}.deen-ayah-actions{display:flex;gap:7px;justify-content:flex-end;margin-top:9px}.deen-ayah-actions button{font-size:.74rem;padding:6px 9px}"+
      ".deen-reader-nav{display:flex;justify-content:space-between;gap:10px;margin:12px 0}.deen-reader-nav button:disabled{opacity:.45;cursor:not-allowed}.deen-dua-card,.deen-hadith-card{padding:14px;border:1px solid var(--border);border-radius:14px;background:var(--surface);margin:10px 0}.deen-arabic{font-family:'Amiri',serif;font-size:1.45rem;line-height:2;text-align:right;direction:rtl;white-space:pre-wrap}.deen-translation{font-size:1rem;line-height:1.8;direction:rtl;text-align:right;white-space:pre-wrap}.deen-ref{font-size:.75rem;color:var(--text-muted);margin-top:8px;white-space:pre-wrap}.deen-audio-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.deen-bookmark-list{display:grid;gap:8px;margin-top:12px}.deen-bookmark{padding:10px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}"+
      ".deen-personal-view{display:none}.deen-countdown{margin:12px 0;padding:12px;border-radius:14px;border:1px solid var(--border);background:var(--surface);font-weight:700}.deen-countdown small{display:block;font-weight:400;color:var(--text-muted);margin-top:4px}"+
      "@media(max-width:600px){.deen-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.deen-prayer-grid{grid-template-columns:1fr}.deen-qibla{align-items:flex-start}.deen-ayah-ar{font-size:1.4rem}.deen-ayah{padding:10px}}";
    document.head.appendChild(style);
  }
  function makeShell() {
    const panel=$("islamicCompanionTab");
    if(!panel)return null;
    let shell=$("emmoDeenShell");
    if(shell)return shell;
    shell=document.createElement("section");
    shell.id="emmoDeenShell";
    shell.className="deen-shell";
    const personal=document.createElement("div");
    personal.id="emmoDeenPersonal";
    personal.className="deen-personal-view";
    while(panel.firstChild)personal.appendChild(panel.firstChild);
    panel.appendChild(shell);
    panel.appendChild(personal);
    return shell;
  }
  function head(title,subtitle) {
    return '<div class="deen-head"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle||"Aik qadam, apni raftaar se.")+'</p></div><button class="deen-back" type="button" data-deen-back>← Back</button></div>';
  }
  function bindBack(root,callback) {
    const button=root.querySelector("[data-deen-back]");
    if(button)button.addEventListener("click",callback||renderHub);
  }
  function renderHub() {
    const shell=makeShell(),personal=$("emmoDeenPersonal");
    if(!shell)return;
    if(personal)personal.style.display="none";
    shell.style.display="block";
    shell.innerHTML =
      '<div class="deen-head"><div><h2>🤲 Deen</h2><p>Quran, namaz, dua aur tasbeeh — tumhari apni raftaar se.</p></div></div>'+
      '<div class="deen-grid">'+
        '<button class="deen-tile" type="button" data-deen-open="prayer"><span>🕌</span><strong>Prayer times & Qibla</strong></button>'+
        '<button class="deen-tile" type="button" data-deen-open="quran"><span>📖</span><strong>Quran parho</strong></button>'+
        '<button class="deen-tile" type="button" data-deen-open="daily"><span>🌷</span><strong>Aaj ki Dua & Hadith</strong></button>'+
        '<button class="deen-tile" type="button" data-deen-open="tasbeeh"><span>📿</span><strong>Tasbeeh</strong></button>'+
        '<button class="deen-tile" type="button" data-deen-open="personal"><span>💗</span><strong>Apni personal dua</strong></button>'+
        '<button class="deen-tile" type="button" data-deen-open="calendar"><span>🌙</span><strong>Ramadan & Eid</strong></button>'+
      '</div>'+
      '<div class="deen-countdown" id="deenCountdown"></div>'+
      '<p class="deen-note">Har cheez apni marzi se kholo. Koi awaaz ya audio khud se shuru nahi hota.</p>';
    shell.querySelectorAll("[data-deen-open]").forEach(button=>button.addEventListener("click",()=>openView(button.dataset.deenOpen)));
    renderCountdown();
  }
  function renderCountdown() {
    const node=$("deenCountdown");if(!node)return;
    const events=[
      ["2027-02-08","Ramadan","Andazay ke mutabiq"],
      ["2027-03-10","Eid-ul-Fitr","Andazay ke mutabiq"],
      ["2027-05-17","Eid-ul-Adha","Andazay ke mutabiq"]
    ];
    const today=new Date(todayKey()+"T00:00:00");
    const next=events.find(event=>new Date(event[0]+"T00:00:00")>=today);
    if(!next){node.textContent="Agli Ramadan/Eid tareekhein official elan ke baad update hongi.";return;}
    const days=Math.max(0,Math.round((new Date(next[0]+"T00:00:00")-today)/86400000));
    node.innerHTML=esc(next[1])+": "+days+" din baqi <small>"+esc(next[0])+" — chand dekhne ke elan se tareekh badal sakti hai.</small>";
  }
  async function openView(view) {
    if(view==="prayer")return renderPrayer();
    if(view==="quran")return renderQuran();
    if(view==="daily"){renderDaily();return loadDailyContent();}
    if(view==="tasbeeh")return openExistingTab("tasbeehTab");
    if(view==="calendar")return renderCalendarCountdown();
    if(view==="personal")return renderPersonalDua();
  }
  function openExistingTab(id) {
    const panel=$(id);
    if(!panel)return;
    let back=panel.querySelector(".deen-exit");
    if(!back){
      back=document.createElement("button");
      back.type="button";
      back.className="deen-back deen-exit";
      back.textContent="← Deen";
      back.addEventListener("click",()=>openHomeTab());
      panel.insertBefore(back,panel.firstElementChild);
    }
    const button=document.querySelector('.nav-tab[data-tab="'+id+'"]');
    if(button)button.click();
    else {
      const target=document.querySelectorAll(".tab-panel");
      target.forEach(node=>node.classList.toggle("active",node.id===id));
      if(typeof window.toggleAppMenu==="function")window.toggleAppMenu(false);
    }
  }
  function openHomeTab() {
    const button=document.querySelector('.nav-tab[data-tab="islamicCompanionTab"]');
    if(button)button.click();
    else {
      document.querySelectorAll(".tab-panel").forEach(node=>node.classList.toggle("active",node.id==="islamicCompanionTab"));
      renderHub();
    }
  }
  function renderPersonalDua() {
    const shell=makeShell(),personal=$("emmoDeenPersonal");
    shell.style.display="none";personal.style.display="block";
    if(!personal.querySelector(".deen-personal-back")){
      const back=document.createElement("button");
      back.type="button";back.className="deen-back deen-personal-back";back.textContent="← Deen";
      back.addEventListener("click",renderHub);
      personal.insertBefore(back,personal.firstElementChild);
    }
  }
  function renderPrayer() {
    const shell=makeShell();
    shell.innerHTML=head("Prayer times & Qibla","Apna shehar chuno ya phone location ki permission do.")+
      '<form class="deen-form" id="deenCityForm">'+
        '<label>Shehar<input id="deenCity" maxlength="70" placeholder="Jaise Multan"></label>'+
        '<label>Mulk<input id="deenCountry" maxlength="70" value="Pakistan"></label>'+
        '<label>Asr ka tareeqa<select id="deenSchool"><option value="1">Hanafi</option><option value="0">Shafi</option></select></label>'+
        '<button class="deen-button deen-primary" type="submit">Shehar ke waqt dekho</button>'+
      '</form>'+
      '<button class="deen-button" type="button" id="deenUseLocation">Phone location se waqt dekho</button>'+
      '<p class="deen-note">Phone ki location sirf namaz ke waqt aur Qibla nikalne ke liye AlAdhan ko bheji jati hai. EMMO account ya server ko nahi. Waqt apni local masjid se bhi mila lena.</p>'+
      '<div id="deenPrayerOutput" aria-live="polite"><p class="deen-status">Shehar likh kar ya permission de kar waqt load karo.</p></div>';
    bindBack(shell,renderHub);
    $("deenCityForm").addEventListener("submit",async event=>{
      event.preventDefault();
      const city=$("deenCity").value.trim(),country=$("deenCountry").value.trim(),school=$("deenSchool").value;
      if(!city||!country){$("deenPrayerOutput").textContent="Shehar aur mulk dono likho.";return;}
      await loadPrayer({kind:"city",city,country,school});
    });
    $("deenUseLocation").addEventListener("click",()=>{
      if(!navigator.geolocation){$("deenPrayerOutput").textContent="Is phone mein location option available nahi. Shehar ka naam likho.";return;}
      $("deenPrayerOutput").innerHTML='<p class="deen-status">Phone ki permission ka intezar hai…</p>';
      navigator.geolocation.getCurrentPosition(
        position=>loadPrayer({kind:"coords",latitude:position.coords.latitude,longitude:position.coords.longitude,school:$("deenSchool").value}),
        error=>{$("deenPrayerOutput").textContent=error.code===1?"Location permission nahi mili. Shehar ka naam likh sakti ho.":"Location abhi nahi mili. Shehar ka naam likh sakti ho.";},
        {enableHighAccuracy:false,timeout:12000,maximumAge:600000}
      );
    });
    showCachedPrayer().catch(()=>{});
  }
  async function loadPrayer(choice) {
    const out=$("deenPrayerOutput");
    if(out)out.innerHTML='<p class="deen-status">Namaz ke waqt la rahe hain…</p>';
    const date=apiDate(),school=choice.school==="0"?"0":"1";
    try{
      let url;
      if(choice.kind==="city"){
        url=ALADHAN_BASE+"/timingsByCity/"+date+"?city="+encodeURIComponent(choice.city)+"&country="+encodeURIComponent(choice.country)+"&method=1&school="+school;
      }else{
        url=ALADHAN_BASE+"/timings/"+date+"?latitude="+encodeURIComponent(choice.latitude)+"&longitude="+encodeURIComponent(choice.longitude)+"&method=1&school="+school;
      }
      const json=await requestJson(url);
      const data=json.data||{},meta=data.meta||{};
      const latitude=Number(meta.latitude??choice.latitude),longitude=Number(meta.longitude??choice.longitude);
      if(!Number.isFinite(latitude)||!Number.isFinite(longitude))throw new Error("Is shehar ke coordinates nahi milay.");
      const qiblaJson=await requestJson(ALADHAN_BASE+"/qibla/"+latitude+"/"+longitude);
      const record={
        id:"prayer:last",date:todayKey(),label:choice.kind==="city"?choice.city+", "+choice.country:"Phone location",
        timings:data.timings||{},latitude,longitude,
        qibla:Number(qiblaJson.data?.direction),timezone:meta.timezone||"Asia/Karachi",
        method:"University of Islamic Sciences, Karachi",school:school==="1"?"Hanafi":"Shafi"
      };
      await saveData("prayer:last",record);
      await showPrayerRecord(record,false);
    }catch(error){
      const cached=await getData("prayer:last").catch(()=>null);
      if(cached){await showPrayerRecord(cached,true);if(out)out.insertAdjacentHTML("afterbegin",'<p class="deen-note">Internet nahi mila. Aakhri saved waqt dikh raha hai; tareekh zaroor check karo.</p>');}
      else if(out)out.innerHTML='<p class="deen-status">Abhi waqt load nahi ho saka. Internet milne par dobara try karo.</p>';
    }
  }
  function timeLabel(value) {
    const raw=String(value||"").split(" ")[0];
    const match=raw.match(/^(\d{1,2}):(\d{2})/);
    if(!match)return raw||"—";
    const hour=Number(match[1]),minutes=match[2],suffix=hour>=12?"PM":"AM";
    return String(hour%12||12)+":"+minutes+" "+suffix;
  }
  async function showPrayerRecord(record,offline) {
    const out=$("deenPrayerOutput");if(!out)return;
    const items=[["Fajr","Fajr"],["Sunrise","Sunrise"],["Dhuhr","Dhuhr"],["Asr","Asr"],["Maghrib","Maghrib"],["Isha","Isha"]];
    const rows=items.map(item=>'<div class="deen-prayer-item"><strong>'+item[0]+'</strong><span>'+esc(timeLabel(record.timings[item[1]]))+'</span></div>').join("");
    const qibla=Number.isFinite(record.qibla)?record.qibla:0;
    out.innerHTML='<p class="deen-status">'+esc(record.label)+' · '+esc(record.date)+(offline?' · Saved':'')+'</p>'+
      '<div class="deen-prayer-grid">'+rows+'</div>'+
      '<div class="deen-qibla"><div class="deen-compass"><span class="deen-north">N</span><span class="deen-needle" style="transform:rotate('+qibla+'deg)">⬆</span></div><div><strong>Qibla '+qibla.toFixed(1)+'°</strong><p class="deen-status">North se '+qibla.toFixed(1)+'° ki simt.</p></div></div>'+
      '<p class="deen-note">Calculation: Karachi method · '+esc(record.school)+'. Waqt ko apni masjid ke timetable se mila lena.</p>';
  }
  async function showCachedPrayer() {
    const record=await getData("prayer:last");
    if(record)showPrayerRecord(record,record.date!==todayKey());
  }
  async function loadSurahIndex() {
    const cached=await getData("quran:index");
    if(cached)return cached;
    const json=await requestJson(QURAN_BASE+"/surah");
    const items=json.data||[];
    if(!items.length)throw new Error("Surah list nahi mili.");
    await saveData("quran:index",items);
    return items;
  }
  async function getSurah(number) {
    const id="quran:surah:"+number;
    const cached=await getData(id);
    if(cached)return cached;
    const pair=await Promise.all([
      requestJson(QURAN_BASE+"/surah/"+number+"/quran-uthmani"),
      requestJson(QURAN_BASE+"/surah/"+number+"/ur.jalandhry")
    ]);
    const arabic=pair[0].data,urdu=pair[1].data;
    if(!arabic?.ayahs?.length||!urdu?.ayahs?.length||arabic.ayahs.length!==urdu.ayahs.length)throw new Error("Is surah ka text abhi poora nahi mila.");
    const record={
      number:arabic.number,name:arabic.name,englishName:arabic.englishName,
      englishNameTranslation:arabic.englishNameTranslation,
      ayahs:arabic.ayahs.map((ayah,index)=>({
        numberInSurah:ayah.numberInSurah,
        globalNumber:ayah.number,
        arabic:ayah.text,
        urdu:urdu.ayahs[index].text
      }))
    };
    await saveData(id,record);
    return record;
  }
  async function renderQuran() {
    const shell=makeShell();
    shell.innerHTML=head("Quran parho","Arabic matn aur Urdu tarjuma. Jo hissa kholo, woh phone par save rahega.")+
      '<label for="deenSurahSelect"><strong>Surah chuno</strong></label>'+
      '<select class="deen-surah-select" id="deenSurahSelect"><option value="">Surah list khul rahi hai…</option></select>'+
      '<div class="deen-audio-row"><button class="deen-button" type="button" id="deenBookmarks">Saved ayat dekho</button><button class="deen-button" type="button" id="deenAudioDownload" disabled>Audio save karo</button><button class="deen-button" type="button" id="deenAudioPlay" disabled>▶ Audio suno</button></div>'+
      '<audio id="deenAudioElement" controls hidden preload="none"></audio>'+
      '<div class="deen-status" id="deenQuranStatus">Surah chuno. Audio sirf tumhare button dabane par chalega.</div>'+
      '<div class="deen-reader" id="deenQuranReader"></div>'+
      '<div class="deen-reader-nav" id="deenQuranNav" hidden><button class="deen-button" type="button" id="deenQuranPrev">← Pichli</button><span class="deen-status" id="deenQuranPage"></span><button class="deen-button" type="button" id="deenQuranNext">Agli →</button></div>'+
      '<div class="deen-bookmark-list" id="deenBookmarkList" hidden></div>';
    bindBack(shell,renderHub);
    const select=$("deenSurahSelect");
    $("deenQuranStatus").textContent="Surah list load ho rahi hai…";
    try{
      const index=await loadSurahIndex();
      select.innerHTML='<option value="">Surah chuno</option>'+index.map(item=>'<option value="'+item.number+'">'+item.number+". "+esc(item.englishName)+" — "+esc(item.name)+'</option>').join("");
      $("deenQuranStatus").textContent="Surah chuno; pehli dafa internet chahiye. Baad mein saved surah offline khul sakti hai.";
    }catch(error){
      select.innerHTML='<option value="">Surah list offline nahi mili</option>';
      $("deenQuranStatus").textContent="Surah list pehli dafa internet par load karni hogi. Pehle se saved surah offline khul sakti hai.";
    }
    select.addEventListener("change",()=>{const n=Number(select.value);if(n)loadSelectedSurah(n);});
    $("deenBookmarks").addEventListener("click",showBookmarks);
    $("deenAudioDownload").addEventListener("click",downloadAudio);
    $("deenAudioPlay").addEventListener("click",playSavedAudio);
    $("deenQuranPrev").addEventListener("click",()=>{currentPage=Math.max(0,currentPage-1);renderAyahPage();});
    $("deenQuranNext").addEventListener("click",()=>{currentPage++;renderAyahPage();});
    $("deenQuranReader").addEventListener("click",event=>{
      const button=event.target.closest("[data-bookmark-id]");
      if(button)toggleBookmark(button.dataset.bookmarkId).catch(()=>toast("Ayah save nahi hui."));
    });
  }
  async function loadSelectedSurah(number) {
    const status=$("deenQuranStatus"),reader=$("deenQuranReader");
    if(status)status.textContent="Surah load ho rahi hai…";
    if(reader)reader.replaceChildren();
    try{
      currentSurah=await getSurah(number);
      currentPage=0;
      if(status)status.textContent=currentSurah.englishName+" · "+currentSurah.ayahs.length+" ayat · Offline ke liye save ho gayi.";
      $("deenAudioDownload").disabled=false;
      $("deenAudioPlay").disabled=!(await getData("audio:surah:"+number));
      $("deenAudioDownload").textContent=await getData("audio:surah:"+number)?"Audio dobara save karo":"Audio save karo";
      await renderAyahPage();
    }catch(error){
      const cached=await getData("quran:surah:"+number).catch(()=>null);
      if(cached){currentSurah=cached;currentPage=0;renderAyahPage();if(status)status.textContent="Saved surah khul gayi.";}
      else if(status)status.textContent="Yeh surah abhi load nahi hui. Internet milne par dobara chuno.";
    }
  }
  async function getBookmarks() {
    const saved=await getData("quran:bookmarks");
    return Array.isArray(saved)?saved:[];
  }
  async function renderAyahPage() {
    if(!currentSurah)return;
    const start=currentPage*20,items=currentSurah.ayahs.slice(start,start+20);
    const saved=await getBookmarks();
    const savedIds=new Set(saved.map(item=>item.id));
    const reader=$("deenQuranReader");if(!reader)return;
    reader.innerHTML=items.map(ayah=>{
      const id=currentSurah.number+":"+ayah.numberInSurah;
      return '<article class="deen-ayah"><div class="deen-ayah-top"><span class="deen-ayah-number">Ayat '+ayah.numberInSurah+'</span><span class="deen-ayah-number">'+esc(currentSurah.englishName)+'</span></div>'+
        '<div class="deen-ayah-ar" lang="ar" dir="rtl">'+esc(ayah.arabic)+'</div>'+
        '<p class="deen-ayah-ur" lang="ur" dir="rtl">'+esc(ayah.urdu)+'</p>'+
        '<div class="deen-ayah-actions"><button class="deen-button" type="button" data-bookmark-id="'+id+'">'+(savedIds.has(id)?"♥ Saved":"♡ Save ayah")+'</button></div></article>';
    }).join("");
    const total=Math.ceil(currentSurah.ayahs.length/20);
    $("deenQuranNav").hidden=false;
    $("deenQuranPrev").disabled=currentPage===0;
    $("deenQuranNext").disabled=currentPage>=total-1;
    $("deenQuranPage").textContent=(currentPage+1)+" / "+total;
  }
  async function toggleBookmark(id) {
    const saved=await getBookmarks();
    const existing=saved.findIndex(item=>item.id===id);
    if(existing>=0)saved.splice(existing,1);
    else{
      const parts=id.split(":"),surahNo=Number(parts[0]),ayahNo=Number(parts[1]);
      const surah=currentSurah?.number===surahNo?currentSurah:await getSurah(surahNo);
      const ayah=surah.ayahs.find(item=>item.numberInSurah===ayahNo);
      if(!ayah)return;
      saved.unshift({id,surahNo,ayahNo,surahName:surah.englishName,arabic:ayah.arabic,urdu:ayah.urdu});
    }
    await saveData("quran:bookmarks",saved);
    await renderAyahPage();
    toast(existing>=0?"Saved ayah hata di.":"Ayah bookmark ho gayi. 📖");
  }
  async function showBookmarks() {
    const list=$("deenBookmarkList");if(!list)return;
    const saved=await getBookmarks();
    list.hidden=false;
    list.innerHTML=saved.length?saved.map(item=>'<article class="deen-bookmark"><small>'+esc(item.surahName)+' · Ayat '+item.ayahNo+'</small><div class="deen-ayah-ar" dir="rtl">'+esc(item.arabic)+'</div><p class="deen-ayah-ur" dir="rtl">'+esc(item.urdu)+'</p><button class="deen-button" type="button" data-remove-bookmark="'+esc(item.id)+'">Saved ayah hatao</button></article>').join(""):'<p class="deen-status">Abhi koi ayah save nahi hui.</p>';
    list.onclick=async event=>{
      const button=event.target.closest("[data-remove-bookmark]");
      if(!button)return;
      const next=(await getBookmarks()).filter(item=>item.id!==button.dataset.removeBookmark);
      await saveData("quran:bookmarks",next);
      showBookmarks();
      if(currentSurah)renderAyahPage();
    };
  }
  async function downloadAudio() {
    if(!currentSurah)return;
    const button=$("deenAudioDownload");button.disabled=true;button.textContent="Audio save ho rahi hai…";
    try{
      const id="audio:surah:"+currentSurah.number;
      let blob=await getData(id);
      if(!blob){
        const response=await fetch(AUDIO_BASE+currentSurah.number+".mp3",{cache:"no-store"});
        if(!response.ok)throw new Error("Audio abhi nahi mili.");
        blob=await response.blob();
        if(!blob.size)throw new Error("Audio file khaali hai.");
        await saveData(id,blob);
      }
      $("deenAudioPlay").disabled=false;
      button.textContent="Audio phone par save ho gayi";
      $("deenQuranStatus").textContent="Audio save ho gayi. Sunne ke liye ▶ Audio suno dabao.";
    }catch(error){button.textContent="Audio save karo";toast("Audio abhi download nahi hui. Internet milne par dobara try karo.");}
    finally{button.disabled=false;}
  }
  async function playSavedAudio() {
    if(!currentSurah)return;
    try{
      const blob=await getData("audio:surah:"+currentSurah.number);
      if(!blob){toast("Pehle audio save karo.");return;}
      const audio=$("deenAudioElement");
      if(audioUrl)URL.revokeObjectURL(audioUrl);
      audioUrl=URL.createObjectURL(blob);
      audio.src=audioUrl;audio.hidden=false;
      const result=audio.play();
      if(result&&typeof result.catch==="function")result.catch(()=>toast("Play dabao. Browser ne audio rok di."));
    }catch(_){toast("Saved audio abhi nahi chal saki.");}
  }
  function renderDaily() {
    const shell=makeShell();
    shell.innerHTML=head("Aaj ki Dua & Hadith","Dono trusted kitaabi sources se. AI se nahi likhe jate.")+
      '<div class="deen-audio-row"><button class="deen-button deen-primary" type="button" id="deenLoadDaily">Aaj ki Dua aur Hadith kholo</button></div>'+
      '<div class="deen-dua-card" id="deenDailyDua"><p class="deen-status">Jab tum ready ho, button dabao.</p></div>'+
      '<div class="deen-hadith-card" id="deenDailyHadith"><p class="deen-status">Hadith bhi isi button se load hogi.</p></div>';
    bindBack(shell,renderHub);
    $("deenLoadDaily").addEventListener("click",loadDailyContent);
  }
  async function getDailyDua() {
    const ref=DUA_VERSES[dayIndex(DUA_VERSES.length)];
    const cached=await getData("daily:dua:"+todayKey());
    if(cached)return cached;
    const surah=await getSurah(ref.surah);
    const ayah=surah.ayahs.find(item=>item.numberInSurah===ref.ayah);
    if(!ayah)throw new Error("Dua ka ayah nahi mila.");
    const record={surah:ref.surah,surahName:ref.name,ayah:ref.ayah,arabic:ayah.arabic,urdu:ayah.urdu,date:todayKey()};
    await saveData("daily:dua:"+todayKey(),record);
    await saveData("daily:dua:last",record);
    return record;
  }
  async function getDailyHadith() {
    const cached=await getData("daily:hadith:"+todayKey());
    if(cached)return cached;
    const phrase=HADITH_TERMS[dayIndex(HADITH_TERMS.length)];
    const found=await requestJson(HADITH_BASE+"/hadeeths/search/?phrase="+encodeURIComponent(phrase)+"&language=ur");
    if(!Array.isArray(found)||!found.length)throw new Error("Aaj ka hadith abhi nahi mila.");
    const id=found[0].id;
    const details=await Promise.all([
      requestJson(HADITH_BASE+"/hadeeths/one/?id="+encodeURIComponent(id)+"&language=ur"),
      requestJson(HADITH_BASE+"/hadeeths/one/?id="+encodeURIComponent(id)+"&language=ar")
    ]);
    const ur=details[0],ar=details[1];
    if(!ur.hadeeth)throw new Error("Hadith ka matn nahi mila.");
    const record={
      id:ur.id,title:ur.title,hadeeth:ur.hadeeth,explanation:ur.explanation||"",
      attribution:ur.attribution||ar.attribution||"",
      grade:ur.grade||ar.grade||"",
      reference:ar.reference||"",
      date:todayKey()
    };
    await saveData("daily:hadith:"+todayKey(),record);
    await saveData("daily:hadith:last",record);
    return record;
  }
  async function loadDailyContent() {
    const dua=$("deenDailyDua"),hadith=$("deenDailyHadith"),button=$("deenLoadDaily");
    if(button){button.disabled=true;button.textContent="Load ho raha hai…";}
    if(dua)dua.innerHTML='<p class="deen-status">Dua load ho rahi hai…</p>';
    if(hadith)hadith.innerHTML='<p class="deen-status">Hadith load ho rahi hai…</p>';
    const [duaResult,hadithResult]=await Promise.allSettled([getDailyDua(),getDailyHadith()]);
    if(dua){
      if(duaResult.status==="fulfilled"){
        const d=duaResult.value;
        dua.innerHTML='<strong>🤲 Quran ki dua</strong><div class="deen-arabic" lang="ar" dir="rtl">'+esc(d.arabic)+'</div><p class="deen-translation" lang="ur" dir="rtl">'+esc(d.urdu)+'</p><div class="deen-ref">Surah '+esc(d.surahName)+' · Ayat '+d.ayah+'</div>';
      }else{
        const last=await getData("daily:dua:last").catch(()=>null);
        dua.innerHTML=last?'<strong>🤲 Saved Quran dua</strong><div class="deen-arabic" dir="rtl">'+esc(last.arabic)+'</div><p class="deen-translation" dir="rtl">'+esc(last.urdu)+'</p><div class="deen-ref">Surah '+esc(last.surahName)+' · Ayat '+last.ayah+' · Saved</div>':'<p class="deen-status">Dua pehli dafa load karne ke liye internet chahiye.</p>';
      }
    }
    if(hadith){
      if(hadithResult.status==="fulfilled"){
        const h=hadithResult.value;
        hadith.innerHTML='<strong>🌷 Aaj ka Hadith</strong><p class="deen-translation" lang="ur" dir="rtl">'+esc(h.hadeeth)+'</p>'+(h.explanation?'<p class="deen-translation" lang="ur" dir="rtl">'+esc(h.explanation)+'</p>':"")+
          '<div class="deen-ref">'+esc(h.grade||"")+' · '+esc(h.attribution||"")+'</div><div class="deen-ref">'+esc(h.reference||"Reference detail available nahi.")+'</div>';
      }else{
        const last=await getData("daily:hadith:last").catch(()=>null);
        hadith.innerHTML=last?'<strong>🌷 Saved Hadith</strong><p class="deen-translation" dir="rtl">'+esc(last.hadeeth)+'</p><div class="deen-ref">'+esc(last.grade||"")+' · '+esc(last.attribution||"")+'</div><div class="deen-ref">'+esc(last.reference||"")+'</div>':'<p class="deen-status">Hadith pehli dafa load karne ke liye internet chahiye.</p>';
      }
    }
    if(button){button.disabled=false;button.textContent="Dobara load karo";}
  }
  function renderCalendarCountdown() {
    const shell=makeShell();
    shell.innerHTML=head("Ramadan & Eid","Andazay ki tareekhein; chand dekhne ke elan se badal sakti hain.")+
      '<div id="deenCountdown"></div><button class="deen-button" type="button" id="deenOpenCalendar">Poora calendar kholo</button>';
    bindBack(shell,renderHub);
    renderCountdown();
    $("deenOpenCalendar").addEventListener("click",()=>openExistingTab("calendarTab"));
  }
  async function init() {
    const panel=$("islamicCompanionTab");if(!panel||$("emmoDeenShell"))return;
    addStyle();
    if(!("indexedDB" in window)){const note=document.createElement("p");note.textContent="Is browser mein offline saving available nahi. Internet se Deen section phir bhi khul sakta hai.";panel.insertBefore(note,panel.firstChild);}
    else await openDb().catch(()=>{});
    renderHub();
    window.EMMO_DEEN={version:1,verifiedSources:true,localCache:true,open(view){
      const nav=document.querySelector('.nav-tab[data-tab="islamicCompanionTab"]');
      if(nav)nav.click();
      else if(typeof window.goToStudioTab==="function")window.goToStudioTab("islamicCompanionTab");
      return openView(view||"daily");
    }};
  }
  window.addEventListener("DOMContentLoaded",init,{once:true});
  if(document.readyState!=="loading")init();
})();
