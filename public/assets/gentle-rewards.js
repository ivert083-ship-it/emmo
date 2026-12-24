/* EMMO gentle stars — local, non-expiring rewards with no streaks or daily pressure. */
(() => {
  "use strict";
  const STORAGE_KEY="emmo_gentle_rewards_v1";
  const $=id=>document.getElementById(id);
  const activities={diary:"Diary",drawing:"Drawing",study:"Study",tasbeeh:"Tasbeeh"};
  const suits=[
    {id:"teal-lawn-suit",stars:0},
    {id:"rose-gulabo-anarkali",stars:3},
    {id:"seafoam-gharara",stars:4},
    {id:"fuchsia-sharara-dance",stars:5},
    {id:"mustard-haldi-angarkha",stars:6},
    {id:"indigo-frosted-frock",stars:7},
    {id:"mint-kurti-pants",stars:8},
    {id:"phulkari-cotton-kurti",stars:9},
    {id:"chocolate-lawn-suit",stars:10},
    {id:"peach-day-pishwas",stars:11},
    {id:"champagne-tissue-anarkali",stars:12},
    {id:"maroon-velvet-peshwas",stars:13},
    {id:"plum-velvet-peshwas",stars:14},
    {id:"emerald-bridal-sharara",stars:15},
    {id:"rani-zardozi-lehenga",stars:16},
    {id:"ivory-nikah-gharara",stars:17},
    {id:"peach-nikhaar-pishwas",stars:18},
    {id:"indigo-denim-kurti",stars:19},
    {id:"black-tilla-abaya",stars:20},
    {id:"charcoal-embroidered-abaya",stars:21},
    {id:"sapphire-chikankari-abaya",stars:22},
    {id:"pearl-nikah-abaya",stars:23}
  ];
  const stickers=[
    {id:"flower",stars:2,icon:"🌸",name:"Flower"},
    {id:"butterfly",stars:5,icon:"🦋",name:"Butterfly"},
    {id:"sparkle",stars:8,icon:"✨",name:"Sparkles"},
    {id:"heart",stars:11,icon:"💗",name:"Pink heart"}
  ];
  const backgrounds=[
    {id:"rose-garden",stars:4,name:"Rose Garden",css:"linear-gradient(135deg,#fff0f5,#fce7f3 48%,#fdf2f8)"},
    {id:"starlight",stars:8,name:"Starlight",css:"linear-gradient(135deg,#ede9fe,#e0e7ff 52%,#f5f3ff)"},
    {id:"mint-garden",stars:13,name:"Mint Garden",css:"linear-gradient(135deg,#ecfdf5,#d1fae5 52%,#f0fdfa)"}
  ];
  function read(){
    try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");return value&&typeof value==="object"?Object.assign({stars:0,earned:{diary:0,drawing:0,study:0,tasbeeh:0},updatedAt:""},value):{stars:0,earned:{diary:0,drawing:0,study:0,tasbeeh:0},updatedAt:""};}
    catch(_){return{stars:0,earned:{diary:0,drawing:0,study:0,tasbeeh:0},updatedAt:""};}
  }
  let state=read();
  const save=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true;}catch(_){return false;}};
  function notify(message){
    const node=$("toast");if(node){node.textContent=message;node.classList.add("show");setTimeout(()=>node.classList.remove("show"),2500);}
    window.dispatchEvent(new CustomEvent("emmo:stars-updated",{detail:getSnapshot()}));
  }
  function applyBackground(id){
    const item=backgrounds.find(x=>x.id===id);if(!item||state.stars<item.stars)return false;
    state.background=id;save();
    const hero=document.querySelector("#homeTab .home-hero");
    if(hero){hero.style.backgroundImage=item.css;hero.style.backgroundColor="transparent";}
    const panel=$("gamesArtTab");if(panel){panel.dataset.rewardBackground=id;}
    notify(item.name+" background lag gaya. 🌷");render();
    return true;
  }
  function restoreBackground(){
    const selected=backgrounds.find(x=>x.id===state.background&&state.stars>=x.stars);
    if(selected){const hero=document.querySelector("#homeTab .home-hero");if(hero)hero.style.backgroundImage=selected.css;}
  }
  function award(activity){
    if(!Object.hasOwn(activities,activity))return getSnapshot();
    state.stars=Math.max(0,Number(state.stars)||0)+1;
    state.earned=Object.assign({diary:0,drawing:0,study:0,tasbeeh:0},state.earned||{});
    state.earned[activity]=(Number(state.earned[activity])||0)+1;
    state.updatedAt=new Date().toISOString();
    if(!save()){state.stars--;state.earned[activity]--;notify("Phone storage full hai; star save nahi hua.");return getSnapshot();}
    notify("⭐ Ek star mila — "+activities[activity]+". Koi jaldi nahi, apni raftaar se.");
    render();
    return getSnapshot();
  }
  function isSuitUnlocked(id){
    const entry=suits.find(x=>x.id===id);
    return !!entry&&state.stars>=entry.stars;
  }
  function suitCost(id){return suits.find(x=>x.id===id)?.stars||0;}
  function copySticker(icon){
    if(navigator.clipboard?.writeText){navigator.clipboard.writeText(icon).then(()=>notify("Sticker copy ho gaya. "+icon)).catch(()=>notify("Sticker: "+icon));}
    else notify("Sticker: "+icon);
  }
  function render(){
    const home=$("homeTab");if(!home)return;
    let root=$("emmoGentleStars");if(!root){root=document.createElement("section");root.id="emmoGentleStars";root.className="emmo-stars-card";const feature=home.querySelector(".home-feature-grid");if(feature)feature.insertAdjacentElement("afterend",root);else home.appendChild(root);}
    const next=[...stickers,...backgrounds,...suits.map(x=>({stars:x.stars,name:x.id}))].filter(x=>x.stars>state.stars).sort((a,b)=>a.stars-b.stars)[0];
    const gifts=[
      ...stickers.map(x=>({id:x.id,stars:x.stars,name:x.name,icon:x.icon,type:"sticker",unlocked:state.stars>=x.stars})),
      ...backgrounds.map(x=>({id:x.id,stars:x.stars,name:x.name,icon:"🖼️",type:"background",unlocked:state.stars>=x.stars})),
      ...suits.map(x=>({id:x.id,stars:x.stars,name:window.EMMO_HD_DATA?.suits?.find(s=>s.id===x.id)?.name||"Guriya ka suit",icon:"👗",type:"suit",unlocked:state.stars>=x.stars}))
    ];
    root.innerHTML='<div class="emmo-stars-head"><div><span>🌟 Tumhare Stars</span><strong>'+state.stars+'</strong><small>Stars kabhi expire nahi hotay. Koi daily target ya streak nahi.</small></div><button type="button" class="emmo-stars-toggle" id="emmoStarsToggle">Gifts dekho</button></div><div class="emmo-stars-gifts" id="emmoStarsGifts" hidden>'+gifts.map(g=>'<article class="emmo-star-gift"><span>'+g.icon+'</span><div><strong>'+g.name+'</strong><small>'+(g.unlocked?"Unlocked ✓":("⭐ "+g.stars+" stars"))+'</small></div>'+(g.unlocked&&g.type==="sticker"?'<button type="button" data-sticker-copy="'+g.icon+'">Copy</button>':g.unlocked&&g.type==="background"?'<button type="button" data-bg-apply="'+g.id+'">Use</button>':g.unlocked&&g.type==="suit"?'<small>Guriya mein khula</small>':"")+'</article>').join("")+'</div><small class="emmo-stars-next">'+(next?"Agla gift "+Math.max(0,next.stars-state.stars)+" stars par.":"Saare gifts unlock hain. Wah!")+'</small>';
    $("emmoStarsToggle").addEventListener("click",()=>{const list=$("emmoStarsGifts");list.hidden=!list.hidden;$("emmoStarsToggle").textContent=list.hidden?"Gifts dekho":"Band karo";});
    root.querySelectorAll("[data-sticker-copy]").forEach(button=>button.addEventListener("click",()=>copySticker(button.dataset.stickerCopy)));
    root.querySelectorAll("[data-bg-apply]").forEach(button=>button.addEventListener("click",()=>applyBackground(button.dataset.bgApply)));
    restoreBackground();
  }
  function addStyle(){
    if($("emmo-stars-css"))return;
    const s=document.createElement("style");s.id="emmo-stars-css";s.textContent=
      ".emmo-stars-card{margin:14px 0;padding:14px;border:1px solid var(--border);border-radius:18px;background:var(--surface-elevated);color:var(--text-main)}.emmo-stars-head{display:flex;justify-content:space-between;align-items:center;gap:12px}.emmo-stars-head>div{display:grid;gap:3px}.emmo-stars-head span{font-size:.83rem;font-weight:800}.emmo-stars-head strong{font-size:1.6rem}.emmo-stars-head small,.emmo-stars-next{font-size:.73rem;color:var(--text-muted)}.emmo-stars-toggle,.emmo-star-gift button{border:1px solid var(--border);border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--text-main);font:inherit;font-size:.75rem;cursor:pointer}.emmo-stars-gifts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.emmo-star-gift{display:flex;align-items:center;gap:8px;min-width:0;padding:8px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}.emmo-star-gift>span{font-size:1.4rem}.emmo-star-gift>div{display:grid;gap:2px;min-width:0;flex:1}.emmo-star-gift strong{font-size:.75rem}.emmo-star-gift small{font-size:.68rem;color:var(--text-muted)}.emmo-stars-next{display:block;margin-top:8px}@media(max-width:500px){.emmo-stars-gifts{grid-template-columns:1fr}}";
    document.head.appendChild(s);
  }
  function init(){addStyle();render();window.addEventListener("emmo:stars-updated",render);window.EMMO_REWARD=award;window.EMMO_GENTLE_REWARDS={getSnapshot,isSuitUnlocked,suitCost,applyBackground,version:1};}
  function getSnapshot(){return{stars:state.stars,earned:Object.assign({},state.earned),updatedAt:state.updatedAt};}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
