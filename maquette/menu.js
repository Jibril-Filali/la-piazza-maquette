/* La carte : mêmes plats et prix que dans app.js. [nom, recette, prix, photo 3D, mention] */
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
