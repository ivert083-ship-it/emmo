/* EMMO My Corner — encrypted, device-only diary, tasks, letters, photos and good-things jar. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const DB_NAME = "emmo-my-corner-v1";
  const STORE = "vault";
  const RECORD_ID = "private-corner";
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const stateDefault = () => ({diary:[],tasks:[],letters:[],photos:[],jar:[],moods:[],birthday:"",lastKind:-1});
  let db = null, key = null, salt = null, state = stateDefault(), currentView = "menu", selectedSticker = "🌷";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const today = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Karachi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const toast = message => { const n=$("toast"); if(n){n.textContent=message;n.classList.add("show");setTimeout(()=>n.classList.remove("show"),2600);} };
  const freshId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+"-"+Math.random().toString(36).slice(2));
  function openDb(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(DB_NAME,1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE,{keyPath:"id"});};
      request.onsuccess=()=>{db=request.result;resolve(db);};
      request.onerror=()=>reject(request.error||new Error("Private storage unavailable."));
    });
  }
  function dbGet(){
    return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readonly"),req=tx.objectStore(STORE).get(RECORD_ID);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});
  }
  function dbPut(record){
    return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(record);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error||new Error("Save failed."));tx.onabort=()=>reject(tx.error||new Error("Save cancelled."));});
  }
  async function derive(pin, sourceSalt){
    const base=await crypto.subtle.importKey("raw",encoder.encode(pin),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt:sourceSalt,iterations:210000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  async function saveVault(){
    if(!key||!salt)return false;
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const bytes=encoder.encode(JSON.stringify(state));
    const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,bytes);
    await dbPut({id:RECORD_ID,version:1,salt:Array.from(salt),iv:Array.from(iv),cipher:Array.from(new Uint8Array(cipher)),updatedAt:new Date().toISOString()});
    return true;
  }
  async function unlock(pin){
    const record=await dbGet();
    if(!record){
      if(!/^\d{4,8}$/.test(pin))throw new Error("PIN 4 se 8 numbers ka hona chahiye.");
      salt=crypto.getRandomValues(new Uint8Array(16));key=await derive(pin,salt);state=stateDefault();await saveVault();return;
    }
    if(!record.salt||!record.iv||!record.cipher)throw new Error("Private backup ka format theek nahi.");
    salt=new Uint8Array(record.salt);key=await derive(pin,salt);
    try{
      const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(record.iv)},key,new Uint8Array(record.cipher));
      state=Object.assign(stateDefault(),JSON.parse(decoder.decode(clear)));
    }catch(_){key=null;salt=null;throw new Error("PIN sahi nahi hai. Dobara try karo.");}
  }
  function style(){
    if($("emmo-corner-css"))return;
    const s=document.createElement("style");s.id="emmo-corner-css";s.textContent=`
      .emmo-corner-shell{margin:12px 0 22px;padding:clamp(14px,2.5vw,22px);border:1px solid var(--border);border-radius:20px;background:var(--surface-elevated);color:var(--text-main)}
      .emmo-corner-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}.emmo-corner-head h2{margin:0 0 5px}.emmo-corner-head p{margin:0;color:var(--text-muted);font-size:.84rem}
      .emmo-corner-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .emmo-corner-tile{min-height:104px;border:1px solid var(--border);border-radius:16px;background:var(--surface);color:var(--text-main);display:grid;align-content:center;justify-items:center;gap:6px;padding:12px;cursor:pointer;font:inherit}
      .emmo-corner-tile span{font-size:1.75rem}.emmo-corner-tile strong{font-size:.86rem}.emmo-corner-back,.emmo-corner-button{border:1px solid var(--border);border-radius:11px;padding:9px 12px;background:var(--surface);color:var(--text-main);font:inherit;font-size:.82rem;cursor:pointer}
      .emmo-corner-form{display:grid;gap:10px;max-width:760px}.emmo-corner-form label{display:grid;gap:5px;font-size:.82rem;font-weight:700}
      .emmo-corner-form input,.emmo-corner-form textarea,.emmo-corner-form select{width:100%;min-width:0;border:1px solid var(--border);border-radius:11px;background:var(--surface);color:var(--text-main);padding:11px;font:inherit}
      .emmo-corner-entry{padding:12px;border:1px solid var(--border);border-radius:14px;background:var(--surface);margin:9px 0}
      .emmo-corner-entry p{white-space:pre-wrap;line-height:1.55}.emmo-corner-entry small{color:var(--text-muted)}
      .emmo-corner-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}.emmo-corner-stickers{display:flex;gap:6px;flex-wrap:wrap}.emmo-corner-stickers button{font-size:1.3rem;border:1px solid var(--border);border-radius:10px;background:var(--surface);padding:6px}
      .emmo-corner-photo{width:100%;max-width:170px;aspect-ratio:1;object-fit:cover;border-radius:12px;margin-top:8px}.emmo-corner-photos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.emmo-corner-photos figure{margin:0;padding:7px;border:1px solid var(--border);border-radius:12px;min-width:0}.emmo-corner-photos img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}.emmo-corner-photos figcaption{font-size:.76rem;overflow-wrap:anywhere;margin-top:5px}
      .emmo-corner-note{padding:12px;border-radius:12px;background:var(--surface);border:1px solid var(--border);color:var(--text-muted);font-size:.8rem;line-height:1.5}
      .emmo-corner-status{margin:10px 0;font-size:.83rem;color:var(--text-muted)}.emmo-corner-empty{padding:14px;text-align:center;color:var(--text-muted);font-size:.85rem}
      .emmo-corner-mood{display:flex;flex-wrap:wrap;gap:8px}.emmo-corner-mood button{flex:1;min-width:90px}
      .emmo-corner-countdown{font-size:1.35rem;font-weight:800;margin:10px 0}
      @media(max-width:600px){.emmo-corner-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.emmo-corner-photos{grid-template-columns:repeat(2,minmax(0,1fr))}.emmo-corner-head{align-items:center}}
    `;document.head.appendChild(s);
  }
  function root(){
    const tab=$("memoriesTab");if(!tab)return null;
    let shell=$("emmoMyCorner");
    if(!shell){shell=document.createElement("section");shell.id="emmoMyCorner";shell.className="emmo-corner-shell";tab.insertBefore(shell,tab.firstElementChild);}
    return shell;
  }
  function hideLegacyMemoryUI(){
    const tab=$("memoriesTab");if(!tab)return;
    [tab.querySelector(".love-hero"),tab.querySelector(".memory-compose"),tab.querySelector(".memory-heading"),$("memoryList")].filter(Boolean).forEach(node=>{node.hidden=true;});
  }
  async function migrateLegacyMemories(){
    if(state.legacyImported)return;
    let oldMemories=null,oldMood=null;
    try{oldMemories=JSON.parse(localStorage.getItem("emmo_memories")||"null");oldMood=JSON.parse(localStorage.getItem("emmo_mood_entries")||"null");}
    catch(error){console.warn("Legacy local memory access is unavailable; the original data is left untouched.",error);return;}
    const seen=new Set(state.diary.map(item=>item.legacyId).filter(Boolean));
    for(const item of Array.isArray(oldMemories?.items)?oldMemories.items:[]){
      if(!item||!item.id||seen.has(String(item.id)))continue;
      state.diary.push({id:"legacy-"+String(item.id),legacyId:String(item.id),text:String(item.title||"Purani yaad")+"\n"+String(item.body||""),sticker:"📔",photo:"",date:String(item.date||today())});
    }
    const moodSeen=new Set(state.moods.map(item=>item.legacyId).filter(Boolean));
    for(const item of Array.isArray(oldMood?.items)?oldMood.items:[]){
      if(!item||!item.id||moodSeen.has(String(item.id)))continue;
      state.moods.push({id:"legacy-"+String(item.id),legacyId:String(item.id),mood:String(item.mood||"Mood"),note:String(item.note||""),date:String(item.date||today())});
    }
    state.legacyImported=true;
    await saveVault();
    try{localStorage.removeItem("emmo_memories");localStorage.removeItem("emmo_mood_entries");}catch(error){console.warn("Encrypted memories saved; old local copies could not be cleared.",error);}
  }

  function showLocked(message){
    const shell=root();if(!shell)return;
    dbGet().then(record=>{
      const setup=!record;
      shell.innerHTML=`
        <div class="emmo-corner-head"><div><h2>🌷 My Corner</h2><p>Tumhari personal jagah — sirf isi phone par.</p></div></div>
        <div class="emmo-corner-note">Diary, photos aur personal notes PIN se secure rahenge. PIN yahan save nahi hota. Apna PIN yaad rakhna; bhoolne par encrypted data sirf backup se wapas khul sakta hai.</div>
        <form class="emmo-corner-form" id="emmoCornerUnlock">
          <label>${setup?"Apna naya 4–8 number PIN banao":"Apna PIN likho"}<input id="emmoCornerPin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8" autocomplete="off" required placeholder="PIN"></label>
          ${setup?'<label>PIN dobara likho<input id="emmoCornerPinConfirm" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8" autocomplete="off" required placeholder="PIN dobara"></label>':""}
          <button class="btn-luxury" type="submit">${setup?"My Corner banao":"My Corner kholo"} 💗</button>
          <p class="emmo-corner-status" id="emmoCornerLockStatus">${esc(message||"Yeh data online upload nahi hota.")}</p>
        </form>
        <div class="emmo-corner-actions"><button class="emmo-corner-button" type="button" id="emmoCornerRestore">Encrypted backup wapas lao</button><input type="file" id="emmoCornerRestoreFile" accept="application/json,.json" hidden></div>
      `;
      $("emmoCornerUnlock").addEventListener("submit",async e=>{
        e.preventDefault();const pin=$("emmoCornerPin").value;
        if(setup&&pin!==$("emmoCornerPinConfirm").value){$("emmoCornerLockStatus").textContent="Dono PIN bilkul same likho.";return;}
        try{await unlock(pin);await migrateLegacyMemories();hideLegacyMemoryUI();await renderMenu();toast(setup?"My Corner ban gaya. PIN apne paas mehfooz rakhna.":"Welcome back. 💗");}
        catch(error){$("emmoCornerLockStatus").textContent=error.message||"Abhi unlock nahi hua.";}
      });
      $("emmoCornerRestore").addEventListener("click",()=>$("emmoCornerRestoreFile").click());
      $("emmoCornerRestoreFile").addEventListener("change",restoreBackup);
    }).catch(()=>{shell.innerHTML='<h2>My Corner</h2><p>Private storage abhi available nahi. HTTPS app dobara kholo.</p>';});
  }
  function layout(title, body){
    const shell=root();if(!shell)return;
    shell.innerHTML='<div class="emmo-corner-head"><div><h2>🌷 '+esc(title)+'</h2><p>Sirf tumhare phone par save hota hai.</p></div><button class="emmo-corner-back" type="button" id="emmoCornerBack">← Back</button></div>'+body;
    $("emmoCornerBack").addEventListener("click",renderMenu);
  }
  async function renderMenu(){
    currentView="menu";
    layout("My Corner",`
      <div class="emmo-corner-grid">
        <button class="emmo-corner-tile" data-view="diary"><span>📔</span><strong>Meri Diary</strong></button>
        <button class="emmo-corner-tile" data-view="mood"><span>🌈</span><strong>Aaj ka Mood</strong></button>
        <button class="emmo-corner-tile" data-view="tasks"><span>✅</span><strong>To-do aur Reminders</strong></button>
        <button class="emmo-corner-tile" data-view="birthday"><span>🎂</span><strong>Birthday Countdown</strong></button>
        <button class="emmo-corner-tile" data-view="letters"><span>💌</span><strong>Ahmad ke Khat</strong></button>
        <button class="emmo-corner-tile" data-view="photos"><span>🖼️</span><strong>Memory Box</strong></button>
        <button class="emmo-corner-tile" data-view="jar"><span>🌼</span><strong>Good-things Jar</strong></button>
        <button class="emmo-corner-tile" data-view="backup"><span>🔐</span><strong>Backup aur Restore</strong></button>
      </div>
      <div class="emmo-corner-note" style="margin-top:12px">📱 Diary, photos, letters aur lists isi device ke encrypted storage mein rehte hain. EMMO ke server par upload nahi hote.</div>
    `);
    root().querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>openView(button.dataset.view)));
  }
  async function openView(view){
    currentView=view;
    if(view==="diary")return renderDiary();
    if(view==="mood")return renderMood();
    if(view==="tasks")return renderTasks();
    if(view==="birthday")return renderBirthday();
    if(view==="letters")return renderLetters();
    if(view==="photos")return renderPhotos();
    if(view==="jar")return renderJar();
    if(view==="backup")return renderBackup();
  }
  async function photoData(file){
    if(!file||!file.type.startsWith("image/"))throw new Error("Tasveer select karo.");
    if(file.size>8*1024*1024)throw new Error("Photo 8 MB se chhoti honi chahiye.");
    const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("Photo read nahi hui."));reader.readAsDataURL(file);});
    const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error("Photo khul nahi saki."));im.src=src;});
    const scale=Math.min(1,1200/Math.max(image.width,image.height)),canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
    canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg",0.82);
  }
  function renderDiary(){
    layout("Meri Diary",`
      <div class="emmo-corner-note">Jo dil mein ho likho. PIN ke baghair diary nahi khulegi. Ek sticker chuno ya apni photo lagao.</div>
      <form class="emmo-corner-form" id="emmoDiaryForm">
        <label>Aaj ki baat<textarea id="emmoDiaryText" rows="5" maxlength="5000" required placeholder="Yahan apni baat likho…"></textarea></label>
        <label>Photo (optional)<input id="emmoDiaryPhoto" type="file" accept="image/*"></label>
        <div><strong>Sticker chuno</strong><div class="emmo-corner-stickers" id="emmoDiaryStickers">${["🌷","💗","🌙","🦋","🎀","🌈","⭐","🐱"].map(x=>'<button type="button" data-sticker="'+x+'" aria-label="Sticker '+x+'">'+x+'</button>').join("")}</div></div>
        <button class="btn-luxury" type="submit">Diary save karo 💗</button><p class="emmo-corner-status" id="emmoDiaryStatus"></p>
      </form><h3>Purani diary entries</h3><div id="emmoDiaryList"></div>
    `);
    $("emmoDiaryStickers").addEventListener("click",e=>{const b=e.target.closest("[data-sticker]");if(b){selectedSticker=b.dataset.sticker;$("emmoDiaryStickers").querySelectorAll("button").forEach(x=>x.style.outline=x===b?"3px solid var(--accent)":"none");}});
    $("emmoDiaryForm").addEventListener("submit",async e=>{
      e.preventDefault();const button=e.submitter;button.disabled=true;
      try{const file=$("emmoDiaryPhoto").files[0];const photo=file?await photoData(file):"";state.diary.unshift({id:freshId(),text:$("emmoDiaryText").value.trim(),sticker:selectedSticker,photo,date:today()});await saveVault();window.EMMO_REWARD?.("diary");selectedSticker="🌷";renderDiary();toast("Diary save ho gayi. 🔐");}
      catch(error){$("emmoDiaryStatus").textContent=error.message||"Save nahi ho saka.";}finally{button.disabled=false;}
    });
    renderDiaryList();
  }
  function renderDiaryList(){
    const list=$("emmoDiaryList");if(!list)return;
    list.innerHTML=state.diary.length?state.diary.map(item=>'<article class="emmo-corner-entry"><small>'+esc(item.date)+'</small><p>'+esc(item.sticker||"🌷")+' '+esc(item.text)+'</p>'+(item.photo?'<img class="emmo-corner-photo" src="'+item.photo+'" alt="Diary photo">':"")+'<div class="emmo-corner-actions"><button class="emmo-corner-button" data-delete-diary="'+esc(item.id)+'">Hatao</button></div></article>').join(""):'<p class="emmo-corner-empty">Abhi diary khaali hai. Pehli yaad likho. 🌷</p>';
    list.onclick=async e=>{const b=e.target.closest("[data-delete-diary]");if(!b)return;state.diary=state.diary.filter(x=>x.id!==b.dataset.deleteDiary);await saveVault();renderDiaryList();};
  }
  const moods=["😊 Khush","🥰 Pyari si feeling","😴 Thaki hui","😟 Pareshan","😡 Gussa","😌 Sukoon"];
  function renderMood(){
    const kinds=window.EMMO_TALK_VAULT_DATA?.kind||[];
    layout("Aaj ka Mood",`
      <p>Abhi tum kaisa mehsoos kar rahi ho? Jo dil kahe woh chuno.</p>
      <div class="emmo-corner-mood">${moods.map(m=>'<button class="emmo-corner-button" type="button" data-mood="'+esc(m)+'">'+esc(m)+'</button>').join("")}</div>
      <p class="emmo-corner-note" id="emmoMoodKind">Tumhara mood jo bhi ho, tum care deserve karti ho. 💗</p>
      <form class="emmo-corner-form" id="emmoMoodForm"><label>Choti si note (optional)<textarea id="emmoMoodNote" rows="3" maxlength="500" placeholder="Aaj dil mein kya chal raha hai?"></textarea></label><button class="btn-luxury" type="submit">Save karo 💗</button></form>
      <h3>Pichlay moods</h3><div id="emmoMoodList"></div>
    `);
    let selected="";
    root().querySelectorAll("[data-mood]").forEach(b=>b.addEventListener("click",()=>{selected=b.dataset.mood;root().querySelectorAll("[data-mood]").forEach(x=>x.style.outline=x===b?"3px solid var(--accent)":"none");const n=$("emmoMoodKind");if(n){const index=Math.floor(Math.random()*Math.max(1,kinds.length));n.textContent=kinds[index]||"Tumhari feelings important hain. Apne aap ko narmi do. 🌷";}}));
    $("emmoMoodForm").addEventListener("submit",async e=>{e.preventDefault();if(!selected&&!$("emmoMoodNote").value.trim()){toast("Pehle mood chuno ya choti si baat likho.");return;}state.moods.unshift({id:freshId(),mood:selected||"Note",note:$("emmoMoodNote").value.trim(),date:today()});await saveVault();renderMood();toast("Mood save ho gaya. 💗");});
    $("emmoMoodList").innerHTML=state.moods.slice(0,20).map(x=>'<article class="emmo-corner-entry"><small>'+esc(x.date)+'</small><strong>'+esc(x.mood)+'</strong><p>'+esc(x.note)+'</p></article>').join("")||'<p class="emmo-corner-empty">Abhi koi mood save nahi hua.</p>';
  }
  function renderTasks(){
    layout("To-do aur Reminders",`
      <form class="emmo-corner-form" id="emmoTaskForm"><label>Kaam likho<input id="emmoTaskTitle" maxlength="100" required placeholder="Misal: English ka lesson"></label><label>Yaad dilane ka waqt (optional)<input id="emmoTaskWhen" type="datetime-local"></label><button class="btn-luxury" type="submit">Kaam add karo</button></form>
      <div class="emmo-corner-note">Yaad app khuli hone par yahan dikhegi. Browser notification alag se allow karni hogi; phone ki settings ke mutabiq background reminder hamesha guarantee nahi hota.</div>
      <div class="emmo-corner-actions"><button class="emmo-corner-button" type="button" id="emmoAllowNotifications">Notifications allow karo</button></div>
      <h3>Mere kaam</h3><div id="emmoTaskList"></div>
    `);
    $("emmoTaskForm").addEventListener("submit",async e=>{e.preventDefault();state.tasks.unshift({id:freshId(),title:$("emmoTaskTitle").value.trim(),when:$("emmoTaskWhen").value||"",done:false,notified:false});await saveVault();renderTasks();toast("Kaam save ho gaya. ✅");});
    $("emmoAllowNotifications").addEventListener("click",async()=>{if(!("Notification"in window)){toast("Is browser mein notifications available nahi.");return;}const permission=await Notification.requestPermission();toast(permission==="granted"?"Reminder permission mil gayi.":"Notification permission allow nahi hui.");});
    renderTaskList();
  }
  function renderTaskList(){
    const list=$("emmoTaskList");if(!list)return;
    list.innerHTML=state.tasks.length?state.tasks.map(t=>'<article class="emmo-corner-entry"><strong>'+esc(t.title)+'</strong><small> '+(t.when?esc(new Date(t.when).toLocaleString()):"No reminder")+'</small><div class="emmo-corner-actions"><button class="emmo-corner-button" data-task-done="'+esc(t.id)+'">'+(t.done?"Dobara kholo":"Mukammal")+'</button><button class="emmo-corner-button" data-task-delete="'+esc(t.id)+'">Hatao</button></div></article>').join(""):'<p class="emmo-corner-empty">Abhi koi kaam add nahi kiya.</p>';
    list.onclick=async e=>{const done=e.target.closest("[data-task-done]"),del=e.target.closest("[data-task-delete]");if(done){const t=state.tasks.find(x=>x.id===done.dataset.taskDone);if(t)t.done=!t.done;}if(del)state.tasks=state.tasks.filter(x=>x.id!==del.dataset.taskDelete);await saveVault();renderTaskList();};
  }
  async function checkDueTasks(){
    if(!key||!state.tasks.length)return;
    const now=Date.now(),due=state.tasks.filter(t=>!t.done&&t.when&&!t.notified&&new Date(t.when).getTime()<=now);
    for(const task of due){
      task.notified=true;
      if("Notification"in window&&Notification.permission==="granted"){try{new Notification("EMMO reminder",{body:task.title,tag:"emmo-"+task.id,silent:true});}catch(_){toast("Yaad: "+task.title);}}
      else toast("Yaad: "+task.title);
    }
    if(due.length)await saveVault();
  }
  function renderBirthday(){
    layout("Birthday Countdown",`
      <form class="emmo-corner-form" id="emmoBirthdayForm"><label>Birthday ki tareekh<input id="emmoBirthdayDate" type="date" required></label><button class="btn-luxury" type="submit">Tareekh save karo 🎂</button></form>
      <div id="emmoBirthdayResult" class="emmo-corner-countdown"></div>
    `);
    $("emmoBirthdayDate").value=state.birthday||"";
    const update=()=>{const out=$("emmoBirthdayResult");if(!out)return;if(!state.birthday){out.textContent="Birthday ki tareekh chuno. 🎈";return;}const now=new Date(today()+"T00:00:00"),birth=new Date(state.birthday+"T00:00:00");let next=new Date(now.getFullYear(),birth.getMonth(),birth.getDate());if(next<now)next.setFullYear(next.getFullYear()+1);const days=Math.ceil((next-now)/86400000);out.textContent=days===0?"Aaj birthday hai! 🎉":"Birthday mein "+days+" din baqi hain. 🎂";};update();
    $("emmoBirthdayForm").addEventListener("submit",async e=>{e.preventDefault();state.birthday=$("emmoBirthdayDate").value;await saveVault();update();toast("Birthday date save ho gayi.");});
  }
  function renderLetters(){
    layout("Ahmad ke Khat",`
      <div class="emmo-corner-note">Ahmad ka paigham likho aur woh tareekh chuno jab yeh khulay. Khat us din se pehle chhupa rahega.</div>
      <form class="emmo-corner-form" id="emmoLetterForm"><label>Khat ka naam<input id="emmoLetterTitle" required maxlength="70" placeholder="Mere liye ek paigham"></label><label>Paigham<textarea id="emmoLetterText" required maxlength="3000" rows="4" placeholder="Dil se likho…"></textarea></label><label>Kis din khulay?<input id="emmoLetterDate" type="date" required min="${today()}"></label><button class="btn-luxury" type="submit">Khat save karo 💌</button></form>
      <h3>Mere khat</h3><div id="emmoLetterList"></div>
    `);
    $("emmoLetterForm").addEventListener("submit",async e=>{e.preventDefault();state.letters.unshift({id:freshId(),title:$("emmoLetterTitle").value.trim(),text:$("emmoLetterText").value.trim(),openOn:$("emmoLetterDate").value});await saveVault();renderLetters();toast("Khat save ho gaya. 💗");});
    $("emmoLetterList").innerHTML=state.letters.map(x=>{const open=x.openOn<=today();return '<article class="emmo-corner-entry"><strong>'+esc(x.title)+'</strong><small> '+(open?"Khul gaya 💗":"🔒 "+esc(x.openOn)+" ko khulay ga")+'</small>'+(open?'<p>'+esc(x.text)+'</p>':"")+'</article>';}).join("")||'<p class="emmo-corner-empty">Abhi koi khat nahi.</p>';
  }
  function renderPhotos(){
    layout("Memory Box",`
      <form class="emmo-corner-form" id="emmoPhotoForm"><label>Apni photo chuno<input id="emmoMemoryPhoto" type="file" accept="image/*" required></label><label>Photo ke saath caption<input id="emmoMemoryCaption" maxlength="100" placeholder="Yeh din yaad rahega…"></label><button class="btn-luxury" type="submit">Yaad save karo 🖼️</button></form>
      <div class="emmo-corner-photos" id="emmoPhotoGrid"></div>
    `);
    $("emmoPhotoForm").addEventListener("submit",async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{const data=await photoData($("emmoMemoryPhoto").files[0]);state.photos.unshift({id:freshId(),data,caption:$("emmoMemoryCaption").value.trim(),date:today()});await saveVault();renderPhotos();toast("Photo memory save ho gayi.");}catch(error){toast(error.message||"Photo save nahi hui.");}finally{button.disabled=false;}});
    const grid=$("emmoPhotoGrid");grid.innerHTML=state.photos.map(x=>'<figure><img src="'+x.data+'" alt="Saved memory"><figcaption>'+esc(x.caption)+'<br><small>'+esc(x.date)+'</small><button class="emmo-corner-button" type="button" data-photo-delete="'+esc(x.id)+'">Hatao</button></figcaption></figure>').join("")||'<p class="emmo-corner-empty">Pehli photo memory add karo. 🌷</p>';
    grid.onclick=async e=>{const b=e.target.closest("[data-photo-delete]");if(!b)return;state.photos=state.photos.filter(x=>x.id!==b.dataset.photoDelete);await saveVault();renderPhotos();};
  }
  function renderJar(){
    const already=state.jar.some(x=>x.date===today());
    layout("Good-things Jar",`
      <div class="emmo-corner-note">Roz ki ek achhi baat likho. Chhoti ho ya bari — har khushi qeemti hai.</div>
      <form class="emmo-corner-form" id="emmoJarForm"><label>Aaj kis baat ne khush kiya?<textarea id="emmoJarText" rows="3" maxlength="500" required placeholder="Aaj ki ek achhi baat…"></textarea></label><button class="btn-luxury" type="submit" ${already?"disabled":""}>Aaj ki khushi save karo 🌼</button><p class="emmo-corner-status">${already?"Aaj ki khushi jar mein save ho chuki hai. Kal phir ek nayi baat.":"Roz ek nayi khushi save kar sakti ho."}</p></form>
      <button class="emmo-corner-button" type="button" id="emmoJarOpen" ${state.jar.length?"":"disabled"}>Random khushi kholo 🎁</button><div id="emmoJarResult" class="emmo-corner-entry" hidden></div><p class="emmo-corner-status">${state.jar.length} khushiyan jar mein hain.</p>
    `);
    $("emmoJarForm").addEventListener("submit",async e=>{e.preventDefault();const value=$("emmoJarText").value.trim();if(state.jar.some(x=>x.date===today())){toast("Aaj ki khushi pehle hi save ho chuki hai.");return;}state.jar.unshift({id:freshId(),text:value,date:today()});await saveVault();renderJar();toast("Tumhari khushi jar mein aa gayi. 🌼");});
    $("emmoJarOpen").addEventListener("click",()=>{const item=state.jar[Math.floor(Math.random()*state.jar.length)];const out=$("emmoJarResult");out.hidden=false;out.textContent=item.text+" — "+item.date;});
  }
  async function renderBackup(){
    const record=await dbGet();
    layout("Backup aur Restore",`
      <div class="emmo-corner-note">Backup encrypted hota hai. Apna PIN yaad rakho. Backup file aur PIN dono alag mehfooz jagah par rakho.</div>
      <div class="emmo-corner-actions"><button type="button" class="btn-luxury" id="emmoCornerExport">Encrypted backup download karo</button><button type="button" class="emmo-corner-button" id="emmoCornerLock">My Corner band karo</button></div>
      <p class="emmo-corner-status">Backup mein diary, to-do, letters, mood, photos aur good-things jar sab encrypted rahenge.</p>
    `);
    $("emmoCornerExport").addEventListener("click",()=>exportBackup(record));
    $("emmoCornerLock").addEventListener("click",()=>{key=null;salt=null;state=stateDefault();showLocked("My Corner band ho gaya.");});
  }
  async function exportBackup(record){
    try{const current=record||await dbGet();if(!current)throw new Error("Backup record nahi mila.");const blob=new Blob([JSON.stringify(current)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="emmo-my-corner-encrypted-backup.json";a.click();URL.revokeObjectURL(url);toast("Encrypted backup download ho gaya.");}
    catch(error){toast(error.message||"Backup nahi bana.");}
  }
  async function restoreBackup(event){
    const file=event.target.files?.[0];if(!file)return;
    try{if(file.size>25*1024*1024)throw new Error("Backup file bohat bari hai.");const parsed=JSON.parse(await file.text());if(parsed.id!==RECORD_ID||parsed.version!==1||!parsed.cipher||!parsed.salt)throw new Error("Yeh EMMO backup file nahi lagti.");const current=await dbGet();if(current)throw new Error("Is phone par pehle se My Corner data hai. Restore ne usay overwrite nahi kiya; pehle current encrypted backup download karo.");await dbPut(parsed);key=null;salt=null;state=stateDefault();showLocked("Backup restore ho gaya. Ab us waqt wala PIN likho.");}
    catch(error){toast(error.message||"Backup restore nahi hua.");}
    finally{event.target.value="";}
  }
  async function init(){
    if(!$("memoriesTab")||$("emmoMyCorner"))return;
    style();
    if(!("indexedDB"in window)||!crypto?.subtle){const shell=root();shell.innerHTML='<h2>My Corner</h2><p>Is phone ke browser mein secure private storage available nahi. HTTPS par modern browser se kholo.</p>';return;}
    try{await openDb();hideLegacyMemoryUI();showLocked();}
    catch(_){const shell=root();shell.innerHTML='<h2>My Corner</h2><p>Phone ki private storage abhi nahi khul saki. Browser storage permission check karo.</p>';return;}
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkDueTasks().catch(()=>{});});
    setInterval(()=>checkDueTasks().catch(()=>{}),60000);
    window.EMMO_MY_CORNER={version:1,storage:"IndexedDB + AES-GCM/PBKDF2",deviceOnly:true};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
