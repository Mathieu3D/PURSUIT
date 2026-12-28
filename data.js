/* Valeurs moyennes pour 100 g (ou 100 ml) : kcal, protéines, glucides, lipides, portion en g, nom de la portion */
const FOODS = [
["oeuf","Œuf entier",143,12.6,0.7,9.9,55,"1 œuf"],["blancoeuf","Blanc d'œuf",50,10.8,0.7,0.2,33,"1 blanc"],
["poulet","Blanc de poulet cuit",160,30,0,3.6,150,"1 filet"],["cuisse","Cuisse de poulet cuite",210,26,0,11.5,130,"1 cuisse"],
["dinde","Escalope de dinde cuite",145,30,0,2,140,"1 escalope"],["steak5","Steak haché 5 % cuit",155,26,0,5.5,100,"1 steak"],
["steak15","Steak haché 15 % cuit",240,25,0,15.5,100,"1 steak"],["boeuf","Bœuf, pièce à griller cuite",190,28,0,8.5,150,"1 pièce"],
["porc","Filet mignon de porc cuit",165,28,0,5.5,140,"1 part"],["jambon","Jambon blanc",115,20,1,3.5,40,"1 tranche"],
["lardons","Lardons cuits",290,18,1,24,50,"1 petite poignée"],["saucisse","Saucisse cuite",300,16,2,25,100,"1 saucisse"],
["merguez","Merguez cuite",300,17,2,25,60,"1 merguez"],["saumon","Saumon cuit",220,23,0,14,130,"1 pavé"],
["saumonf","Saumon fumé",185,22,0.5,10.5,40,"1 tranche"],["thon","Thon au naturel",112,25.5,0,0.8,100,"1 boîte égouttée"],
["sardine","Sardines à l'huile",220,24,0,13.5,95,"1 boîte"],["cabillaud","Cabillaud cuit",95,21,0,1,140,"1 pavé"],
["crevette","Crevettes cuites",95,21,0.5,1,100,"1 part"],["tofu","Tofu nature",130,13.5,2,7.5,100,"1 part"],
["riz","Riz blanc cuit",135,2.8,29,0.4,200,"1 assiette"],["rizcru","Riz blanc cru",352,7,78,0.8,80,"1 part crue"],
["pates","Pâtes cuites",145,5.2,28,0.9,220,"1 assiette"],["patescru","Pâtes crues",355,12.5,71,1.6,100,"1 part crue"],
["pdt","Pommes de terre cuites à l'eau",80,1.9,17,0.1,200,"1 part"],["puree","Purée de pommes de terre",100,2,14,4,200,"1 part"],
["frites","Frites",290,3.8,36,14,150,"1 part"],["patatedouce","Patate douce cuite",85,1.6,18.5,0.1,200,"1 part"],
["semoule","Semoule cuite",150,5,30,0.8,180,"1 part"],["quinoa","Quinoa cuit",125,4.4,21,2,180,"1 part"],
["lentilles","Lentilles cuites",120,9,17,0.5,180,"1 part"],["poischiches","Pois chiches cuits",145,8,20,2.6,150,"1 part"],
["haricotsrouges","Haricots rouges cuits",115,8.5,16,0.5,150,"1 part"],["gnocchi","Gnocchis",165,4,34,0.6,200,"1 part"],
["avoine","Flocons d'avoine",370,13,59,7,60,"1 bol"],["muesli","Muesli",380,9.5,63,8.5,60,"1 bol"],["granola","Granola",455,9,62,18,50,"1 bol"],
["cereales","Céréales du matin",385,7.5,81,2.5,40,"1 bol"],["baguette","Baguette",275,9,56,1.3,60,"1/4 de baguette"],
["paincomplet","Pain complet",245,9.5,43,2.2,40,"1 tranche"],["painmie","Pain de mie",270,8,49,4,28,"1 tranche"],
["wrap","Galette de blé (wrap)",310,8,51,7.5,62,"1 galette"],["biscotte","Biscottes",400,11,75,5.5,9,"1 biscotte"],
["croissant","Croissant",410,8,45,22,50,"1 croissant"],["painchoc","Pain au chocolat",420,7.5,46,23,70,"1 pain au chocolat"],["brioche","Brioche",375,8,50,15.5,40,"1 tranche"],
["laitentier","Lait entier",65,3.3,4.8,3.6,250,"1 verre"],["laitdemi","Lait demi-écrémé",47,3.3,4.8,1.6,250,"1 verre"],
["boissonsoja","Boisson au soja",42,3.3,2,2,250,"1 verre"],["yaourt","Yaourt nature",55,4,5,1.9,125,"1 pot"],["yaourtgrec","Yaourt à la grecque",125,4,4.5,10,150,"1 pot"],
["skyr","Skyr",60,10.5,4,0.2,150,"1 pot"],["fromageblanc","Fromage blanc 3 %",75,7.5,4,3.1,200,"1 bol"],["petitsuisse","Petit-suisse",115,9,4,7,60,"1 pot"],
["emmental","Emmental",375,28,0.5,29,30,"1 portion"],["comte","Comté",415,27,0.5,34,30,"1 portion"],["camembert","Camembert",285,20,0.5,22.5,30,"1 portion"],
["mozza","Mozzarella",240,18,1.5,18,125,"1 boule"],["parmesan","Parmesan",400,35,0.5,29,15,"1 cuillère"],["feta","Feta",270,15,1,23,40,"1 part"],
["creme","Crème fraîche 30 %",295,2.3,2.8,30.5,30,"1 grosse cuillère"],["beurre","Beurre",745,0.7,0.7,82,10,"1 noisette"],
["huile","Huile d'olive",900,0,0,100,10,"1 cuillère à soupe"],["huilecolza","Huile de colza",900,0,0,100,10,"1 cuillère à soupe"],["mayo","Mayonnaise",700,1,2,76,15,"1 cuillère à soupe"],["ketchup","Ketchup",105,1.2,24,0.2,15,"1 cuillère à soupe"],
["cacahuete","Beurre de cacahuète",610,25,14,50,20,"1 cuillère à soupe"],["amandes","Amandes",620,22,8,53,30,"1 poignée"],["noix","Noix",695,15,7,66,30,"1 poignée"],
["cajou","Noix de cajou",600,18,27,46,30,"1 poignée"],["cacahuetes","Cacahuètes grillées",610,26,13,50,30,"1 poignée"],["raisins","Raisins secs",310,3,72,0.7,30,"1 poignée"],["dattes","Dattes",290,2,67,0.3,30,"3 dattes"],
["choco","Chocolat noir 70 %",575,8.5,36,42,20,"2 carrés"],["chocolait","Chocolat au lait",545,7.5,57,31.5,20,"2 carrés"],["pate","Pâte à tartiner",540,6,57,31,15,"1 cuillère"],["cacao","Cacao non sucré",390,22,18,22,10,"1 cuillère"],["miel","Miel",325,0.4,81,0,20,"1 cuillère"],["confiture","Confiture",245,0.4,59,0.1,20,"1 cuillère"],["sucre","Sucre",400,0,100,0,5,"1 morceau"],
["banane","Banane",90,1.1,20,0.3,120,"1 banane"],["pomme","Pomme",54,0.3,12,0.2,150,"1 pomme"],["poire","Poire",55,0.4,12,0.2,150,"1 poire"],["orange","Orange",46,0.9,9,0.2,150,"1 orange"],["clementine","Clémentine",47,0.8,9.5,0.2,70,"1 clémentine"],["kiwi","Kiwi",60,1,11,0.6,75,"1 kiwi"],["fraises","Fraises",36,0.7,6.5,0.3,150,"1 bol"],["fruitsrouges","Fruits rouges surgelés",45,1.1,7.5,0.4,100,"1 bol"],["raisin","Raisin",70,0.6,16,0.2,150,"1 grappe"],["avocat","Avocat",190,1.8,2,19,100,"1/2 avocat"],
["tomate","Tomate",19,0.9,2.6,0.3,120,"1 tomate"],["carotte","Carottes",38,0.8,7,0.3,150,"1 part"],["haricotsverts","Haricots verts cuits",30,2,4,0.2,200,"1 part"],["brocoli","Brocoli cuit",30,2.5,2.8,0.4,200,"1 part"],["courgette","Courgette cuite",18,1.1,2,0.3,200,"1 part"],["epinards","Épinards cuits",25,3,1,0.4,200,"1 part"],["poivron","Poivron",27,0.9,4.8,0.3,150,"1 poivron"],["champignons","Champignons",25,2.5,2,0.4,100,"1 part"],["salade","Salade verte",14,1.2,1.4,0.2,60,"1 bol"],["petitspois","Petits pois cuits",80,5.5,10.5,0.6,150,"1 part"],["mais","Maïs en boîte",100,3,18,1.6,80,"1 part"],["ratatouille","Ratatouille",60,1.2,5.5,3.4,200,"1 part"],["compote","Compote",70,0.3,16,0.2,100,"1 pot"],
["pizza","Pizza",245,10.5,29,9,350,"1 pizza"],["lasagnes","Lasagnes bolognaise",140,7.5,13,6.5,350,"1 part"],["quiche","Quiche lorraine",270,9.5,20,17,150,"1 part"],["burger","Burger au fromage",255,13.5,24,11.5,200,"1 burger"],["kebab","Kebab (pain, viande, sauce)",220,11,20,10.5,350,"1 kebab"],["couscous","Couscous poulet merguez",130,7,13,5.5,450,"1 assiette"],["parmentier","Hachis parmentier",125,6.5,11.5,5.8,350,"1 part"],["bolo","Pâtes bolognaise",135,7,17.5,4,350,"1 assiette"],["carbo","Pâtes carbonara",200,8,22,8.5,350,"1 assiette"],["sandwich","Sandwich jambon-beurre",265,11,32,9.5,220,"1 sandwich"],["crepe","Crêpe nature",195,6.5,28,6,60,"1 crêpe"],["nuggets","Nuggets",255,14,18,14,100,"5 nuggets"],["chips","Chips",540,6,52,33,30,"1 petit paquet"],
["whey","Protéine en poudre (moyenne)",390,78,6,6,30,"1 dose"],["barre","Barre protéinée",360,33,35,11,50,"1 barre"],
["jusorange","Jus d'orange",44,0.7,9.5,0.1,200,"1 verre"],["soda","Soda",42,0,10.5,0,330,"1 canette"],["biere","Bière",43,0.4,3,0,250,"1 demi"],["vin","Vin",83,0.1,1.5,0,120,"1 verre"]
].map(f=>({id:f[0],n:f[1],k:f[2],p:f[3],g:f[4],l:f[5],q:f[6],u:f[7]}));

const RECIPES = [
{id:"r1",n:"Shaker banane-cacahuète",t:5,tag:"À boire",i:[["laitentier",350],["banane",120],["avoine",50],["cacahuete",25],["whey",30]],s:["Mixe les flocons seuls jusqu'à obtenir une poudre.","Ajoute le reste et mixe une minute.","Trop gros d'un coup ? Garde la moitié au frais et bois-la dans la journée."]},
{id:"r2",n:"Shaker fruits rouges",t:5,tag:"À boire",i:[["laitentier",300],["skyr",150],["fruitsrouges",150],["avoine",50],["miel",20],["amandes",20]],s:["Mixe les flocons et les amandes.","Ajoute le reste et mixe jusqu'à ce que ce soit lisse."]},
{id:"r3",n:"Shaker choco-noisette",t:5,tag:"À boire",i:[["laitentier",400],["whey",30],["cacao",10],["pate",20],["avoine",40]],s:["Mets tout dans le mixeur.","Mixe une minute et sers bien froid."]},
{id:"r4",n:"Avoine de la veille",t:5,tag:"À emporter",i:[["avoine",80],["laitentier",200],["yaourtgrec",150],["miel",15],["banane",120]],s:["Mélange les flocons, le lait et le yaourt dans un bocal.","Laisse au frigo toute la nuit.","Ajoute la banane et le miel avant de partir."]},
{id:"r5",n:"Wraps poulet-avocat",t:15,tag:"À emporter",i:[["wrap",124],["poulet",150],["avocat",100],["emmental",30],["tomate",120]],s:["Écrase l'avocat avec du sel et du citron.","Garnis les deux galettes et roule-les serré.","Passe-les 2 minutes à la poêle si tu les manges chaudes."]},
{id:"r6",n:"Riz, bœuf et œuf au plat",t:20,tag:"Repas",i:[["rizcru",90],["steak5",125],["oeuf",55],["huile",10],["poivron",100]],s:["Fais cuire le riz.","Fais revenir le poivron dans l'huile, puis ajoute le steak émietté jusqu'à cuisson complète.","Pose l'œuf au plat par-dessus."]},
{id:"r7",n:"Pâtes au saumon",t:15,tag:"Repas",i:[["patescru",110],["saumon",130],["creme",40],["epinards",100],["parmesan",15]],s:["Fais cuire les pâtes.","Cuis le saumon à la poêle, puis émiette-le.","Mélange avec la crème et les épinards, puis ajoute les pâtes et le parmesan."]},
{id:"r8",n:"Poulet, patate douce rôtie",t:40,tag:"Repas",i:[["poulet",160],["patatedouce",300],["huile",15],["brocoli",150]],s:["Coupe la patate douce en dés, ajoute la moitié de l'huile.","Enfourne 30 minutes à 200 °C.","Cuis le poulet à cœur dans le reste d'huile et sers avec le brocoli."]},
{id:"r9",n:"Omelette de fin de service",t:10,tag:"Repas",i:[["oeuf",165],["emmental",40],["jambon",80],["baguette",80],["beurre",10]],s:["Bats les œufs et verse-les dans le beurre chaud.","Ajoute le jambon et le fromage, puis replie.","Mange avec le pain."]},
{id:"r10",n:"Bol skyr-granola",t:3,tag:"Collation",i:[["skyr",200],["granola",60],["miel",15],["noix",15]],s:["Verse le skyr dans un bol.","Ajoute le reste. C'est prêt."]}
];

/* kind : bar (barre droite), ez, db (haltères), cable (poulie), bw (poids du corps) */
const EXOS = {
squat:{n:"Squat à la barre",m:"Cuisses, fessiers",kind:"bar",r:[6,12],rest:150,c:"Pieds à largeur d'épaules, dos gainé, descends tant que ton dos reste droit. Règle les barres de sécurité du rack juste sous ta position basse."},
bench:{n:"Développé couché",m:"Pectoraux, triceps",kind:"bar",r:[6,12],rest:150,c:"Omoplates serrées, barre au milieu de la poitrine. Si tu es seul, règle les barres de sécurité, ou prends les haltères."},
latpull:{n:"Tirage poulie haute",m:"Dos, biceps",kind:"cable",r:[8,12],rest:90,c:"Tire les coudes vers le bas jusqu'au haut de la poitrine, sans te balancer."},
curl:{n:"Curl barre EZ",m:"Biceps",kind:"ez",r:[8,15],rest:75,c:"Coudes collés au corps, descente lente."},
knee:{n:"Relevés de genoux",m:"Abdos",kind:"bw",r:[8,20],rest:60,c:"À la chaise romaine, enroule le bassin en fin de montée."},
rdl:{n:"Soulevé de terre roumain",m:"Ischios, fessiers, dos",kind:"bar",r:[8,12],rest:120,c:"Recule les fesses, barre contre les jambes, dos plat. Arrête la descente dès que ton dos veut s'arrondir."},
incline:{n:"Développé incliné haltères",m:"Haut des pectoraux",kind:"db",r:[8,12],rest:120,c:"Banc à 30 degrés environ, descends jusqu'à sentir l'étirement."},
row:{n:"Rowing poulie basse",m:"Dos",kind:"cable",r:[8,12],rest:90,c:"Poitrine sortie, tire vers le nombril, serre les omoplates une seconde."},
lateral:{n:"Élévations latérales",m:"Épaules",kind:"db",r:[10,20],rest:60,c:"Monte jusqu'à hauteur d'épaule, léger et contrôlé."},
pushdown:{n:"Triceps à la poulie",m:"Triceps",kind:"cable",r:[10,15],rest:60,c:"Coudes fixes, tends complètement les bras."},
split:{n:"Fentes bulgares haltères",m:"Cuisses, fessiers",kind:"db",r:[8,12],rest:90,c:"Pied arrière sur le banc, descends droit. Compte les répétitions par jambe."},
press:{n:"Développé militaire",m:"Épaules, triceps",kind:"bar",r:[6,12],rest:120,c:"Debout, fessiers et abdos serrés, pousse au-dessus de la tête sans cambrer."},
pullup:{n:"Tractions",m:"Dos, biceps",kind:"bw",r:[3,12],rest:120,c:"Descends bras tendus. Pas encore une ? Remonte avec un saut et freine la descente."},
dips:{n:"Dips",m:"Pectoraux, triceps",kind:"bw",r:[4,15],rest:90,c:"Descends jusqu'à bras parallèles au sol, sans douleur à l'épaule."},
hammer:{n:"Curl marteau",m:"Biceps, avant-bras",kind:"db",r:[8,15],rest:60,c:"Paumes face à face, sans élan."}
};
const PROGRAM = [
{id:"A",n:"Squat et couché",e:["squat","bench","latpull","curl","knee"]},
{id:"B",n:"Chaîne arrière et dos",e:["rdl","incline","row","lateral","pushdown"]},
{id:"C",n:"Épaules et tractions",e:["split","press","pullup","dips","hammer"]}
];
