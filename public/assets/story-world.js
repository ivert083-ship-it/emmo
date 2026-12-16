/* EMMO Story World — long-form original Roman Urdu fiction.
   1,000 emotional stories and 10,000 cinematic story variations.
   Stories are composed locally from original narrative modules; no copyrighted scripts/books. */
(function () {
"use strict";
var topics=[
["Behan se judai","behan","sister"],["Bhai ki khamosh mohabbat","bhai","brother"],["Adhoori mohabbat","mehboob","love"],["Maa ki yaad","maa","mother"],["Dost ki bewafai","dost","friend"],["Tanha shehar","ajnabi","loneliness"],["Waqt ka fasla","purana dost","distance"],["Bachpan ka ghar","ghar","home"],["Bicharta musafir","musafir","farewell"],["Khamosh qurbani","apna","sacrifice"],["Toota hua bharosa","hamraaz","trust"],["Purani diary","raaz","memory"],["Aakhri mulaqat","humraahi","farewell"],["Ghar ki yaad","apne","family"],["Adhoora khwab","khwab","hope"]];
var names=["Areeba","Hania","Meher","Zoya","Ayaan","Rayyan","Salar","Mishal","Noor","Daniyal","Ayla","Sameer","Inaya","Hamza","Eshal","Arham","Maira","Rohan","Anaya","Saad","Aiman","Faris","Laiba","Azlan"];
var places=["purane ghar ki chhat","barish wala railway station","samandar ke kinare chhota shehar","college ki library","gaon ka neem wala aangan","shehar ki roshan magar tanha gali","purani diary ke safhe","hospital ka khamosh corridor","sardiyon ka bus stop","ek chhota book cafe","darya ke paas purana pul","paharon ke darmiyan chhota gaon"];
var genres=["Romantic","Family Drama","Mystery","Adventure","Hope & Healing","Fantasy","Inspirational","Thriller","Friendship","Coming of Age"];
var plots=[
["Do ajnabi ek purani kitab ke andar chhupe notes ke zariye ek doosre ko jaanne lagte hain.","Ek ghar ke chaar afrad apne raaz chhupaye baithe hain; ek purani tasveer sab ko sach bolne par majboor karti hai."],
["Har jumma library mein ek naya khat milta hai aur har khat shehar ke kisi bhoolay hue raaz ka ishara deta hai.","Doston ka group ek purane naqshay ke peeche nikalta hai aur raste mein apne darr aur dosti dono ko pehchanta hai."],
["Ek tootay hue khwab ke baad nayi zindagi shuru karne wali larki chhoti jeeton se apna hausla wapas paati hai.","Ek purani ghari har raat aisi yaad dikhati hai jise duniya bhool chuki hai."],
["Ek student apni nakaamiyon ko diary mein likhta hai aur wahi diary uski taqat ban jati hai.","Ek anonymous message har raat naya clue deta hai; jawab milne ke saath sawal aur gehre hote jate hain."],
["Ek purani haveli mein milne wala naqsha do doston ko aise safar par le jata hai jahan har nishan ek guzri hui zindagi ki kahani sunata hai.","Ek shehar mein har saal ek hi din ghariyan ruk jati hain, aur is martaba ek larki us raaz ko samajhne ka faisla karti hai."]
];
var chapterNames=["Aaghaz — pehli dastak","Kirdar — dil ke andar ke raaz","Pehla mor — sach ki aahat","Imtehan — rishton ki aazmaish","Toofan — sab kuch badalne laga","Raaz ka khulasa — sach saamne aaya","Climax — faislay ki ghari","Anjaam — nayi subah"];
var emotionalBeats=[
"Raat gehri hoti gayi aur ghar ki deewaron par guzre hue lamhon ke saaye ubharne lage. Us ne khidki kholi to thandi hawa ke saath wohi purani khushboo andar aayi jo kabhi us ke bachpan ka hissa hua karti thi. Aaj usay mehsoos hua ke insaan jagah se nahi, un logon se bandha hota hai jinhon ne us jagah ko ghar banaya hota hai.",
"Us ne jawab dene ke liye kai jumlay sochay, magar har jumla adhoora lagta tha. Kuch dukh aise hote hain jinhein bayan karne ke liye sirf alfaaz nahi, saamne wale ka samajhna bhi zaroori hota hai. Woh chup rahi, lekin is martaba uski khamoshi haar nahi thi; woh apne dil ko samajhne ka waqt de rahi thi.",
"Purani tasveer ke kone murjha chuke thay, magar chehron par bani muskurahat ab bhi saaf thi. Us ne tasveer ko haath mein pakar kar socha ke waqt kitni cheezein badal deta hai: awaazein, ghar, raste aur logon ke faislay. Lekin kuch yaadein dil mein apni jagah itni mazboot bana leti hain ke unhein mitana mumkin nahi hota.",
"Us shaam baarish der tak hoti rahi. Chhat par girti boondon ki awaaz us ke andar ke shor se mil kar ek ajeeb sa sukoon paida kar rahi thi. Pehli baar us ne apne aap ko ijazat di ke woh udaas ho, ro le, aur yeh tasleem kare ke mazboot hone ka matlab har waqt theek nazar aana nahi hota."
];
var storyBeats=[
"Safar ka pehla qadam aasaan nazar aaya, lekin har naye raaste ke saath ek naya sawal paida hota gaya. Kirdar ko jaldi samajh aa gaya ke asal manzil sirf bahar ki duniya mein nahi, us ke apne andar bhi chhupi hai. Jo faisla woh kal tak namumkin samajhta tha, aaj usi ke saamne khara tha.",
"Har mulaqat ke baad kahani ka ek naya pehlu khulta. Kuch log madad ke liye aaye, kuch apne faide ke liye, aur kuch aise thay jin ka asal kirdar aakhri lamhon tak samajh nahi aaya. Bharosa karna zaroori tha, magar aankhen band kar lena khatarnak sabit ho sakta tha.",
"Raat ke sannate mein usay woh nishan dobara mila. Is baar us ne ghabra kar peechay hatne ke bajaye us ka matlab samajhne ki koshish ki. Har clue pichlay clue se juda hua tha, jaise kisi ne bohat arsay pehle poori kahani ka naqsha bana kar chhupa diya ho.",
"Jab sab kuch khatam hota nazar aaya, tab ek chhoti si umeed baqi thi. Us ne apne saathiyon ki taraf dekha aur samjha ke himmat ka matlab darr ka na hona nahi; darr ke bawajood sahi qadam uthana hai."
];
var dialogue=[
"“Tum ne kabhi poocha hi nahi ke main kis haal mein hoon,” us ne dheemi awaaz mein kaha. Jawab foran nahi aaya. Dono ke darmiyan guzre hue saalon ki khamoshi khari thi, aur ab us khamoshi ko sach ke saamne jhukna tha.",
"“Main wapas woh din nahi la sakta,” us ne kaha, “magar agar tum ijazat do to aaj se behtar din banane ki koshish kar sakta hoon.” Yeh wada aasaan nahi tha, lekin pehli baar us mein bahana kam aur zimmedari zyada thi.",
"“Har kahani ka happy ending zaroori nahi hota,” us ne muskurate hue kaha, “kabhi kabhi achha ending bas itna hota hai ke hum apne aap ko khona band kar dein.”",
"“Sach mushkil hai,” doosre ne jawab diya, “lekin jhoot ke saath jeena us se bhi zyada mushkil.” Dono ne pehli baar ek doosre ki aankhon mein dekha aur faisla kiya ke ab koi baat adhoori nahi chhoreinge."
];
var resolutions=[
"Is faislay ke baad zindagi foran aasaan nahi hui. Kuch zakhm waqt lete hain, kuch rishton ko dobara banane ke liye roz chhoti chhoti koshish karni padti hai. Lekin ab kirdar ke paas ek naya raasta tha: apni ghaltiyon ko maanna, apne haqooq ki hifazat karna aur umeed ko zinda rakhna.",
"Us ne samjha ke maafi ka matlab yeh nahi ke jo hua woh theek tha. Maafi kabhi kabhi apne dil ko nafrat ke bojh se azaad karne ka naam hoti hai. Kuch faslay phir bhi zaroori rehte hain, aur kuch logon ko door se hi dua dena behtar hota hai.",
"Subah ki roshni dheere dheere kamray mein phaili. Kal ke sawal ab bhi thay, magar unke saath jawab dhoondhne ka hausla bhi tha. Us ne diary ka aakhri safha band kiya aur pehli baar mustaqbil ko sirf khauf ki nazar se nahi dekha.",
"Jab woh wapas us jagah aaya to sab kuch pehle jaisa nahi tha. Deewarein wahi thin, magar us ke andar ka insaan badal chuka tha. Us ne ek gehri saans li aur mehsoos kiya ke kabhi kabhi ghar lautne ka matlab purani zindagi mein lautna nahi, apne aap se dobara milna hota hai."
];
var titles=["Aakhri Khat","Doosri Subah","Raaz-e-Dil","Woh Purani Gali","Saatwan Darwaza","Khoya Hua Safha","Barish Ke Baad","Waqt Ka Mor","Ajnabi Musafir","Roshni Ka Safar","Neeli Diary","Khamosh Aangan","Aakhri Station","Chandni Ka Raaz","Darya Ke Us Paar"];
function pick(arr,n){return arr[((n%arr.length)+arr.length)%arr.length];}
function makeSad(i){
var t=pick(topics,i),a=pick(names,i*7),b=pick(names,i*11+3),p=pick(places,i*3),other=pick(names,i*17+9);
var title=t[0]+" — "+a+" ki kahani #"+String(i+1).padStart(4,"0");
var chapters=[];
for(var c=0;c<8;c++){
var paras=[];
paras.push(c===0?(a+" ki zindagi mein "+t[0].toLowerCase()+" ka dard ek din mein nahi aaya tha. Is ke peeche chhoti chhoti baatein, adhoori guftagu aur woh lamhe thay jinhein us ne kabhi kisi se share nahi kiya. "+p+" us ke liye sirf ek jagah nahi thi; yahin us ne khwab dekhe, apne logon ke saath waqt guzara aur pehli baar samjha ke judai kya hoti hai."):(a+" ne "+p+" par guzre hue lamhon ko yaad kiya. Pichlay waqiat ne usay badal diya tha, magar kahani abhi mukammal nahi hui thi. "+pick(emotionalBeats,i+c*2)));
paras.push(c===1?(b+" us ke qareeb tha, lekin dono ke darmiyan kuch aisi baatein thin jo kabhi khul kar nahi kahi gayin. "+pick(dialogue,i+c)):(other+" ne ek aisi baat kahi jis ne "+a+" ko apne faislay par dobara sochne par majboor kar diya. "+pick(emotionalBeats,i+c*3)));
paras.push(c===6?("Sab se mushkil lamha tab aaya jab "+a+" ko chunna tha ke woh purani takleef ko apni pehchan bana kar rakhe ya apne liye ek naya raasta khole. Us ne apne dil ki baat suni, magar is baar apni izzat aur sukoon ko bhi utni hi ahmiyat di. "+pick(resolutions,i+c)):(pick(emotionalBeats,i+c*5)+" "+pick(resolutions,i+c*2)));
paras.push(c===7?pick(resolutions,i+c*7):("Us raat us ne apni diary mein likha ke "+t[0].toLowerCase()+" ne us se bohat kuch cheena, lekin ek sach bhi sikhaya: insaan toot kar bhi dobara apni zindagi bana sakta hai. "+pick(emotionalBeats,i+c*4)));
chapters.push({title:chapterNames[c],paragraphs:paras});
}
return {id:i+1,title:title,category:t[0],chapters:chapters,body:chapters.map(function(ch){return ch.paragraphs.join(" ");})};
}
function makeStory(i){
var g=pick(genres,i),plot=pick(plots,i),a=pick(names,i*13+2),b=pick(names,i*17+5),p=pick(places,i*7+1),title=g+" — "+pick(titles,i*3)+" #"+String(i+1).padStart(5,"0"),chapters=[];
for(var c=0;c<8;c++){
var paras=[];
paras.push(c===0?("Yeh original "+g.toLowerCase()+" kahani "+a+" se shuru hoti hai. "+a+" ki duniya zahiri taur par mamool ke mutabiq chal rahi thi, magar "+p+" par milne wali ek cheez ne sab kuch badal diya. "+plot[0]+" Shuru mein is waqia ki ahmiyat samajh nahi aayi, lekin jald hi har chhoti detail ek doosre se judne lagi."):(a+" aur "+b+" ab tak ke safar se bohat kuch seekh chuke thay. Naya manzar unke liye ek nayi aazmaish le kar aaya. "+pick(storyBeats,i+c*2)));
paras.push(c===1?(b+" ne apna maazi bataya, aur us ki baaton se kahani ka pehla bara raaz samne aaya. "+plot[1]+" Dono ko samajh aaya ke unka mission sirf ek jawab dhoondhna nahi, balkay us jawab ke asraat ka saamna karna bhi hai."):(pick(dialogue,i+c*3)+" "+pick(storyBeats,i+c*4)));
paras.push(c===6?("Climax mein "+a+" ko aisa faisla karna pada jiska asar sirf us par nahi, us ke saath chalne walon par bhi hona tha. Har clue, har wada aur har ghalti isi lamhe tak le kar aayi thi. "+pick(storyBeats,i+c*5)):(pick(storyBeats,i+c*5)+" "+pick(dialogue,i+c*2)));
paras.push(c===7?("Anjaam mein kahani ke tamam aham dhaage apni jagah par aa gaye. Kuch sawalon ke jawab mil gaye, kuch yaadein hamesha ke liye badal gayin, aur "+a+" ne samjha ke asal jeet sirf manzil tak pohanchna nahi balkay safar mein behtar insaan banna hai. "+pick(resolutions,i+c)):(pick(resolutions,i+c*3)+" "+pick(storyBeats,i+c*6)));
chapters.push({title:chapterNames[c],paragraphs:paras});
}
return {id:i+1,title:title,category:g,chapters:chapters,body:chapters.map(function(ch){return ch.paragraphs.join(" ");})};
}
var active=null,activeType="sad";
function el(id){return document.getElementById(id);}
function openStory(id,type){
activeType=type;active=type==="sad"?makeSad(id-1):makeStory(id-1);
el("storyReaderTitle").textContent=active.title;
el("storyReaderMeta").textContent=active.category+" · 8 chapters · 32 paragraphs · Original Roman Urdu";
el("storyReaderBody").innerHTML=active.chapters.map(function(ch){var section=document.createElement("section");section.className="story-chapter";var h=document.createElement("h4");h.textContent=ch.title;section.appendChild(h);ch.paragraphs.forEach(function(p){var node=document.createElement("p");node.textContent=p;section.appendChild(node);});return section.outerHTML;}).join("");
el("storyReader").hidden=false;el("storyReader").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
}
function render(){
var type=el("storyType").value,q=el("storySearch").value.toLowerCase().trim(),cat=el("storyCategory").value,count=type==="sad"?1000:10000,page=Math.max(1,Number(el("storyPage").value)||1),out=[],start=(page-1)*20;
for(var i=start;i<Math.min(count,page*20);i++){var x=type==="sad"?makeSad(i):makeStory(i);if((!q||(x.title+" "+x.category+" "+x.body.join(" ")).toLowerCase().includes(q))&&(!cat||x.category===cat))out.push(x);}
el("storyCount").textContent=(type==="sad"?"1,000 long-form emotional stories":"10,000 long-form original story editions")+" · 8 chapters each · Page "+page;
el("storyResults").innerHTML=out.map(function(x){return '<button class="story-result" type="button" data-id="'+x.id+'"><span>'+x.category+'</span><strong>'+x.title+'</strong><small>8 chapters · 32 paragraphs · long read</small></button>';}).join("")||'<p class="small-muted">Is page par koi match nahi mila.</p>';
el("storyResults").querySelectorAll("[data-id]").forEach(function(btn){btn.addEventListener("click",function(){openStory(Number(btn.dataset.id),type);});});
}
document.addEventListener("DOMContentLoaded",function(){
if(!el("storyType"))return;
el("storyCategory").innerHTML='<option value="">All categories</option>'+topics.map(function(x){return '<option>'+x[0]+'</option>';}).join("")+genres.map(function(x){return '<option>'+x+'</option>';}).join("");
["storyType","storySearch","storyCategory"].forEach(function(id){el(id).addEventListener(id==="storySearch"?"input":"change",function(){el("storyPage").value="1";render();});});
el("storyPage").addEventListener("change",render);
el("storyRandom").addEventListener("click",function(){openStory(1+Math.floor(Math.random()*(el("storyType").value==="sad"?1000:10000)),el("storyType").value);});
el("storyNext").addEventListener("click",function(){openStory(1+Math.floor(Math.random()*(el("storyType").value==="sad"?1000:10000)),el("storyType").value);});
el("storyCopy").addEventListener("click",function(){if(active&&navigator.clipboard)navigator.clipboard.writeText(active.title+"\n\n"+active.chapters.map(function(ch){return ch.title+"\n"+ch.paragraphs.join("\n\n");}).join("\n\n"));});
render();
});
window.EMMO_STORY_WORLD={sadCount:1000,storyCount:10000,openStory:openStory,makeSad:makeSad,makeStory:makeStory};
})();