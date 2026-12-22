/* Tout ce qui n'est pas une pizza. Relevé sur des photos de la carte de la salle publiées en ligne (fiche Google et Restaurant Guru,
   décembre 2025 et janvier 2026) : prix à valider avec le client. Ce sont les prix à table.
   prix = null : le prix n'a pas été trouvé, le site affiche « Prix à confirmer ». */
window.REGLAGES={
  livraison:false,          // aucune source ne confirme la livraison. Passer à true si le restaurant livre.
  delaiMinutes:30           // temps de préparation avant le premier retrait possible (exemple)
};
/* Aperçu de la livraison sans toucher au fichier : commander.html?livraison=oui */
if(new URLSearchParams(location.search).get('livraison')==='oui') REGLAGES.livraison=true;

/* Horaires, lundi = 0. Une seule source pour tout le site. */
window.HORAIRES=[[],[[12,14],[19,22.5]],[[12,14],[19,22.5]],[[12,14],[19,22.5]],[[12,14],[19,23]],[[12,14],[19,23]],[]];
window.JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
window.heure=h=>Math.floor(h)+' h'+(h%1?' '+String(Math.round(h%1*60)).padStart(2,'0'):'');

window.FORMULES=[
{id:'presto',nom:'Presto',prix:16.9,quand:'Le midi, du mardi au vendredi',compo:'Entrée et plat, ou plat et dessert',midi:true,choix:[
  ['Plat',['Spaghetti bolognese','Penne gorgonzola','Lasagne bolognese','Calzone soufflée','Regina']],
  ['Entrée ou dessert',['Carpaccio de bœuf','Carpaccio de saumon','Burratina','Tiramisu','Fromage blanc','Crème brûlée','2 boules de glace']]]},
{id:'classico',nom:'Classico',prix:25.9,quand:'Midi et soir',compo:'Entrée, plat et dessert',choix:[
  ['Entrée',['Carpaccio de bœuf','Carpaccio de saumon','Burratina','Assiette de charcuterie']],
  ['Plat',['Spaghetti bolognese','Penne gorgonzola','Lasagne bolognese',"Penne all'arrabbiata",'Calzone soufflée','Quattro formaggi','Regina']],
  ['Dessert',['Tiramisu','Fromage blanc','Crème brûlée','2 boules de glace']]]},
{id:'bambino',nom:'Bambino',prix:11,quand:"Jusqu'à 12 ans",compo:'Plat, boisson et dessert',choix:[
  ['Plat',['Ravioli bolognese','Poulet pané et frites','Pizza jambon','Pizza poulet']],
  ['Boisson',["Sirop à l'eau",'Capri-Sun']],
  ['Dessert',['2 boules de glace','Fromage blanc']]]}
];

/* [identifiant, titre, se commande en ligne, note, plats] */
window.RAYONS=[
['entrees','Entrées et salades',true,'',[
  ['Carpaccio de bœuf','',12],['Carpaccio de bœuf et burrata','',15.9],['Carpaccio de saumon','Saumon frais aux herbes',12],
  ['Burrata','Carpaccio de tomate, pesto, olives, basilic',14],['Chèvre chaud','Salade, tomates, tartines de chèvre chaud',14.5],
  ['Salade du Sud','Aubergines et courgettes grillées, tomates séchées, parmesan, olives',14.5],
  ['Tartines gorgonzola','Salade, tartines au gorgonzola chaud, jambon de Parme',16.9],
  ['Fromagère','Salade, tartines de chèvre et de gorgonzola, mozzarella di bufala, parmesan',16.9],
  ['Salade de pâtes','Penne, tomates, mozzarella, pesto, jambon blanc, olives, menthe',16.9],
  ['César','Salade, poulet croustillant, parmesan, tomates, croûtons à l\'ail',17.5],
  ['Normande','Salade, camembert pané, pommes de terre vapeur, lardons, oignons',17.5]]],
['ciabattas','Ciabattas',false,'Servies à table, sur un nid de salade.',[
  ['Camemberta','Filet de poulet, champignons, crème, mozzarella, camembert',17.9],['Tartifletta','Crème, mozzarella, pancetta, oignons, pommes de terre, reblochon',17.9],
  ['Montagnara','Crème, mozzarella, pancetta, jambon blanc, fromage à raclette',17.9],['Prosciutto','Tomate, mozzarella, jambon de Parme, jambon blanc, parmesan',17.9]]],
['pates','Pâtes et risottos',true,'',[
  ['Spaghetti aglio olio','Ail, piment, huile d\'olive extra vierge',13.5],['Lasagne alla bolognese','Ragoût, sauce béchamel',14],
  ['Spaghetti bolognese','Ragoût de viande hachée, tomates',14.5],['Spaghetti alla crudaiola','Tomates fraîches, ail, basilic, origan',14.5],
  ["Penne all'arrabbiata",'Ail, piments, tomates, olives noires',14.5],['Gnocchi al gorgonzola','Gnocchi de pommes de terre',14.5],
  ['Ravioli al cartoccio','Farcis au bœuf, crème de parmesan et champignons, en papillote',14.5],
  ['Tortelloni ai quattro formaggi','Farcis à la ricotta et aux épinards, sauce quatre fromages',14.5],
  ['Tortellini panna e parmigiano','Farcis au bœuf, crème au parmesan',14.5],
  ['Melanzana alla parmigiana','Aubergines gratinées, jambon, parmesan, sauce tomate',14.5],
  ['Risotto quattro formaggi','Parmesan, gorgonzola, chèvre, mozzarella, crème',14.5],['Risotto champignons','Champignons frais et crème de parmesan',14.5],
  ['Penne poulet curry','Crème de parmesan',15.5],['Tagliatelle alla carbonara','Crème, lardons, jaune d\'œuf',15.5],
  ['Tagliatelle pesto et burratina','Sauce basilic et burrata',15.5],['Tagliatelle al salmone','Crème, saumon fumé, ciboulette, aneth',15.5],
  ['Tagliatelle ai gamberoni','Gambas, tomates, basilic, ail',18]]],
['viandes','Viandes et poissons',false,'Ces plats se mangent à table. Ils sont servis avec une garniture au choix : salade, frites, pâtes, polenta ou écrasé de pommes de terre. Une garniture en plus : 4 €.',[
  ['Andouillette de Troyes grillée','',22.5],['Andouillette de Troyes','Sauce au chaource',23],['Pollo verde alla griglia','Poulet grillé, sauce au pesto',22.5],
  ['Tartare de bœuf','Classique ou à la sicilienne',20],['Faux-filet au gorgonzola','300 g, grillé',24],
  ['Scaloppina alla milanese','Escalope de veau panée',24],['Scaloppina la Piazza','Veau pané, jambon de Parme, sauce tomate, mozzarella, gratinée',24],
  ['Bocconcini alla romana','Escalope de veau, jambon blanc, crème fraîche, mozzarella, gratinée',24],['Scaloppina ai funghi','Escalope de veau, champignons à la crème',24],
  ['Souris d\'agneau confite','Sauce au miel',24],['Cabillaud en papillote','Légumes, pesto, sauce tomate maison',24],
  ['Gambas au romarin','',24],['Filet de bœuf','Frites, salade et sauce aux champignons',29.9]]],
['desserts','Desserts',true,'',[
  ['Tiramisu','',7],['Crème brûlée','',6.8],['Trio de panna cotta','Caramel beurre salé, chocolat, framboise',6.8],['Fromage blanc','Coulis de fruits rouges',4.6],
  ['Tarte fine aux pommes','Avec une boule de glace vanille',6.8],['Moelleux au chocolat','Boule de glace vanille et crème fouettée',7]]],
['boissons','Boissons',true,'Prix à reprendre sur votre carte des boissons. Le vin, la bière, les cocktails et le café se prennent à table.',[
  ['Eau minérale','',null],['Capri-Sun','',null],["Sirop à l'eau",'',null],['Coca-Cola','Canette 33 cl',null],['Fanta','Orange, canette 33 cl',null],['Orangina','Canette 33 cl',null],['Schweppes','Agrumes, canette 33 cl',null],['Sprite','Canette 33 cl',null],['7Up','Canette 33 cl',null],['Lipton Ice Tea','Pêche, canette 33 cl',null],['Fuze Tea','Pêche, canette 33 cl',null],['Arizona','Thé vert, canette 50 cl',null],['Oasis','Tropical, canette 33 cl',null],['Red Bull','Canette 25 cl',null]]]
];
