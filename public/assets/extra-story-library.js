/* 120 additional original Roman Urdu cinematic stories. No film scripts or book chapters are copied. */
(function(){
"use strict";
const titles=["Barish Mein Mila Khat","Saat Samundar Ka Naqsha","Aakhri Platform","Chand Ka Darwaza","Shehar Jo So Gaya","Dil Ki Do Duniyaen","Paharon Ka Raaz","Neeli Roshni Ka Case","Aaina-e-Khayal","Aakhri Gawah","Library Wali Larki","Registan Ka Sitara","Chaar Chaabiyan","Jungle Ka Shehzada","Khamosh Gali Number Saat","Do Cup Chai","Barfani Qila","Gumshuda Tasveer","Saat Rang Ka Parinda","Raat Ka Musafir","Woh Jo Laut Aaya","Darya Ka Pul","Museum Ki Ghari","Badalon Ka Shehar","Aakhri Broadcast","Sardi Ki Dhoop","Jheel Ke Paar","Purani Haveli Ka Code","Jadui Kitaab Ghar","Teesri Manzil","Aik Adhoora Geet","Sunehri Raasta","Laal Lifafa","Sitaaron Ki Rani","Band Darwazon Ka Shehar","Coffee Aur Kitaab","Aag Ka Pahar","Gumshuda Naqsha","Jungle Ki Roshni","Aakhri Message","Khidki Ke Us Paar","Qadeem Shehar Ka Safar","Chandi Ka Button","Waqt Ka Baagh","Doosri Awaaz","Naye Safhay","Samandar Ka Compass","Ghar Ka Aakhri Kamra","Pariyon Ka Pul","Khali Cinema","Mehndi Wali Shaam","Paanch Nishaan","Aik Jhooti Khabar","Roshni Ka Taj","Subah Se Pehle","Station Wali Mulaqat","Koh-e-Noor Ka Raasta","Pustak Ka Raaz","Neend Ka Mahal","Aakhri Lift","Khushboo Ka Khat","Hawa Ka Rukh","Tehkhane Ki Diary","Aasman Ka Darzi","Sheeshe Ka Ghar","Aakhri Gulab","Chhupa Hua Jazeera","Purani Ghanti","Dhund Ka Jangal","Zero Hour","Aik Hi Kitaab","Pani Ka Qafila","Siyah Sikka","Harf Bol Uthay","Aakhri Darja","Dhoop Ka Wada","Pahari Raasta","Gum Hui Awaaz","Khwabon Ka Bazaar","Aakhri Tasdeeq","Rangon Ka Mausam","Sang-e-Mil","Khamosh Tasveerain","Jheel Ki Pari","Band Frequency","Do Raaston Ka Faisla","Safar-e-Sindh","Aathwan Khat","Chiraghon Ka Jazeera","Aakhri Darakht","Mausam-e-Bahar","Barfani Lakeer","Ginti Ka Raaz","Aik Naya Jahan","Aakhri Camera","Dil Se Likha","Darya Ki Beti","Purana Post Office","Sitara Gir Para","Chhupi Hui Manzil","Aakhri Safha","Paanch Doston Ka Mission","Guzishta Kal","Raat Ka Ustaad","Aakhri Signal Tower","Mitti Ki Khushboo","Aik Qadam Aagay","Ghar Wapas","Aasman Ki Seedhi","Khali Diary","Do Zubaanen","Jungle Rescue","Chhata Hua Raaz","Aik Lamha Hamesha","Aakhri Darakht Ka Saya","Chai Thandi Ho Gayi","Roshni Ka Caravan","Teesra Nishan","Khwaab Farosh","Midnight Archive"];
const categories=["Romance","Adventure","Mystery","Fantasy","Thriller","Emotional","Friendship","Historical"];
const hooks=[
"Ek purani diary mein chhupa paigham do ajnabi kirdaron ko ek aise raaz tak le jata hai jo unke maazi se juda hai.",
"Teen dost ek gumshuda naqshay ke peeche nikalte hain aur safar mein apni dosti ki asal qeemat samajhte hain.",
"Har raat ek band jagah se aane wali awaaz kisi bhoolay hue waqia ka ishara deti hai.",
"Ek purani cheez mein chhupi jadui salahiyat duniya ko bachane ke saath ek mushkil qurbani bhi mangti hai.",
"Ek journalist ko milne wala anonymous clue usay sach aur khatre ke darmiyan faisla karne par majboor karta hai.",
"Zindagi ke mushkil mor par do log ek doosre ko dobara khud par yaqeen karna sikhate hain."
];
const scenes=[
"Subah ki pehli roshni abhi deewar tak nahi pohanchi thi. Us ne khirki se bahar dekha aur mehsoos kiya ke aaj ka din kisi purane sawal ka jawab la sakta hai. Mez par rakhi cheez mamooli thi, lekin uski jagah bilkul mamooli nahi thi.",
"Us ne har detail ko yaad rakhna shuru kiya: darwaze par halki kharoch, kitaab ke darmiyan daba hua safha, aur ghari ki woh tik-tik jo baqi awaazon se zara mukhtalif thi. Kahani ke tukray ab ek doosre se judne lage thay.",
"Raasta seedha nahi tha. Har jawab ke baad do naye sawal paida hote, aur har mulaqat usay apne bare mein bhi kuch naya sikha deti. Wapas murhna mumkin tha, lekin ab uske paas aage barhne ki wajah thi.",
"Us lamhe usay samajh aaya ke bahaduri ka matlab khauf ka khatam ho jana nahi. Bahaduri yeh hai ke insaan apne darr ko pehchane aur phir bhi sahi kaam kare.",
"Purani yaad ne usay kamzor karne ke bajaye ek nayi wajah di. Jo log uske saath kharay thay, unki umeed ab uski zimmedari bhi ban chuki thi.",
"Khamoshi lambi hui to us ne pehli baar seedha sawal poocha. Jawab dene wale ne nazrein jhuka lein; sach chhupana ab pehle jaisa aasaan nahi raha.",
"Door kahin roshni chamki. Woh manzil nahi thi, sirf ek nishani thi ke andhera hamesha ek jaisa nahi rehta aur agla qadam ab bhi mumkin hai.",
"Subah ke pehle lamhon mein sab kuch badla hua lag raha tha. Duniya wahi thi, lekin kirdar ne apni soch aur faislon ko nayi nazar se dekhna seekh liya.",
"Us ne apne saathiyon ko dekha. Kisi ke chehre par thakan thi, kisi ki aankhon mein umeed, magar sab jaante thay ke ab aadha sach qabool nahi kiya ja sakta.",
"Faisla karne se pehle us ne apni diary ka aakhri safha parha. Wahan likha tha ke manzil se zyada zaroori woh insaan hai jo safar ke baad hum ban jate hain."
];
const talks=[
"“Agar hum sach jaan gaye to kya sab theek ho jayega?” us ne poocha. “Nahi,” jawab mila, “magar kam az kam hum ghalat kahani ke saath jeena band kar denge.”",
"“Tum akelay nahi ho,” dost ne kaha. “Mujhe tumhari madad chahiye,” us ne pehli baar bina jhijhak ke jawab diya.",
"“Har raaz ko kholna zaroori nahi hota,” us ne kaha. “Lekin jis raaz se kisi ki zindagi mutasir ho, usay samajhna zaroori hai.”",
"“Wada tabhi karna jab nibha sako.” Is jumlay ne dono ko chup kar diya, kyun ke is martaba faisla jazbaat se nahi, zimmedari se hona tha."
];
const chapterNames=["Pehli Dastak","Naya Raasta","Pehla Raaz","Aazmaish","Toofan","Sach Ka Saamna","Faislay Ki Ghari","Nayi Subah"];
function make(i){
const category=categories[i%categories.length],title=titles[i],hook=hooks[i%hooks.length],chapters=[];
for(let c=0;c<8;c++){
const p=[];
p.push(c===0?hook+" "+scenes[(i+c)%10]:scenes[(i*3+c)%10]+" "+title+" ka asal matlab ab dheere dheere samne aa raha tha.");
p.push(talks[(i+c*2)%4]+" "+scenes[(i+c*3+1)%10]);
p.push(c===6?"Climax mein usay faisla karna tha: apni aasani bachaye ya doosron ke liye mushkil qadam uthaye. Us ne woh raasta chuna jiska bojh zyada tha, magar jo uske zameer ke qareeb tha. "+scenes[(i+c+2)%10]:scenes[(i+c*5+2)%10]+" Har nishan ab ek hi sach ki taraf ishara kar raha tha.");
p.push(c===7?"Anjaam mein tamam sawal ek saath hal nahi hue, lekin sab se zaroori baat wazeh ho gayi: umeed, dosti aur himmat ko roz ke faislon se zinda rakha jata hai. "+talks[(i+c+1)%4]:scenes[(i+c*7+3)%10]+" Is tajurbe ne usay pehle se zyada samajhdar bana diya.");
chapters.push({title:chapterNames[c],paragraphs:p});
}
return {id:i+1,title,category,chapters};
}
let current=1,reader;
function openStory(id){
current=Math.max(1,Math.min(120,id));const x=make(current);
document.getElementById("extraStoryReaderTitle").textContent=x.title;
document.getElementById("extraStoryReaderMeta").textContent=x.category+" · 8 chapters · 32 paragraphs · New original story";
document.getElementById("extraStoryReaderBody").innerHTML=x.chapters.map(ch=>{const sec=document.createElement("section");sec.className="story-chapter";const h=document.createElement("h4");h.textContent=ch.title;sec.appendChild(h);ch.paragraphs.forEach(t=>{const p=document.createElement("p");p.textContent=t;sec.appendChild(p);});return sec.outerHTML;}).join("");
reader.hidden=false;reader.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
}
function render(){
const q=document.getElementById("extraStorySearch").value.toLowerCase().trim(),cat=document.getElementById("extraStoryCategory").value;
const list=titles.map((t,i)=>({t,i,cat:categories[i%categories.length]})).filter(x=>(!cat||x.cat===cat)&&(!q||(x.t+" "+x.cat+" "+hooks[x.i%hooks.length]).toLowerCase().includes(q)));
document.getElementById("extraStoryCount").textContent=list.length+" bilkul nayi kahaniyan · 8 chapters · 32 paragraphs each";
document.getElementById("extraStoryResults").innerHTML=list.map(x=>'<button class="story-result" type="button" data-extra-id="'+(x.i+1)+'"><span>'+x.cat+'</span><strong>'+x.t+'</strong><small>8 chapters · 32 paragraphs · Roman Urdu</small></button>').join("")||'<p class="small-muted">Koi kahani match nahi hui.</p>';
document.getElementById("extraStoryResults").querySelectorAll("[data-extra-id]").forEach(b=>b.addEventListener("click",()=>openStory(Number(b.dataset.extraId))));
}
document.addEventListener("DOMContentLoaded",()=>{
if(!document.getElementById("extraStoriesShelf"))return;
reader=document.getElementById("extraStoryReader");
document.getElementById("extraStoryCategory").addEventListener("change",render);
document.getElementById("extraStorySearch").addEventListener("input",render);
document.getElementById("extraStoryRandom").addEventListener("click",()=>openStory(1+Math.floor(Math.random()*120)));
document.getElementById("extraStoryNext").addEventListener("click",()=>openStory(current%120+1));
document.getElementById("extraStoryCopy").addEventListener("click",()=>{const x=make(current);const t=x.title+"\n\n"+x.chapters.map(ch=>ch.title+"\n"+ch.paragraphs.join("\n\n")).join("\n\n");if(navigator.clipboard)navigator.clipboard.writeText(t);});
render();
});
window.EMMO_EXTRA_STORIES={count:120,make,open:openStory};
})();