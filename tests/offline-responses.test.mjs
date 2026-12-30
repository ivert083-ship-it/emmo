import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
const code=await readFile(new URL("../public/assets/offline-responses.js",import.meta.url),"utf8");
const sandbox={window:{},document:{addEventListener(){}}};vm.runInNewContext(code,sandbox);
const vault=sandbox.window.EMMO_OFFLINE_RESPONSES;
test("offline reply vault provides more than 100,000 locally composed variations",()=>{
 assert.ok(vault);assert.ok(vault.variantCount>=100000);assert.ok(vault.categoryCount>=9);
 assert.match(vault.description,/not a live AI model/i);
});
test("a joke request returns an actual joke, not writing advice",()=>{
 const reply=vault.build("Mujhe aik joke sunao");assert.match(reply,/😂/);
 assert.match(reply,/Teacher|Ammi|Doctor|Computer|Dost/i);
 assert.doesNotMatch(reply,/joke likhne ka formula|timing, exaggeration|joke banane ka tareeqa/i);
});
test("a biryani request returns ingredients and cooking steps",()=>{
 const reply=vault.build("biryani kaise banti hai?");
 for(const re of [/Chicken Biryani/i,/Samaan:/i,/chicken/i,/chawal/i,/masala/i,/dum dein/i])assert.match(reply,re);
 assert.doesNotMatch(reply,/options compare|compare karna|options ko/i);
});
const COMMON_QUESTIONS=[
 ["joke","Mujhe aik joke sunao"],["joke","Joke batao"],["joke","Tell me a joke"],["joke","Koi chutkula suna do"],["joke","Aik funny joke chahiye"],["joke","Latifa sunao"],
 ["recipe","Biryani kaise banti hai?"],["recipe","Chicken karahi ki recipe batao"],["recipe","Chai kaise banate hain?"],["recipe","Daal chawal banane ka tareeqa"],["recipe","Pasta ki recipe batao"],["recipe","How do I cook an omelette?"],
 ["islamic","Allah se dua kaise mangun?"],["islamic","Fajr namaz ka tareeqa batao"],["islamic","Quran parhne ka reminder do"],["islamic","Roza rakhne ki niyat kya hai?"],["islamic","Sunnah aur hadith ka matlab samjhao"],["islamic","Wazu kaise karte hain?"],
 ["emotion","Mera dil udaas hai"],["emotion","I feel very sad"],["emotion","Mujhe tension ho rahi hai"],["emotion","I am lonely"],["emotion","Main bohat pareshan hoon"],["emotion","I feel stressed today"],
 ["study","Math homework mein help chahiye"],["study","Exam study plan banao"],["study","English grammar samjhao"],["study","Science chapter revise karna hai"],["study","Parhai mein focus kaise karun?"],["study","Assignment complete karne ka plan do"],
 ["tech","Vercel deployment error aa raha hai"],["tech","API bug debug karo"],["tech","Website ka HTML CSS issue hai"],["tech","JavaScript code samjhao"],["tech","Oracle APEX database query"],["tech","GitHub par app deploy kaise karun"],
 ["game","Snake game ka score kaise barhaun?"],["game","Mujhe game khelna hai"],["game","Tic tac toe strategy batao"],["game","Arcade game mein next level kaise jeetun?"],["game","Ball bounce game tips"],
 ["general","Friendship kya hoti hai?"],["general","Plan my day"],["general","Mujhe ek birthday wish likh do"],["general","How can I save money?"],["general","What is kindness?"],["general","Mujhe simple daily routine banao"],["general","Plants ko pani kitna dena chahiye?"],["general","My phone battery is low"],["general","Multan mein bazaar kahan hai?"]
];
test("50 common questions get the right offline intent",()=>{
 assert.equal(COMMON_QUESTIONS.length,50);
 for(const [category,question] of COMMON_QUESTIONS){
  assert.equal(vault.classify(question),category,"wrong intent: "+question);
  const reply=vault.build(question,{sequence:11,depth:"short"});assert.ok(reply.length>30,"empty reply: "+question);
  if(category==="joke")assert.match(reply,/😂|Teacher|Ammi|Doctor|Computer|Dost/i);
  if(category==="recipe")assert.match(reply,/Samaan:|Chicken Biryani|Omelette|Pasta|Chai|Daal/i);
 }
});
test("offline long replies remain category-aware and substantial",()=>{
 const fun=vault.build("Mujhe ek funny roast line aur mazedar jawab chahiye",{sequence:1,depth:"long"});
 const study=vault.build("Mujhe exam ke liye study plan aur maths practice chahiye",{sequence:2,depth:"long"});
 const tech=vault.build("Vercel deployment ka API error debug karna hai",{sequence:3,depth:"long"});
 for(const reply of [fun,study,tech]){assert.ok(reply.length>500);assert.ok(reply.split("\n\n").length>=6);}
 assert.match(fun,/joke|roast|funny|mazak|punchline/i);assert.match(study,/parhai|topic|practice|revision|study/i);assert.match(tech,/error|API|server|browser|debug/i);
});
test("offline picture failure keeps the simple child-facing message",async()=>{
 const app=await readFile(new URL("../public/assets/app.js",import.meta.url),"utf8");
 assert.match(app,/Picture is not ready now[.] Try again soon[.]/);
 assert.match(app,/appendMessage\("ai", "Picture is not ready now[.] Try again soon[.]"\)/);
 assert.doesNotMatch(app,/showAiFailure|ai-error-chip|ai-error-actions|Use offline reply instead/);
});
test("offline Islamic guidance labels personal dua wording and avoids fake attribution",()=>{
 const reply=vault.build("Allah se dua aur Islamic reminder do",{sequence:5,depth:"long"});
 assert.match(reply,/offline|dua|Allah/i);assert.doesNotMatch(reply,/Sahih Hadith ke mutabiq yeh lafz/i);
});
