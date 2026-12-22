/* EMMO Offline Reply Vault.
   Locally composed Roman Urdu replies. These are prepared language patterns,
   not a local LLM and not a source of live or independently verified facts. */
(() => {
  "use strict";

  const OPEN = [
    "Acha suno, pehle is baat ko araam se samajhte hain. 🌸",
    "Oho, tumhara message mil gaya — chalo isay seedha aur useful banate hain. ✨",
    "Bilkul, is par thora detail se baat karte hain; jaldi mein conclusion nahi nikalte.",
    "Suno ji, pehle ek gehri saans aur phir maslay ko chhote hisson mein divide karte hain. 💗",
    "Chalo, aaj is topic ki confusion ko thora sa kam karte hain. 😄",
    "Aha, interesting sawal hai. Is ka practical angle bhi dekhte hain.",
    "Theek hai, tumhari baat ko step-by-step kholte hain — bina fazool technical lecture ke.",
    "Baat samajh aa gayi. Ab isay example, action aur ek choti si tip ke saath dekhte hain.",
    "Aray wah, dimaag ka naya tab open ho gaya. Chalo kaam ki baat shuru karte hain. 😅",
    "Suno, har problem ka ek manageable hissa hota hai. Pehle woh pakarte hain."
  ];

  const CLOSE = [
    "Aik waqt mein aik qadam. Consistency aksar speed se zyada kaam aati hai. 🌷",
    "Bas itna yaad rakho: perfect start zaroori nahi, clear next step zaroori hai.",
    "Aur haan, apni energy bachakar rakhna — har cheez ek hi sitting mein solve karna lazmi nahi. 💗",
    "Chalo, ab is idea ko practically apply karna hai. Tum kar sakti ho. ✨",
    "Agar pehli koshish perfect na ho to usay feedback samajhna, failure nahi.",
    "Thori si planning, thora sa sabr, aur phir ek solid attempt. ☕",
    "Aaj ka mission: ek useful step complete karo, baqi kal bhi ho sakta hai.",
    "Aur network ke baghair bhi itni baat yaad rakhna: tumhara next step tumhare control mein hai. 😄",
    "Khush raho, apna khayal rakho, aur chhoti progress ko bhi count karo. 🤍",
    "Bas ji, ab overthinking ko chai break do aur kaam ko ek chhota action. 😂"
  ];

  const BANKS = {
    general: {
      core: [
        "Is sawal ka best jawab context par depend karta hai. Pehle goal, available resources aur sab se bari rukawat identify karo. Jab yeh teen cheezein clear hoti hain to decision kaafi asaan ho jata hai.",
        "Seedhi baat yeh hai ke har option ko teen filters se dekho: kya yeh tumhara asal masla solve karta hai, kya isay maintain karna asaan hai, aur kya is ka koi hidden cost ya risk hai?",
        "Kisi bhi naye idea ko chhota experiment samajh kar test karna behtar hota hai. Pehle minimum version banao, us ka result dekho, phir usay improve karo.",
        "Confusion aksar tab hoti hai jab ek saath bohat saare decisions lene ki koshish hoti hai. Sab se pehle woh decision chuno jo baqi kaam ko asaan banata hai.",
        "Achi planning ka matlab har cheez pehle se predict karna nahi. Is ka matlab hai ke agar pehla plan kaam na kare to tumhare paas next step bhi ho.",
        "Apni priority ko ek sentence mein likho. Phir har idea ko check karo: kya yeh priority ko aage le ja raha hai, ya sirf busy rakh raha hai?",
        "Do options mein phansi ho to sirf faida mat dekho. Time, effort, reliability aur baad mein maintenance bhi compare karo.",
        "Bari problem ko chhote tasks mein tod do. Har task ka clear finish point rakho, warna kaam khatam hone ke bajaye bas lamba hota rehta hai.",
        "Jo cheez measure hoti hai usay improve karna asaan hota hai. Ek simple note rakho: kya try kiya, kya result aya, aur next time kya badalna hai?",
        "Is waqt sab se useful approach yeh hai ke assumptions ko facts na samjho. Pehle jo confirm hai woh likho, phir jo unknown hai usay test karo."
      ],
      examples: [
        "Misal ke taur par, agar tum kisi project ko start karna chahti ho to pehle us ka ek chhota working demo banao. Demo se pata chalega ke idea useful hai ya sirf sunne mein acha lag raha hai.",
        "Socho tumhare paas teen kaam hain. Jo kaam sab se zyada rukawat khol raha hai, usay pehle complete karo; baqi do kaam us ke baad tez ho sakte hain.",
        "Agar do products ya services compare karni hon to ek chhoti table banao: cost, quality, support, reliability aur long-term effort.",
        "Agar kisi baat ka jawab clear na ho to usay yes/no mein force mat karo. Pehle missing information ki list banao.",
        "Daily routine mein 20 minute ka focused session bhi kaafi useful ho sakta hai, bas us waqt notifications aur unnecessary tabs band rakho."
      ],
      actions: [
        "Abhi apna goal ek line mein likho. Us ke neeche teen chhote tasks likho aur sab se pehla task 15 minute mein start karo.",
        "Ek simple checklist banao: confirmed facts, unknown points, possible options, risks aur next action.",
        "Aaj sirf ek measurable target rakho. Jaise ek page complete karna, ek bug reproduce karna, ya ek important call karna.",
        "Agar kaam bohat bara lag raha hai to us ka sab se chhota version banao jo aaj complete ho sakta ho.",
        "Kaam complete hone ke baad ek minute review karo: kya kaam kiya, kya nahi kiya, aur agla attempt kis tarah behtar hoga?"
      ],
      caveats: [
        "Offline mode mein current prices, laws, schedules aur recent events verify nahi ho sakte. Aisi details ko official ya updated source se confirm karna zaroori hai.",
        "Yeh ek local prepared guide hai, full live AI reasoning nahi. Tumhare exact facts milne par online mode zyada specific jawab de sakta hai.",
        "Agar decision health, finance, legal matter ya safety se related ho to sirf is general offline guide par depend mat karna.",
        "Kisi bhi plan ko final karne se pehle apni real situation, budget, time aur limitations ke saath match karna."
      ],
      humour: [
        "Aur haan, planning ke naam par 47 tabs khol kar khud ko project manager declare mat kar dena. 😂",
        "Brain ko bhi kabhi kabhi refresh chahiye hota hai. Har thought ko urgent notification mat banao. 😅",
        "Checklist itni lambi na ho ke checklist complete karne ke liye alag project banana par jaye.",
        "Overthinking ka software uninstall karna mushkil hai, lekin us ki notifications mute ki ja sakti hain. 😄",
        "Kaam ko itna complicated mat banao ke masla solve hone se pehle us ka sequel release ho jaye."
      ]
    },
    funny: {
      core: [
        "Funny jawab ka asli formula timing, exaggeration aur halka sa unexpected twist hai. Mazaaq tab acha lagta hai jab target situation ho, kisi ki izzat ya personal weakness nahi.",
        "Ek pyara roast woh hota hai jo sun kar banda hansay bhi aur dosti bhi kharab na ho. Is liye line short, playful aur situation-based rakho.",
        "Comedy mein pehle normal scene set hota hai, phir ek chhoti si ulat baat aati hai. Isi contrast se punchline banti hai.",
        "Agar kisi ko hansana hai to us ki rozmarra ki funny aadat ko cartoon-level exaggerate karo, lekin insult ya sharmindagi ki taraf mat le jao.",
        "Meme-worthy line mein ek clear setup aur ek clean punch hota hai. Lambi explanation punchline ka maza kam kar deti hai.",
        "Friendly teasing ka golden rule: agar saamne wala na hansay to foran tone soft kar do. Mazaaq ka maqsad connection hai, competition nahi.",
        "Ek funny kahani mein character ka chhota sa goal, ek unexpected problem aur akhir mein harmless twist rakho.",
        "Roast ko spicy banane ke liye wording smart rakho, personal attack nahi. Dosti ka Wi-Fi strong rehna chahiye.",
        "Jab koi chhoti si baat ko bohat serious bana de, us scene ko dramatic film trailer jaisa describe karna aksar funny hota hai.",
        "Best funny response woh hai jo message ka jawab bhi de aur mood ko halka bhi kar de."
      ],
      examples: [
        "Example: 'Tumhara confidence dekh kar lagta hai Google bhi tum se directions poochta hoga.' Yeh playful exaggeration hai, personal insult nahi.",
        "Example: 'Main ne kaam kal karna tha, kal ne kaha pehle aaj se appointment lo.' Is mein everyday delay ko twist diya gaya hai.",
        "Example: 'Mera alarm roz mujhe jagata hai, phir main usay ignore karke us ki feelings hurt kar deta hoon.'",
        "Example: 'Plan itna zabardast tha ke execution ne dekh kar sick leave apply kar di.'",
        "Example: 'Wi-Fi ka signal ek bar aya, phir aise gaya jaise rishtedaar bill dekh kar chale jate hain.'"
      ],
      actions: [
        "Kisi friend ke liye roast chahiye to us ki harmless habit batao — late hona, chai peena ya over-planning. Us par clean one-liner ban sakti hai.",
        "Funny message ko 1-2 lines mein rakho. Punchline ke baad extra explanation mat do.",
        "Agar group chat mein bhejna hai to aisa joke chuno jo sab ko samajh aaye aur kisi ek ko target na kare.",
        "Ek mini scene likho: character, problem, dramatic reaction, unexpected ending. Is formula se bohat se original jokes ban sakte hain.",
        "Punchline ko bol kar parho. Agar sentence bolne mein natural nahi lagta to wording simple kar do."
      ],
      caveats: [
        "Main offline hoon, is liye kisi current viral meme ya trend ka latest reference verify nahi kar sakti.",
        "Roast ko affectionate rakho. Body, disability, religion, poverty ya kisi sensitive personal trait par mazaaq karna avoid karo.",
        "Agar kisi ne serious ya emotional baat ki ho to us waqt roast se pehle empathy dena zyada zaroori hai.",
        "Har banda ek jaisa humour pasand nahi karta. Tone saamne wale ke comfort ke mutabiq rakhna."
      ],
      humour: [
        "Aur agar joke par koi na hansay to keh dena: 'Yeh premium humour tha, tumhara device basic version par chal raha hai.' 😂",
        "Comedy ka server local hai, lekin punchline unlimited data par chalti hai. 😜",
        "Bas itna yaad rakho: joke funny ho, court evidence na ban jaye. 😂",
        "Agar sab chup ho jayein to samajh lena punchline ne bhi silent mode laga liya. 🔕",
        "Aaj ki taraf se ek free reminder: khud par hans lena bhi emotional intelligence ka premium feature hai."
      ]
    },
    emotion: {
      core: [
        "Sab se pehle, tumhari feeling ko foran chhota ya bekaar kehna zaroori nahi. Kabhi kabhi dil ko solution se pehle yeh ehsaas chahiye hota hai ke us ki baat suni ja rahi hai.",
        "Agar dil bhaari hai to ek hi waqt mein poori zindagi solve karne ka pressure mat lo. Filhal jo cheez sab se zyada takleef de rahi hai, usay naam dena pehla qadam ho sakta hai.",
        "Har pareshani tumhari ghalti nahi hoti. Kuch situations doosron ke decisions, timing ya circumstances ki wajah se bhi mushkil hoti hain.",
        "Emotions kabhi kabhi facts ko bohat loud bana dete hain. Is ka matlab yeh nahi ke tumhari feeling jhooti hai; bas faisla karne se pehle thora pause madad kar sakta hai.",
        "Thakan, neend ki kami aur stress mil kar chhoti baat ko bhi bohat bara bana sakte hain. Apne jism aur dimaag dono ka khayal rakhna zaroori hai.",
        "Agar kisi se misunderstanding hui hai to pehle apni feeling aur apni need alag alag samjho. Phir baat karna zyada asaan hota hai.",
        "Tumhein har waqt strong dikhne ki zaroorat nahi. Kisi trusted insan se baat karna bhi himmat ka hissa hai.",
        "Aaj ka din mushkil ho sakta hai, lekin ek mushkil din tumhari poori kahani ka faisla nahi karta.",
        "Jab thoughts bohat tez hon to unhein paper par likhna madadgar ho sakta hai. Dimaag mein ghoomti baat likhne se thori clear nazar aati hai.",
        "Apni value ko kisi ek person's reply, mood ya approval ke saath attach mat karo. Tumhari izzat aur worth is se zyada hai."
      ],
      examples: [
        "Agar kisi ka reply na aaye to foran yeh conclusion mat nikalo ke tum important nahi. Pehle doosri possible wajah socho, phir zaroorat ho to calmly pooch lo.",
        "Agar poora kaam pending ho to sirf aglay 10 minute ka target rakho. Chhoti progress stress ko manageable banati hai.",
        "Agar rona aa raha hai to safe jagah par thora waqt do. Apni feeling ko forcefully suppress karna zaroori nahi.",
        "Agar kisi baat par gussa hai to message turant send karne ke bajaye draft mein likh kar 10 minute baad dobara parho.",
        "Agar tanhai mehsoos ho rahi hai to ek trusted person ko simple message bhejo: 'Mera mood theek nahi, thori baat kar sakte ho?'"
      ],
      actions: [
        "Pani piyo, shoulders relax karo aur 5 slow breaths lo. Phir apne aap se poochho: abhi mujhe comfort chahiye, solution chahiye, ya kisi apne ki company?",
        "Jo baat tum control nahi kar sakti usay ek taraf likho; jo chhota action tum le sakti ho usay doosri taraf.",
        "Aaj kisi trusted insan se 5 minute baat karne ka plan banao. Sab kuch explain karna zaroori nahi; bas connection maintain karo.",
        "Apne liye ek gentle boundary choose karo — jaise abhi heated message ka reply nahi dena, ya thori der phone se break lena.",
        "Agar feelings rozmarra zindagi ko bohat affect kar rahi hain to qualified mental-health professional ya trusted support se baat karna useful ho sakta hai."
      ],
      caveats: [
        "Agar tumhein apni safety ka khatra ho ya khud ko nuqsan pohanchane ka khayal aa raha ho to abhi kisi trusted insan ko batao aur local emergency help lo. Akelay mat raho.",
        "Yeh supportive offline guide hai, therapy ya professional care ka replacement nahi.",
        "Kisi relationship ka faisla sirf ek message ya ek moment ki bunyaad par mat karo; pattern aur safety dono dekho.",
        "Apni feelings ko judge karne ke bajaye unhein samajhne ki koshish karo."
      ],
      humour: [
        "Aur haan, dil ko thori chai aur dimaag ko thora airplane mode kabhi kabhi zaroori hota hai. ☕",
        "Aaj overthinking ko overtime approve mat karna — us ki salary already bohat zyada hai. 😅",
        "Apne aap se waise hi baat karo jaise apni best friend se karti ho. Itni sakhti HR policy mein bhi allowed nahi. 💗",
        "Har thought ko breaking news mat samjho; kuch thoughts bas dimaag ki random notifications hoti hain.",
        "Rest lena laziness nahi. Phone bhi low battery par power-saving mode lagata hai, tum bhi insan ho."
      ]
    },
    study: {
      core: [
        "Parhai mein sab se pehle concept samajhna hota hai, sirf line ya definition yaad karna nahi. Jab concept clear ho jaye to examples aur questions solve karna asaan ho jata hai.",
        "Ek topic ko teen rounds mein parho: pehle overview, phir detail, aur akhir mein book band karke apni zuban mein explain karo. Teesra round sab se useful test hai.",
        "Agar chapter bara hai to usay headings aur subheadings mein divide karo. Har heading ke liye 2-3 key points likho aur unhein apne words mein samjho.",
        "Mistakes ko mark karna learning ka important hissa hai. Sirf correct answer dekh kar aage mat barho; yeh samjho ke pehle wali approach kahan miss hui.",
        "Practice spaced repetition ke saath karo: aaj seekho, kal revise karo, phir kuch din baad bina notes dekhe recall karo.",
        "English ya language practice mein reading ke saath writing aur speaking bhi zaroori hain. Har din chhota paragraph likho aur usay loud read karo.",
        "Maths mein formula yaad karne ke saath units, given values aur required answer ko alag likhna confusion kam karta hai.",
        "Exam prep ka best plan woh hai jo realistic ho. Din bhar ke 12 ghante plan karne se behtar 3 focused sessions complete karna hai.",
        "Active recall ka simple matlab hai notes band karke khud se sawal poochna. Is se pata chalta hai ke asal mein kya yaad hai.",
        "Jab question tough ho to usay parts mein tod do: kya given hai, kya find karna hai, aur kaunsa concept apply hota hai?"
      ],
      examples: [
        "Example: kisi science topic ko pehle 3 lines mein define karo, phir ek real-life example do, phir apne words mein explain karo ke process kaise hota hai.",
        "Maths question mein pehle Given, Required aur Formula likho. Values substitute karne se pehle units check karo.",
        "English vocabulary ke liye sirf word meaning yaad mat karo; us word ka apna sentence banao aur aglay din dobara use karo.",
        "History ya theory chapter ke liye timeline, cause, event aur result ki four-column table banao.",
        "Revision ke waqt 20 minute study aur 5 minute short break ka simple cycle try karo."
      ],
      actions: [
        "Aaj ek topic choose karo. 20 minute read, 5 minute break, 10 minute active recall, aur akhir mein 3 practice questions solve karo.",
        "Jo 5 terms mushkil lagti hain un ki glossary banao: word, simple meaning, example aur apna sentence.",
        "Apni mistakes ki mini notebook rakho. Har mistake ke saamne likho: concept miss hua, calculation, reading ya time management?",
        "Agar exam qareeb hai to topics ko easy, medium aur difficult mein sort karo; pehle high-value difficult areas par focused time do.",
        "Mujhe chapter ka naam ya exact question offline mode mein batao; main general method aur practice structure de sakti hoon, lekin current syllabus verify nahi kar sakti."
      ],
      caveats: [
        "Exact board syllabus, paper pattern aur exam dates waqt ke saath badal sakte hain; updated official source se confirm karna.",
        "Har subject ka best study method alag ho sakta hai. Science mein diagrams, maths mein practice, aur languages mein regular use zyada madad karta hai.",
        "Sirf hours count karna learning ka perfect measure nahi. Recall aur solved questions behtar progress indicators hain.",
        "Agar kisi formula ya definition ki accuracy important ho to apni textbook ya teacher ke notes se cross-check karna."
      ],
      humour: [
        "Book kholte hi neend aa jaye to pehle chair badal kar dekho; shayad chair hi sleep mode activate karti ho. 😂",
        "Exam ke ek din pehle poori kitab ko dekh kar us se aankhon hi aankhon mein syllabus negotiate mat karna.",
        "Highlighter se poori kitab yellow kar dogi to notes nahi, traffic signal ban jayega. 😄",
        "Calculator tumhara dost hai, lekin har question mein us se emotional support nahi mangna.",
        "Parhai ka boss fight chapter ka last exercise hota hai — lekin practice se us ka health bar bhi kam hota hai."
      ]
    },
    tech: {
      core: [
        "Technical issue solve karne ka reliable tareeqa hai pehle error reproduce karna, phir exact message note karna, aur us ke baad ek waqt mein sirf ek setting change karna.",
        "Agar website ya app load nahi hoti to frontend, API, environment variables aur external assets ko alag alag test karo. Is se pata chalta hai problem kis layer mein hai.",
        "Code change karne se pehle current working version ka backup rakho. Phir chhota patch banao aur usay syntax check aur test se verify karo.",
        "Environment variable ka naam aur us ki secret value alag cheezein hain. Secret ko public repository, screenshot ya chat mein paste mat karo.",
        "Browser cache aur service worker purani files dikha sakte hain. Cache version badalna, service worker update aur hard refresh kabhi kabhi zaroori hotay hain.",
        "API issue mein status code, response body aur server logs teen useful clues hain. Sirf frontend error text par depend mat karo.",
        "3D model loading mein file URL, CORS, model size, viewer runtime aur browser WebGL support alag alag check karna chahiye.",
        "Database change mein pehle schema inspect karo, phir migration ko test environment par chalao, aur akhir mein constraints aur data integrity verify karo.",
        "Agar deploy fail ho to build logs aur runtime logs ko alag dekho. Build pass hone ka matlab yeh nahi ke har runtime integration bhi sahi hai.",
        "Mobile issue ko desktop se assume mat karo. Touch input, viewport height, memory aur network speed real phone par test karna."
      ],
      examples: [
        "Example: agar page khul raha hai magar AI button fail hai to pehle /api/health check karo, phir browser Network tab mein /api/chat ka status dekho.",
        "Example: 404 ka matlab requested path nahi mila; 500 server-side failure; 401/403 permissions; 429 request limit. Exact response body phir bhi read karo.",
        "Example: model card khali ho to model URL ko browser mein alag open karo, phir console mein CORS, decoder ya WebGL errors check karo.",
        "Example: deploy green ho lekin old page dikhe to hard refresh karo, phir DevTools Application mein service worker version check karo.",
        "Example: database ORA error aaye to pehle column/table name aur current schema verify karo; blind replace karna risk barha sakta hai."
      ],
      actions: [
        "Exact error copy karo, us ka page/step note karo, aur recent change identify karo. Phir ek minimal reproduction banao.",
        "Git branch ya backup create karo; changes ko ek coherent patch mein rakho aur syntax/test run kar ke hi merge karo.",
        "API keys ko provider dashboard se generate aur Vercel/Netlify Environment Variables mein set karo; code mein hardcode mat karo.",
        "Browser mein hard refresh, console, Network tab aur Application/Service Worker section check karo.",
        "Production database, secrets ya user data par experiment mat karo. Pehle test copy ya staging environment use karo."
      ],
      caveats: [
        "Offline mode latest package documentation, cloud limits, provider API changes ya live deployment status verify nahi kar sakta.",
        "Secret keys ko message mein bhejna safe nahi. Sirf variable names share karo, actual value provider dashboard mein enter karo.",
        "Agar code production mein hai to destructive command chalane se pehle backup aur rollback plan hona chahiye.",
        "Yeh debugging framework hai; exact fix ke liye full error text, relevant code aur environment details chahiye hotay hain."
      ],
      humour: [
        "Developer ka sab se purana dost: 'Have you tried turning it off and on again?' Lekin is dafa pehle logs bhi dekh lena. 😂",
        "Bug kabhi akela nahi aata; woh apne do cousins aur ek dependency issue ko saath lata hai.",
        "Ek waqt mein paanch settings change karna aisa hai jaise andhere mein saari keys ghuma kar kehna lock kyun nahi khul raha. 😅",
        "Console error ko ignore karna aisa hai jaise car dashboard par warning light ko sticker se cover kar dena.",
        "Production par 'bas ek chhota sa test' kabhi kabhi full season finale ban jata hai. 😄"
      ]
    },
    game: {
      core: [
        "Gaming mein improvement ka simple formula hai: controls comfortable rakho, ek skill par focus karo, aur har round ke baad apni ek mistake identify karo.",
        "High score chase karne se pehle survival aur consistency build karo. Pehle stable rounds, phir speed aur difficulty increase karo.",
        "Level-based game mein map, enemy pattern aur reward timing yaad karna reflex se bhi zyada useful ho sakta hai.",
        "Agar mobile par khel rahi ho to touch targets bade, controls screen ke kinare se door aur action area clear hona chahiye.",
        "Daily mission chhota rakho. Jaise 3 rounds, 1 personal-best attempt, ya 5 minute practice. Roz thora progress long session se behtar ho sakta hai.",
        "Power-up ko foran use karna hamesha best nahi. Us waqt save karo jab obstacle ya boss phase zyada difficult ho.",
        "Game difficult ho to speed aur difficulty settings ko apni skill ke mutabiq adjust karna cheating nahi; learning curve ka hissa hai.",
        "Leaderboard ka maqsad apne pichlay score se improve karna bhi hai. Har player ko top rank par hona zaroori nahi.",
        "Pause aur resume ka use karo, khaas taur par mobile par. Battery, heat aur attention ko ignore karna gaming ko uncomfortable bana sakta hai.",
        "Ek game mechanic samajh kar doosray round mein apply karo. Random button pressing se zyada focused practice kaam karti hai."
      ],
      examples: [
        "Snake mein corners se pehle route plan karo aur apni tail ke around safe loop ka space rakho.",
        "Tic-Tac-Toe mein pehle opponent ki winning threat block karo; har turn par random open cell choose mat karo.",
        "Ball Bounce mein paddle ko ball ke neeche rakhne ke saath us ke angle ko control karo; center hit aur edge hit ka result alag hota hai.",
        "Hidden-object game mein poori scene ko left-to-right scan karo aur hint ko tab use karo jab search kaafi der se stuck ho.",
        "Memory game mein cards ko row-wise ya column-wise groups mein yaad rakho; har reveal ke waqt ek mental map update karo."
      ],
      actions: [
        "Aaj ek game choose karo, teen rounds khelo, aur har round ke baad apni sab se bari mistake ek line mein note karo.",
        "Pehle Easy/Normal par controls smooth karo; jab survival stable ho jaye tab Hard ya Pro unlock karo.",
        "Apna previous best score dekho aur next target sirf 5-10 percent higher rakho.",
        "Sound aur vibration ko apne device aur comfort ke mutabiq set karo. Dono optional hone chahiye.",
        "Short break lo, phir ek fresh attempt. Tilt ho kar lagatar restart karna score improve nahi karta."
      ],
      caveats: [
        "Offline game scores aur badges sirf isi browser/device mein save rehte hain; account ya cloud sync configured nahi.",
        "Different phone sizes aur touch sampling ki wajah se controls ka feel alag ho sakta hai.",
        "High score ke liye device ko overheat karna ya break skip karna zaroori nahi.",
        "Game tips general hain; kisi specific level ka exact map ya balance update live internet ke baghair verify nahi ho sakta."
      ],
      humour: [
        "Snake ko itna ghuma diya ke woh khud Google Maps se route poochne laga. 🐍😂",
        "Tic-Tac-Toe mein computer ko harao, lekin jeet ke baad usay 'skill issue' ka message bhejne ki zaroorat nahi. 😜",
        "Ball paddle miss ho to ball ko blame mat karo — woh bhi apna career bana rahi hai. 🏀",
        "Game over screen ko personal dushman mat samjho; woh bas tumhara next challenge announce karti hai.",
        "Pro mode tab unlock karo jab Easy mode tumhein chai bana kar dene lage. 😂"
      ]
    },
    islamic: {
      core: [
        "Deeni baat mein sab se aham cheez adab aur source ki accuracy hai. Qur'an ki ayat, sahih Hadith aur personal dua ko ek jaisa label nahi karna chahiye.",
        "Agar tum dua chahti ho to apne alfaaz mein Allah se khair, hidayat, afiyat, sabr aur asani maang sakti ho. Isay personal dua ke taur par hi samjho.",
        "Ibadat aur daily routine ko sustainable rakhna behtar hai. Chhota amal jo consistency se ho, usay apni capacity ke mutabiq maintain karna asaan hota hai.",
        "Kisi maslay ka shar'i hukm poochna ho to madhhab, context aur exact situation matter kar sakti hai. Baghair source ke final fatwa dena theek nahi.",
        "Dua ke saath practical koshish bhi rakho: mashwara, planning, amanat, insaf aur apne huqooq ka khayal.",
        "Deen ko samajhne mein reliable translation, recognized scholar aur primary sources ko preference do; social media clips ko complete context samajh lena risky ho sakta hai.",
        "Agar tum kisi mushkil mein ho to Allah se madad maangna, trusted insan se mashwara aur zaroori practical step lena saath chal sakte hain.",
        "Islamic reminder ko gentle aur hopeful rakho. Kisi ki personal struggle ko shame ya judgement ka sabab nahi banana chahiye.",
        "Kisi dua ka Arabic matn, reference ya authenticity important ho to exact source verify karna chahiye; sirf yaad se attribution dena durust nahi.",
        "Achi niyyat ke saath apne ikhlaq, sachai aur logon ke huqooq ka khayal rakhna bhi daily spiritual practice ka hissa hai."
      ],
      examples: [
        "Personal dua ka example: 'Ya Allah, mere liye jo behtar ho usay asaan farma, mere dil ko sukoon de, aur mujhe sahi faisla karne ki samajh ata farma.' Yeh personal wording hai, Qur'an ya Hadith ka quote nahi.",
        "Agar kisi Arabic dua ka reference poochna ho to us ka exact Arabic text aur source check karo; translation ko original mat samjho.",
        "Agar kisi maslay mein ikhtilaf ho to pehle sawal ko exact define karo, phir trusted scholar se apne context ke mutabiq poochho.",
        "Daily reminder ke liye ek chhota amal choose karo aur usay regular schedule ke saath joro, magar apni capacity aur responsibilities ko bhi samjho.",
        "Agar kisi se narazgi hai to maafi, boundaries aur insaf ko alag alag samjho; sulah ka matlab harm ko ignore karna nahi."
      ],
      actions: [
        "Aaj apni personal dua apne alfaaz mein likho aur usay Qur'an/Hadith reference ke baghair personal dua ke taur par save karo.",
        "Agar exact deeni reference chahiye to Arabic wording, surah/kitab aur reliable source confirm kiye baghair forward mat karo.",
        "Rozmarra ke liye ek manageable ibadat ya zikr ka target choose karo aur usay consistency ke saath rakho.",
        "Fiqhi ya family matter mein apni exact situation likh kar qualified scholar se mashwara lo.",
        "Kisi ke liye dua ke saath ek practical kindness bhi karo — madad, achha rawayya ya kisi ka haq ada karna."
      ],
      caveats: [
        "Is offline response mein di gayi dua personal wording hai; ise Qur'anic ayat ya Hadith keh kar quote nahi kiya ja raha.",
        "Main offline mode mein Hadith grading, fatwa, moon-sighting announcement ya latest religious calendar verify nahi kar sakti.",
        "Fiqhi rulings mein details aur scholarly differences ho sakte hain; recognized scholar se confirm karna behtar hai.",
        "Deeni matn ko forward karne se pehle Arabic, translation aur source alag alag verify karo."
      ],
      humour: [
        "Dua ke saath apni alarm clock bhi set kar lena — alarm ko bhi tawakkul ke saath ek zimmedari di gayi hai. 😊",
        "Reminder itna chhota rakho ke phone notification dekh kar phone khud bhi mutmain ho jaye. 😄",
        "Niyyat clear, schedule realistic aur chai side par — routine ko manageable rakho. ☕",
        "Deeni reminder ko lecture nahi, narmi aur achhay akhlaq ke saath share karo.",
        "Aur haan, forward karne se pehle reference check karna — har WhatsApp message mufti nahi hota. 😅"
      ]
    }
  };

  const LAYOUTS = ["guide", "checklist", "conversational", "direct"];

  const VARIANT_COUNT = Object.values(BANKS).reduce((total, bank) => {
    return total + OPEN.length * CLOSE.length * bank.core.length * bank.examples.length *
      bank.actions.length * bank.caveats.length * bank.humour.length;
  }, 0);

  // No-repeat guard: yaad rakhta hai ke pichle kuch replies ka core text kya tha,
  // taake ek hi core line baar baar na aaye.
  const recentCores = [];
  const recentReplies = [];

  function uniquePick(list, seed, salt) {
    let attempt = 0;
    let chosen = pick(list, seed, salt);
    while (recentCores.includes(chosen) && attempt < list.length) {
      attempt += 1;
      chosen = pick(list, seed + attempt * 104729, salt);
    }
    return chosen;
  }

  function echoFor(raw, cleanPrompt, seed) {
    if (!cleanPrompt) return "Tumhari baat samajh aa gayi, chalo aage barhte hain.";
    const tail = raw.length > 180 ? "…" : "”";
    const variants = [
      "Tumhara message: “" + cleanPrompt + tail,
      "Sawal note kar liya: “" + cleanPrompt + tail,
      "Acha, yeh topic tum ne uthaya hai: “" + cleanPrompt + tail + " — chalo isay tolte hain.",
      "“" + cleanPrompt + tail + " — is par mera offline guide neeche hai."
    ];
    return pick(variants, seed, 7);
  }

  function normalize(text) {
    return String(text || "").toLowerCase().normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/(plz|pls)/g, "please")
      .replace(/(thnx|thx|shukriyaaa)/g, "thanks")
      .replace(/(plz|pleasee)/g, "please")
      .replace(/(mazak|mazaq|mzaak)/g, "joke")
      .replace(/(hansao|hasao|hansna)/g, "laugh")
      .replace(/(udaas|udas|sadly)/g, "sad")
      .replace(/(parhai|padhai|study)/g, "study")
      .replace(/(masla|problem|issue|error)/g, "problem")
      .replace(/[^\p{L}\p{N}\s?!.😂😅🤣]/gu, " ").replace(/\s+/g, " ").trim();
  }

  const INTENT_RULES = [
    ["greeting", 8, /^(hi|hello|hey|salam|assalam|aoa|good morning|good evening|salam alaikum)\b/],
    ["thanks", 8, /\b(thanks|thank you|shukriya|jazakallah)\b/],
    ["joke", 7, /\b(joke|funny|laugh|comedy|meme|mazak|roast|banter)\b|😂|🤣/],
    ["emotion", 7, /\b(sad|udaas|rona|pareshan|tension|gham|anxiety|lonely|akela|stress|hurt|ghabra)\b/],
    ["islamic", 7, /\b(dua|allah|islam|namaz|quran|hadith|sunnah|roza|salah|wazu|zikr)\b/],
    ["study", 6, /\b(study|parhai|exam|homework|math|english|science|chapter|lesson|assignment|formula)\b/],
    ["tech", 6, /\b(code|website|app|html|css|javascript|sql|api|vercel|github|deploy|error|bug|database|oracle|apex|wifi|phone|computer)\b/],
    ["game", 6, /\b(game|gaming|khelo|level|score|snake|arcade|tetris|chess)\b/],
    ["recipe", 5, /\b(recipe|cook|cooking|biryani|chai|food|ingredients|khana)\b/],
    ["travel", 5, /\b(travel|trip|hotel|flight|safar|tour|destination)\b/],
    ["howto", 4, /\b(how to|kaise|kaisay|steps|guide|tareeqa|method)\b/],
    ["yesno", 3, /\b(yes or no|should i|kya main|karun|karoon|theek hai)\b/]
  ];

  function detectIntent(text) {
    const q = normalize(text);
    const scores = INTENT_RULES.map(([intent, weight, pattern]) => ({
      intent, score: pattern.test(q) ? weight + Math.min(3, (q.match(pattern) || []).length - 1) : 0
    })).sort((a,b) => b.score - a.score);
    return scores[0]?.score ? scores[0].intent : "general";
  }

  function topicFor(text) {
    const intent = detectIntent(text);
    return ({ joke: "funny", emotion: "emotion", islamic: "islamic", study: "study", tech: "tech", game: "game",
      recipe: "general", travel: "general", howto: "general", greeting: "general", thanks: "general", yesno: "general" })[intent] || "general";
  }

  function hashText(value) {
    let hash = 2166136261;
    for (const char of String(value || "")) {
      hash ^= char.codePointAt(0);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }

  function pick(list, seed, salt) {
    const mixed = (seed + Math.imul(salt + 1, 2654435761)) >>> 0;
    return list[mixed % list.length];
  }

  function build(userText, options = {}) {
    const raw = String(userText || "").trim();
    const topic = topicFor(raw);
    const bank = BANKS[topic] || BANKS.general;
    const sequence = Math.max(0, Number(options.sequence) || 0);
    const seed = (hashText(raw) + Math.imul(sequence + 1, 7919)) >>> 0;
    const depth = options.depth || "auto";
    const long = depth === "long" || (depth === "auto" && raw.split(/\s+/).length > 5);
    const detailed = depth === "detailed" || long;
    const cleanPrompt = raw.replace(/[\r\n]+/g, " ").slice(0, 180);
    const topicHeadings = {
      general: "Practical guide",
      funny: "Funny jawab mode 😂",
      emotion: "Dil aur feelings ka gentle guide",
      study: "Study coach mode 📚",
      tech: "Tech troubleshooting mode 🛠️",
      game: "Gaming coach mode 🎮",
      islamic: "Islamic reminder • source-aware 🤲"
    };
    const heading = topicHeadings[topic] + " — " + pick(OPEN, seed, 0);
    const echo = echoFor(raw, cleanPrompt, seed);
    let coreText = uniquePick(bank.core, seed, 1);
    let exampleText = uniquePick(bank.examples, seed, 2);
    const actionText = uniquePick(bank.actions, seed, 3);
    const caveatText = uniquePick(bank.caveats, seed, 4);
    const humourText = uniquePick(bank.humour, seed, 5);
    const closeText = uniquePick(CLOSE, seed, 6);

    const answerFirst = {
      emotion: "Pehla jawab: abhi ek chhota pause lo, pani piyo, aur kisi trusted insan se baat karo. Tumhari feeling ko ignore karna zaroori nahi.",
      study: "Pehla qadam: exact question ko Given, Required aur Concept mein divide karo; phir concept samajh kar ek worked example solve karo.",
      tech: "Pehla qadam: exact error reproduce karo, full error text note karo, aur recent change identify karo. Ek waqt mein ek fix test karo.",
      islamic: "Pehla jawab: narmi, sachai aur achhay akhlaq ko apnao. Qur'an/Hadith ka exact matn ya reference verify kiye baghair quote nahi karungi.",
      game: "Pehla qadam: objective aur controls samjho, phir ek short practice round khelo. Har attempt ke baad sirf ek cheez improve karo.",
      funny: "Pehla jawab: joke ko short, playful aur situation-based rakho; punchline ko personal insult na banao.",
      yesno: "Pehla jawab: bina goal aur risk samjhe yes/no guess nahi karungi; pehle decision ka context clear karna hoga.",
      general: "Pehla jawab: apna goal aur exact constraint clear karo; phir sab se chhota practical next step choose karo."
    };
    if (intent === "recipe") answerFirst.general = "Pehla jawab: ingredients aur cooking time pehle ready karo; phir recipe ko preparation, cooking aur final seasoning mein divide karo.";
    if (intent === "travel") answerFirst.general = "Pehla jawab: destination, dates aur budget pehle fix karo. Current fares, visa rules aur opening hours offline verify nahi ho sakte.";
    if (intent === "howto") answerFirst.general = "Pehla jawab: task ko 3-5 small steps mein todo, pehla step complete karo, phir result check karke agla step lo.";
    if (!options.wantsImage) coreText = answerFirst[intent] || answerFirst.general;

    const directReplies = {
      greeting: ["Hello! Main yahin hoon. Kya help chahiye? 🌸", "Wa alaikum assalam! Batao, kis cheez mein madad karun? 🤍"],
      thanks: ["You are very welcome! Khushi hui ke madad kar saki. 💗", "Koi baat nahi — jab chaho pooch lena. 🌷"],
      joke: ["Teacher: Homework kahan hai? Student: Sir, cloud mein save tha… badal baras gaye. 😂", "Mera focus itna loyal hai ke kaam dekhte hi mujhe chhor kar chala jata hai. 🤣"],
      yesno: ["Seedha yes/no dene ke liye thora context chahiye. Faislay ka goal aur risk bata do.", "Abhi itni information nahi ke responsible yes/no doon. Ek line mein situation clear kar do."]
    };
    if (directReplies[intent] && !options.wantsImage) {
      const reply = pick(directReplies[intent], seed, 41) + " " + uniquePick(OPEN, seed, 42) + " " + uniquePick(CLOSE, seed, 43);
      if (!recentReplies.includes(reply)) { recentReplies.push(reply); if (recentReplies.length > 50) recentReplies.shift(); return reply; }
    }

    recentCores.push(coreText, exampleText, actionText, caveatText, humourText, closeText);
    while (recentCores.length > 50) recentCores.shift();

    if (options.wantsImage) {
      coreText = "Offline mode mein main actual image render ya edit nahi kar sakti. Lekin tumhara idea text mein prepare kar sakti hoon: subject, style, background, colors aur composition likh kar rakh lo; image service reconnect ho to isi brief ko use karo.";
      exampleText = "Example brief: “High-quality, detailed illustration; clean composition; natural lighting; balanced colors; subject clearly visible; no unwanted text or watermark.” Isay apni required style ke mutabiq edit karna.";
    } else if (/429|quota|rate.?limit|resource.?exhausted/i.test(String(options.error?.message || options.error || ""))) {
      coreText = "AI service ki request limit ya quota abhi hit ho sakti hai. Yeh local response hai; main server ki live quota ya reset time nahi dekh sakti.";
    }

    const layout = LAYOUTS[(seed >>> 4) % LAYOUTS.length];
    let blocks;
    if (depth === "short") {
      blocks = [heading, coreText, closeText];
    } else if (!detailed) {
      blocks = [heading, echo, coreText, exampleText, actionText, humourText, closeText];
    } else if (layout === "checklist") {
      blocks = [
        heading,
        echo,
        coreText,
        exampleText,
        "Action checklist:\n• " + actionText + "\n• " + caveatText,
        humourText,
        closeText
      ];
    } else if (layout === "direct") {
      blocks = [heading, echo, coreText, exampleText, actionText, caveatText, closeText];
    } else if (layout === "conversational") {
      blocks = [heading, echo, coreText, exampleText, actionText, humourText, closeText];
    } else {
      blocks = [heading, echo, coreText, exampleText, actionText, caveatText, humourText, closeText];
    }
    return blocks.join("\n\n");
  }

  function* enumerate(topic, limit = Infinity) {
    const bank = BANKS[topic];
    if (!bank) return;
    const orders = {
      guide: [0, 1, 2, 3, 4, 5, 6],
      checklist: [0, 1, 3, 2, 4, 5, 6],
      conversational: [0, 1, 2, 3, 5, 4, 6],
      direct: [0, 1, 2, 3, 6, 4, 5]
    };
    let emitted = 0;
    for (const open of OPEN)
      for (const core of bank.core)
        for (const example of bank.examples)
          for (const action of bank.actions)
            for (const caveat of bank.caveats)
              for (const humour of bank.humour)
                for (const close of CLOSE)
                  for (const layout of LAYOUTS) {
                    const parts = [open, core, example, action, caveat, humour, close];
                    yield orders[layout].map(index => parts[index]).join("\n\n");
                    if (++emitted >= limit) return;
                  }
  }

  window.EMMO_OFFLINE_RESPONSES = Object.freeze({
    build,
    variantCount: VARIANT_COUNT * LAYOUTS.length,
    baseCombinationCount: VARIANT_COUNT,
    topicNames: Object.keys(BANKS),
    enumerate,
    categoryCount: Object.keys(BANKS).length,
    normalize,
    detectIntent,
    layoutCount: LAYOUTS.length,
    description: "Locally composed Roman Urdu replies: multiple layouts, rotating sections and a no-repeat guard. Prepared phrase banks, not a live AI model."
  });
  document.addEventListener("DOMContentLoaded", () => {
    const status = document.getElementById("offlineVaultStatus");
    if (status) status.textContent = "Offline Reply Vault ready • " + LAYOUTS.length + " reply layouts • no-repeat guard active";
  });
})();
