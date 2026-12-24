/* Original, family-safe offline talk cards for EMMO. All entries are first-party text. */
(() => {
  "use strict";
  const split = (s) => s.trim().split("\n").map(x => x.trim()).filter(Boolean);
  const jokes = split(`
1. Teacher: Homework kahan hai? Student: Sir, ghar par hai. Main to school aa gaya.
2. Ammi: Room saaf karo. Main: Pehle room ko bata do, main aa rahi hoon.
3. Alarm roz bajta hai; uthna meri taraf se abhi pending approval hai.
4. Chai itni garam thi ke cup ne bhi kaha, pehle thora cool down.
5. Cat ne laptop par baith kar kaha, ab meeting meri hai.
6. Main ne fridge khola; light jal gayi, dinner phir bhi nahi mila.
7. Pencil ka mood off tha; uski point hi nahi ban rahi thi.
8. Book ne kaha, mujhe judge mat karo, cover se aage bhi kahani hai.
9. Wi-Fi slow tha; ghar walon ne pehli baar ek doosre ko dekha.
10. Homework ne mujhe dekha aur khud hi kal par chala gaya.
11. Biscuit chai mein gira; ab woh dunk ka champion hai.
12. Mobile 1% par tha; meri himmat bhi battery saver par chali gayi.
13. Mirror ne kaha, smile free hai, roz use kiya karo.
14. Fan itna tez chal raha tha ke hawa ne seat belt maang li.
15. Roti gol na bani; map samajh kar sab ne appreciate ki.
16. Maths ka sawal mushkil tha; calculator ne bhi break maang li.
17. Plant ko pani diya; us ne kaha, shukriya, ab thora dhoop bhi.
18. Sunday itni jaldi guzra jaise kisi ne fast-forward daba diya.
19. Chappal gum hui; ghar mein sab ne detective ban kar search shuru ki.
20. Main ne kaha diet start; samosay ne kaha, kal se pakka.
21. Pencil sharpener thak gaya; roz kisi ki point banaata hai.
22. Clock ne kaha, main rukta nahi, tum hi late ho.
23. Phone ne selfie dekhi aur bola, camera ko bhi rest do.
24. Soup ne spoon se kaha, tumhare bina main stir nahi ho sakta.
25. School bag itna bhaari tha ke us ne khud trolley maang li.
26. Aaj main productive thi; teen lists banayi aur unhein decorate bhi kiya.
27. Tomato blush kar gaya kyun ke salad ne uski tareef kar di.
28. Traffic light ne red pe kaha, bas ab sab ko pause chahiye.
29. Bread ne toaster mein kaha, mujhe tan karna zaroori tha?
30. Homework aur main dost hain; dono ek doosre ko kal milte hain.
31. Cat ne keyboard par walk ki; ab email mein paw-sitive energy hai.
32. Barish aayi; umbrella ne kaha, aaj meri duty ka din hai.
33. Pencil gum hui; eraser ne kaha, main uski mistakes miss karunga.
34. Chai ka cup khali hua; dil ne refill ka request bhej diya.
35. Pillow ne kaha, tumhari best ideas hamesha sone se pehle kyun aati hain?
36. Main ne book kholi; neend ne foran attendance laga di.
37. Shoes ne kaha, chalo walk par; feet ne kaha, pehle permission.
38. Phone silent tha; phir bhi notifications mere khayalon mein aa rahi thin.
39. Sandwich ne kaha, mujhe beech mein mat bolo, main layered hoon.
40. Camera ne kaha, pose simple rakho, confidence automatic hai.
41. Choti si nap li; aankh khuli to calendar ne next chapter khol diya.
42. Doodh ubla; stove ne kaha, main ne to warning di thi.
43. Pencil ka exam acha gaya; us ne har jawab point par diya.
44. Socks ki pair alag ho gayi; ab dono long-distance relationship mein hain.
45. Fridge mein cake tha; self-control ne chhutti ki application de di.
46. Main ne room tidy kiya; purani cheezein ne reunion party rakh li.
47. Notebook ne kaha, mere andar bohat thoughts hain, bas handwriting samajh lo.
48. Shampoo ne conditioner se kaha, tumhare bina baal rough meeting karte hain.
49. Calendar ne kaha, dates yaad rakhna mera kaam hai, tumhara nahi.
50. Umbrella khul gaya; hawa ne kaha, welcome to kite club.
51. Main ne exercise ka video dekha; body ne kaha, dekhna bhi start hai.
52. Tea bag ne cup mein kaha, mujhe steep thoughts aa rahe hain.
53. Pencil box khula; sab pens ne group photo bana li.
54. Chocolate ne kaha, main mood ka chhota sa sunshine hoon.
55. Mirror ne kaha, aaj tumhari smile meri favourite reflection hai.
56. Dustbin ne kaha, mere paas har roz naye ideas aate hain, sab reject ho jate hain.
57. Computer ne sneeze kiya; kisi ne kaha, lagta hai usay a virus hai.
58. Main ne jaldi uthne ka plan banaya; alarm ne screenshot save kar liya.
59. Plate ne spoon se kaha, dinner mein tumhari stirring performance zabardast thi.
60. Pillow ne alarm se kaha, please hum dono ko thora aur waqt do.
61. School bell boli, break time; books ne bhi khushi se sigh ki.
62. Orange ne apple se kaha, tum itne serious kyun? Thora zest lao.
63. Main ne kaha, aaj no sweets; mithai ne bas door se hello kaha.
64. Fan aur AC mein debate hui; hawa ne dono ko cool rehne ko kaha.
65. Eraser ne pencil se kaha, ghalti kar lo, main yahin hoon.
66. Laptop ne kaha, mere paas bohat tabs hain, mujhe bhi holiday chahiye.
67. Popcorn ne movie se kaha, main har scene mein excited ho jata hoon.
68. Main ne ghar mein cheez dhoondi; woh haath mein hi thi, classic mystery.
69. Shoes ne socks ko kaha, hum hamesha saath chalte hain.
70. Calendar ka favourite song? Another day, another date.
71. Rice cooker ne kaha, main pressure mein bhi achha kaam karta hoon.
72. Pencil ne ruler se kaha, tumhari life bohat straight hai.
73. Cat ne mirror dekha; usay laga, ghar mein ek aur superstar hai.
74. Main ne pani peena yaad rakha; bottle ne standing ovation di.
75. Raat ne kaha, dreams ka time hai, kal phir fresh start karna.
`).map(line => line.replace(/^\d+\.\s*/, ""));
  const riddles = split(`
Kis cheez ke daant hain magar woh kha nahi sakti?::Kanghi.
Kis cheez ke haath hain magar woh taali nahi baja sakti?::Ghadi.
Main jitna sukhata hoon, utna geela hota hoon. Main kya hoon?::Towel.
Aisi cheez jo toot jaye to awaaz nahi karti?::Khamoshi.
Kis cheez ka chehra aur do haath hain magar jism nahi?::Ghadi.
Main bina pair ke bhaagta hoon aur bina munh ke bolta hoon.::Pani.
Kis cheez ko jitna nikaalo, woh utni bari hoti jati hai?::Gaddha.
Kis cheez ki gardan hai magar sar nahi?::Bottle.
Aisi cheez jo tumhari hai magar doosre zyada bulate hain?::Tumhara naam.
Kis cheez mein shehar hain magar ghar nahi, darya hain magar pani nahi?::Naqsha.
Main roz aata hoon magar kabhi rukta nahi.::Kal.
Kis cheez ko band karo to bhi woh chalti rehti hai?::Ghadi.
Kis cheez ka aik aankh hai magar woh dekh nahi sakti?::Sui.
Main bina paron ke urta hoon aur bina aankhon ke rota hoon.::Badal.
Kis cheez ka munh hai magar woh kha nahi sakti?::Darya.
Aisi cheez jo roshni mein tumhare saath hoti hai aur andhere mein gayab?::Parchhai.
Main jitna barhta hoon, utna kam nazar aata hoon.::Andhera.
Kis cheez ko likha ja sakta hai magar padha nahi ja sakta?::Taqdeer (paheli ka lafzi jawab).
Aisi cheez jo subah chaar, dopahar do aur shaam teen pairon par chalti hai?::Insaan (paheli ka riwayati jawab).
Kis cheez ka sir bhi hai, dum bhi, magar jism nahi?::Sikka.
Main ghar mein rehta hoon, darwaza nahi; khulta hoon, tala nahi.::Kitab.
Kis cheez ko kholte hi tum us mein chale jate ho?::Chhatri.
Kis cheez ka rang safed, kaam roshni dena aur jalne par chhoti hoti jana?::Mombatti.
Kis cheez ka pet hai magar woh khati nahi?::Dhol.
Main pani mein paida hota hoon, pani mein mar jata hoon.::Namak.
Kis cheez ke panne hain magar woh darakht nahi?::Kitab.
Kis cheez ka dil hota hai magar dhadakta nahi?::Patta.
Aisi cheez jo har ghar mein hoti hai magar kabhi ghar se bahar nahi jati?::Deewar.
Kis cheez ko jitna share karo, woh utni barhti hai?::Khushi.
Main chup rehta hoon, magar tumhari tasveer dikha deta hoon.::Aaina.
Kis cheez ka koi wazan nahi, phir bhi der tak pakar nahi sakte?::Saans.
Kis cheez ke bohat se keys hain magar tala nahi kholti?::Piano.
Main hawa mein hota hoon aur tum mujhe dekh nahi sakte.::Khushboo.
Kis cheez ki aik ring hoti hai magar ungli nahi?::Telephone.
Aisi cheez jo har waqt aage barhti hai, kabhi peeche nahi?::Waqt.
Main jitna purana hota hoon, utni qeemti kahaniyan rakhta hoon.::Purani kitab.
Kis cheez ko pair nahi, phir bhi ghar ke har kamray mein jati hai?::Roshni.
Kis cheez ka munh band ho to sab theek, khul jaye to pani bahar?::Nal.
Main tumhare paas hota hoon, magar tum mujhe dekh nahi sakte.::Hawa.
Aisi cheez jo raat ko aati hai aur subah chali jati hai?::Neend.
Kis cheez ka head aur tail hai magar body nahi?::Sikka.
Kis cheez mein jitna zyada likho, utni jagah kam hoti hai?::Notebook.
Main bina zubaan ke tumhari baat dohra sakta hoon.::Echo.
Kis cheez ki chaabi hoti hai magar tala nahi?::Keyboard ki key.
Aisi cheez jo bina pair ke ghar ghar ghoomti hai?::Khabar.
Kis cheez ko khaane se pehle todna zaroori hota hai?::Anda.
Main andhere mein chamakta hoon, din mein chup jata hoon.::Sitara.
Kis cheez ka rang badalta hai aur mausam batata hai?::Thermometer.
Kis cheez ka ghar peeth par hota hai?::Kachhua.
Kis cheez ko bharte jao to woh halki hoti jati hai?::Gubara (hawa bharne par).
Main roz tumhare saath chalti hoon, magar kabhi thakti nahi.::Parchhai.
Kis cheez ka mooh hai magar daant nahi, aur pani rok sakti hai?::Bori.
Kis cheez ke pair nahi, magar charpai par soti hai?::Chadar.
Aisi cheez jo toot kar hi kaam aati hai?::Anda (khana banane ke liye).
Kis cheez ko jitna saaf karo, woh aur chamakti hai?::Sheesha.
Main khud nahi bolta, magar sawalon ke jawab mein madad karta hoon.::Dictionary.
Kis cheez ke andar duniya hai, magar woh chhoti si screen hai?::Mobile.
Kis cheez ka rang nahi, magar har rang ko dikha sakti hai?::Roshni.
Kis cheez ko kaato to woh roti nahi, tum rone lagte ho?::Piyaz.
Kis cheez ke baghair message nahi bhej sakte, magar khud message nahi?::Keyboard.
Aisi cheez jo khud geeli hoti hai, magar doosron ko sukhaati hai?::Towel.
Kis cheez ki do aankhen hain magar woh dekh nahi sakti?::Scissors.
Main jahan jata hoon, tumhare qadam ke nishan reh jate hain.::Ret.
Kis cheez mein sur hotay hain magar woh gaati nahi?::Music sheet.
Kis cheez ka pet khali ho to awaaz zyada aati hai?::Dhol.
Aisi cheez jo roz chhoti hoti hai jab tak khatam na ho?::Mombatti.
Main tumhari har baat sunta hoon, magar jawab nahi deta.::Deewar.
Kis cheez ko tum pakar nahi sakte, lekin mehsoos kar sakte ho?::Hawa.
Kis cheez ka aik pair hai aur topi bhi, magar woh chalti nahi?::Mushroom.
Kis cheez ko kholna asaan aur band karna mushkil ho sakta hai?::Raaz.
Main paani ke upar chalta hoon, magar geela nahi hota.::Parchhai.
Kis cheez ke andar pages hain, magar internet nahi chalta?::Diary.
Kis cheez ko jitna baantoge, utna tumhare paas bhi rahega?::Ilm.
Main aasmaan mein hoon, raat ko nazar aata hoon, din mein bhi hota hoon.::Chaand (din mein kabhi nazar aa sakta hai).
Kis cheez ka rang hara hota hai, aur woh kaatne par bhi barhti rehti hai?::Ghaas.
Aisi cheez jo tumhare saath hai, magar tum usey kabhi aaj nahi dekh sakte?::Mustaqbil.
Kis cheez ke pankh nahi, phir bhi parindon ko uraati hai?::Hawa.
`);
  const would = split(`
Ek saal tak roz favourite dessert ya roz favourite drink?
Ek din ke liye parindon ki tarah urhna ya machhli ki tarah tairna?
Har kitab ki zubaan samajhna ya har instrument bajana?
Apni perfect holiday paharon mein ya samandar ke paas?
Ek haftay bina phone ya ek haftay bina meethi cheez?
Har roz naya outfit ya har roz nayi book?
Past ka aik din dekhna ya future ka aik din?
Bohat pyari singing voice ya bohat khoobsurat drawing skill?
Ek chhota pet dragon ya ek bolne wali billi?
Barish mein chai ya sardi mein garam chocolate?
Ek din invisible ya ek din super fast?
Har language samajhna ya har animal ki awaaz samajhna?
Apna treehouse ya apna secret library room?
Har subah sunrise ya har shaam sunset dekhna?
Aik saal free books ya aik saal free art supplies?
Har din picnic lunch ya har din movie night?
Ek magic pencil jo sab draw kare ya magic notebook jo sab yaad rakhe?
Duniya ke tamam flowers ke naam ya tamam stars ke naam?
Snow mein khelna ya beach par sandcastle banana?
Ek din apne favourite character ke saath ya apne favourite singer ke saath?
Har sawal ka jawab ya har mushkil ka creative hal?
Ek chhota robot helper ya ek friendly fairy helper?
Har din 10 minute extra neend ya 10 minute extra playtime?
Apni birthday party garden mein ya rooftop par?
Aik din bina homework ya aik din bina chores?
Har week nayi jagah explore ya har week nayi recipe try?
Ek magical bag jo snacks de ya ek bag jo books de?
Ek din time slow karna ya ek din time fast karna?
Har season ka favourite fruit ya har season ka favourite flower?
Ek room full of cushions ya ek room full of fairy lights?
Har din surprise letter ya har din surprise sticker?
Kisi bhi photo mein jump karna ya kisi bhi painting mein enter karna?
Aik din dolphin ke saath ya aik din horse ke saath?
Hamesha perfect handwriting ya hamesha perfect memory?
Apne ghar mein mini cinema ya mini art studio?
Aik din no chores ya aik din no waiting?
Har month naya board game ya naya craft kit?
Clouds par walk ya rainbow par slide?
Apni favourite kahani ka ending choose karna ya uska hero banna?
Ek hi rang ke kapray hamesha ya har din rainbow colours?
Ek magic garden ya ek magic kitchen?
Aik week no alarm ya aik week no traffic?
Har roz fresh flowers ya har roz fresh fruit basket?
Aik din museum tour ya aik din science centre?
Apna naam sitaron mein likhna ya apni drawing gallery mein dekhna?
Ek special talent instantly seekhna ya ek wish poori karna?
Hamesha perfect weather ya hamesha perfect playlist?
Bohat bara puzzle solve karna ya bohat mushkil riddle?
Apni favourite dish khud banana ya chef se banwana?
Aik din jungle safari ya aik din aquarium visit?
Har roz ek naya joke ya ek nayi paheli?
Aik pet rabbit ya aik pet kitten?
Apni life ka soundtrack ya apni life ki storybook?
Har din sunset photo ya sunrise sketch?
Har week ek handwritten letter ya ek handmade card?
Aik din apne favourite teacher ke saath ya favourite artist ke saath?
Aik house with a slide ya house with a secret passage?
Aik magic umbrella jo barish rokay ya jo rainbow banaye?
Har din ek naya plant ya ek nayi kitab?
Aik din bina screen ya aik din bina clock?
Ek chhoti boat ya ek hot-air balloon ride?
Apne favourite city ka food tour ya art tour?
Ek perfect garden ya perfect reading nook?
Ek din sab log tumhari drawings dekhein ya tumhari stories?
Aik box full of memories ya aik box full of future surprises?
Har mahina ek naya skill ya har mahina ek nayi jagah?
Aik din sea turtles ke saath ya butterflies ke garden mein?
Aik magical camera ya magical paintbrush?
Aik din no exams ya aik din no deadlines?
Aik chhoti cabin in the woods ya ek cozy apartment in a city?
Apne friends ke saath treasure hunt ya family ke saath picnic?
Har din ek new riddle ya ek new recipe?
Aik din super strong ya aik din super creative?
Favourite movie ka alternate ending ya favourite book ka extra chapter?
Ek din sari duniya ki art galleries ya sari duniya ke gardens?
Aik saal free stationery ya free storybooks?
Ek chhota indoor garden ya balcony full of plants?
`);
  const kind = split(`
Tumhari ahmiyat kisi result, number ya doosre ki rai se kam nahi hoti.
Aaj jitna ho saka, utna kaafi hai. Apne aap ko narmi do.
Tum seekh rahi ho, aur seekhne ka har chhota qadam qeemti hai.
Agar aaj mushkil lag raha hai to break lena bhi samajhdari hai.
Tumhari muskurahat khoobsurat hai, magar tumhara araam bhi zaroori hai.
Apni raftaar par chalo; har phool apne waqt par khilta hai.
Tum sawal poochti ho, is ka matlab tumhara zehan curious hai.
Ghalti tumhari pehchan nahi; woh sirf seekhne ka aik hissa hai.
Tumhari baat sunne ke qabil hai. Apne dil ko jagah do.
Aaj apne liye aik chhoti si achhi cheez zaroor karo.
Tum mein nayi cheezein seekhne ki salahiyat hai.
Har din perfect hona zaroori nahi.
Tum jitni kindness doosron ko deti ho, utni khud ko bhi do.
Aik chhoti progress bhi progress hoti hai.
Tumhari creativity ko space chahiye, pressure nahi.
Jab thak jao to ruk kar saans lena bilkul theek hai.
Tum apni kahani ki hero ho, apne andaaz mein.
Apne aap se wohi narmi se baat karo jo dost se karti ho.
Tumhari value kisi comparison se decide nahi hoti.
Aaj ka din naya mauqa hai, bina kisi pressure ke.
Tumhari curiosity tumhein bohat door le ja sakti hai.
Agar plan badal jaye to bhi tumhara safar khatam nahi hota.
Tumhare ideas sunne layak hain.
Khushi chhoti cheezon mein bhi mil sakti hai.
Tum apni feelings ko samajhne ka waqt deserve karti ho.
Aaj ek glass pani aur ek gehri saans se shuru karo.
Tumhare andar sabr aur himmat dono ke beej hain.
Tumhara best hona zaroori nahi, tumhara apna hona kaafi hai.
Har mushkil ka jawab foran milna zaroori nahi.
Tumhari mehnat nazar aaye ya na aaye, uski ahmiyat hai.
Aaj thora sa hansna bhi ek achha plan hai.
Tum nayi koshish kar sakti ho, jab tum ready ho.
Aik page, aik line, aik chhota qadam bhi shuruat hai.
Tumhara dil bhi care deserve karta hai.
Apni pasand aur apni awaaz ko ahmiyat do.
Tum kisi se peeche nahi; tum apne safar par ho.
Aaj khud ko judge karne ke bajaye samajhne ki koshish karo.
Tumhari kindness ek khoobsurat quality hai.
Agar jawab nahi pata to seekhne ka darwaza khula hai.
Tum apne liye achhi dost ban sakti ho.
Thori si dhoop, thora pani, thora araam — tum bhi plant ki tarah care deserve karti ho.
Tumhara din dheema ho sakta hai, bekaar nahi.
Apni chhoti jeet ko notice karna mat bhoolna.
Tumhari imagination ek gift hai.
Jo cheez aaj nahi hui, usay kal ki ek nayi koshish rehne do.
Tumhare paas apni khushi banane ke chhote tareeqe hain.
Tum apne emotions ko naam de kar unhein samajh sakti ho.
Har kisi ka learning style alag hota hai; apna style dhoondo.
Tumhara sawal poochna bilkul theek hai.
Aaj apni favourite cheez ke liye paanch minute nikaalo.
Tum kisi ko smile de sakti ho aur khud bhi smile deserve karti ho.
Tumhari chhoti chhoti koshishen mil kar bari progress banti hain.
Apne aap ko waqt dena selfish nahi.
Tumhari story abhi likhi ja rahi hai.
Kabhi kabhi kuch na karna bhi zaroori rest hota hai.
Tumhare paas dobara shuru karne ka haq hamesha hai.
Aaj apni pasand ka rang choose karo.
Tum apni boundaries rakh sakti ho aur phir bhi kind reh sakti ho.
Tumhari feelings ko izzat milni chahiye.
Har din ek naya lesson la sakta hai, chahe woh chhota ho.
Tumhare andar creative solutions dhoondhne ki taqat hai.
Apni energy ko bachana bhi smart choice hai.
Tumhara naam kisi list mein pehla ho ya na ho, tum important ho.
Aaj apne liye ek gentle reminder: tum kaafi ho.
Tumhari laughter room ko halka kar sakti hai.
Jab kuch samajh na aaye to pehle aik chhota sawal poochho.
Tumhari honesty tumhari strength ho sakti hai.
Tum kisi bhi waqt madad maang sakti ho.
Aik achha din banane ke liye perfect plan zaroori nahi.
Tumhari mehnat ka phal waqt ke saath aa sakta hai.
Tum apne dreams ko chhote steps mein badal sakti ho.
Aaj kisi ek achhi baat ko yaad rakhna.
Tumhein har waqt strong dikhna zaroori nahi.
Tum apni khushi ke liye jagah bana sakti ho.
Tumhara araam bhi tumhari zimmedari ka hissa hai.
Apni progress ko kal wali apni self se compare karo, kisi aur se nahi.
Aik pyari si dua: Allah tumhare dil ko sukoon aur tumhare raaste ko asani ata farmaye.
Aaj khud ko credit do ke tum yahan tak aayi ho.
Tumhare paas seekhne, badalne aur muskurane ke naye mauqe hain.
`);
  const data = { jokes, riddles: riddles.map(x => { const i=x.indexOf("::"); return {q:x.slice(0,i), a:x.slice(i+2)}; }), would, kind };
  const count = Object.values(data).reduce((n, a) => n + a.length, 0);
  window.EMMO_TALK_VAULT_DATA = Object.freeze(data);
  window.EMMO_TALK_VAULT_COUNT = count;
  if (count < 300) console.error("EMMO offline talk vault needs at least 300 entries; found", count);
})();
