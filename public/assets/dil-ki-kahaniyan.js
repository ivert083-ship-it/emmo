/* EMMO: Dil Ki Kahaniyan — Jild 1. Faithful text extracted from the user's supplied 21-page PDF. */
(() => {
  "use strict";
  const compressed = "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";
  async function unpack() {
    const bytes = Uint8Array.from(atob(compressed), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
    return await new Response(stream).text();
  }
  const titles = [
    ["Ammi Ka Aakhri Voice Note","Family & Ammi","3"],
    ["Platform Number Teen","Mohabbat & Safar","6"],
    ["Bhai Ka Purana Cycle","Bhai & Qurbani","8"],
    ["Abbu Ke Phate Joote","Walidain & Qurbani","10"],
    ["Dadi Aur Radio","Yaadein & Intezaar","12"],
    ["Saima Ki Chhuttiyan","Maa & Bachay","14"],
    ["Kursi Number Saat","Ustad & Shagird","16"],
    ["Aakhri Patang","Dosti & Bharosa","18"],
    ["Nikah Ka Jora","Ammi & Rukhsati","20"]
  ];
  const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function init(text) {
    const tab = document.getElementById("storiesTab");
    if (!tab || document.getElementById("dilJild1")) return;

    const style = document.createElement("style");
    style.textContent = `
      .dil-book-shelf{margin:22px 0 30px;padding:clamp(14px,2.5vw,26px);border:1px solid rgba(225,177,112,.24);border-radius:24px;background:linear-gradient(145deg,rgba(38,26,48,.96),rgba(20,31,49,.97));box-shadow:0 18px 55px rgba(0,0,0,.18);color:#fff}
      .dil-book-hero{display:grid;grid-template-columns:150px 1fr;gap:22px;align-items:center}
      .dil-book-cover{min-height:190px;padding:16px 12px;border-radius:15px;background:linear-gradient(145deg,#3d1e36,#9c5269 55%,#e0a66b);box-shadow:0 12px 28px #0005;display:flex;flex-direction:column;justify-content:space-between;text-align:center;border:1px solid #f4d5b477}
      .dil-book-cover span,.dil-book-cover small{font-size:.58rem;letter-spacing:.13em;font-weight:800}.dil-book-cover b{font-family:Georgia,serif;font-size:1.25rem;line-height:1.1}.dil-book-cover i{font-size:1.8rem;font-style:normal}
      .dil-book-kicker{color:#e8bc86;font-size:.7rem;font-weight:800;letter-spacing:.14em}.dil-book-intro h2{font-size:clamp(1.25rem,3vw,2rem);margin:8px 0}.dil-book-intro p{color:#e6dce5;line-height:1.75;margin:0;max-width:760px}
      .dil-book-pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.dil-book-pills span{border:1px solid #ffffff2c;border-radius:99px;padding:5px 10px;font-size:.72rem;color:#f4d7b5}
      .dil-book-tools{display:flex;align-items:center;gap:12px;margin:22px 0 14px}.dil-book-tools label{font-weight:700;font-size:.9rem}.dil-book-tools input{flex:1;min-width:0;padding:12px 14px;border-radius:12px;border:1px solid #ffffff30;background:#ffffff12;color:inherit;font:inherit}
      .dil-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.dil-story-card{display:flex;align-items:center;gap:12px;text-align:left;padding:14px;border:1px solid #ffffff20;border-radius:15px;background:#ffffff0b;color:inherit;cursor:pointer;min-width:0;transition:transform .18s,border-color .18s,background .18s}.dil-story-card:hover{transform:translateY(-2px);border-color:#e6b77b99;background:#ffffff15}
      .dil-story-number{flex:0 0 38px;height:38px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(145deg,#d99b68,#a94f69);font-weight:900;color:#25182b}.dil-story-card-copy{display:grid;gap:4px;min-width:0}.dil-story-card-copy small{font-size:.67rem;color:#e8bc86}.dil-story-card-copy strong{font-size:.88rem;line-height:1.35}.dil-story-card-copy em{font-style:normal;color:#d5c7d4;font-size:.72rem}.dil-story-card-copy em b{color:#f2c58d}
      .dil-story-reader{margin-top:18px;padding:clamp(15px,3vw,28px);border-radius:18px;background:#fff;color:#302638;box-shadow:0 12px 36px #0002;scroll-margin-top:18px}.dil-reader-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;border-bottom:1px solid #eee5eb;padding-bottom:14px}.dil-reader-top span{font-size:.75rem;color:#a45e75;font-weight:800}.dil-reader-top h3{font-family:Georgia,serif;font-size:clamp(1.25rem,3vw,1.8rem);margin:5px 0}.dil-reader-actions,.dil-reader-bottom{display:flex;gap:8px;flex-wrap:wrap}.dil-reader-actions button,.dil-reader-bottom button{border:1px solid #e7dbe3;border-radius:10px;background:#fff;padding:9px 12px;color:#493747;cursor:pointer;font:inherit;font-size:.82rem}
      .dil-reader-content{max-width:850px;margin:18px auto;font-family:Georgia,serif;font-size:1.04rem;line-height:1.95}.dil-reader-content section{margin:0 0 18px}.dil-reader-content h4{font-family:inherit;color:#a45e75;font-size:1.05rem;margin:0 0 7px}.dil-reader-content p{margin:0;white-space:pre-wrap}.dil-reader-bottom{justify-content:space-between;align-items:center;border-top:1px solid #eee5eb;padding-top:14px}.dil-reader-bottom span{font-size:.8rem;color:#796c77}.dil-book-note,.dil-empty{color:#d9cbd8;font-size:.8rem;margin:14px 2px 0}
      @media(max-width:760px){.dil-book-hero{grid-template-columns:100px 1fr;gap:14px}.dil-book-cover{min-height:145px;padding:11px 7px}.dil-book-cover b{font-size:1rem}.dil-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dil-reader-top{flex-direction:column}.dil-reader-content{font-size:1rem;line-height:1.85}}
      @media(max-width:480px){.dil-book-hero{grid-template-columns:1fr}.dil-book-cover{width:118px;min-height:150px}.dil-book-tools{align-items:stretch;flex-direction:column}.dil-story-grid{grid-template-columns:1fr}.dil-story-card{padding:12px}.dil-reader-actions button{padding:8px 10px}}
    `;
    document.head.appendChild(style);
    const section = document.createElement("section");
    section.id = "dilJild1";
    section.className = "dil-book-shelf";
    section.innerHTML = `
      <div class="dil-book-hero">
        <div class="dil-book-cover" aria-hidden="true"><span>EMMO READS</span><b>DIL KI<br>KAHANIYAN</b><small>JILD 1 · 9 KAHANIYAN</small><i>♡</i></div>
        <div class="dil-book-intro"><span class="dil-book-kicker">FEATURED BOOK · ROMAN URDU</span>
          <h2>📚 Dil Ki Kahaniyan — Jild 1</h2>
          <p>9 mukammal emotional kahaniyan — family, mohabbat, dosti, qurbani aur zindagi ke yaadgar lamhe. Har kahani ko alag se khol kar parhein.</p>
          <div class="dil-book-pills"><span>9 Stories</span><span>21-page source</span><span>Mobile friendly</span></div>
        </div>
      </div>
      <div class="dil-book-tools"><label for="dilStorySearch">Kahani dhoondein</label><input id="dilStorySearch" type="search" placeholder="Naam ya topic likhein…"></div>
      <div class="dil-story-grid" id="dilStoryGrid"></div>
      <article class="dil-story-reader" id="dilStoryReader" hidden>
        <div class="dil-reader-top"><div><span id="dilReaderCategory"></span><h3 id="dilReaderTitle"></h3></div>
          <div class="dil-reader-actions"><button type="button" id="dilCopyStory">📋 Copy</button><button type="button" id="dilCloseStory">✕ Band</button></div>
        </div>
        <div class="dil-reader-content" id="dilReaderContent"></div>
        <div class="dil-reader-bottom"><button type="button" id="dilPrevStory">← Pichli</button><span id="dilStoryPosition"></span><button type="button" id="dilNextStory">Agli →</button></div>
      </article>
      <p class="dil-book-note">Is shelf mein tumhari upload ki hui Jild 1 ki kahaniyan hain. Neeche EMMO ki existing generated story library bhi available rahegi.</p>`;
    const stats = tab.querySelector(".story-library-stats");
    tab.insertBefore(section, stats || tab.children[1] || null);
    const chunks = text.split(/\n(?=## \d+\. )/).map(s=>s.trim()).filter(Boolean);
    const stories = chunks.map((chunk, i) => {
      const first = chunk.match(/^## (\d+)\. ([^\n]+)/);
      const title = first ? first[2].trim() : titles[i][0];
      const body = first ? chunk.slice(first[0].length).trim() : chunk;
      return { title, body, meta: titles[i] };
    });
    const grid = section.querySelector("#dilStoryGrid");
    const search = section.querySelector("#dilStorySearch");
    const reader = section.querySelector("#dilStoryReader");
    let active = 0;
    function renderCards() {
      const q = search.value.trim().toLowerCase();
      grid.innerHTML = "";
      stories.forEach((story, i) => {
        if (q && !(story.title+" "+story.meta[1]+" "+story.body).toLowerCase().includes(q)) return;
        const card = document.createElement("button");
        card.type = "button"; card.className = "dil-story-card";
        card.innerHTML = `<span class="dil-story-number">0${i+1}</span><span class="dil-story-card-copy"><small>${esc(story.meta[1])}</small><strong>${esc(story.title)}</strong><em>Read story <b>→</b></em></span>`;
        card.addEventListener("click", () => openStory(i));
        grid.appendChild(card);
      });
      if (!grid.children.length) grid.innerHTML = '<p class="dil-empty">Is naam se koi kahani nahi mili.</p>';
    }
    function openStory(index) {
      active = (index + stories.length) % stories.length;
      const story = stories[active];
      section.querySelector("#dilReaderTitle").textContent = story.title;
      section.querySelector("#dilReaderCategory").textContent = story.meta[1] + " · Jild 1";
      section.querySelector("#dilStoryPosition").textContent = (active+1)+" / "+stories.length;
      const content = section.querySelector("#dilReaderContent");
      content.replaceChildren();
      const parts = story.body.split(/\n(?=### )/).map(x=>x.trim()).filter(Boolean);
      parts.forEach(part => {
        const m = part.match(/^### ([^\n]+)\n?/);
        const block = document.createElement("section");
        if (m) { const h = document.createElement("h4"); h.textContent = m[1]; block.appendChild(h); }
        const p = document.createElement("p"); p.textContent = m ? part.slice(m[0].length).trim() : part;
        block.appendChild(p); content.appendChild(block);
      });
      reader.hidden = false;
      reader.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
    }
    section.querySelector("#dilCloseStory").addEventListener("click",()=>{reader.hidden=true;});
    section.querySelector("#dilPrevStory").addEventListener("click",()=>openStory(active-1));
    section.querySelector("#dilNextStory").addEventListener("click",()=>openStory(active+1));
    section.querySelector("#dilCopyStory").addEventListener("click",async()=>{
      const story=stories[active];
      try { await navigator.clipboard.writeText(story.title+"\n\n"+story.body); section.querySelector("#dilCopyStory").textContent="Copied ✓"; }
      catch { section.querySelector("#dilCopyStory").textContent="Copy unavailable"; }
    });
    search.addEventListener("input",renderCards);
    renderCards();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",()=>unpack().then(init).catch(console.error),{once:true});
  else unpack().then(init).catch(console.error);
})();