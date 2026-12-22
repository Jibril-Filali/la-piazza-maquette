# La Piazza, maquette du site

Maquette proposée par Mojf pour La Piazza (48 rue Général Saussier, Troyes). Rien n'est validé par le restaurant : textes, prix et photos sont à confirmer.

## La voir

1. Bouton vert **Code**, puis **Download ZIP**, et décompresser.
2. Dans le dossier, lancer `python -m http.server 8090`, puis ouvrir http://127.0.0.1:8090/maquette/index.html
   (ou double-cliquer sur `index.html`, ça marche aussi pour l'essentiel).

## Les pages

- `maquette/index.html` : accueil (vidéo, carte en 3D, menus, « On sert ce soir ? »)
- `maquette/carte.html` : toute la carte (pizzas, entrées, pâtes, viandes, desserts, boissons)
- `maquette/commander.html` : panier, à emporter, réservation de table
- `maquette/salle.html`, `maquette/infos.html` : la salle, horaires et accès
- `maquette/gestion.html` : espace gérant (commandes reçues, horaires, prix, livraison). Démo : tout reste dans le navigateur.

## Remplacer la 3D par les vraies photos

Les canettes et les pizzas en 3D tiennent la place des vraies photos du restaurant. Pour en remplacer une :
déposer la photo dans `photos/boissons/` ou `photos/pizzas/`, puis ajouter sa ligne dans `maquette/photos.js`
(les deux dossiers ont un `LISEZ-MOI.txt` avec un exemple). Sans ligne, la 3D reste.

## Qui a fait quoi

- Header, footer et nappe « On sert ce soir ? » : Noah (20/12).
- Carte, panier, réservation, espace gérant : Jibril avec Claude.
- Les horaires et les prix viennent de `maquette/offre.js` et `maquette/menu.js`. L'espace gérant les surcharge via `maquette/reglages.js`.
