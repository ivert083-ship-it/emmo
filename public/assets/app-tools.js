/* EMMO VIP app tools: install prompt, online state, storage health and local settings backup. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const MAX_BACKUP_BYTES=2*1024*1024;
let installPrompt=null;
const allowedKey=k=>typeof k==="string"&&k.startsWith("emmo_");
function announce(message){const node=$("emmoToolsStatus");if(node)node.textContent=message;const toast=$("toast");if(toast){toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2600);}}
function updateNetwork(){const online=navigator.onLine,pill=document.querySelector(".vip-live-pill"),label=$("emmoNetworkLabel");if(pill)pill.classList.toggle("is-online",online),pill.classList.toggle("is-offline",!online);if(label)label.textContent=online?"Online":"Offline · Local tools ready";}
window.exportEmmoBackup=function(){try{const payload={format:"emmo-local-settings",version:1,createdAt:new Date().toISOString(),entries:Object.keys(localStorage).filter(allowedKey).sort().map(key=>[key,localStorage.getItem(key)])};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="emmo-settings-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);announce("Settings backup download start ho gaya.");}catch(error){console.error(error);announce("Backup create nahi hua. Browser storage permission check karo.");}};
window.importEmmoBackup=async function(event){const file=event?.target?.files?.[0];if(!file)return;try{if(file.size>MAX_BACKUP_BYTES)throw new Error("Backup file 2 MB se bari hai.");const parsed=JSON.parse(await file.text());if(parsed?.format!=="emmo-local-settings"||parsed?.version!==1||!Array.isArray(parsed.entries)||parsed.entries.length>500)throw new Error("Ye valid EMMO settings backup nahi hai.");const safe=parsed.entries.filter(row=>Array.isArray(row)&&row.length===2&&allowedKey(row[0])&&(typeof row[1]==="string"||row[1]===null));if(!safe.length)throw new Error("Backup mein restore karne layak EMMO settings nahi milin.");if(!window.confirm("Current EMMO settings replace karke "+safe.length+" backup entries restore karni hain?"))return;for(const key of Object.keys(localStorage))if(allowedKey(key))localStorage.removeItem(key);for(const [key,value] of safe){if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}announce("Backup restore ho gaya. App reload ho rahi hai…");setTimeout(()=>location.reload(),700);}catch(error){console.error(error);announce(error.message||"Backup restore nahi ho saka.");}finally{if(event.target)event.target.value="";}};
window.checkEmmoStorage=async function(){try{let estimate=null,persistent=false;if(navigator.storage?.estimate)estimate=await navigator.storage.estimate();if(navigator.storage?.persisted)persistent=await navigator.storage.persisted();const used=estimate?.usage??0,quota=estimate?.quota??0,mb=n=>(n/1048576).toFixed(1);announce("Storage: "+mb(used)+" MB used"+(quota?" / "+mb(quota):"")+". Persistent: "+(persistent?"granted":"browser-managed")+".");}catch(error){announce("Storage estimate is browser mein available nahi.");}};
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;const button=$("emmoInstallButton");if(button)button.hidden=false;});
window.addEventListener("appinstalled",()=>{installPrompt=null;const button=$("emmoInstallButton");if(button)button.hidden=true;announce("EMMO successfully install ho gaya!");});
document.addEventListener("click",async event=>{const button=event.target.closest("#emmoInstallButton");if(!button)return;if(!installPrompt){announce("Browser menu se Add to Home Screen / Install App choose karo.");return;}installPrompt.prompt();const result=await installPrompt.userChoice;if(result?.outcome==="accepted")announce("Install request accept ho gayi.");installPrompt=null;button.hidden=true;});
window.addEventListener("online",updateNetwork);window.addEventListener("offline",updateNetwork);
document.addEventListener("DOMContentLoaded",()=>{updateNetwork();if(navigator.storage?.persist){navigator.storage.persist().then(granted=>{if(granted)console.info("EMMO persistent storage granted.");}).catch(()=>{});}});
/* ---- Guriya HD Beauty Studio v3 launcher (procedural, offline) ---- */
let hdOverlay=null;
function openHdStudio(){
  if(hdOverlay)return;
  hdOverlay=document.createElement("div");
  hdOverlay.id="emmoHdStudioOverlay";
  hdOverlay.style.cssText="position:fixed;inset:0;z-index:99998;background:#1c0d10;display:flex;flex-direction:column";
  const bar=document.createElement("div");
  bar.style.cssText="display:flex;align-items:center;gap:10px;padding:8px 12px;background:#2a1216;color:#f2ece2";
  const label=document.createElement("strong");
  label.textContent="Guriya HD Beauty Studio";
  label.style.cssText="flex:1;font-size:.9rem";
  const closeBtn=document.createElement("button");
  closeBtn.type="button";
  closeBtn.textContent="Close";
  closeBtn.style.cssText="border:1px solid #5a2a32;background:#3a1a20;color:#f2ece2;border-radius:999px;padding:7px 14px;font-weight:600;cursor:pointer;font-size:.8rem";
  closeBtn.addEventListener("click",closeHdStudio);
  bar.appendChild(label);bar.appendChild(closeBtn);
  const frame=document.createElement("iframe");
  frame.src="/guriya-hd-studio.html";
  frame.title="Guriya HD Beauty Studio";
  frame.style.cssText="flex:1;width:100%;border:none;background:#fff";
  frame.allow="fullscreen";
  hdOverlay.appendChild(bar);hdOverlay.appendChild(frame);
  document.body.appendChild(hdOverlay);
  document.body.style.overflow="hidden";
}
function closeHdStudio(){
  if(!hdOverlay)return;
  hdOverlay.remove();hdOverlay=null;
  document.body.style.overflow="";
}
window.addEventListener("message",event=>{if(event&&event.data&&event.data.type==="emmo-hd-studio-close")closeHdStudio();});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeHdStudio();});
function initHdStudioLauncher(){
  const dollTab=document.getElementById("dollTab");
  if(!dollTab||document.getElementById("emmoHdStudioLauncher"))return;
  const card=document.createElement("div");
  card.id="emmoHdStudioLauncher";
  card.style.cssText="margin:14px 0;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#fdf0f2,#f6e6da);border:1px solid #e8d5d8;box-shadow:0 6px 18px rgba(179,18,46,.10);display:flex;align-items:center;gap:12px;flex-wrap:wrap";
  const text=document.createElement("div");
  text.style.cssText="flex:1;min-width:200px";
  const strong=document.createElement("strong");
  strong.style.cssText="font-size:.95rem;color:#b3122e";
  strong.textContent="HD Beauty Studio";
  const br=document.createElement("br");
  const small=document.createElement("small");
  small.style.cssText="color:#8a6a72";
  small.textContent="Full makeup kit, 22 HD Pakistani suits, jewellery, hijab aur photoshoot — sab offline, isi device par.";
  text.appendChild(strong);text.appendChild(br);text.appendChild(small);
  const openBtn=document.createElement("button");
  openBtn.type="button";
  openBtn.textContent="Studio kholo";
  openBtn.style.cssText="border:none;border-radius:999px;padding:10px 18px;font-weight:700;color:#fff;background:linear-gradient(135deg,#b3122e,#d9a53c);cursor:pointer;font-size:.85rem";
  openBtn.addEventListener("click",openHdStudio);
  card.appendChild(text);card.appendChild(openBtn);
  const hero=dollTab.querySelector(".guriya-couture-hero");
  if(hero&&hero.parentNode===dollTab)hero.parentNode.insertBefore(card,hero.nextSibling);
  else dollTab.insertBefore(card,dollTab.firstChild);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initHdStudioLauncher);else initHdStudioLauncher();
})();