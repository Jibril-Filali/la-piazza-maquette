/* La carte des pizzas. [nom, recette, prix à emporter, photo 3D, mention]
   Recettes et prix : dépliant « Pizzas à emporter » du restaurant (photo de mars 2026). */
window.MENU=[
["Les classiques",[
["Margherita","Tomate, mozzarella, origan",10.5,"basilic"],
["Regina","Tomate, mozzarella, jambon, champignons, origan",13,"regina"],
["Crudaiola","Tomates fraîches, mozzarella, ail, basilic, huile d'olive, origan",13,"margherita"],
["Siciliana","Tomate, mozzarella, câpres, anchois salés, olives, origan",13.5,"siciliana"],
["Napolitana","Tomate, mozzarella, anchois frais, olives, origan",13.5,"napolitana"],
["Quattro stagioni","Tomate, mozzarella, jambon, champignons, artichauts, poivrons, olives, origan",15.5,"quattro"],
["Végétarienne","Tomate, mozzarella, poivrons, oignons, cœurs d'artichauts, champignons, tomates cerises, olives, basilic, origan",15.5,"legumes"]]],
["Les généreuses",[
["Italienne","Tomate, mozzarella, tomates cerises, lamelles de parmesan, roquette, burrata",16.5,"italienne","La plus demandée"],
["Parma","Tomate, mozzarella, jambon de Parme, frites",15.5,"parma"],
["Bouchère","Tomate, mozzarella, viande hachée, pommes de terre, œuf, olives, origan",15.5,"bouchere"],
["L'Orientale","Tomate, mozzarella, poivrons, merguez, olives, origan",15.5,"orientale"],
["Salsa","Tomate, mozzarella, poulet, curry, oignons, origan",15,"salsa"],
["Burger","Tomate, mozzarella, viande hachée, œuf, cheddar, sauce burger",16.5,"burger"]]],
["Base crème",[
["Quattro formaggi","Crème fraîche, mozzarella, gorgonzola, chèvre, parmesan",14.5,"fromages"],
["Troyenne","Crème fraîche, mozzarella, andouillette, oignons, chaource, origan",16.5,"troyenne","De Troyes"],
["Chaource","Crème fraîche, mozzarella, chaource, chorizo, olives, origan",15.5,"chaource","De l'Aube"],
["La Piazza","Crème fraîche, mozzarella, lardons, pommes de terre, oignons, gorgonzola, chèvre, origan",15.5,"lapiazza","La maison"],
["Savoyarde","Crème fraîche, mozzarella, jambon, lardons, pommes de terre, raclette, origan",15.5,"savoyarde"],
["Tartiflette","Crème fraîche, reblochon, pommes de terre, oignons, lardons, mozzarella",15.5,"tartiflette"],
["Fermière","Crème fraîche, mozzarella, poulet, œuf, champignons, olives, origan",15.5,"fermiere"],
["Salmone","Crème fraîche, mozzarella, saumon fumé, aneth, citron",15.5,"salmone"],
["Délice","Crème fraîche, mozzarella, reblochon, saumon, pommes de terre",15.5,"delice"],
["Océane","Crème fraîche, mozzarella, thon, tomates, oignons, olives, origan",16,"oceane"]]],
["Calzones",[
["Calzone soufflée","Tomate, mozzarella, jambon, œuf, origan",13,"calzone"],
["Calzone poulet","Tomate, mozzarella, poulet, œuf, origan",13.5,"calzpoulet"],
["Calzone la Piazza","Crème fraîche, mozzarella, pommes de terre, épinards, oignons",14,"calzpiazza"]]]
];
window.prix=n=>n.toFixed(2).replace('.',',')+' €';
/* Ce que la carte de la salle dit en plus (photos de décembre 2025 et janvier 2026), à valider avec le restaurant.
   surPlace : prix à table, une pizza absente n'est pas sur cette carte. allergenes : les numéros imprimés à côté de chaque pizza. */
window.PIZZA={
taille:'33 cm',
surPlace:{"Margherita":11,"Regina":14,"Crudaiola":14,"Napolitana":15,"Quattro stagioni":16.5,"Végétarienne":16.5,
  "Italienne":17.9,"Parma":16.5,"Bouchère":16.5,"L'Orientale":16.5,"Salsa":15.5,"Burger":17.5,
  "Quattro formaggi":16,"Troyenne":17.5,"Chaource":16.5,"La Piazza":17,"Savoyarde":16.5,"Tartiflette":16.5,"Fermière":16.5,"Salmone":16.5,"Délice":16.5,"Océane":17,
  "Calzone soufflée":14,"Calzone poulet":15,"Calzone la Piazza":15.5},
enSalle:{"Italienne":"avec du jambon de Parme"},
allergenes:{"Margherita":[1,7],"Regina":[1,7],"Crudaiola":[1,7],"Siciliana":[1,4,5,7,12],"Napolitana":[1,4,7],"Quattro stagioni":[1,5,7],"Végétarienne":[1,7],
  "Italienne":[1,7],"Parma":[1,7],"Bouchère":[1,3,7],"L'Orientale":[1,3,7,8],"Salsa":[1,7,10],"Burger":[1,7],
  "Quattro formaggi":[1,7],"Troyenne":[1,7,8,12],"Chaource":[1,7,8,12],"La Piazza":[1,7],"Savoyarde":[1,7],"Tartiflette":[1,7],"Fermière":[1,7],"Salmone":[1,4,7],"Délice":[1,4,7],"Océane":[1,4,7],
  "Calzone soufflée":[1,3,7],"Calzone poulet":[1,3,7],"Calzone la Piazza":[1,7]},
noms:{1:'Gluten',2:'Crustacés',3:'Œufs',4:'Poissons',5:'Arachides',6:'Soja',7:'Lait',8:'Fruits à coque',9:'Céleri',10:'Moutarde',11:'Sésame',12:'Sulfites',13:'Lupin',14:'Mollusques'}
};
