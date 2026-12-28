# PURSUIT

Nutrition, muscu et prise de poids, dans une seule appli installable sur iPhone.

- Les données restent sur le téléphone de chaque personne. Pense à faire une sauvegarde depuis « Moi ».
- Les produits scannés viennent d'[Open Food Facts](https://fr.openfoodfacts.org) (licence ODbL).
- Les aliments de base ont des valeurs moyennes : l'étiquette du produit fait foi.
- Claude est optionnel : chaque personne colle sa propre clé API, gardée sur son téléphone, jamais dans le code.
- À chaque mise à jour, changer le numéro `V` dans `sw.js`.

## Thèmes

Toutes les couleurs sont des variables dans la première partie de `style.css`. Quatre identités (`data-skin`) et une luminosité (`data-theme`). Pour en ajouter une : un bloc `[data-skin=nom]` et une ligne dans `SKINS` (`app.js`).

## Visuels

Icônes : Phosphor (MIT). Aliments en 3D : Microsoft Fluent Emoji (MIT). Athlète 3D : MakeHuman (CC0), animé par nos soins dans `3d/figure.js`. Moteur 3D : three.js (MIT), regroupé dans `vendor/three.js`.
