/* EMMO daily card — offline greeting/fact, opt-in weather, sourced dua. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const WEATHER_KEY = "emmo_daily_weather_v1";
  const FACTS = [
    {emoji:"🪐",text:"Venus par aik din taqreeban 243 Earth days ka hota hai — us ka aik saal 225 days ka. Yani wahan din saal se lamba hai!",source:"NASA Space Place",url:"https://spaceplace.nasa.gov/all-about-venus/en/"},
    {emoji:"🐙",text:"Octopus ke teen dil hotay hain. Do gills tak khoon pump karte hain aur teesra baqi jism tak.",source:"NOAA",url:"https://www.noaa.gov/stories/love-is-in-air-and-sea-5-facts-about-affections-of-marine-creatures"},
    {emoji:"🦋",text:"Titli apne paon se taste kar sakti hai. Is se usey phool pehchanne mein madad milti hai.",source:"San Diego Zoo Safari Park",url:"https://sdzsafaripark.org/animals/butterfly"}
  ];
  const WEATHER_LABELS = {
    0:"Saaf aasman",1:"Halka badal",2:"Kuch badal",3:"Badal chhaye hue",
    45:"Dhund",48:"Dhund",51:"Halki phuhaar",53:"Phuhaar",55:"Tez phuhaar",
    61:"Halki barish",63:"Barish",65:"Tez barish",71:"Halki baraf",73:"Baraf",75:"Tez baraf",
    80:"Barish ke chhente",81:"Barish",82:"Tez barish",95:"Garaj chamak",96:"Olay ke saath garaj",99:"Tez olay aur garaj"
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const dateKey = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Karachi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const hour = () => Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Karachi",hour:"2-digit",hourCycle:"h23"}).format(new Date()));
  const greeting = () => {
    const h=hour();
    if(h<11)return "Subah bakhair! 🌷";
    if(h<17)return "Assalam o Alaikum! 💗";
    if(h<20)return "Shaam bakhair! 🌅";
    return "Raat achhi guzray! 🌙";
  };
  const fact = () => FACTS[Math.abs(Number(dateKey().replace(/-/g,"")))%FACTS.length];
  const toast = message => {const node=$("toast");if(node){node.textContent=message;node.classList.add("show");setTimeout(()=>node.classList.remove("show"),2600);}};
  function addStyle(){
    if($("emmo-daily-card-css"))return;
    const style=document.createElement("style");style.id="emmo-daily-card-css";style.textContent=
      ".emmo-daily-card{margin:14px 0 18px;padding:15px;border:1px solid var(--border);border-radius:18px;background:var(--surface-elevated);color:var(--text-main)}"+
      ".emmo-daily-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.emmo-daily-top h2{margin:0;font-size:1.13rem}.emmo-daily-top small{color:var(--text-muted);font-size:.72rem}"+
      ".emmo-daily-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.emmo-daily-button{border:1px solid var(--border);border-radius:12px;padding:10px 13px;background:var(--surface);color:var(--text-main);font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}.emmo-daily-button.primary{background:var(--accent);color:#fff;border-color:var(--accent)}"+
      ".emmo-daily-fact{display:flex;align-items:flex-start;gap:11px;padding:11px;border:1px solid var(--border);border-radius:13px;background:var(--surface)}.emmo-daily-fact-icon{font-size:1.8rem}.emmo-daily-fact p{margin:0;line-height:1.5;font-size:.85rem}.emmo-daily-sub{font-size:.74rem;color:var(--text-muted);margin-top:6px}"+
      ".emmo-daily-view{margin-top:12px;padding-top:12px;border-top:1px solid var(--border)}.emmo-daily-form{display:flex;gap:8px;flex-wrap:wrap}.emmo-daily-form input{min-width:0;flex:1;padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-main);font:inherit}.emmo-daily-weather{padding:12px;border:1px solid var(--border);border-radius:13px;background:var(--surface);margin-top:10px}.emmo-daily-weather strong{font-size:1.2rem}.emmo-daily-weather p{margin:4px 0}.emmo-weather-credit{display:inline-block;font-size:.69rem;color:var(--text-muted);margin-top:8px}.emmo-daily-weather-status{font-size:.8rem;color:var(--text-muted);margin:8px 0}"+
      "@media(max-width:480px){.emmo-daily-actions{display:grid;grid-template-columns:1fr 1fr}.emmo-daily-button{min-height:43px}}";
    document.head.appendChild(style);
  }
  function readWeather(){try{return JSON.parse(localStorage.getItem(WEATHER_KEY)||"null");}catch(_){return null;}}
  function saveWeather(value){try{localStorage.setItem(WEATHER_KEY,JSON.stringify(value));return true;}catch(_){return false;}}
  function render(){
    const home=$("homeTab");if(!home)return;
    let root=$("emmoDailyCard");
    if(!root){root=document.createElement("section");root.id="emmoDailyCard";root.className="emmo-daily-card";const hero=home.querySelector(".home-hero");if(hero)hero.insertAdjacentElement("afterend",root);else home.prepend(root);}
    const f=fact();
    root.innerHTML='<div class="emmo-daily-top"><h2>'+greeting()+'</h2><small>'+esc(dateKey())+'</small></div>'+
      '<p class="emmo-daily-sub">Aaj ka chhota sa pyara card — jab dil kare, ek cheez kholo.</p>'+
      '<div class="emmo-daily-fact"><span class="emmo-daily-fact-icon">'+f.emoji+'</span><div><strong>Aaj ka fun fact</strong><p>'+esc(f.text)+'</p><small class="emmo-daily-sub">'+esc(f.source)+' se tasdeeq shuda</small></div></div>'+
      '<div class="emmo-daily-actions"><button type="button" class="emmo-daily-button primary" id="emmoDailyDua">🤲 Aaj ki Dua</button><button type="button" class="emmo-daily-button" id="emmoDailyWeather">🌤️ Weather dekho</button></div>'+
      '<div id="emmoDailyView" class="emmo-daily-view" hidden></div>';
    $("emmoDailyDua").addEventListener("click",()=>{
      const view=$("emmoDailyView");view.hidden=false;view.innerHTML='<p class="emmo-daily-weather-status">Trusted Quran aur Hadith sources se aaj ki dua la rahe hain…</p>';
      if(window.EMMO_DEEN?.open){window.EMMO_DEEN.open("daily").catch?.(()=>{});}
      else {view.textContent="Deen section abhi load nahi hua. Thori dair baad dobara kholo.";}
    });
    $("emmoDailyWeather").addEventListener("click",openWeather);
  }
  function openWeather(){
    const view=$("emmoDailyView");if(!view)return;view.hidden=false;
    view.innerHTML='<div class="emmo-daily-top"><strong>🌤️ Apne shehar ka weather</strong><button type="button" class="emmo-daily-button" id="emmoWeatherBack">← Back</button></div>'+
      '<p class="emmo-daily-sub">Shehar likho, ya phone ki location sirf is waqt ka weather dekhne ke liye allow karo.</p>'+
      '<form class="emmo-daily-form" id="emmoWeatherForm"><input id="emmoWeatherCity" maxlength="70" placeholder="Shehar — jaise Multan" autocomplete="address-level2" required><button class="emmo-daily-button primary" type="submit">Weather dekho</button></form>'+
      '<button class="emmo-daily-button" type="button" id="emmoWeatherLocation">Phone location use karo</button>'+
      '<div id="emmoWeatherResult"></div>';
    $("emmoWeatherBack").addEventListener("click",()=>{view.hidden=true;});
    $("emmoWeatherForm").addEventListener("submit",event=>{event.preventDefault();loadCityWeather($("emmoWeatherCity").value.trim());});
    $("emmoWeatherLocation").addEventListener("click",()=>{
      if(!navigator.geolocation){showWeatherError("Is phone mein location option nahi. Shehar ka naam likho.");return;}
      showWeatherStatus("Phone ki permission ka intezar hai…");
      navigator.geolocation.getCurrentPosition(
        position=>loadWeather(position.coords.latitude,position.coords.longitude,"Tumhari location"),
        error=>showWeatherError(error.code===1?"Location permission nahi mili. Shehar ka naam likh sakti ho.":"Location abhi nahi mili. Shehar ka naam likh sakti ho."),
        {enableHighAccuracy:false,timeout:10000,maximumAge:600000}
      );
    });
    const cached=readWeather();
    if(cached)renderWeather(cached,true);
  }
  function showWeatherStatus(message){const n=$("emmoWeatherResult");if(n)n.innerHTML='<p class="emmo-daily-weather-status">'+esc(message)+'</p>';}
  function showWeatherError(message){
    const cached=readWeather();
    if(cached)renderWeather(cached,true,message);
    else showWeatherStatus(message+" Internet milne par dobara try karo.");
  }
  async function loadCityWeather(city){
    if(!city){showWeatherError("Pehle shehar ka naam likho.");return;}
    showWeatherStatus("Shehar dhoondh rahe hain…");
    try{
      const geocode=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(city)+"&count=1&language=en&format=json",{headers:{Accept:"application/json"},cache:"no-store"});
      if(!geocode.ok)throw new Error("Shehar abhi nahi mila.");
      const data=await geocode.json(),place=data.results?.[0];
      if(!place)throw new Error("Shehar nahi mila. Naam dobara check karo.");
      await loadWeather(place.latitude,place.longitude,[place.name,place.admin1,place.country].filter(Boolean).join(", "));
    }catch(error){showWeatherError(error.message||"Weather abhi load nahi hua.");}
  }
  async function loadWeather(latitude,longitude,label){
    showWeatherStatus("Weather la rahe hain…");
    try{
      const url="https://api.open-meteo.com/v1/forecast?latitude="+encodeURIComponent(latitude)+"&longitude="+encodeURIComponent(longitude)+"&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day&timezone=auto";
      const response=await fetch(url,{headers:{Accept:"application/json"},cache:"no-store"});
      if(!response.ok)throw new Error("Weather source abhi jawab nahi de raha.");
      const json=await response.json(),current=json.current;
      if(!current||!Number.isFinite(Number(current.temperature_2m)))throw new Error("Weather data poora nahi mila.");
      const value={label,temperature:Math.round(Number(current.temperature_2m)),feelsLike:Math.round(Number(current.apparent_temperature)),humidity:Number(current.relative_humidity_2m),code:Number(current.weather_code),time:current.time||new Date().toISOString(),savedAt:Date.now()};
      saveWeather(value);renderWeather(value,false);
    }catch(error){showWeatherError(error.message||"Weather abhi nahi mila.");}
  }
  function renderWeather(value,offline,message){
    const root=$("emmoWeatherResult");if(!root)return;
    const label=WEATHER_LABELS[value.code]||"Mausam ki taza update";
    root.innerHTML='<div class="emmo-daily-weather"><small>'+esc(value.label)+(offline?' · Saved':'')+'</small><p><strong>'+esc(value.temperature)+'°C</strong> · '+esc(label)+'</p><p>Mehsoos: '+esc(value.feelsLike)+'°C · Humidity: '+esc(value.humidity)+'%</p><small>'+esc(value.time||"")+'</small><br><a class="emmo-weather-credit" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Weather data by Open-Meteo.com</a>'+(offline?'<p class="emmo-daily-sub">Internet nahi mila. Yeh aakhri saved update hai.</p>':"")+(message?'<p class="emmo-daily-sub">'+esc(message)+'</p>':"")+'</div>';
  }
  function init(){if(!$("homeTab"))return;addStyle();render();window.EMMO_DAILY_CARD={refresh:render,version:1};}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
