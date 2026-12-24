/* EMMO Games and Art: original, offline-first puzzles, recipes, designs and gentle pet play. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let panel = null, hubHTML = "", jigsawData = "", jigsawOrder = [], jigsawSelected = -1;
  let tubes = [], selectedTube = -1, wordGrid = [], wordFound = [], wordSequence = [], sudoku = [], sudokuSelected = -1;
  let recipeIndex = 0, recipeStep = 0, recipeTimer = null, recipeSeconds = 0;
  const PET_KEY = "emmo_virtual_pet_v1";
  const PET_DEFAULT = {name:"Mithi",food:0,plays:0,brushes:0,lastAction:"Tumhare saath waqt guzarne ke liye ready! 💗"};
  const recipes = [
    {name:"Fruit Chaat",icon:"🍎",time:"10 min",ingredients:["Seb, kela aur mausami phal","Thora lemon juice","Chaat masala — halka sa"],steps:[["🍎","Phal dho kar chhote tukray karo."],["🍌","Kela aur baqi phal bowl mein dalo."],["🍋","Lemon aur halka chaat masala milao."],["🥣","Aaram se mix karo aur fresh serve karo."]]},
    {name:"Veg Sandwich",icon:"🥪",time:"12 min",ingredients:["Bread ke 2 slices","Kheera aur tomato","Butter ya spread","Cheese optional"],steps:[["🥒","Sabziyan dho kar patlay slices mein kaato. Knife ke liye baray ki madad lo."],["🍞","Bread par halka spread lagao."],["🥬","Kheera, tomato aur cheese layer karo."],["🥪","Doosra slice rakho, halka press karo aur serve karo."]]},
    {name:"Banana Smoothie",icon:"🍌",time:"5 min",ingredients:["1 kela","1 cup doodh ya plant milk","2 ice cubes","Thora honey optional"],steps:[["🍌","Kela chheel kar tukray karo."],["🥛","Doodh aur kela blender jar mein dalo. Blender baray ki madad se chalao."],["🧊","Ice add karo aur smooth hone tak blend karo."],["🥤","Glass mein dalo aur fresh piyo."]]},
    {name:"Dahi Chaat",icon:"🥣",time:"10 min",ingredients:["1 cup plain dahi","Ublay aloo ke cubes","Boondi ya chana","Imli chutney optional"],steps:[["🥔","Pehle se ubalay aloo ke chhote cubes banao."],["🥣","Dahi ko bowl mein smooth phaint lo."],["🫘","Aloo aur chana/boondi add karo."],["🌿","Halka masala aur chutney dalo. Thanda serve karo."]]}
  ];
  const wordTargets = ["FLOWER","MOON","STAR","BOOK"];
  const solvedSudoku = [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
  const puzzleSudoku = [[1,0,3,0],[0,4,0,2],[2,0,4,0],[0,3,0,1]];
  const esc = value => String(value ?? "").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const toast = message => { const n=$("toast"); if(n){n.textContent=message;n.classList.add("show");setTimeout(()=>n.classList.remove("show"),2500);} };
  const random = max => Math.floor(Math.random()*max);
  const shuffle = array => { const out=array.slice(); for(let i=out.length-1;i>0;i--){const j=random(i+1);[out[i],out[j]]=[out[j],out[i]];}return out; };
  function addStyle(){
    if($("emmo-games-art-css"))return;
    const s=document.createElement("style");s.id="emmo-games-art-css";s.textContent=
      ".emmo-art-view{margin:12px 0}.emmo-art-view h3{margin:14px 0 8px}.emmo-art-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.emmo-art-button{border:1px solid var(--border);border-radius:11px;background:var(--surface);color:var(--text-main);padding:10px 13px;font:inherit;font-size:.82rem;cursor:pointer}.emmo-art-button:disabled{opacity:.45;cursor:not-allowed}.emmo-art-note{padding:11px;border:1px solid var(--border);border-radius:12px;background:var(--surface);color:var(--text-muted);font-size:.8rem;line-height:1.5;margin:10px 0}.emmo-art-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.emmo-art-card{min-width:0;min-height:100px;padding:12px;border:1px solid var(--border);border-radius:14px;background:var(--surface-elevated);color:var(--text-main);display:grid;justify-items:center;align-content:center;gap:7px;text-align:center;cursor:pointer}.emmo-art-card span{font-size:2rem}.emmo-art-card strong{font-size:.88rem}.emmo-art-card small{font-size:.72rem;color:var(--text-muted)}.emmo-art-stage{padding:12px;border:1px solid var(--border);border-radius:14px;background:var(--surface-elevated);margin:12px 0}.emmo-puzzle-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;width:min(100%,360px);margin:12px auto}.emmo-puzzle-piece{aspect-ratio:1;border:2px solid var(--surface-elevated);border-radius:5px;background-repeat:no-repeat;background-size:300% 300%;cursor:pointer}.emmo-puzzle-piece.selected{outline:3px solid var(--accent);outline-offset:-3px}.emmo-tube-row{display:flex;align-items:flex-end;justify-content:center;gap:8px;flex-wrap:wrap;margin:18px 0}.emmo-tube{width:54px;height:145px;border:2px solid var(--border);border-top:0;border-radius:0 0 17px 17px;background:var(--surface);display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;gap:3px;padding:5px 4px;cursor:pointer}.emmo-tube.selected{outline:3px solid var(--accent)}.emmo-ball{width:37px;height:37px;border-radius:50%;box-shadow:inset -4px -5px 9px #0002,inset 3px 3px 7px #fff8}.emmo-word-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;max-width:390px;margin:12px auto}.emmo-word-cell{aspect-ratio:1;border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--text-main);font-weight:800;font-size:1rem}.emmo-word-cell.selected{background:var(--accent);color:#fff}.emmo-word-cell.found{background:#16a34a;color:#fff}.emmo-sudoku{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;max-width:300px;margin:12px auto;background:var(--text-muted);border:2px solid var(--text-muted)}.emmo-sudoku-cell{aspect-ratio:1;border:0;background:var(--surface);color:var(--text-main);font-size:1.35rem;font-weight:800}.emmo-sudoku-cell.fixed{background:var(--surface-elevated)}.emmo-sudoku-cell.selected{outline:3px solid var(--accent);outline-offset:-3px}.emmo-sudoku-cell:nth-child(2),.emmo-sudoku-cell:nth-child(10){border-right:3px solid var(--text-muted)}.emmo-sudoku-cell:nth-child(n+5):nth-child(-n+8){border-bottom:3px solid var(--text-muted)}.emmo-number-pad{display:flex;justify-content:center;gap:7px;flex-wrap:wrap}.emmo-number-pad button{min-width:45px}.emmo-bubble-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.emmo-bubble{aspect-ratio:1;border:0;border-radius:50%;background:radial-gradient(circle at 30% 25%,#fff, #f9a8d4 35%,#8b5cf6);box-shadow:inset -5px -7px 12px #312e8133,0 5px 12px #0002;font-size:1.5rem}.emmo-pet{font-size:5rem;text-align:center;padding:12px}.emmo-design-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.emmo-design-card{padding:10px;text-align:center;border:1px solid var(--border);border-radius:14px;background:var(--surface)}.emmo-design-card svg{width:100%;max-height:180px}.emmo-recipe-steps{display:flex;align-items:center;justify-content:space-between;gap:8px}.emmo-recipe-picture{font-size:4rem;text-align:center;padding:20px}.emmo-recipe-timer{font-size:1.4rem;font-weight:800;font-variant-numeric:tabular-nums;text-align:center;margin:8px}.emmo-colour-page{width:100%;max-width:420px;margin:10px auto;display:block}.emmo-colour-page svg{width:100%;height:auto}@media(max-width:480px){.emmo-art-list,.emmo-design-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.emmo-tube{width:48px;height:128px}.emmo-ball{width:32px;height:32px}.emmo-bubble-grid{gap:6px}}";
    document.head.appendChild(s);
  }
  function setView(title,body){
    if(!panel)return;
    panel.innerHTML='<div class="love-hero"><span class="pill-tag">🎨 GAMES AND ART</span><h2>'+esc(title)+'</h2></div><div class="emmo-back-row"><button type="button" class="emmo-back-group" data-art-back>← Games and Art</button></div><div class="emmo-art-view">'+body+'</div>';
    panel.querySelector("[data-art-back]").addEventListener("click",showHub);
    panel.scrollIntoView({block:"start",behavior:"instant"});
  }
  function showHub(){stopRecipeTimer();if(panel)panel.innerHTML=hubHTML;}
  function card(id,icon,title,sub){return '<button type="button" class="emmo-art-card" data-art-open="'+id+'"><span>'+icon+'</span><strong>'+title+'</strong><small>'+sub+'</small></button>';}
  function renderMiniGames(){
    setView("Choti Games",'<p class="section-intro">Har game apni marzi se kholo. Koi timer ya awaaz khud se shuru nahi hoti.</p><div class="emmo-art-list">'+
      card("memory","🧠","Memory Match","Joray milao")+
      card("jigsaw","🧩","Photo Puzzle","Apni photo se puzzle")+
      card("sort","🎨","Colour Sort","Rang alag karo")+
      card("word","🔤","Word Search","Chhupay lafz dhoondo")+
      card("sudoku","🔢","Mini Sudoku","4 × 4 number puzzle")+
      card("bubble","🫧","Bubble Pop","Bubbles par tap karo")+
      card("cooking","🍳","Cooking Game","Asaan recipe steps")+
      card("pet","🐱","Pet Care","Apne pet ka khayal")+
      card("oldgames","🎮","More Games","Snake, Ball aur mazeed")+
    '</div>');
  }
  function open(target){
    if(target==="emmoMiniGames")return renderMiniGames();
    if(target==="emmoRecipes")return renderRecipes();
    if(target==="emmoColourLessons")return renderColourLessons();
    if(target==="emmoMehndi")return renderMehndi();
    if(target==="memory")return window.goToStudioTab?.("gamesTab");
    if(target==="oldgames")return window.goToStudioTab?.("gamesTab");
    if(target==="jigsaw")return renderJigsaw();
    if(target==="sort")return renderSort();
    if(target==="word")return renderWordSearch();
    if(target==="sudoku")return renderSudoku();
    if(target==="bubble")return renderBubble();
    if(target==="cooking")return renderCookingGame();
    if(target==="pet")return renderPet();
  }
  function renderJigsaw(){
    jigsawData="";jigsawSelected=-1;
    setView("Photo Puzzle",'<p>Apni phone gallery se photo chuno. Photo sirf is game ke liye isi phone par rahegi.</p><label class="emmo-art-button">📷 Photo chuno <input id="emmoJigsawFile" type="file" accept="image/*" hidden></label><div class="emmo-art-note" id="emmoJigsawStatus">Photo chunte hi 9 tukray mix ho jayenge.</div><div class="emmo-puzzle-grid" id="emmoPuzzleGrid"></div><div class="emmo-art-actions"><button class="emmo-art-button" type="button" id="emmoJigsawMix" disabled>Dobara mix karo</button></div>');
    $("emmoJigsawFile").addEventListener("change",loadJigsawPhoto);
    $("emmoJigsawMix").addEventListener("click",mixJigsaw);
  }
  async function loadJigsawPhoto(event){
    const file=event.target.files?.[0];if(!file)return;
    if(!file.type.startsWith("image/")||file.size>8*1024*1024){$("emmoJigsawStatus").textContent="8 MB se chhoti photo chuno.";return;}
    const source=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
    const image=new Image();
    image.onload=()=>{const scale=Math.min(1,900/Math.max(image.width,image.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);jigsawData=canvas.toDataURL("image/jpeg",.84);mixJigsaw();$("emmoJigsawMix").disabled=false;};
    image.onerror=()=>{$("emmoJigsawStatus").textContent="Photo khul nahi saki.";};image.src=source;
  }
  function mixJigsaw(){
    if(!jigsawData)return;
    jigsawOrder=shuffle([0,1,2,3,4,5,6,7,8]);if(jigsawOrder.every((x,i)=>x===i))[jigsawOrder[0],jigsawOrder[1]]=[jigsawOrder[1],jigsawOrder[0]];
    jigsawSelected=-1;drawJigsaw();
  }
  function drawJigsaw(){
    const grid=$("emmoPuzzleGrid");if(!grid)return;
    grid.replaceChildren();
    jigsawOrder.forEach((piece,position)=>{
      const button=document.createElement("button");button.type="button";button.className="emmo-puzzle-piece";button.setAttribute("aria-label","Puzzle piece "+(position+1));
      button.style.backgroundImage='url("'+jigsawData+'")';
      button.style.backgroundPosition=(piece%3*50)+"% "+(Math.floor(piece/3)*50)+"%";
      button.classList.toggle("selected",jigsawSelected===position);
      button.addEventListener("click",()=>{if(jigsawSelected<0){jigsawSelected=position;drawJigsaw();return;}if(jigsawSelected===position){jigsawSelected=-1;drawJigsaw();return;}[jigsawOrder[jigsawSelected],jigsawOrder[position]]=[jigsawOrder[position],jigsawOrder[jigsawSelected]];jigsawSelected=-1;drawJigsaw();if(jigsawOrder.every((x,i)=>x===i))$("emmoJigsawStatus").textContent="Puzzle mukammal! Tum ne kar liya! 🎉";});
      grid.appendChild(button);
    });
    if(!jigsawOrder.every((x,i)=>x===i))$("emmoJigsawStatus").textContent="Pehla tukra, phir doosra tukra tap karo — dono jagah badal jayengi.";
  }
  const colours={pink:"#fb7185",blue:"#38bdf8",yellow:"#facc15",green:"#34d399"};
  function startSort(){
    tubes=[["pink","pink","pink"],["blue","blue","blue"],["yellow","yellow","yellow"],["green","green","green"],[]];
    let previous="";
    for(let i=0;i<26;i++){
      const moves=[];
      tubes.forEach((tube,from)=>{if(!tube.length)return;const ball=tube[tube.length-1];tubes.forEach((target,to)=>{if(from===to||target.length>=3)return;if(!target.length||target[target.length-1]===ball){const sig=from+":"+to;if(sig!==previous)moves.push({from,to});}});});
      if(!moves.length)break;
      const move=moves[random(moves.length)],ball=tubes[move.from].pop();tubes[move.to].push(ball);previous=move.to+":"+move.from;
    }
    selectedTube=-1;drawSort();
  }
  function renderSort(){setView("Colour Sort",'<p>Har tube mein aik hi rang rakho. Tube chuno, phir ball rakhne wali tube chuno.</p><div class="emmo-tube-row" id="emmoSortTubes"></div><p class="emmo-art-note" id="emmoSortStatus">Rang mila kar saaf tubes banao. 💗</p><div class="emmo-art-actions"><button type="button" class="emmo-art-button" id="emmoSortRestart">Naya round</button></div>');$("emmoSortRestart").addEventListener("click",startSort);startSort();}
  function drawSort(){
    const root=$("emmoSortTubes");if(!root)return;root.replaceChildren();
    tubes.forEach((tube,index)=>{const b=document.createElement("button");b.type="button";b.className="emmo-tube"+(selectedTube===index?" selected":"");b.setAttribute("aria-label","Tube "+(index+1));tube.forEach(colour=>{const ball=document.createElement("span");ball.className="emmo-ball";ball.style.background=colours[colour];b.appendChild(ball);});b.addEventListener("click",()=>tapTube(index));root.appendChild(b);});
  }
  function tapTube(index){
    if(selectedTube<0){if(!tubes[index].length)return;selectedTube=index;drawSort();return;}
    if(selectedTube===index){selectedTube=-1;drawSort();return;}
    const from=tubes[selectedTube],to=tubes[index],colour=from[from.length-1];
    if(from.length&&to.length<3&&(!to.length||to[to.length-1]===colour)){to.push(from.pop());selectedTube=-1;drawSort();if(tubes.filter(t=>t.length).every(t=>t.length===3&&t.every(x=>x===t[0]))&&tubes.filter(t=>!t.length).length===1){$("emmoSortStatus").textContent="Sab rang apni jagah aa gaye! Wah! 🌟";}}
    else {$("emmoSortStatus").textContent="Is tube mein doosra rang nahi rakh sakti. Khaali ya same rang wali tube chuno.";selectedTube=-1;drawSort();}
  }
  function makeWordGrid(){
    const rows=Array.from({length:8},()=>Array.from({length:8},()=>String.fromCharCode(65+random(26))));
    const positions=[[0,0,"FLOWER"],[2,1,"MOON"],[4,2,"STAR"],[6,1,"BOOK"]];
    positions.forEach(([row,col,word])=>[...word].forEach((letter,i)=>rows[row][col+i]=letter));
    return rows;
  }
  function renderWordSearch(){
    wordGrid=makeWordGrid();wordFound=[];wordSequence=[];
    setView("Word Search",'<p>Chhupay lafz dhoondo. Har lafz ke letters ko order mein tap karo.</p><p id="emmoWordTargets"></p><div class="emmo-word-grid" id="emmoWordGrid"></div><p class="emmo-art-note" id="emmoWordStatus">Pehla lafz dhoondo: FLOWER</p><div class="emmo-art-actions"><button type="button" class="emmo-art-button" id="emmoWordClear">Selection saaf karo</button><button type="button" class="emmo-art-button" id="emmoWordNew">Naya puzzle</button></div>');
    $("emmoWordClear").addEventListener("click",()=>{wordSequence=[];drawWordGrid();});
    $("emmoWordNew").addEventListener("click",renderWordSearch);
    drawWordGrid();
  }
  function drawWordGrid(){
    const root=$("emmoWordGrid");if(!root)return;root.replaceChildren();
    $("emmoWordTargets").textContent="Lafz: "+wordTargets.filter(w=>!wordFound.some(x=>x.word===w)).join(" · ");
    wordGrid.forEach((row,r)=>row.forEach((letter,c)=>{
      const key=r+":"+c,b=document.createElement("button");b.type="button";b.className="emmo-word-cell";b.textContent=letter;
      if(wordSequence.includes(key))b.classList.add("selected");
      if(wordFound.some(w=>w.positions.includes(key)))b.classList.add("found");
      b.addEventListener("click",()=>tapWordLetter(key,letter));root.appendChild(b);
    }));
  }
  function tapWordLetter(key,letter){
    if(wordSequence.length>=8){wordSequence=[];}
    if(wordSequence.includes(key)){wordSequence=[];drawWordGrid();return;}
    wordSequence.push(key);
    const text=wordSequence.map(pos=>{const p=pos.split(":").map(Number);return wordGrid[p[0]][p[1]];}).join("");
    const target=wordTargets.find(w=>!wordFound.some(x=>x.word===w)&&w===text);
    if(target){wordFound.push({word:target,positions:wordSequence.slice()});$("emmoWordStatus").textContent=target+" mil gaya! 🌟";wordSequence=[];if(wordFound.length===wordTargets.length){$("emmoWordStatus").textContent="Saare lafz mil gaye! Shabash!";}}
    else if(!wordTargets.some(w=>!wordFound.some(x=>x.word===w)&&w.startsWith(text))){$("emmoWordStatus").textContent="Yeh lafz nahi. Dobara try karo.";wordSequence=[];}
    else $("emmoWordStatus").textContent="Ab agla letter chuno: "+text;
    drawWordGrid();
  }
  function renderSudoku(){
    sudoku=puzzleSudoku.map(row=>row.slice());sudokuSelected=-1;
    setView("Mini Sudoku",'<p>Har row, column aur 2×2 box mein 1 se 4 tak har number aik dafa hona chahiye.</p><div class="emmo-sudoku" id="emmoSudokuGrid"></div><div class="emmo-number-pad" id="emmoNumberPad">'+[1,2,3,4].map(n=>'<button type="button" class="emmo-art-button" data-number="'+n+'">'+n+'</button>').join("")+'</div><p class="emmo-art-note" id="emmoSudokuStatus">Khali box tap karo, phir number chuno.</p><div class="emmo-art-actions"><button type="button" class="emmo-art-button" id="emmoSudokuCheck">Jawab check karo</button><button type="button" class="emmo-art-button" id="emmoSudokuReset">Dobara shuru</button></div>');
    $("emmoNumberPad").addEventListener("click",e=>{const b=e.target.closest("[data-number]");if(!b||sudokuSelected<0)return;const r=Math.floor(sudokuSelected/4),c=sudokuSelected%4;if(puzzleSudoku[r][c]!==0)return;sudoku[r][c]=Number(b.dataset.number);drawSudoku();});
    $("emmoSudokuCheck").addEventListener("click",checkSudoku);
    $("emmoSudokuReset").addEventListener("click",renderSudoku);
    drawSudoku();
  }
  function drawSudoku(){
    const root=$("emmoSudokuGrid");if(!root)return;root.replaceChildren();
    sudoku.forEach((row,r)=>row.forEach((value,c)=>{const index=r*4+c,b=document.createElement("button");b.type="button";b.className="emmo-sudoku-cell"+(puzzleSudoku[r][c]?" fixed":"")+(sudokuSelected===index?" selected":"");b.textContent=value||"";b.addEventListener("click",()=>{if(!puzzleSudoku[r][c]){sudokuSelected=index;drawSudoku();}});root.appendChild(b);}));
  }
  function checkSudoku(){
    const valid=grid=>{
      for(let r=0;r<4;r++)if(new Set(grid[r]).size!==4||grid[r].some(n=>n<1||n>4))return false;
      for(let c=0;c<4;c++)if(new Set(grid.map(row=>row[c])).size!==4)return false;
      for(let br=0;br<4;br+=2)for(let bc=0;bc<4;bc+=2){const vals=[grid[br][bc],grid[br][bc+1],grid[br+1][bc],grid[br+1][bc+1]];if(new Set(vals).size!==4)return false;}
      return true;
    };
    if(valid(sudoku)){$("emmoSudokuStatus").textContent="Bilkul sahi! Tum ne puzzle solve kar liya. 🌟";}
    else $("emmoSudokuStatus").textContent="Kuch numbers abhi theek jagah par nahi. Aaram se dobara dekho.";
  }
  function renderBubble(){
    const bubbles=Array.from({length:12},(_,i)=>i);
    setView("Bubble Pop",'<p>Har bubble par tap karo. Koi timer nahi — apni raftaar se khelo.</p><p class="emmo-art-note" id="emmoBubbleStatus">12 bubbles baqi.</p><div class="emmo-bubble-grid" id="emmoBubbleGrid"></div><div class="emmo-art-actions"><button type="button" class="emmo-art-button" id="emmoBubbleAgain">Dobara khelo</button></div>');
    const draw=()=>{const root=$("emmoBubbleGrid");root.replaceChildren();bubbles.forEach(id=>{const b=document.createElement("button");b.type="button";b.className="emmo-bubble";b.textContent="✦";b.setAttribute("aria-label","Bubble pop");b.addEventListener("click",()=>{b.remove();const left=root.children.length;$("emmoBubbleStatus").textContent=left?left+" bubbles baqi.":"Saare bubbles pop ho gaye! 🎉";if(!left)});root.appendChild(b);});};
    draw();$("emmoBubbleAgain").addEventListener("click",draw);
  }
  function readPet(){try{return Object.assign({},PET_DEFAULT,JSON.parse(localStorage.getItem(PET_KEY)||"{}"));}catch(_){return Object.assign({},PET_DEFAULT);}}
  function renderPet(){
    const pet=readPet();
    setView("Pet Care",'<div class="emmo-pet" id="emmoPetFace">🐱</div><h3 style="text-align:center">'+esc(pet.name)+'</h3><p class="emmo-art-note" id="emmoPetNote" style="text-align:center">'+esc(pet.lastAction)+'</p><div class="emmo-art-list"><button type="button" class="emmo-art-card" data-pet="feed"><span>🥛</span><strong>Khana do</strong><small>'+pet.food+' treats</small></button><button type="button" class="emmo-art-card" data-pet="play"><span>🧶</span><strong>Saath khelo</strong><small>'+pet.plays+' games</small></button><button type="button" class="emmo-art-card" data-pet="brush"><span>🪮</span><strong>Brush karo</strong><small>'+pet.brushes+' times</small></button></div><p class="emmo-art-note">Tumhara pet kabhi bhooka ya udaas nahi hota jab tum app band karti ho. Jab tum wapas aao, woh yahin milega. 💗</p>');
  }
  function petAction(action){
    const pet=readPet();
    if(action==="feed"){pet.food++;pet.lastAction="Yum! Shukriya, yeh treat tasty thi. 🥛";}
    if(action==="play"){pet.plays++;pet.lastAction="Wah, saath khel kar bohat maza aaya! 🧶";}
    if(action==="brush"){pet.brushes++;pet.lastAction="Ab fur kitna saaf aur soft lag raha hai! ✨";}
    try{localStorage.setItem(PET_KEY,JSON.stringify(pet));}catch(_){toast("Phone storage full hai; pet ka naya action save nahi hua.");}
    renderPet();
  }
  function renderCookingGame(){
    const rounds=[
      {name:"Fruit Chaat",icon:"🥗",needed:["Apple","Banana","Lemon","Chaat masala"],choices:["Apple","Banana","Lemon","Chaat masala","Soap","Onion"]},
      {name:"Veg Sandwich",icon:"🥪",needed:["Bread","Cucumber","Tomato"],choices:["Bread","Cucumber","Tomato","Shampoo","Chocolate","Pepper"]},
      {name:"Banana Smoothie",icon:"🥤",needed:["Banana","Milk","Ice"],choices:["Banana","Milk","Ice","Onion","Salt","Soap"]}
    ];
    const round=rounds[random(rounds.length)],picked=new Set();
    setView("Cooking Game",'<p>Recipe ke liye sahi cheezein chuno. Jab tayyar ho, check dabao.</p><div class="emmo-art-stage"><div class="emmo-recipe-picture">'+round.icon+'</div><h3>'+round.name+'</h3><p class="emmo-art-note">Sahi ingredients par tap karo:</p><div class="emmo-art-list">'+round.choices.map(item=>'<button type="button" class="emmo-art-card emmo-cook-ingredient" data-cook-ingredient="'+esc(item)+'"><span>🥣</span><strong>'+esc(item)+'</strong></button>').join("")+'</div><div class="emmo-art-actions"><button type="button" class="emmo-art-button" id="emmoCookCheck">Check karo</button><button type="button" class="emmo-art-button" id="emmoCookReset">Dobara chuno</button></div><p class="emmo-art-note" id="emmoCookStatus">Aaram se chuno. Koi timer nahi. 💗</p></div>');
    panel.querySelectorAll("[data-cook-ingredient]").forEach(button=>button.addEventListener("click",()=>{
      const item=button.dataset.cookIngredient;
      if(picked.has(item)){picked.delete(item);button.classList.remove("selected");}
      else{picked.add(item);button.classList.add("selected");}
      $("emmoCookStatus").textContent=picked.size+" cheezein chuni hain.";
    }));
    $("emmoCookCheck").addEventListener("click",()=>{
      const correct=picked.size===round.needed.length&&round.needed.every(item=>picked.has(item));
      $("emmoCookStatus").textContent=correct?"Bilkul sahi! Tumhari "+round.name+" ready hai. 🎉":"Kuch ingredients abhi ghalat hain. Dobara aaram se try karo.";
    });
    $("emmoCookReset").addEventListener("click",()=>{picked.clear();panel.querySelectorAll("[data-cook-ingredient]").forEach(button=>button.classList.remove("selected"));$("emmoCookStatus").textContent="Selection saaf ho gayi. Dobara chuno.";});
  }
  function renderRecipes(){
    recipeIndex=0;recipeStep=0;stopRecipeTimer();
    setView("Recipes",'<p>Asaan ghar ke snacks. Chaku, blender ya garam cheez ke liye baray ki madad lo.</p><div class="emmo-art-list" id="emmoRecipeList">'+recipes.map((r,i)=>'<button type="button" class="emmo-art-card" data-recipe="'+i+'"><span>'+r.icon+'</span><strong>'+r.name+'</strong><small>'+r.time+'</small></button>').join("")+'</div>');
  }
  function openRecipe(index){
    recipeIndex=index;recipeStep=0;stopRecipeTimer();drawRecipe();
  }
  function drawRecipe(){
    const recipe=recipes[recipeIndex];
    setView(recipe.name, '<div class="emmo-art-note">Tayari ka waqt: '+recipe.time+'</div><h3>Ingredients</h3><ul>'+recipe.ingredients.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><div class="emmo-art-stage"><div class="emmo-recipe-picture" id="emmoRecipePicture">'+recipe.steps[recipeStep][0]+'</div><div class="emmo-recipe-steps"><button type="button" class="emmo-art-button" id="emmoRecipePrev" '+(recipeStep===0?"disabled":"") +'>← Pichla</button><strong>Step '+(recipeStep+1)+' / '+recipe.steps.length+'</strong><button type="button" class="emmo-art-button" id="emmoRecipeNext" '+(recipeStep===recipe.steps.length-1?"disabled":"") +'>Agla →</button></div><p id="emmoRecipeInstruction">'+esc(recipe.steps[recipeStep][1])+'</p></div><div class="emmo-art-stage"><h3>Timer (optional)</h3><div class="emmo-recipe-timer" id="emmoRecipeTimer">00:00</div><div class="emmo-art-actions"><input id="emmoRecipeMinutes" type="number" min="1" max="60" value="2" aria-label="Timer minutes"><button type="button" class="emmo-art-button" id="emmoRecipeStart">Start timer</button><button type="button" class="emmo-art-button" id="emmoRecipeStop">Stop</button></div></div><button type="button" class="emmo-art-button" id="emmoRecipeDone">Recipe complete 🌟</button>');
    $("emmoRecipePrev").addEventListener("click",()=>{recipeStep=Math.max(0,recipeStep-1);drawRecipe();});
    $("emmoRecipeNext").addEventListener("click",()=>{recipeStep=Math.min(recipe.steps.length-1,recipeStep+1);drawRecipe();});
    $("emmoRecipeStart").addEventListener("click",startRecipeTimer);
    $("emmoRecipeStop").addEventListener("click",stopRecipeTimer);
    $("emmoRecipeDone").addEventListener("click",()=>{toast("Shabash! Recipe complete. 💗");});
  }
  function startRecipeTimer(){
    stopRecipeTimer();const minutes=Math.max(1,Math.min(60,Number($("emmoRecipeMinutes").value)||1));recipeSeconds=minutes*60;
    const update=()=>{const out=$("emmoRecipeTimer");if(!out)return;out.textContent=String(Math.floor(recipeSeconds/60)).padStart(2,"0")+":"+String(recipeSeconds%60).padStart(2,"0");};
    update();recipeTimer=setInterval(()=>{recipeSeconds=Math.max(0,recipeSeconds-1);update();if(recipeSeconds===0){stopRecipeTimer();const out=$("emmoRecipeTimer");if(out)out.textContent="Ho gaya! ✅";}},1000);
  }
  function stopRecipeTimer(){if(recipeTimer){clearInterval(recipeTimer);recipeTimer=null;}}
  const mehndiSvg = [
    '<svg viewBox="0 0 160 180" role="img" aria-label="Flower mehndi"><path d="M80 170 Q70 130 80 100 Q90 70 80 30" stroke="#9a5b35" stroke-width="3" fill="none"/><g fill="none" stroke="#9a5b35" stroke-width="2"><circle cx="80" cy="74" r="12"/><circle cx="80" cy="74" r="4"/><path d="M80 58 Q65 42 55 58 Q58 73 80 74 Q102 73 105 58 Q95 42 80 58 M80 90 Q63 104 55 90 Q58 75 80 74 Q102 75 105 90 Q95 104 80 90"/></g><g fill="#9a5b35"><circle cx="80" cy="30" r="3"/><circle cx="68" cy="115" r="3"/><circle cx="92" cy="130" r="3"/></g></svg>',
    '<svg viewBox="0 0 160 180" role="img" aria-label="Leaf mehndi"><path d="M80 170 Q55 120 82 22" stroke="#9a5b35" stroke-width="3" fill="none"/><g fill="none" stroke="#9a5b35" stroke-width="2"><path d="M78 55 Q35 35 42 72 Q65 76 78 55 M80 80 Q122 57 118 96 Q92 100 80 80 M72 112 Q30 94 31 128 Q53 137 72 112 M85 138 Q123 116 126 151 Q99 160 85 138"/></g></svg>',
    '<svg viewBox="0 0 160 180" role="img" aria-label="Paisley mehndi"><path d="M80 160 C20 145 32 65 82 35 C128 60 135 105 80 125 C62 132 52 109 65 91 C79 75 98 94 88 108" fill="none" stroke="#9a5b35" stroke-width="3"/><g fill="#9a5b35"><circle cx="82" cy="35" r="4"/><circle cx="80" cy="145" r="3"/><circle cx="97" cy="63" r="3"/></g></svg>',
    '<svg viewBox="0 0 160 180" role="img" aria-label="Dot mandala"><g fill="none" stroke="#9a5b35" stroke-width="2"><circle cx="80" cy="88" r="38"/><circle cx="80" cy="88" r="25"/><circle cx="80" cy="88" r="10"/><path d="M80 38 L80 138 M30 88 L130 88 M45 53 L115 123 M115 53 L45 123"/></g><g fill="#9a5b35"><circle cx="80" cy="38" r="4"/><circle cx="80" cy="138" r="4"/><circle cx="30" cy="88" r="4"/><circle cx="130" cy="88" r="4"/></g></svg>'
  ];
  function renderMehndi(){
    setView("Mehndi and Nails",'<p>Original chhote designs. Kisi bhi design ko tap kar ke bara dekho.</p><div class="emmo-design-grid">'+mehndiSvg.map((svg,i)=>'<button type="button" class="emmo-design-card" data-design="'+i+'">'+svg+'<strong>'+(i===0?"Flower":i===1?"Leaves":i===2?"Paisley":"Mandala")+'</strong></button>').join("")+'</div><h3>Nail colour ideas</h3><div class="emmo-art-list">'+["🌸 Soft pink","🌷 Rose","✨ Golden","🌿 Mint","💜 Lavender","🍒 Cherry"].map(x=>'<div class="emmo-art-card">'+x+'</div>').join("")+'</div>');
    panel.querySelectorAll("[data-design]").forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.design);setView("Mehndi Design",mehndiSvg[i]+'<p>Is original pattern ko dekh kar apni drawing banao.</p><button type="button" class="emmo-art-button" id="emmoDesignDraw">Drawing kholo</button>');$("emmoDesignDraw").addEventListener("click",()=>window.goToStudioTab?.("paintingStudioTab"));}));
  }
  function renderColourLessons(){
    const svg='<svg viewBox="0 0 320 230" role="img" aria-label="Simple flower colouring page"><path d="M160 125 C150 150 150 175 160 205 M160 175 Q120 145 100 170 Q125 195 160 182 M160 180 Q200 150 220 176 Q195 195 160 188" fill="none" stroke="#64748b" stroke-width="3"/><circle cx="160" cy="112" r="20" fill="none" stroke="#64748b" stroke-width="3"/><g fill="none" stroke="#64748b" stroke-width="3"><ellipse cx="160" cy="72" rx="14" ry="24"/><ellipse cx="160" cy="152" rx="14" ry="24" transform="rotate(180 160 112)"/><ellipse cx="120" cy="112" rx="24" ry="14"/><ellipse cx="200" cy="112" rx="24" ry="14"/><ellipse cx="132" cy="84" rx="14" ry="24" transform="rotate(-45 132 84)"/><ellipse cx="188" cy="84" rx="14" ry="24" transform="rotate(45 188 84)"/><ellipse cx="132" cy="140" rx="14" ry="24" transform="rotate(45 132 140)"/><ellipse cx="188" cy="140" rx="14" ry="24" transform="rotate(-45 188 140)"/></g></svg>';
    setView("Colouring and Lessons",'<p>Ek chhota step chuno, phir apne rang se tasveer banao.</p><div class="emmo-art-stage"><div class="emmo-colour-page">'+svg+'</div><ol><li>Beech mein peela rang socho.</li><li>Har petal par apna pasandeeda rang chuno.</li><li>Leaves ko hara aur stem ko brown karo.</li></ol><div class="emmo-art-actions"><button type="button" class="emmo-art-button" id="emmoColourOpen">Drawing kholo</button><button type="button" class="emmo-art-button" id="emmoColourDone">Lesson complete 🌟</button></div></div><div class="emmo-art-stage"><h3>Greeting card</h3><p>Photo and sticker studio mein apni greeting card banao.</p><button type="button" class="emmo-art-button" id="emmoCardOpen">Greeting card banao</button></div>');
    $("emmoColourOpen").addEventListener("click",()=>window.goToStudioTab?.("paintingStudioTab"));
    $("emmoColourDone").addEventListener("click",()=>{window.EMMO_REWARD?.("study");toast("Lesson complete! 🌷");});
    $("emmoCardOpen").addEventListener("click",()=>window.goToStudioTab?.("editorTab"));
  }
  function init(){
    panel=$("gamesArtTab");if(!panel)return;
    addStyle();hubHTML=panel.innerHTML;
    panel.addEventListener("click",event=>{
      const openButton=event.target.closest("[data-art-open]");if(openButton){open(openButton.dataset.artOpen);return;}
      const petButton=event.target.closest("[data-pet]");if(petButton){petAction(petButton.dataset.pet);return;}
      const recipeButton=event.target.closest("[data-recipe]");if(recipeButton){openRecipe(Number(recipeButton.dataset.recipe));return;}
    });
    window.EMMO_GAMES_ART={open,showHub,version:1};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
