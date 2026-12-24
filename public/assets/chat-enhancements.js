/* EMMO Chat upgrades: one-tap prompts, local mini-games and reply actions. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const KEY = "emmo_chat_favourites_v1";
  const RECENT_KEY = "emmo_talk_recent_v1";
  const DATA = () => window.EMMO_TALK_VAULT_DATA || {jokes:[],riddles:[],would:[],kind:[]};
  const read = (key, fallback) => { try { const value=JSON.parse(localStorage.getItem(key)||"null"); return value ?? fallback; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { toast("Phone ki storage full hai. Thori jagah khaali karo."); return false; } };
  const toast = message => { if (typeof window.showToast === "function") window.showToast(message); else { const node=$("toast"); if(node){node.textContent=message;node.classList.add("show");} } };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const recent = read(RECENT_KEY, {});
  function pick(category) {
    const list = DATA()[category] || [];
    if (!list.length) return null;
    const used = Array.isArray(recent[category]) ? recent[category] : [];
    const fresh = list.map((item,index)=>({item,index})).filter(x=>!used.includes(x.index));
    const chosen = fresh.length ? fresh[Math.floor(Math.random()*fresh.length)] : {item:list[Math.floor(Math.random()*list.length)],index:-1};
    recent[category] = [...used.filter(x=>x!==chosen.index),chosen.index].filter(x=>x>=0).slice(-12);
    write(RECENT_KEY,recent);
    return chosen.item;
  }
  function addLocalReply(text, label) {
    const root=$("chatMessages"); if(!root)return;
    const row=document.createElement("div"); row.className="msg-row ai emmo-local-reply";
    const avatar=document.createElement("div"); avatar.className="msg-avatar"; avatar.textContent="💗";
    const bubble=document.createElement("div"); bubble.className="msg-bubble";
    const body=document.createElement("div"); body.className="emmo-reply-body"; body.textContent=text;
    bubble.appendChild(body);
    if(label){const tag=document.createElement("small");tag.className="emmo-reply-label";tag.textContent=label;bubble.appendChild(tag);}
    row.append(avatar,bubble);root.appendChild(row);root.scrollTop=root.scrollHeight;addReplyActions(row);
  }
  function startPrompt(prompt) {
    const input=$("chatInput"); if(!input)return;
    if(typeof window.toggleImageMode==="function")window.toggleImageMode(false);
    input.value=prompt;input.focus();
    if(typeof window.handleSend==="function")window.handleSend();
    else {const send=$("sendBtn");send?.click();}
  }
  function makeTopicButtons() {
    const messages=$("chatMessages"); if(!messages)return;
    const wrap=document.createElement("section");wrap.className="emmo-chat-topics";wrap.setAttribute("aria-label","Baat shuru karne ke liye");
    wrap.innerHTML=`
      <div class="emmo-chat-section-title"><strong>Kis baat ka dil hai?</strong><small>Ek tasveer chuno</small></div>
      <div class="emmo-topic-grid">
        <button type="button" data-topic="cheer"><span>🌷</span><b>Cheer me up</b></button>
        <button type="button" data-topic="joke"><span>😂</span><b>Tell a joke</b></button>
        <button type="button" data-topic="riddle"><span>🧩</span><b>Riddle</b></button>
        <button type="button" data-topic="story"><span>📖</span><b>Story</b></button>
        <button type="button" data-topic="advice"><span>💗</span><b>Advice</b></button>
        <button type="button" data-topic="recipe"><span>🍓</span><b>Recipe</b></button>
        <button type="button" data-topic="study"><span>📚</span><b>Study help</b></button>
        <button type="button" data-topic="dua"><span>🤲</span><b>Dua</b></button>
      </div>
      <div class="emmo-chat-style-row"><label for="personaMood">Baat ka andaaz</label><select id="emmoTalkStyle"><option value="funny_caring">😂 Funny</option><option value="emotional_dua">💗 Caring</option><option value="calm">🌿 Calm</option><option value="study_helper">📚 Teacher</option></select><button type="button" id="emmoShowFavourites">♡ Favourite replies</button></div>
      <div class="emmo-chat-game-row"><strong>Choti si game</strong><div><button type="button" data-game="would">Would you rather?</button><button type="button" data-game="twenty">20 questions</button><button type="button" data-game="chain">Word chain</button><button type="button" data-game="emoji">Guess the emoji</button><button type="button" data-game="roast">Kind roast</button></div></div>
      <div class="emmo-chat-favourites" id="emmoChatFavourites" hidden><div class="emmo-fav-head"><strong>Pasandeeda jawab</strong><button type="button" id="emmoCloseFavourites">← Back</button></div><div id="emmoFavouriteList"></div></div>
      <div class="emmo-chat-game-panel" id="emmoChatGamePanel" hidden></div>`;
    messages.parentNode.insertBefore(wrap,messages);
    const oldSelect=$("personaMood"), newSelect=$("emmoTalkStyle");
    if(oldSelect&&newSelect){newSelect.value=oldSelect.value==="study_helper"?"study_helper":oldSelect.value==="emotional_dua"?"emotional_dua":"funny_caring";newSelect.addEventListener("change",()=>{oldSelect.value=newSelect.value;});oldSelect.closest(".model-select-box")?.classList.add("emmo-hide-style-picker");}
    wrap.addEventListener("click",event=>{
      const topic=event.target.closest("[data-topic]")?.dataset.topic;
      const game=event.target.closest("[data-game]")?.dataset.game;
      if(topic)handleTopic(topic);
      if(game)openGame(game);
    });
    $("emmoShowFavourites")?.addEventListener("click",showFavourites);
    $("emmoCloseFavourites")?.addEventListener("click",()=>{$("emmoChatFavourites").hidden=true;});
  }
  function handleTopic(topic) {
    if(topic==="cheer"){const item=pick("kind");addLocalReply(item||"Aaj apne aap ko narmi do. Tum kaafi ho. 🌷","Ek pyari si baat");return;}
    if(topic==="joke"){const item=pick("jokes");addLocalReply(item||"Aaj ka joke abhi tayyar ho raha hai. 😄","Offline joke");return;}
    if(topic==="riddle"){const item=pick("riddles");if(!item)return;const id="emmo-riddle-"+Date.now();addLocalReply(item.q+"\n\nSocho zara…","Paheli");const row=$("chatMessages")?.lastElementChild;if(row){const button=document.createElement("button");button.type="button";button.className="emmo-inline-action";button.textContent="Jawab dekho";button.addEventListener("click",()=>{button.replaceWith(Object.assign(document.createElement("p"),{textContent:"Jawab: "+item.a}));});row.querySelector(".msg-bubble")?.appendChild(button);}return;}
    const prompts={
      story:"Mujhe ek chhoti, family-safe, dilchasp Roman Urdu kahani sunao. Aakhir umeed bhara ho.",
      advice:"Mujhe narmi aur samajh ke saath practical mashwara do. Pehle meri baat suno, phir chhote steps batao.",
      recipe:"Mujhe ek asaan, family-friendly recipe batao. Ingredients, safe step-by-step instructions aur time bhi do.",
      study:"Mujhe teacher ki tarah aik waqt mein aik qadam parhao. Example do aur akhir mein aik chhota sawal poochho.",
      dua:"Mere liye apne alfaaz mein ek personal dua likho. Saaf batao ke yeh personal wording hai; ise Quran ya Hadith ka matn ya reference mat kehna."
    };
    startPrompt(prompts[topic]||"Assalam o Alaikum! Aaj kis baat par guftagu karein?");
  }
  function addReplyActions(row) {
    if(!row||row.dataset.emmoActions==="1"||!row.classList.contains("ai"))return;
    const bubble=row.querySelector(".msg-bubble");if(!bubble)return;
    const body=bubble.querySelector(".emmo-reply-body")||bubble.querySelector(":scope > div");
    const text=(body?.innerText||body?.textContent||"").trim();if(!text)return;
    row.dataset.emmoActions="1";
    const actions=document.createElement("div");actions.className="emmo-reply-actions";
    const fav=document.createElement("button");fav.type="button";fav.textContent="♡ Save";
    
    const refresh=()=>{const saved=read(KEY,[]);fav.textContent=saved.some(x=>x.text===text)?"♥ Saved":"♡ Save";};
    fav.addEventListener("click",()=>{let saved=read(KEY,[]);const at=saved.findIndex(x=>x.text===text);if(at>=0)saved.splice(at,1);else saved.unshift({text,createdAt:new Date().toISOString()});if(write(KEY,saved.slice(0,100))){refresh();toast(at>=0?"Favourite hata diya.":"Jawab save ho gaya. 💗");}});
    const copy=document.createElement("button");copy.type="button";copy.textContent="📋 Copy";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(text);toast("Jawab copy ho gaya.");}catch(_){toast("Copy ke liye browser permission chahiye.");}});
    const hear=document.createElement("button");hear.type="button";hear.textContent="🔊 Suno";hear.addEventListener("click",()=>{if(!("speechSynthesis"in window)){toast("Is phone mein awaaz ka option available nahi.");return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=/[\u0600-\u06FF]/.test(text)?"ur-PK":"en-US";window.speechSynthesis.speak(utterance);});
    const share=document.createElement("button");share.type="button";share.textContent="↗ Share";share.addEventListener("click",async()=>{try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toast("Jawab copy hai; ab share kar sakti ho.");}}catch(error){if(error?.name!=="AbortError")toast("Share abhi available nahi.");}});
    actions.append(fav,copy,hear,share);bubble.appendChild(actions);refresh();
  }
  function showFavourites() {
    const root=$("emmoFavouriteList"),panel=$("emmoChatFavourites");if(!root||!panel)return;
    panel.hidden=false;root.replaceChildren();
    const saved=read(KEY,[]);
    if(!saved.length){const empty=document.createElement("p");empty.textContent="Abhi koi jawab save nahi hua. Kisi jawab par ♡ Save dabao.";root.appendChild(empty);return;}
    saved.forEach((item,index)=>{const card=document.createElement("article");card.className="emmo-fav-card";const p=document.createElement("p");p.textContent=item.text;const copy=document.createElement("button");copy.type="button";copy.textContent="Copy";copy.addEventListener("click",async()=>{try{if(!navigator.clipboard?.writeText)throw new Error("Clipboard unavailable");await navigator.clipboard.writeText(item.text);toast("Copied.");}catch(_){toast("Copy unavailable.");}});const remove=document.createElement("button");remove.type="button";remove.textContent="Hatao";remove.addEventListener("click",()=>{const next=read(KEY,[]);next.splice(index,1);write(KEY,next);showFavourites();});card.append(p,copy,remove);root.appendChild(card);});
  }
  const OBJECTS=[
    ["apple",["food","small","round","plant","canhold","nature"]],
    ["cat",["living","animal","small","indoors","nature"]],
    ["moon",["sky","round","night","nature","large"]],
    ["book",["indoors","small","paper","canhold","object"]],
    ["bicycle",["transport","large","outdoors","metal","play","object"]],
    ["phone",["electronic","small","indoors","metal","canhold","object"]],
    ["flower",["living","plant","small","outdoors","nature","canhold"]],
    ["fish",["living","animal","small","water","nature"]],
    ["chair",["indoors","large","wood","furniture","object"]],
    ["cloud",["sky","water","large","nature"]],
    ["ball",["round","play","small","canhold","object"]],
    ["car",["transport","large","electronic","metal","object"]],
    ["banana",["food","plant","small","canhold","nature"]],
    ["butterfly",["living","animal","small","outdoors","nature"]],
    ["key",["metal","small","indoors","canhold","object"]],
    ["pencil",["paper","small","indoors","canhold","object"]],
    ["tree",["living","plant","large","outdoors","nature"]],
    ["boat",["transport","large","water","metal","object"]],
    ["star",["sky","night","small","nature"]],
    ["watch",["electronic","small","indoors","metal","canhold","object"]],
    ["scarf",["clothing","wearable","small","fabric","canhold","indoors"]]
  ];
  const QUESTIONS=[
    ["Kya yeh zinda cheez hai?","living"],["Kya yeh khanay ki cheez hai?","food"],
    ["Kya yeh aam tor par ghar ke andar hoti hai?","indoors"],["Kya yeh chhoti cheez hai?","small"],
    ["Kya iska talluq aasman se hai?","sky"],["Kya yeh janwar hai?","animal"],
    ["Kya iska talluq pani se hai?","water"],["Kya yeh safar mein madad karti hai?","transport"],
    ["Kya yeh gol hai?","round"],["Kya yeh pauday se related hai?","plant"],
    ["Kya yeh metal ki bani hoti hai?","metal"],["Kya yeh paper se related hai?","paper"],
    ["Kya yeh raat ko nazar aati hai?","night"],["Kya yeh electronic cheez hai?","electronic"],
    ["Kya yeh lakri ki ho sakti hai?","wood"],["Kya is se khela ja sakta hai?","play"],
    ["Kya yeh qudrat mein milti hai?","nature"],["Kya ise pehna ja sakta hai?","clothing"],
    ["Kya yeh furniture hai?","furniture"],["Kya ise haath mein pakar sakte hain?","canhold"]
  ];
  let gameState={};
  function openGame(type){
    const panel=$("emmoChatGamePanel"),fav=$("emmoChatFavourites");if(!panel)return;
    fav.hidden=true;panel.hidden=false;gameState={type,step:0,used:[],candidates:OBJECTS.slice()};
    if(type==="would"){drawWould();return;}
    if(type==="twenty"){drawTwenty();return;}
    if(type==="chain"){gameState.last="phool";gameState.words=["phool"];drawChain();return;}
    if(type==="emoji"){gameState.step=0;drawEmoji();return;}
    if(type==="roast"){
      const roasts=[
        "Tumhara 'bas ek minute' itna lamba hota hai ke ghari bhi chai break le leti hai. 😂",
        "Tumhari planning dekh kar calendar bhi kehta hai: mujhe pehle bata diya karo. 😄",
        "Tum drama itna cute karti ho ke TV serial wale bhi notes lete honge. 🎭",
        "Tum jab kehti ho 'main ready hoon', tabhi sab ko pata chalta hai tayyari ab shuru hui hai. 😜",
        "Tumhari smile ka brightness full hai, bas kabhi kabhi mood ka Wi-Fi reconnect karna parta hai. 💗",
        "Tumhara favourite jawab 'abhi aayi' hai — aur waqt kehta hai, main bhi intezar kar raha hoon. 😂",
        "Tum itni creative ho ke simple kaam ko bhi special episode bana deti ho. 🌷",
        "Tumhari shopping list chhoti hoti hai, lekin us ke ideas ka season 2 zaroor aata hai. 🎀",
        "Tum jab sochti ho 'kya pehnoon?', wardrobe bhi meeting bula leta hai. 👗",
        "Tumhari hansi itni contagious hai ke serious log bhi smile chhupa nahi pate. 💗"
      ];
      addLocalReply(roasts[Math.floor(Math.random()*roasts.length)],"Sirf pyaar wala roast");panel.hidden=true;
    }
  }
  function drawWould(){
    const raw=pick("would")||"Barish mein chai ya sardi mein chocolate?";
    const parts=raw.split(/\s+ya\s+/i);
    const left=parts[0]||raw,right=parts.slice(1).join(" ya ")||"Doosra option";
    const p=$("emmoChatGamePanel");p.replaceChildren();
    p.innerHTML='<div class="emmo-game-head"><strong>Would you rather?</strong><button type="button" data-game-back>← Back</button></div><p>Kis ko chuno gi?</p><div class="emmo-game-options"><button type="button" data-choice="left">'+esc(left)+'</button><button type="button" data-choice="right">'+esc(right)+'</button></div><small>Apni pasand chuno. Koi ghalat jawab nahi. 💗</small>';
    p.querySelectorAll("[data-choice]").forEach(b=>b.addEventListener("click",()=>{p.querySelector("small").textContent="Tumhari choice: "+(b.dataset.choice==="left"?left:right)+" — zabardast! 💗";const n=document.createElement("button");n.type="button";n.textContent="Agla sawal";n.addEventListener("click",drawWould);p.appendChild(n);}));
    p.querySelector("[data-game-back]").addEventListener("click",closeGame);
  }
  function drawTwenty(){
    const p=$("emmoChatGamePanel");p.replaceChildren();
    const q=QUESTIONS[gameState.step%QUESTIONS.length];
    p.innerHTML='<div class="emmo-game-head"><strong>20 Questions</strong><button type="button" data-game-back>← Back</button></div><p>Apne zehan mein koi cheez socho. '+esc(q[0])+'</p><div class="emmo-game-options"><button type="button" data-answer="yes">Haan</button><button type="button" data-answer="no">Nahi</button></div><small>Sawal '+(gameState.step+1)+' / 20</small>';
    p.querySelector("[data-game-back]").addEventListener("click",closeGame);
    p.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{const answer=b.dataset.answer==="yes";gameState.candidates=gameState.candidates.filter(item=>item[1].includes(q[1])===answer);gameState.step++;if(gameState.step>=QUESTIONS.length||gameState.candidates.length<=1){const guess=gameState.candidates[0]?.[0]||"koi nayi cheez";p.querySelector("p").textContent="Kya tumhari cheez "+guess+" hai?";p.querySelector(".emmo-game-options").innerHTML='<button type="button" data-guess="yes">Haan!</button><button type="button" data-guess="no">Nahi</button>';p.querySelectorAll("[data-guess]").forEach(g=>g.addEventListener("click",()=>{if(g.dataset.guess==="yes")p.querySelector("small").textContent="Yay! Main ne guess kar liya. 🎉";else{p.querySelector("small").textContent="Tum jeet gayi! Aik aur round khelein?";const retry=document.createElement("button");retry.type="button";retry.textContent="Phir se";retry.addEventListener("click",()=>{gameState={type:"twenty",step:0,candidates:OBJECTS.slice()};drawTwenty();});p.appendChild(retry);}}));}else drawTwenty();}));
  }
  const EMOJIS=[{q:"🌧️☂️",a:"Barish",opts:["Barish","Dhoop","Raat","Chai"]},{q:"🐝🌼",a:"Madhumakhi",opts:["Titli","Madhumakhi","Billi","Machhli"]},{q:"🌙⭐",a:"Raat",opts:["Subah","Raat","Samandar","Bagh"]},{q:"🍋😖",a:"Khatta",opts:["Meetha","Naram","Khatta","Thanda"]},{q:"📚🎓",a:"Padhai",opts:["Khana","Padhai","Khel","Safar"]},{q:"🐢🏡",a:"Kachhua",opts:["Kachhua","Billi","Parinda","Ghoda"]},{q:"🍦☀️",a:"Ice cream",opts:["Soup","Ice cream","Chai","Roti"]},{q:"🎂🎉",a:"Birthday",opts:["School","Birthday","Barish","Neend"]}];
  function drawEmoji(){
    const p=$("emmoChatGamePanel"),item=EMOJIS[gameState.step%EMOJIS.length];p.replaceChildren();p.innerHTML='<div class="emmo-game-head"><strong>Guess the emoji</strong><button type="button" data-game-back>← Back</button></div><div class="emmo-emoji-clue">'+item.q+'</div><div class="emmo-game-options">'+item.opts.map(x=>'<button type="button" data-choice="'+esc(x)+'">'+esc(x)+'</button>').join("")+'</div><small>Apna jawab chuno.</small>';
    p.querySelector("[data-game-back]").addEventListener("click",closeGame);p.querySelectorAll("[data-choice]").forEach(b=>b.addEventListener("click",()=>{const good=b.dataset.choice===item.a;p.querySelector("small").textContent=good?"Bilkul sahi! 🌟":"Achhi koshish! Jawab: "+item.a;const n=document.createElement("button");n.type="button";n.textContent="Agla";n.addEventListener("click",()=>{gameState.step++;drawEmoji();});p.appendChild(n);}));
  }
  const WORDS=new Set(("phool larki kitaab billi aam machhli ghar raat taza asmaan nadi dosti iman noor rang gulab bandar rassi sitara roti titli insan narmi meetha hawa").split(" "));
  function drawChain(){
    const p=$("emmoChatGamePanel");p.replaceChildren();p.innerHTML='<div class="emmo-game-head"><strong>Word chain</strong><button type="button" data-game-back>← Back</button></div><p>Pichla lafz: <b>'+esc(gameState.last)+'</b></p><small>Aisa lafz likho jo pichlay lafz ke aakhri harf se shuru ho.</small><form><input name="word" maxlength="18" autocomplete="off" placeholder="Agla lafz"><button type="submit">Jama karo</button></form><small id="emmoChainStatus">Ab tumhari baari.</small>';
    p.querySelector("[data-game-back]").addEventListener("click",closeGame);p.querySelector("form").addEventListener("submit",e=>{e.preventDefault();const input=p.querySelector("input"),word=input.value.trim().toLowerCase().replace(/[^a-z]/g,""),last=gameState.last.slice(-1).toLowerCase();if(!word){return;}if(word[0]!==last){p.querySelector("#emmoChainStatus").textContent="Lafz ka pehla harf "+last+" hona chahiye.";return;}if(gameState.words.includes(word)){p.querySelector("#emmoChainStatus").textContent="Yeh lafz pehle aa chuka hai. Naya lafz socho.";return;}gameState.words.push(word);gameState.last=word;drawChain();});
  }
  function closeGame(){const p=$("emmoChatGamePanel");if(p)p.hidden=true;}
  function addStyles(){
    if($("emmo-chat-upgrade-css"))return;const style=document.createElement("style");style.id="emmo-chat-upgrade-css";style.textContent=`
      .emmo-chat-topics{padding:12px 14px;background:var(--surface-elevated);border-bottom:1px solid var(--border)}
      .emmo-chat-section-title,.emmo-fav-head,.emmo-game-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.emmo-chat-section-title small{color:var(--text-muted)}
      .emmo-topic-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
      .emmo-topic-grid button{min-height:72px;border:1px solid var(--border);border-radius:14px;background:var(--surface);color:var(--text-main);display:grid;place-items:center;gap:3px;padding:7px;cursor:pointer}
      .emmo-topic-grid button span{font-size:1.55rem}.emmo-topic-grid button b{font-size:.78rem;text-align:center}
      .emmo-topic-grid button:focus-visible,.emmo-chat-topics button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
      .emmo-chat-style-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0}.emmo-chat-style-row label{font-size:.8rem;font-weight:700}
      .emmo-chat-style-row select,.emmo-chat-style-row button,.emmo-chat-game-row button,.emmo-fav-card button,.emmo-game-panel button,.emmo-chat-game-panel button,.emmo-inline-action{border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-main);padding:8px 10px;font:inherit;font-size:.78rem;cursor:pointer}
      .emmo-chat-game-row{display:grid;gap:7px}.emmo-chat-game-row>div{display:flex;gap:6px;flex-wrap:wrap}.emmo-chat-game-row button{background:var(--surface);font-weight:600}
      .emmo-chat-favourites,.emmo-chat-game-panel{margin-top:10px;padding:12px;border:1px solid var(--border);border-radius:14px;background:var(--surface)}
      .emmo-fav-card{padding:10px;border-bottom:1px solid var(--border)}.emmo-fav-card p{white-space:pre-wrap;margin:0 0 8px}.emmo-fav-card button{margin-right:6px}
      .emmo-reply-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.emmo-reply-actions button{border:1px solid var(--border);background:var(--surface);color:var(--text-muted);padding:5px 8px;border-radius:8px;font-size:.72rem;cursor:pointer}
      .emmo-reply-label{display:block;margin-top:6px;color:var(--text-muted);font-size:.72rem}
      .emmo-inline-action{margin-top:8px}.emmo-game-options{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.emmo-game-options button{min-width:90px}.emmo-emoji-clue{text-align:center;font-size:2.5rem;padding:12px}
      .emmo-chat-game-panel form{display:flex;gap:8px;margin:10px 0}.emmo-chat-game-panel input{min-width:0;flex:1;padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-main)}
      .emmo-hide-style-picker{display:none!important}
      @media(max-width:620px){.emmo-topic-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.emmo-topic-grid button{min-height:64px}.emmo-chat-topics{padding:10px}.emmo-chat-style-row{gap:6px}.emmo-chat-game-row>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.emmo-chat-game-row button{min-height:38px}}
    `;document.head.appendChild(style);
  }
  function init(){
    const root=$("chatMessages");if(!root||root.dataset.emmoUpgraded==="1")return;root.dataset.emmoUpgraded="1";
    addStyles();makeTopicButtons();
    root.querySelectorAll(".msg-row.ai").forEach(addReplyActions);
    new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches?.(".msg-row.ai"))addReplyActions(node);node.querySelectorAll?.(".msg-row.ai").forEach(addReplyActions);}))).observe(root,{childList:true,subtree:true});
    window.EMMO_CHAT_UPGRADE={vaultCount:window.EMMO_TALK_VAULT_COUNT||0,addLocalReply,pick};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
