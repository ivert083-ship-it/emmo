/* Fashion Doll — full-body, fully clothed Pakistani outfit dress-up.
   Outfit references below link to free Pexels photos; the dress-up figure is original SVG art. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const PALETTE = [
    {name:"Rose",value:"#d96b91",accent:"#f8d5e1"},
    {name:"Royal Blue",value:"#426eaf",accent:"#dce9ff"},
    {name:"Emerald",value:"#287c65",accent:"#c5e8d7"},
    {name:"Lavender",value:"#987ab9",accent:"#e8def8"},
    {name:"Mustard",value:"#c38a2b",accent:"#f4e2ad"},
    {name:"Maroon",value:"#7d2948",accent:"#f1c3d2"},
    {name:"Ivory",value:"#e9dfce",accent:"#a78b62"},
    {name:"Black",value:"#34313b",accent:"#c9a4b5"},
    {name:"Pista",value:"#9ab8a0",accent:"#edf5e6"},
    {name:"Teal",value:"#287f8b",accent:"#bfe5e7"},
    {name:"Fuchsia",value:"#c21872",accent:"#ffd0e8"},
    {name:"Mehndi Green",value:"#526b35",accent:"#e1d7a3"},
    {name:"Champagne",value:"#d8bd91",accent:"#fff0d2"},
    {name:"Sky Blue",value:"#8bbde5",accent:"#e6f5ff"},
    {name:"Peach",value:"#efaa91",accent:"#ffe0d4"},
    {name:"Coral",value:"#e76d63",accent:"#ffe0dc"},
    {name:"Navy",value:"#172b55",accent:"#d8e2ff"},
    {name:"Sapphire",value:"#1457a6",accent:"#d4e5ff"},
    {name:"Turquoise",value:"#28a6a1",accent:"#d3f5f0"},
    {name:"Mint",value:"#a7d8c4",accent:"#effcf5"},
    {name:"Lilac",value:"#c3a2df",accent:"#f3e9ff"},
    {name:"Dusty Pink",value:"#c78391",accent:"#f8e0e5"},
    {name:"Wine",value:"#5d183c",accent:"#e9c3d5"},
    {name:"Copper",value:"#ad623f",accent:"#f3d0b5"},
    {name:"Silver",value:"#9ba4b2",accent:"#f1f3f7"},
    {name:"Gold",value:"#b58a36",accent:"#f8e8b6"},
    {name:"Olive",value:"#777b3b",accent:"#e7e5b5"},
    {name:"Powder Blue",value:"#b6cfe8",accent:"#f1f7ff"},
    {name:"Plum",value:"#633b70",accent:"#e8d5ef"},
    {name:"Chocolate",value:"#654334",accent:"#ead5c5"},
    {name:"Cherry",value:"#ad1738",accent:"#ffd7e0"},
    {name:"Aqua",value:"#6bc7c8",accent:"#e0ffff"},
    {name:"Butter Yellow",value:"#f0d77b",accent:"#fff6d5"}
  ];

  const OUTFITS = [
    {id:"lawn-floral",name:"Lawn Floral 3-Piece",category:"Daily",cut:"straight",color:"#5d91a9",accent:"#f0d5b2",print:"floral",dup:true,wide:false,detail:"Printed lawn shirt, trouser aur matching dupatta."},
    {id:"embroidered-straight",name:"Embroidered Straight Suit",category:"Daily",cut:"straight",color:"#426eaf",accent:"#e6d7b5",print:"ornate",dup:true,wide:false,detail:"Straight kameez with neckline aur daaman embroidery."},
    {id:"anarkali",name:"Anarkali Frock",category:"Frocks",cut:"anarkali",color:"#987ab9",accent:"#f4d5ea",print:"floral",dup:true,wide:true,detail:"Full flare Anarkali frock with soft dupatta."},
    {id:"angrakha",name:"Angrakha Frock",category:"Frocks",cut:"angrakha",color:"#7d2948",accent:"#e7c8d1",print:"ornate",dup:true,wide:true,detail:"Wrap-style front, tassels aur embroidered border."},
    {id:"kalidar",name:"Kalidar Peshwas",category:"Frocks",cut:"kalidar",color:"#9ab8a0",accent:"#e7d7a7",print:"floral",dup:true,wide:true,detail:"Panelled peshwas with flowing flare."},
    {id:"eid-pastel",name:"Eid Pastel Chiffon",category:"Festive",cut:"anarkali",color:"#b6a6ce",accent:"#f7e7eb",print:"sparkle",dup:true,wide:true,detail:"Pastel chiffon look with soft embroidered detailing."},
    {id:"farshi",name:"Farshi Shalwar Suit",category:"Traditional",cut:"farshi",color:"#34313b",accent:"#d8a0ad",print:"ornate",dup:true,wide:true,detail:"Long embroidered shirt, wide farshi shalwar aur dupatta."},
    {id:"gharara",name:"Gharara Set",category:"Traditional",cut:"gharara",color:"#c38a2b",accent:"#f3e5bb",print:"ornate",dup:true,wide:true,detail:"Shorter formal kameez with gharara flare."},
    {id:"velvet-formal",name:"Velvet Formal Suit",category:"Formal",cut:"formal",color:"#5b315f",accent:"#e2bd76",print:"royal",dup:true,wide:false,detail:"Rich velvet look with gold-style border."},
    {id:"royal-red",name:"Royal Red Wedding Set",category:"Formal",cut:"kalidar",color:"#8e2639",accent:"#edc67b",print:"royal",dup:true,wide:true,detail:"Festive red peshwas with a gold-inspired finish."},
    {id:"black-embroidered",name:"Black Embroidered 3-Piece",category:"Formal",cut:"straight",color:"#30313c",accent:"#d6a2b3",print:"ornate",dup:true,wide:false,detail:"Black suit with pink and silver-inspired embroidery."},
    {id:"white-sage",name:"White & Sage Suit",category:"Daily",cut:"straight",color:"#e8e3d6",accent:"#73917d",print:"floral",dup:true,wide:false,detail:"Light sage and ivory embroidered outfit."},
    {id:"mustard-frock",name:"Mustard Printed Frock",category:"Frocks",cut:"kalidar",color:"#bd8528",accent:"#382b36",print:"floral",dup:true,wide:true,detail:"Mustard frock, dark contrast detail aur dupatta."},
    {id:"co-ord",name:"Modern Co-ord Set",category:"Modern",cut:"coord",color:"#287f8b",accent:"#d7eef0",print:"minimal",dup:false,wide:false,detail:"Contemporary long top with matching trousers."},
    {id:"long-robe",name:"Modest Long Abaya",category:"Modern",cut:"abaya",color:"#313344",accent:"#b8a4cf",print:"minimal",dup:false,wide:true,detail:"Full-length modest robe with matching head scarf."},
    {id:"winter",name:"Winter Shawl Suit",category:"Winter",cut:"straight",color:"#6a526d",accent:"#dfc6d1",print:"geometric",dup:true,wide:false,detail:"Warm-toned suit with shawl and cuff detail."},
    {id:"chikankari",name:"Chikankari Lawn Suit",category:"Daily",cut:"straight",color:"#e8e3d6",accent:"#73917d",print:"ornate",dup:true,wide:false,detail:"Soft chikankari-inspired neckline and sleeves."},
    {id:"ajrakh",name:"Ajrak Print 3-Piece",category:"Traditional",cut:"straight",color:"#8e2639",accent:"#f0d5b2",print:"geometric",dup:true,wide:false,detail:"Sindhi ajrak-inspired deep red and ivory print."},
    {id:"sindhi",name:"Sindhi Mirror Work Frock",category:"Traditional",cut:"kalidar",color:"#287f8b",accent:"#f4e2ad",print:"sparkle",dup:true,wide:true,detail:"Colourful mirror-work inspired kalidar frock."},
    {id:"peshwas",name:"Classic Bridal Peshwas",category:"Formal",cut:"kalidar",color:"#8e2639",accent:"#edc67b",print:"royal",dup:true,wide:true,detail:"Floor-length peshwas with ornate gold border."},
    {id:"mehndi",name:"Mehndi Yellow Gharara",category:"Festive",cut:"gharara",color:"#c38a2b",accent:"#287c65",print:"floral",dup:true,wide:true,detail:"Mustard mehndi gharara with green accents."},
    {id:"nikah",name:"Nikah Ivory Anarkali",category:"Formal",cut:"anarkali",color:"#e9dfce",accent:"#b58a36",print:"royal",dup:true,wide:true,detail:"Ivory anarkali with champagne embroidery."},
    {id:"barat",name:"Barat Red Lehenga Look",category:"Formal",cut:"kalidar",color:"#ad1738",accent:"#f8e8b6",print:"royal",dup:true,wide:true,detail:"Red bridal-style flared outfit with gold details."},
    {id:"walima",name:"Walima Pastel Peshwas",category:"Formal",cut:"kalidar",color:"#c3a2df",accent:"#fff0d2",print:"sparkle",dup:true,wide:true,detail:"Pastel lavender formal peshwas."},
    {id:"eid-green",name:"Eid Emerald Suit",category:"Festive",cut:"straight",color:"#287c65",accent:"#f8e8b6",print:"ornate",dup:true,wide:false,detail:"Emerald three-piece with festive embroidery."},
    {id:"eid-pink",name:"Eid Pink Sharara",category:"Festive",cut:"gharara",color:"#c21872",accent:"#ffd0e8",print:"floral",dup:true,wide:true,detail:"Bright pink sharara-inspired festive set."},
    {id:"peplum",name:"Peplum with Gharara",category:"Traditional",cut:"gharara",color:"#1457a6",accent:"#f8e8b6",print:"ornate",dup:true,wide:true,detail:"Short peplum-style top with flared gharara."},
    {id:"long-kurti",name:"Long Kurti with Cigarette Pants",category:"Daily",cut:"straight",color:"#8bbde5",accent:"#ffffff",print:"minimal",dup:false,wide:false,detail:"Minimal long kurti with slim trouser look."},
    {id:"kaftan",name:"Embroidered Kaftan",category:"Modern",cut:"abaya",color:"#633b70",accent:"#d8bd91",print:"royal",dup:false,wide:true,detail:"Relaxed modest kaftan with decorative trim."},
    {id:"abaya-open",name:"Open Front Abaya Set",category:"Modern",cut:"abaya",color:"#172b55",accent:"#d8bd91",print:"minimal",dup:false,wide:true,detail:"Navy modest abaya with contrasting inner look."},
    {id:"angrakha-pastel",name:"Pastel Angrakha Suit",category:"Frocks",cut:"angrakha",color:"#efaa91",accent:"#fff0d2",print:"floral",dup:true,wide:true,detail:"Peach wrap-front angrakha with soft dupatta."},
    {id:"anarkali-blue",name:"Royal Blue Anarkali",category:"Frocks",cut:"anarkali",color:"#1457a6",accent:"#f8e8b6",print:"royal",dup:true,wide:true,detail:"Royal blue flare with gold-inspired motifs."},
    {id:"farshi-pink",name:"Dusty Rose Farshi Suit",category:"Traditional",cut:"farshi",color:"#c78391",accent:"#f8e0e5",print:"ornate",dup:true,wide:true,detail:"Farshi shalwar with dusty rose embroidered shirt."},
    {id:"gharara-teal",name:"Teal Wedding Gharara",category:"Formal",cut:"gharara",color:"#287f8b",accent:"#f8e8b6",print:"royal",dup:true,wide:true,detail:"Teal gharara with champagne detailing."},
    {id:"cotton",name:"Everyday Cotton Suit",category:"Daily",cut:"straight",color:"#a7d8c4",accent:"#526b35",print:"floral",dup:true,wide:false,detail:"Comfortable cotton kameez shalwar set."},
    {id:"summer",name:"Summer Printed Lawn",category:"Daily",cut:"straight",color:"#f0d77b",accent:"#287f8b",print:"floral",dup:true,wide:false,detail:"Bright summer lawn print with matching dupatta."},
    {id:"party",name:"Party Wear Sequin Frock",category:"Festive",cut:"anarkali",color:"#5d183c",accent:"#f8e8b6",print:"sparkle",dup:true,wide:true,detail:"Deep wine party frock with shimmer accents."},
    {id:"formal-black",name:"Black & Gold Formal",category:"Formal",cut:"formal",color:"#30313c",accent:"#b58a36",print:"royal",dup:true,wide:false,detail:"Black formal suit with gold-style embellishment."},
    {id:"velvet-wine",name:"Winter Wine Velvet",category:"Winter",cut:"formal",color:"#5d183c",accent:"#d8bd91",print:"royal",dup:true,wide:false,detail:"Rich wine velvet formal with warm shawl tone."}
  ];


  // 84 additional Pakistani designer colourways: 12 cuts x 7 palettes.
  const DESIGNER_STYLES = [
    ["Lahore Chikankari Luxe","Daily","straight","ornate",true,false,"Chikankari neckline and scalloped hem."],
    ["Peshawar Mirrorwork Peshwas","Traditional","kalidar","sparkle",true,true,"Mirrorwork-inspired panelled peshwas."],
    ["Sindhi Ajrak Heritage","Traditional","straight","geometric",true,false,"Ajrak-inspired block print."],
    ["Multani Blue Pottery Suit","Daily","straight","floral",true,false,"Blue pottery-inspired floral motifs."],
    ["Kashmiri Aari Embroidery","Formal","formal","ornate",true,false,"Aari-inspired threadwork and cuffs."],
    ["Royal Zardozi Anarkali","Formal","anarkali","royal",true,true,"Zardozi-inspired formal flare."],
    ["Gota Patti Sharara","Festive","gharara","sparkle",true,true,"Gota-inspired festive sharara."],
    ["Raw Silk Angrakha","Formal","angrakha","royal",true,true,"Raw-silk wrap-front detailing."],
    ["Cotton Lawn Co-ord","Modern","coord","minimal",false,false,"Easy summer co-ord."],
    ["Velvet Shawl Ensemble","Winter","formal","royal",true,false,"Velvet-look shirt and shawl."],
    ["Modest Embroidered Abaya","Modern","abaya","ornate",false,true,"Full-length modest abaya."],
    ["Farshi Gharara Heritage","Traditional","farshi","ornate",true,true,"Wide farshi silhouette."],
    ["Pakistani Saree Draped Ensemble","Traditional","formal","royal",true,true,"Saree-inspired draped formal silhouette."],
    ["Punjabi Patiala Suit","Traditional","gharara","floral",true,true,"Patiala-inspired pleated salwar with short kameez."],
    ["Balochi Embroidered Frock","Traditional","kalidar","ornate",true,true,"Balochi-inspired detailed embroidery and flare."],
    ["Peshawari Everyday Suit","Daily","straight","geometric",true,false,"Peshawari-inspired everyday kameez shalwar."],
    ["Kashmiri Pheran Set","Winter","abaya","ornate",true,true,"Warm pheran-inspired modest winter silhouette."],
    ["Denim Jeans & Long Tunic","Modern","coord","minimal",false,false,"Casual denim-inspired trousers and long tunic."],
    ["Western Top & Trousers","Modern","coord","minimal",false,false,"Smart casual top and tailored trouser set."],
    ["Modest Maxi Dress","Modern","abaya","floral",false,true,"Full-length modest maxi dress."],
    ["Winter Coat & Trouser","Winter","formal","geometric",false,false,"Layered winter coat and trouser look."],
    ["Sporty Tracksuit Set","Modern","coord","minimal",false,false,"Comfortable modest sports co-ord."],
    ["Eid Lehenga Ensemble","Festive","kalidar","royal",true,true,"Festive lehenga-inspired flared outfit."],
    ["College Modest Uniform","Daily","straight","minimal",false,false,"Neat modest everyday uniform styling."],
    ["Modest Jilbab & Tunic Set","Modern","abaya","minimal",false,true,"Full-coverage jilbab-inspired layered tunic look."]
    ["Lahore Organza Peshwas","Formal","kalidar","royal",true,true,"Layered organza peshwas with delicate border."],
    ["Karachi Sea-Glass Lawn","Daily","straight","floral",true,false,"Breezy coastal lawn with fine printed motifs."],
    ["Islamabad Pearl Co-ord","Modern","coord","minimal",false,false,"Clean tailored modest two-piece."],
    ["Quetta Balochi Panel Suit","Traditional","kalidar","geometric",true,true,"Panelled regional embroidery-inspired suit."],
    ["Hyderabad Mirror Sharara","Festive","gharara","sparkle",true,true,"Mirrorwork-inspired sharara with short shirt."],
    ["Swat Wool Pheran","Winter","abaya","geometric",true,true,"Warm full-length pheran-inspired layer."],
    ["Sialkot Sport Modest Set","Modern","coord","minimal",false,false,"Sport-ready long top and relaxed trousers."],
    ["Bahawalpur Chunri Suit","Traditional","straight","geometric",true,false,"Chunri-inspired heritage print."],
    ["Rawalpindi Office Kurta","Daily","straight","minimal",false,false,"Smart everyday long kurta and trousers."],
    ["Murree Velvet Cape Set","Winter","formal","royal",true,false,"Velvet-look cape with matching formal base."],
    ["Faisalabad Cotton Angrakha","Daily","angrakha","floral",true,true,"Soft cotton wrap-front silhouette."],
    ["Multan Blue Pottery Peshwas","Festive","kalidar","floral",true,true,"Blue pottery-inspired festive flare."],
    ["Peshawar Heritage Farshi","Traditional","farshi","ornate",true,true,"Wide farshi trousers and embroidered shirt."],
    ["Gujranwala Gota Gharara","Festive","gharara","sparkle",true,true,"Gota-inspired trim and flared gharara."],
    ["Lahore Bridal Long Shirt","Formal","formal","royal",true,false,"Long formal shirt with ornate hem and dupatta."]
  ];
  const DESIGNER_COLOURS = [
    ["Ruby","#a51f42","#f4d18a"],["Moss","#66764a","#e8dcb4"],["Cobalt","#244f91","#f1d18a"],
    ["Blush","#d98da4","#fff0e4"],["Aubergine","#512b53","#d8b8a0"],["Pearl","#e8dfd2","#b88c55"],
    ["Teal","#187d83","#f3d7a0"]
  ];
  // 12 Pakistani silhouettes x 40 colourways x 4 motif treatments = 1,920 generated looks.
  const EXTRA_COLOURS = [
    ["Ice Blue","#d9efff","#477b9c"],["Dusty Mauve","#a97891","#f2dce8"],["Peacock","#075b66","#e4c17a"],["Saffron","#e5a52d","#743d26"],
    ["Forest","#1f563d","#e7d1a0"],["Rose Gold","#bd817b","#f8e2d2"],["Onyx","#20232d","#d7b879"],["Pearl Pink","#f1c8d2","#9d6476"],
    ["Lilac Mist","#d8c7ee","#735d96"],["Coral Reef","#f07e70","#fff0d8"],["Denim","#3e6592","#d8e7f4"],["Pistachio","#c8dca7","#597343"],
    ["Cinnamon","#9b563b","#f0d2ad"],["Ocean","#176b87","#d8e8ef"],["Plum Wine","#63284f","#e4bfd0"],["Lemon","#f3df78","#8a6b24"],
    ["Sand","#c8b08c","#fff1d8"],["Berry","#a52a64","#f4c8df"],["Sage","#91a98e","#e9eee0"],["Midnight","#20294d","#d5c5a0"],
    ["Copper Rose","#b96e5e","#f2d2b6"],["Glacier","#b8dce8","#4b7f8a"],["Mango","#efad45","#8c4c25"],["Jade","#25836b","#f0dfad"],
    ["Orchid","#a65db5","#f1d6ed"],["Stone","#85858a","#f1e8df"],["Crimson","#a91f3d","#f6d18a"],["Lavender Grey","#aaa4c5","#f3edf7"],
    ["Cocoa","#76513f","#f1d7bf"],["Aqua Pearl","#8dd4cf","#286d76"],["Rosewood","#7f3e50","#e6c1bb"],["Apricot","#f4b28b","#915b43"],
    ["Royal Purple","#583b8c","#e7d0a0"],
    ["Moonstone","#d9dce8","#6b7189"],["Rosewood Pink","#bd758c","#f6dce2"],["Indigo Ink","#263b71","#e2c99c"],
    ["Pomegranate","#9d2448","#f3c7a3"],["Olive Gold","#77713c","#ead7a1"],["Seafoam","#a6d9c8","#397e75"],
    ["Dusty Teal","#568b91","#e5d9c7"],["Cranberry","#8f3154","#f4d2d8"],["Vanilla Cream","#f2e6c9","#ad8950"],
    ["Bluebell","#7e91c9","#f1e7f5"],["Terracotta","#bd654e","#f2d1b1"],["Pine Green","#245846","#d8c79a"],
    ["Mauve Taupe","#a58b91","#f1e4df"],["Electric Fuchsia","#c51b83","#ffe0f0"],["Saffron Silk","#d99a24","#fff0c7"],
    ["Glazed Azure","#397fa8","#e7d8b6"],["Charcoal Pearl","#41434d","#d8c6a4"],["Orchid Bloom","#b47db8","#f7e4ed"],
    ["Mint Cream","#d4e9d8","#668e75"],["Brick Rose","#a94e58","#f1c9b7"],["Antique Bronze","#82603c","#f0d6a5"],
    ["Icy Lavender","#d4cdea","#796a9a"],["Pistachio Silk","#b8c98d","#5e7649"],["Deep Sapphire","#123d78","#e8d7a6"]
  ];
  const ALL_COLOURS = DESIGNER_COLOURS.concat(EXTRA_COLOURS);
  const MOTIF_VARIANTS = [["Classic Floral","floral"],["Geometric Heritage","geometric"],["Royal Embroidery","royal"],["Minimal Luxe","minimal"]];
  const EXTRA_OUTFITS = DESIGNER_STYLES.flatMap((style,si)=>ALL_COLOURS.flatMap((colour,ci)=>MOTIF_VARIANTS.map((motif,mi)=>({
    id:"couture-"+si+"-"+ci+"-"+mi,name:colour[0]+" "+style[0]+" · "+motif[0],category:style[1],cut:style[2],
    color:colour[1],accent:colour[2],print:motif[1],dup:style[4],wide:style[5],detail:style[6]+" "+motif[0]+" finish."
  }))));
  const BASE_LAYER_OUTFITS = [
    ["Cotton Full-Cover Base Set","#e9dfce","#a78b62"],["Long-Sleeve Inner Top & Leggings","#34313b","#c9a4b5"],
    ["Winter Thermal Layer Set","#9ba4b2","#f1f3f7"],["Soft Modal Base Co-ord","#d9a0ad","#fff0e4"],
    ["Everyday Modest Inner Suit","#287c65","#c5e8d7"],["Seamless Full-Cover Layer","#8bbde5","#e6f5ff"],
    ["Ivory Cotton Slip & Trousers","#e9dfce","#d8bd91"],["Pista Lounge Base Set","#9ab8a0","#edf5e6"],
    ["Cotton Long-Sleeve Innerwear","#f0e8dc","#a78b62"],["Full-Cover Seamless Set","#d7c7bc","#8d6d65"],
    ["Soft Jersey Base Co-ord","#8bbde5","#e6f5ff"],["Thermal Winter Inner Set","#6c7181","#dce1ec"],
    ["Modest Sports Base Layer","#343b4b","#c9d3e4"],["Breathable Modal Inner Set","#d9a0ad","#fff0e4"],
    ["Ivory Full-Length Basewear","#e9dfce","#b58a62"],["Pista Cotton Inner Co-ord","#9ab8a0","#edf5e6"]
  ].map((x,i)=>({id:"base-layer-"+i,name:x[0],category:"Base Layers",cut:"coord",color:x[1],accent:x[2],print:"minimal",dup:false,wide:false,detail:"Opaque, modest full-coverage layer designed to sit under everyday outfits."}));
  const INNERWEAR_STYLES = [
    ["Cotton Full-Cover Underlayer","cotton","Opaque breathable cotton base layer."],
    ["Seamless Longline Base Set","seamless","Smooth full-coverage layering set."],
    ["Soft Modal Lounge Underlayer","modal","Soft modal top and relaxed leggings."],
    ["Thermal Winter Base Set","thermal","Warm full-length winter layering."],
    ["Sport Support Base Set","sport","Supportive athletic base top and leggings."],
    ["Ribbed Everyday Base Set","ribbed","Textured everyday full-coverage basewear."],
    ["Microfibre Smooth Base Set","microfibre","Lightweight smooth full-coverage layer."],
    ["Cotton Sleepwear Base Set","sleep","Comfort-first full-coverage sleep layer."]
  ];
  const INNERWEAR_PALETTE = [
    ["Ivory","#e9dfce","#b58a62"],["Charcoal","#34313b","#c9a4b5"],["Pista","#9ab8a0","#edf5e6"],
    ["Sky","#8bbde5","#e6f5ff"],["Rose","#d9a0ad","#fff0e4"],["Emerald","#287c65","#c5e8d7"],
    ["Navy","#263b71","#d8e2ff"],["Mauve","#a97891","#f2dce8"],["Sand","#c8b08c","#fff1d8"],
    ["Plum","#633b70","#e8d5ef"],["Teal","#187d83","#f3d7a0"],["Black","#20232d","#d7b879"]
  ];
  const INNERWEAR_OUTFITS = INNERWEAR_STYLES.flatMap((style,si)=>INNERWEAR_PALETTE.map((colour,ci)=>({
    id:"innerwear-"+si+"-"+ci,
    name:colour[0]+" "+style[0],
    category:"Innerwear",
    cut:"coord",
    color:colour[1],
    accent:colour[2],
    print:"minimal",
    dup:false,
    wide:false,
    detail:style[2]+" Opaque, non-sheer adult fashion basewear; designed for non-sexual styling preview."
  })));
  OUTFITS.push(...EXTRA_OUTFITS,...BASE_LAYER_OUTFITS,...INNERWEAR_OUTFITS);

  const WEB_REFERENCES = [
    {title:"Blue embroidered shalwar kameez",author:"Muneeb Malhotra · Pexels",url:"https://www.pexels.com/photo/elegant-fashion-model-in-traditional-pakistani-outfit-31323178/",image:"https://images.pexels.com/photos/31323178/pexels-photo-31323178.jpeg?auto=compress&cs=tinysrgb&w=640"},
    {title:"Ivory embroidered 3-piece",author:"Muneeb Malhotra · Pexels",url:"https://www.pexels.com/photo/model-in-traditional-embroidered-salwar-kameez-dress-and-scarf-25184999/",image:"https://images.pexels.com/photos/25184999/pexels-photo-25184999.jpeg?auto=compress&cs=tinysrgb&w=640"},
    {title:"Sky-blue embroidered suit",author:"Muneeb Malhotra · Pexels",url:"https://www.pexels.com/photo/model-in-blue-embroidered-shalwar-kameez-dress-with-scarf-20777203/",image:"https://images.pexels.com/photos/20777203/pexels-photo-20777203.jpeg?auto=compress&cs=tinysrgb&w=640"},
    {title:"Black formal suit with dupatta",author:"Muneeb Malhotra · Pexels",url:"https://www.pexels.com/photo/elegant-pakistani-fashion-portrait-in-lahore-31874434/",image:"https://images.pexels.com/photos/31874434/pexels-photo-31874434.jpeg?auto=compress&cs=tinysrgb&w=640"}
  ];

  const SHAPES = {
    straight:{
      shirt:"M137 158 Q180 145 223 158 L245 205 Q252 272 258 386 Q180 402 102 386 Q108 272 115 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:386,pants:"M116 378 Q143 383 178 380 L174 472 Q169 512 161 554 L125 554 Q133 506 125 466 Z M182 380 Q217 383 244 378 L235 466 Q227 506 235 554 L199 554 Q191 512 186 472 Z"
    },
    anarkali:{
      shirt:"M137 158 Q180 145 223 158 L244 207 Q251 295 312 460 Q180 490 48 460 Q109 295 116 207 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:460,pants:"M139 440 Q158 444 178 440 L173 494 Q169 522 163 554 L132 554 Q137 514 132 484 Z M182 440 Q202 444 221 440 L228 484 Q223 514 229 554 L197 554 Q190 522 186 494 Z"
    },
    angrakha:{
      shirt:"M137 158 Q180 145 223 158 L245 205 Q250 280 267 392 Q180 410 93 392 Q110 280 115 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:392,pants:"M116 378 Q143 383 178 380 L174 472 Q169 512 161 554 L125 554 Q133 506 125 466 Z M182 380 Q217 383 244 378 L235 466 Q227 506 235 554 L199 554 Q191 512 186 472 Z"
    },
    kalidar:{
      shirt:"M137 158 Q180 145 223 158 L245 207 Q249 290 292 448 Q180 478 68 448 Q111 290 115 207 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:448,pants:"M139 430 Q158 434 178 430 L173 494 Q169 522 163 554 L132 554 Q137 514 132 484 Z M182 430 Q202 434 221 430 L228 484 Q223 514 229 554 L197 554 Q190 522 186 494 Z"
    },
    farshi:{
      shirt:"M137 158 Q180 145 223 158 L245 205 Q250 258 252 322 Q180 340 108 322 Q110 258 115 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:322,pants:"M111 318 Q143 326 178 320 L178 385 Q177 420 177 475 Q153 505 115 530 Q94 504 103 468 Q118 414 111 318 Z M182 320 Q217 326 249 318 Q242 414 257 468 Q266 504 245 530 Q207 505 183 475 Q183 420 182 385 Z"
    },
    gharara:{
      shirt:"M137 158 Q180 145 223 158 L245 205 Q249 264 252 322 Q180 344 108 322 Q111 264 115 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:322,pants:"M118 320 Q148 330 178 323 L176 386 Q170 414 150 432 Q132 451 113 516 Q92 506 99 472 Q116 397 118 320 Z M182 323 Q212 330 242 320 Q244 397 261 472 Q268 506 247 516 Q228 451 210 432 Q190 414 184 386 Z"
    },
    formal:{
      shirt:"M137 158 Q180 145 223 158 L245 205 Q252 280 277 424 Q180 450 83 424 Q108 280 115 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:424,pants:"M132 415 Q157 423 178 418 L174 484 Q169 519 163 554 L128 554 Q133 514 129 480 Z M182 418 Q204 423 228 415 L231 480 Q227 514 232 554 L197 554 Q190 519 186 484 Z"
    },
    coord:{
      shirt:"M137 158 Q180 145 223 158 L245 205 Q252 264 249 345 Q180 360 111 345 Q108 264 115 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:345,pants:"M116 338 Q143 345 178 340 L174 470 Q169 512 161 554 L125 554 Q133 506 125 464 Z M182 340 Q217 345 244 338 L235 464 Q227 506 235 554 L199 554 Q191 512 186 470 Z"
    },
    abaya:{
      shirt:"M137 158 Q180 145 223 158 L253 205 Q263 315 300 512 Q180 545 60 512 Q97 315 107 205 Z",
      sleeveL:"M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z",
      sleeveR:"M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z",
      hem:512,pants:"M139 495 Q158 500 178 495 L173 524 Q169 538 163 554 L132 554 Q137 536 132 518 Z M182 495 Q202 500 221 495 L228 518 Q223 536 229 554 L197 554 Q190 538 186 524 Z"
    }
  };

  let currentId = localStorage.getItem("emmo_doll_outfit") || "lawn-floral";
  let currentColor = localStorage.getItem("emmo_doll_color") || "";
  let currentPose = "still";
  let currentView = "front";
  let wardrobePage = 0;
  const WARDROBE_PAGE_SIZE = 48;
  let favorites = readStore("emmo_doll_favorites", []);
  let savedLooks = readStore("emmo_doll_saved_looks", []);

  function readStore(key,fallback) {
    try { const v=JSON.parse(localStorage.getItem(key)||"null");return Array.isArray(v)?v.slice():fallback.slice(); }
    catch (_) { return fallback.slice(); }
  }
  function writeStore(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value));return true; } catch (_) { return false; }
  }
  function currentOutfit() { return OUTFITS.find(x=>x.id===currentId)||OUTFITS[0]; }
  function colorsFor(outfit) {
    if (!currentColor) return {base:outfit.color,accent:outfit.accent};
    const choice=PALETTE.find(x=>x.name===currentColor);
    const extra=EXTRA_COLOURS.find(x=>x[0]===currentColor);
    return choice?{base:choice.value,accent:choice.accent}:extra?{base:extra[1],accent:extra[2]}:{base:outfit.color,accent:outfit.accent};
  }
  function safe(value) {
    return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }

  function renderReferenceGallery() {
    const root=$("dollReferenceGrid"); if(!root)return;
    root.innerHTML=WEB_REFERENCES.map((item,index)=>'<a class="doll-reference-card" href="'+item.url+'" target="_blank" rel="noopener noreferrer"><img src="'+item.image+'" alt="'+safe(item.title)+'" loading="lazy"><span>'+safe(item.title)+'</span><small>'+safe(item.author)+' · Inspiration</small></a>').join("");
  }
  function renderOutfitCards() {
    const root=$("dollOutfitGrid");if(!root)return;
    const query=($("dollSearch")?.value||"").trim().toLowerCase();
    const category=$("dollCategory")?.value||"";
    const filtered=OUTFITS.filter(item=>(!category||(category==="Favourites"?favorites.includes(item.id):item.category===category))&&(!query||(item.name+" "+item.category+" "+item.detail).toLowerCase().includes(query)));
    const totalPages=Math.max(1,Math.ceil(filtered.length/WARDROBE_PAGE_SIZE));
    wardrobePage=Math.max(0,Math.min(wardrobePage,totalPages-1));
    const visible=filtered.slice(wardrobePage*WARDROBE_PAGE_SIZE,(wardrobePage+1)*WARDROBE_PAGE_SIZE);
    const count=$("dollWardrobeCount");if(count)count.textContent=filtered.length.toLocaleString()+" looks · page "+(wardrobePage+1)+" of "+totalPages;
    const pager=$("dollWardrobePagination");if(pager)pager.innerHTML='<button type="button" class="btn-glass" '+(wardrobePage===0?"disabled":"")+' onclick="changeDollWardrobePage(-1)">← Previous</button><span>'+(wardrobePage+1)+" / "+totalPages+'</span><button type="button" class="btn-glass" '+(wardrobePage>=totalPages-1?"disabled":"")+' onclick="changeDollWardrobePage(1)">Next →</button>';
    root.innerHTML=visible.map(item=>{
      const selected=item.id===currentId?" selected":"";
      const fav=favorites.includes(item.id);
      const color=item.color,shape=SHAPES[item.cut]||SHAPES.straight;
      const preview='<svg class="outfit-preview" viewBox="0 0 360 560" role="img" aria-label="'+safe(item.name)+' illustration"><path d="'+shape.pants+'" fill="'+color+'" stroke="'+item.accent+'" stroke-width="3"/><path d="'+shape.shirt+'" fill="'+color+'" stroke="'+item.accent+'" stroke-width="3"/><path d="'+shape.sleeveL+'" fill="'+color+'" stroke="'+item.accent+'" stroke-width="3"/><path d="'+shape.sleeveR+'" fill="'+color+'" stroke="'+item.accent+'" stroke-width="3"/>'+(item.dup?'<path d="M218 171 Q251 181 264 230 Q291 300 324 410 Q306 430 286 415 Q262 341 228 300 Q216 259 218 171 Z" fill="'+item.accent+'" opacity=".88"/>':'')+'<path d="M150 164 Q180 192 210 164" fill="none" stroke="'+item.accent+'" stroke-width="7" stroke-linecap="round"/><path d="M110 '+(shape.hem-10)+' Q180 '+(shape.hem+5)+' 250 '+(shape.hem-10)+'" fill="none" stroke="'+item.accent+'" stroke-width="5"/></svg>';
      return `<article class="doll-outfit-card${selected}"><button class="doll-outfit-pick" type="button" onclick="selectDollOutfit(&#39;${safe(item.id)}&#39;)">${preview}<strong>${safe(item.name)}</strong><small>${safe(item.category)} · ${safe(item.detail)}</small></button><button class="doll-fav-button${fav?" active":""}" type="button" aria-label="Favourite outfit" onclick="toggleDollFavourite(&#39;${safe(item.id)}&#39;)">${fav?"♥":"♡"}</button></article>`;
    }).join("")||'<div class="empty-state">Is search mein koi dress nahi mili.</div>';
    updateDollSummary();
  }
  function updateDollSummary() {
    const outfit=currentOutfit(), text=$("dollOutfitSummary");
    if(text)text.textContent=outfit.name+" — "+outfit.detail;
    const count=$("dollSavedCount");
    if(count)count.textContent=savedLooks.length+" saved looks";
  }

  function renderFigure() {
    const outfit=currentOutfit(), shape=SHAPES[outfit.cut]||SHAPES.straight;
    const colors=colorsFor(outfit);
    const shirt=$("dollShirt"),left=$("dollSleeveLeft"),right=$("dollSleeveRight");
    const pants=$("dollPants"),pantsLeft=$("dollPantsLeft"),pantsRight=$("dollPantsRight"),dupatta=$("dollDupatta"),pattern=$("dollFabricPattern");
    if(!shirt||!left||!right||(!pants&&!pantsLeft&&!pantsRight)||!dupatta)return;
    // Permanent opaque base layer: it always stays between the body and outer garments.
    const basewear=document.getElementById("dollBasewearGroup");
    if(basewear)basewear.style.display="";
    const outer=document.getElementById("dollGarment"), trouserGroup=document.getElementById("dollPantsGroup");
    if(outer)outer.style.display=dollBasewearActive?"none":"";
    if(trouserGroup)trouserGroup.style.display=dollBasewearActive?"none":"";
    shirt.setAttribute("d",shape.shirt);
    left.setAttribute("d",shape.sleeveL);
    right.setAttribute("d",shape.sleeveR);
    if(pants)pants.setAttribute("d",shape.pants);else{const split=shape.pants.split(/(?=M\s*[-+\d.])/).filter(Boolean);if(pantsLeft)pantsLeft.setAttribute("d",split[0]||"");if(pantsRight)pantsRight.setAttribute("d",split[1]||split[0]||"");}
    shirt.setAttribute("fill",colors.base);left.setAttribute("fill",colors.base);right.setAttribute("fill",colors.base);if(pants)pants.setAttribute("fill",colors.base);if(pantsLeft)pantsLeft.setAttribute("fill",colors.base);if(pantsRight)pantsRight.setAttribute("fill",colors.base);
    shirt.setAttribute("stroke",colors.accent);left.setAttribute("stroke",colors.accent);right.setAttribute("stroke",colors.accent);if(pants)pants.setAttribute("stroke",colors.accent);if(pantsLeft)pantsLeft.setAttribute("stroke",colors.accent);if(pantsRight)pantsRight.setAttribute("stroke",colors.accent);
    shirt.setAttribute("stroke-width","2.2");left.setAttribute("stroke-width","2");right.setAttribute("stroke-width","2");if(pants)pants.setAttribute("stroke-width","2");if(pantsLeft)pantsLeft.setAttribute("stroke-width","2");if(pantsRight)pantsRight.setAttribute("stroke-width","2");
    const dupShape=outfit.dup
      ?"M218 171 Q251 181 264 230 Q291 300 324 410 Q306 430 286 415 Q262 341 228 300 Q216 259 218 171 Z"
      :"M211 166 Q242 178 253 215 L276 270 Q261 282 248 264 L218 219 Z";
    dupatta.setAttribute("d",dupShape);
    dupatta.setAttribute("fill",colors.accent);
    dupatta.setAttribute("opacity",outfit.dup?"0.84":"0.48");
    dupatta.setAttribute("stroke",colors.base);
    dupatta.setAttribute("stroke-width","2");
    if(pattern){pattern.setAttribute("d",shape.shirt);pattern.setAttribute("fill",outfit.print==="minimal"?"none":"url(#fabricPattern)");}
    const emb=$("dollEmbroidery");
    if(emb){
      const collar=outfit.cut==="angrakha"?"M155 164 Q173 205 211 225": "M150 164 Q180 192 210 164";
      const border=outfit.cut==="anarkali"||outfit.cut==="kalidar"||outfit.cut==="abaya"?"M54 451 Q180 486 306 451":"M105 "+(shape.hem-14)+" Q180 "+(shape.hem+2)+" 255 "+(shape.hem-14);
      emb.innerHTML='<path d="'+collar+'" fill="none" stroke="'+colors.accent+'" stroke-width="4" stroke-linecap="round"/><path d="'+border+'" fill="none" stroke="'+colors.accent+'" stroke-width="5" opacity=".9"/><path d="M180 196 L180 '+Math.min(shape.hem-28,330)+'" stroke="'+colors.accent+'" stroke-width="2" stroke-dasharray="3 7" opacity=".7"/>';
    }
    if(pattern){pattern.setAttribute("opacity",outfit.print==="minimal"?"0":outfit.print==="floral"?"0.46":"0.34");}
    const scarf=$("dollScarfFront");
    if(scarf){scarf.setAttribute("fill",colors.accent);scarf.style.display=outfit.dup?"":"none";}
    const badge=$("dollOutfitName");if(badge)badge.textContent=outfit.name;
    renderOutfitCards();
  }

  window.selectDollOutfit=function(id){
    if(!OUTFITS.some(x=>x.id===id))return;
    currentId=id;currentColor="";
    localStorage.setItem("emmo_doll_outfit",currentId);
    localStorage.removeItem("emmo_doll_color");
    renderFigure();
  };
  window.setDollPalette=function(value){
    currentColor=value;
    localStorage.setItem("emmo_doll_color",value);
    renderFigure();
  };
  window.filterDollWardrobe=function(){wardrobePage=0;renderOutfitCards();};
  window.changeDollWardrobePage=function(delta){wardrobePage+=Number(delta)||0;renderOutfitCards();$("dollOutfitGrid")?.scrollIntoView({behavior:"smooth",block:"start"});};
  window.toggleDollFavourite=function(id){
    favorites=favorites.includes(id)?favorites.filter(x=>x!==id):favorites.concat(id);
    writeStore("emmo_doll_favorites",favorites);
    renderOutfitCards();
  };
  window.showDollFavourites=function(){
    const select=$("dollCategory");if(select)select.value="Favourites";
    const root=$("dollOutfitGrid");if(!root)return;
    const list=OUTFITS.filter(x=>favorites.includes(x.id));
    root.innerHTML=list.map(item=>'<article class="doll-outfit-card'+(item.id===currentId?" selected":"")+'"><button class="doll-outfit-pick" onclick="selectDollOutfit(\''+item.id+'\')"><span class="outfit-swatch" style="--swatch:'+item.color+'"><i></i><b></b></span><strong>'+safe(item.name)+'</strong><small>'+safe(item.detail)+'</small></button><button class="doll-fav-button active" onclick="toggleDollFavourite(\''+item.id+'\')">♥</button></article>').join("")||'<p class="empty-state">Abhi koi favourite suit nahi. Dil wala button dabao.</p>';
  };
  window.randomDollLook=function(){
    const item=OUTFITS[Math.floor(Math.random()*OUTFITS.length)];
    currentId=item.id;currentColor="";
    localStorage.setItem("emmo_doll_outfit",currentId);localStorage.removeItem("emmo_doll_color");
    renderFigure();
  };
  window.setDollPose=function(pose){
    currentPose=pose;
    window.resetDollLimbAngles?.();
    const stage=$("dollStage");if(!stage)return;
    stage.classList.remove("pose-walk","pose-twirl","pose-pose","pose-dance","pose-wave","pose-arms-up");
    if(pose==="walk")stage.classList.add("pose-walk");
    if(pose==="twirl")stage.classList.add("pose-twirl");
    if(pose==="pose")stage.classList.add("pose-pose");
    if(pose==="dance")stage.classList.add("pose-dance");
    if(pose==="wave")stage.classList.add("pose-wave");
    if(pose==="arms-up")stage.classList.add("pose-arms-up");
    const labels={walk:"Walk mode",twirl:"Twirl mode",pose:"Photo pose",dance:"Dance mode",wave:"Wave mode","arms-up":"Arms up pose",still:"Standing"};
    const label=$("dollPoseLabel");if(label)label.textContent=labels[pose]||"Standing";
  };
  window.turnDoll=function(){
    currentView=currentView==="front"?"back":"front";
    const svg=$("fashionDollSvg");if(svg)svg.classList.toggle("back-view",currentView==="back");
    const label=$("dollViewLabel");if(label)label.textContent=currentView==="back"?"Back view":"Front view";
  };
  window.saveDollLook=function(){
    const outfit=currentOutfit(),colors=colorsFor(outfit);
    const entry={id:String(Date.now()),outfitId:outfit.id,name:outfit.name,color:colors.base,accent:colors.accent,pose:currentPose,date:new Date().toISOString()};
    savedLooks.unshift(entry);savedLooks=savedLooks.slice(0,30);
    const ok=writeStore("emmo_doll_saved_looks",savedLooks);
    const note=$("dollSavedNote");if(note)note.textContent=ok?"Yeh look tumhari almari mein save ho gaya. 💗":"Browser storage full hai.";
    renderSavedLooks();
  };
  window.loadSavedDollLook=function(id){
    const item=savedLooks.find(x=>x.id===id);if(!item)return;
    currentId=item.outfitId;currentColor="";
    const palette=PALETTE.find(x=>x.value===item.color);if(palette)currentColor=palette.name;
    localStorage.setItem("emmo_doll_outfit",currentId);
    localStorage.setItem("emmo_doll_color",currentColor);
    setDollPose(item.pose||"still");renderFigure();
  };
  window.deleteSavedDollLook=function(id){
    savedLooks=savedLooks.filter(x=>x.id!==id);writeStore("emmo_doll_saved_looks",savedLooks);renderSavedLooks();
  };
  window.downloadDollHD=function(){
    const svg=$("fashionDollSvg");if(!svg)return;
    const clone=svg.cloneNode(true);clone.setAttribute("xmlns","http://www.w3.org/2000/svg");clone.classList.remove("back-view");clone.setAttribute("width","1080");clone.setAttribute("height","1860");
    const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:"image/svg+xml;charset=utf-8"});const url=URL.createObjectURL(blob);const img=new Image();
    img.onload=function(){const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1860;const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,1080,1860);canvas.toBlob(function(png){if(!png)return;const pngUrl=URL.createObjectURL(png);const a=document.createElement("a");a.href=pngUrl;a.download="Emmo-Guriya-HD-1080x1860.png";a.click();setTimeout(function(){URL.revokeObjectURL(pngUrl);},1500);},"image/png");URL.revokeObjectURL(url);};
    img.onerror=function(){URL.revokeObjectURL(url);const note=$("dollSavedNote");if(note)note.textContent="HD export is browser mein complete nahi hua; SVG download try karo.";};img.src=url;
  };
  window.downloadDollLook=function(){
    const svg=$("fashionDollSvg");if(!svg)return;
    const clone=svg.cloneNode(true);clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
    clone.classList.remove("back-view");
    const source='<?xml version="1.0" encoding="UTF-8"?>'+clone.outerHTML;
    const url=URL.createObjectURL(new Blob([source],{type:"image/svg+xml;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="Emmo-Guriya-Look.svg";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  function renderSavedLooks(){
    const root=$("dollSavedLooks");if(!root)return;
    root.innerHTML=savedLooks.map(item=>'<article class="doll-saved-look"><span class="saved-look-swatch" style="background:'+safe(item.color)+'"></span><div><strong>'+safe(item.name)+'</strong><small>'+new Date(item.date).toLocaleDateString("en-PK")+'</small></div><button onclick="loadSavedDollLook(\''+item.id+'\')">Wear</button><button onclick="deleteSavedDollLook(\''+item.id+'\')" aria-label="Delete">×</button></article>').join("")||'<p class="small-muted">Abhi koi look save nahi. Apni pehli dress save karo.</p>';
    updateDollSummary();
  }

  let dollBasewearActive=false;
  window.setDollBasewear=function(){
    const colour=document.getElementById("dollBasewearColour")?.value||"#e9dfce";
    const style=document.getElementById("dollBasewearStyle")?.value||"cotton";
    const accent=style==="sport"?"#65748a":style==="thermal"?"#9ba4b2":style==="modal"?"#c78391":"#b58a62";
    ["dollBasewearLegs","dollBasewearTop","dollBasewearSleeveL","dollBasewearSleeveR"].forEach(id=>{const node=document.getElementById(id);if(node){node.setAttribute("fill",colour);node.setAttribute("stroke",accent);}});
    const status=document.getElementById("dollBasewearStatus");if(status)status.textContent="Selected "+style+" base layer · opaque full-coverage top, sleeves and leggings.";
  };
  window.toggleDollBasewear=function(){
    // This is a safe styling preview, never an undressed state: basewear remains visible.
    dollBasewearActive=!dollBasewearActive;
    const group=document.getElementById("dollBasewearGroup"),garment=document.getElementById("dollGarment"),pants=document.getElementById("dollPantsGroup");
    if(group)group.style.display="";if(garment)garment.style.display=dollBasewearActive?"none":"";if(pants)pants.style.display=dollBasewearActive?"none":"";
    const scarf=document.getElementById("dollScarfFront");if(scarf)scarf.style.display=dollBasewearActive?"none":"";
    const button=document.getElementById("dollBasewearToggle");if(button){button.setAttribute("aria-pressed",String(dollBasewearActive));button.textContent=dollBasewearActive?"↩ Wear selected suit":"👕 Preview basewear";}
    const status=document.getElementById("dollBasewearStatus");if(status)status.textContent=dollBasewearActive?"Full-coverage basewear preview on. Base layer remains on; outer suit is hidden.":"Selected suit restored over permanent basewear.";
    if(dollBasewearActive)setDollBasewear();
  };
  window.setDollBeauty=function(){
    const lip=document.getElementById("dollLipChoice")?.value||"#b84d68";
    const eye=document.getElementById("dollEyeChoice")?.value||"#b58a9c";
    const blush=document.getElementById("dollBlushChoice")?.value||"#e88f9b";
    document.getElementById("dollLipstick")?.setAttribute("stroke",lip);
    document.getElementById("dollEyeShadow")?.setAttribute("stroke",eye);
    document.getElementById("dollBlushL")?.setAttribute("fill",blush);
    document.getElementById("dollBlushR")?.setAttribute("fill",blush);
  };
  window.resetDollBeauty=function(){["dollLipChoice","dollEyeChoice","dollBlushChoice"].forEach(id=>{const el=document.getElementById(id);if(el)el.selectedIndex=0;});setDollBeauty();};
  window.setDollAccessories=function(){
    const shoe=document.getElementById("dollShoeChoice")?.value||"#6c4258";
    const jewel=document.getElementById("dollJewelleryChoice")?.value||"#e8bd6f";
    document.getElementById("dollShoes")?.setAttribute("fill",shoe); 
    const inner=document.getElementById("dollInnerChoice")?.value||"#f0dfd2";
    const layer=document.getElementById("dollInnerLayer");if(layer){layer.setAttribute("fill",inner);layer.setAttribute("opacity","0.95");}
    document.querySelectorAll("#dollHeadAccessories circle").forEach(el=>el.setAttribute("fill",jewel));
    document.querySelectorAll("#dollHeadAccessories path").forEach(el=>el.setAttribute("stroke",jewel));
  };
  document.addEventListener("DOMContentLoaded",function(){
    const category=$("dollCategory");
    if(category)category.innerHTML='<option value="">Saare styles</option>'+["Daily","Frocks","Traditional","Festive","Formal","Modern","Winter","Base Layers","Innerwear"].map(x=>'<option value="'+x+'">'+x+'</option>').join("");

    const stageActions=document.querySelector(".doll-stage-actions");
    if(stageActions&&!document.getElementById("dollInnerwearStudio")){
      stageActions.insertAdjacentHTML("afterend",'<div class="doll-innerwear-studio" id="dollInnerwearStudio"><div><strong>🧵 Modest Innerwear Studio</strong><small>Permanent opaque basewear under every suit · full-coverage preview</small></div><div class="doll-innerwear-controls"><label>Basewear style<select id="dollBasewearStyle" class="styled-select" onchange="setDollBasewear()"><option value="cotton">Cotton full-cover</option><option value="thermal">Thermal long-sleeve</option><option value="sport">Sports base layer</option><option value="modal">Soft modal co-ord</option></select></label><label>Basewear colour<select id="dollBasewearColour" class="styled-select" onchange="setDollBasewear()"><option value="#e9dfce">Ivory</option><option value="#34313b">Charcoal</option><option value="#9ab8a0">Pista</option><option value="#8bbde5">Sky blue</option><option value="#d9a0ad">Rose</option><option value="#287c65">Emerald</option></select></label></div><button class="btn-glass" id="dollBasewearToggle" type="button" aria-pressed="false" onclick="toggleDollBasewear()">👕 Preview basewear</button><p id="dollBasewearStatus" class="small-muted" aria-live="polite">Permanent full-coverage top, sleeves aur leggings har suit ke neeche rehte hain.</p></div>');
      const svg=$("fashionDollSvg"),body=$("dollBodyBase");
      if(svg&&body&&!$("dollBasewearGroup"))body.insertAdjacentHTML("afterend",'<g id="dollBasewearGroup" stroke-linejoin="round"><path id="dollBasewearLegs" d="M137 353 Q158 365 180 362 Q202 365 223 353 L224 458 Q216 488 211 548 L190 552 L180 466 L170 552 L149 548 Q144 488 136 458 Z" fill="#e9dfce" stroke="#b58a62" stroke-width="2"/><path id="dollBasewearTop" d="M137 158 Q180 145 223 158 L245 205 Q252 272 258 386 Q180 402 102 386 Q108 272 115 205 Z" fill="#e9dfce" stroke="#b58a62" stroke-width="2"/><path id="dollBasewearSleeveL" d="M140 164 Q122 171 117 198 L101 272 Q99 289 111 293 Q122 294 127 278 L145 212 Z" fill="#e9dfce" stroke="#b58a62" stroke-width="2"/><path id="dollBasewearSleeveR" d="M220 164 Q238 171 243 198 L259 272 Q261 289 249 293 Q238 294 233 278 L215 212 Z" fill="#e9dfce" stroke="#b58a62" stroke-width="2"/></g>');
    }
    const beautyAnchor=document.querySelector(".doll-colour-panel");
    if(beautyAnchor&&!document.getElementById("dollBeautyPanel")){
      beautyAnchor.insertAdjacentHTML("afterend",'<div class="doll-panel doll-beauty-panel" id="dollBeautyPanel"><div class="doll-panel-title"><h3>💄 Beauty & Styling Studio</h3><span>Adult fashion avatar</span></div><div class="beauty-control-grid"><label>Lip colour<select id="dollLipChoice" class="styled-select" onchange="setDollBeauty()"><option value="#b84d68">Rose</option><option value="#9f2445">Ruby</option><option value="#c66b75">Peach</option><option value="#813c68">Berry</option><option value="#a65d45">Nude</option></select></label><label>Eye shadow<select id="dollEyeChoice" class="styled-select" onchange="setDollBeauty()"><option value="#b58a9c">Mauve</option><option value="#c69b59">Gold</option><option value="#9277aa">Lilac</option><option value="#6e806a">Olive</option></select></label><label>Blush<select id="dollBlushChoice" class="styled-select" onchange="setDollBeauty()"><option value="#e88f9b">Soft pink</option><option value="#d98270">Peach</option><option value="#c66a82">Rose</option></select></label><label>Shoes<select id="dollShoeChoice" class="styled-select" onchange="setDollAccessories()"><option value="#6c4258">Berry heels</option><option value="#b58a36">Gold khussa</option><option value="#202333">Black heels</option><option value="#c78391">Blush flats</option><option value="#287c65">Emerald khussa</option></select></label><label>Jewellery<select id="dollJewelleryChoice" class="styled-select" onchange="setDollAccessories()"><option value="#e8bd6f">Gold jhumkay</option><option value="#c7d2df">Silver set</option><option value="#b76e79">Pearl & rose</option><option value="#287f8b">Turquoise</option></select></label><label>Inner layer<select id="dollInnerChoice" class="styled-select" onchange="setDollAccessories()"><option value="#f0dfd2">Ivory camisole</option><option value="#d9a0ad">Rose inner top</option><option value="#34313b">Black inner top</option></select></label></div><div class="beauty-actions"><button class="btn-luxury" type="button" onclick="setDollBeauty()">✨ Apply makeup</button><button class="btn-glass" type="button" onclick="resetDollBeauty()">Reset</button></div><p class="small-muted">Makeup, shoes, jewellery aur modest inner-layer styling.</p></div>');
    }
    const face=document.getElementById("dollFaceGroup");
    if(face&&!document.getElementById("dollBeautyOverlay"))face.insertAdjacentHTML("beforeend",'<g id="dollBeautyOverlay"><path id="dollEyeShadow" d="M155 88 Q166 80 176 88 M185 88 Q196 80 206 88" fill="none" stroke="#b58a9c" stroke-width="5" opacity=".65"/><ellipse id="dollBlushL" cx="151" cy="111" rx="8" ry="5" fill="#e88f9b" opacity=".38"/><ellipse id="dollBlushR" cx="209" cy="111" rx="8" ry="5" fill="#e88f9b" opacity=".38"/><path id="dollLipstick" d="M168 121 Q180 131 192 121" stroke="#b84d68" stroke-width="4" fill="none" stroke-linecap="round"/></g>');
    setDollBeauty();setDollAccessories();
    renderReferenceGallery();
    const extraPalette=$("dollPaletteExtra");
    if(extraPalette)extraPalette.innerHTML=PALETTE.slice(10).concat(EXTRA_COLOURS.map(c=>({name:c[0],value:c[1],accent:c[2]}))).map(c=>'<button type="button" style="--swatch:'+c.value+'" onclick="setDollPalette(\''+c.name+'\')" aria-label="'+c.name+'" title="'+c.name+'"></button>').join("");
    renderFigure();
    renderSavedLooks();
    setDollPose("still");
  });
})();