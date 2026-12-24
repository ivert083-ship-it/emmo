/* EMMO simple six-button home and grouped navigation. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const groups = [
    {id:"chatTab", label:"Chat", icon:"💬", hint:"Baat karo, joke suno aur sawal poochho"},
    {id:"dollTab", label:"Guriya", icon:"👗", hint:"Apni guriya ko tayyar karo"},
    {id:"gamesArtTab", label:"Games and Art", icon:"🎨", hint:"Khelo, draw karo aur tasveerein sajao"},
    {id:"islamicCompanionTab", label:"Deen", icon:"🤲", hint:"Quran, dua, namaz aur tasbeeh"},
    {id:"memoriesTab", label:"My Corner", icon:"🌷", hint:"Diary, photos aur apni yaadein"},
    {id:"storiesTab", label:"Stories", icon:"📖", hint:"Apni pasand ki kahani kholo"}
  ];
  const childBacks = [
    ["chatTab","homeTab","← Home"],
    ["dollTab","homeTab","← Home"],
    ["storiesTab","homeTab","← Home"],
    ["memoriesTab","homeTab","← Home"],
    ["islamicCompanionTab","homeTab","← Home"],
    ["gamesTab","gamesArtTab","← Games and Art"],
    ["openGamesTab","gamesArtTab","← Games and Art"],
    ["paintingStudioTab","gamesArtTab","← Games and Art"],
    ["editorTab","gamesArtTab","← Games and Art"],
    ["galleryTab","gamesArtTab","← Games and Art"],
    ["skillsTab","gamesArtTab","← Games and Art"]
  ];
  function go(id){ if(typeof window.goToStudioTab==="function")window.goToStudioTab(id); else { document.querySelectorAll(".tab-panel").forEach(p=>p.classList.toggle("active",p.id===id)); if(typeof window.toggleAppMenu==="function")window.toggleAppMenu(false); } }
  function style(){
    if($("emmo-groups-css"))return;
    const s=document.createElement("style");s.id="emmo-groups-css";s.textContent=`
      .nav-tabs{display:grid!important;grid-template-columns:1fr!important;gap:9px!important}
      .emmo-main-nav-button{width:100%;min-height:54px!important;display:flex!important;align-items:center!important;gap:12px!important;padding:11px 14px!important;text-align:left!important;font-size:.96rem!important}
      .emmo-main-nav-button .emmo-nav-icon{font-size:1.45rem;width:32px;text-align:center}
      .emmo-group-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}
      .emmo-group-card{min-width:0;min-height:130px;display:grid;place-items:center;align-content:center;gap:8px;text-align:center;border:1px solid var(--border);border-radius:18px;background:var(--surface-elevated);color:var(--text-main);padding:16px;cursor:pointer;box-shadow:0 8px 22px #0000000d}
      .emmo-group-card:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
      .emmo-group-card .emmo-group-icon{font-size:2.3rem;line-height:1.15}
      .emmo-group-card strong{font-size:.96rem;line-height:1.25}
      .emmo-group-card small{font-size:.74rem;color:var(--text-muted);line-height:1.35}
      .emmo-group-heading{margin:10px 0 5px}
      .emmo-back-row{display:flex;justify-content:flex-start;margin:4px 0 12px}
      .emmo-back-home,.emmo-back-group{border:1px solid var(--border);border-radius:11px;background:var(--surface);color:var(--text-main);padding:9px 13px;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}
      .emmo-group-home .home-hero{margin-bottom:18px}
      .emmo-group-home .home-section-heading{margin-top:18px}
      .emmo-group-home .home-feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
      @media(max-width:520px){.emmo-group-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.emmo-group-card{min-height:118px;padding:12px}.emmo-group-card .emmo-group-icon{font-size:2rem}.emmo-group-card strong{font-size:.87rem}.emmo-group-card small{font-size:.69rem}}
    `;document.head.appendChild(s);
  }
  function buildGamesArtPanel(){
    let panel=$("gamesArtTab");
    const main=document.querySelector(".workspace-main");
    if(!panel&&main){panel=document.createElement("section");panel.id="gamesArtTab";panel.className="tab-panel";main.appendChild(panel);}
    if(!panel||panel.dataset.ready==="1")return;
    panel.dataset.ready="1";
    const items=[
      ["emmoMiniGames","🎮","Mini Games","Memory, photo puzzle, colour sort aur mazeed"],
      ["paintingStudioTab","🖍️","Drawing","Rang bharo aur apni tasveer banao"],
      ["editorTab","📸","Photos and Stickers","Apni photo sajao aur save karo"],
      ["emmoMehndi","🌿","Mehndi and Nails","Original mehndi aur nail ideas"],
      ["emmoRecipes","🍓","Recipes","Asaan ghar ke snacks aur treats"],
      ["emmoColourLessons","🌈","Colouring and Lessons","Chhoti drawing aur colouring seekho"],
      ["openGamesTab","🧩","More Games","Mazeed choti offline games"],
      ["skillsTab","📚","Study Help","Asaan lessons aur practice"]
    ];
    panel.innerHTML='<div class="love-hero"><span class="pill-tag">🎨 GAMES AND ART</span><h2>Games and Art</h2><p class="section-intro">Ek tasveer chuno — sab kuch ek tap par khulay ga.</p></div><div class="emmo-back-row"><button type="button" class="emmo-back-home" data-home>← Home</button></div><div class="emmo-group-grid">'+items.map((item,index)=>'<button type="button" class="emmo-group-card" data-open="'+item[0]+'"><span class="emmo-group-icon">'+item[1]+'</span><strong>'+item[2]+'</strong><small>'+item[3]+'</small></button>').join("")+'</div>';
    panel.querySelector("[data-home]").addEventListener("click",()=>go("homeTab"));
    panel.querySelectorAll("[data-open]").forEach(button=>button.addEventListener("click",()=>{const target=button.dataset.open;if(["emmoMiniGames","emmoRecipes","emmoColourLessons","emmoMehndi"].includes(target)&&window.EMMO_GAMES_ART?.open){window.EMMO_GAMES_ART.open(target);return;}go(target);}));
  }
  function setMainNavigation(){
    const nav=document.querySelector(".nav-tabs");if(!nav)return;
    nav.setAttribute("aria-label","Emmo ke chhay sections");
    nav.innerHTML=groups.map(group=>'<button type="button" class="btn-glass nav-tab emmo-main-nav-button" data-tab="'+group.id+'"><span class="emmo-nav-icon">'+group.icon+'</span><strong>'+group.label+'</strong></button>').join("");
    nav.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>go(button.dataset.tab)));
  }
  function setHomeCards(){
    const home=$("homeTab");if(!home)return;
    home.classList.add("emmo-group-home");
    const feature=home.querySelector(".home-feature-grid");
    if(feature){
      feature.innerHTML=groups.map(group=>'<button type="button" class="home-feature-card" data-home-group="'+group.id+'"><span class="home-feature-icon">'+group.icon+'</span><span class="home-feature-title">'+group.label+'</span><span class="home-feature-desc">'+group.hint+'</span><span class="home-feature-cta">Kholo →</span></button>').join("");
      feature.querySelectorAll("[data-home-group]").forEach(button=>button.addEventListener("click",()=>go(button.dataset.homeGroup)));
    }
    home.querySelector(".vip-control-center")?.remove();
    home.querySelector(".home-stat-grid")?.remove();
    home.querySelectorAll(".home-dashboard > .home-section-heading").forEach((node,index)=>{if(index>0)node.remove();});
  }
  function addBacks(){
    for(const [panelId,target,label] of childBacks){
      const panel=$(panelId);if(!panel||panel.querySelector(":scope > .emmo-back-row"))continue;
      const row=document.createElement("div");row.className="emmo-back-row";
      const button=document.createElement("button");button.type="button";button.className=target==="homeTab"?"emmo-back-home":"emmo-back-group";button.textContent=label;
      button.addEventListener("click",()=>go(target));row.appendChild(button);panel.insertBefore(row,panel.firstChild);
    }
  }
  function simplifySidebar(){
    document.querySelector(".sidebar-love-note")?.remove();
    document.querySelector(".sidebar-dua-card")?.remove();
    document.querySelector(".sidebar-date-card")?.remove();
    const header=document.querySelector(".top-controls .btn-glass[onclick*='loveNotesTab']");
    if(header){header.textContent="💌 Ahmad ka Khat";header.setAttribute("onclick","goToStudioTab('memoriesTab')");}
  }
  function init(){
    style();buildGamesArtPanel();setMainNavigation();setHomeCards();addBacks();simplifySidebar();
    const observer=new MutationObserver(()=>addBacks());
    const main=document.querySelector(".workspace-main");if(main)observer.observe(main,{childList:true,subtree:false});
    window.EMMO_GROUP_NAV={count:groups.length,groups:groups.map(g=>g.label)};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
