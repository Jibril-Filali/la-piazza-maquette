/* Les vraies photos du restaurant.
   Tant qu'une boisson ou une pizza n'a pas sa ligne ici, la maquette montre son modèle 3D.
   Pour en remplacer un : déposer la photo dans photos/boissons/ ou photos/pizzas/, puis écrire son nom ci-dessous.

   Boissons : la clé est celle de la liste de boissons3d.js (coca, fanta, orangina, schweppes, sprite,
   sevenup, lipton, fuze, arizona, oasis, redbull). Photo debout, de face, de préférence détourée
   (PNG ou WebP à fond transparent). Une photo sur fond blanc ou uni passe aussi : le fond est retiré tout seul.

   Pizzas : la clé est le nom écrit sur la carte. Deux façons de montrer la photo :
     "Margherita":"margherita.jpg"                      la photo telle quelle, à la place de la pizza en 3D
     "Regina":{src:"regina.jpg",dessus:true}            photo prise bien au-dessus : elle habille la pizza en 3D,
                                                        qui tourne et dont les parts se séparent comme avant
   Si le contour trouvé tout seul n'est pas le bon, on le donne à la main, en parts de la largeur de la photo :
     "Regina":{src:"regina.jpg",dessus:true,centre:[.5,.52],rayon:.43} */
window.PHOTOS={
  dossier:'../photos/',
  boissons:{
  },
  pizzas:{
  }
};
