---
name: draw-ingredient
description: Dessine ou refait l'illustration SVG d'un ou plusieurs ingrédients de Cardamome, d'après photo, avec construction en volume et contrôle avant/après. À utiliser dès qu'un ingrédient n'a pas de dessin, ou que l'utilisateur trouve un dessin laid, raide, « boxy » ou peu reconnaissable.
---

# Dessiner un ingrédient

Le but : on reconnaît l'aliment en une demi-seconde à 44 px, et il donne faim à 270 px.

1. **Regarder.** `node scripts/ingredient-art/reference.mjs <dossier> "Nom"…` télécharge les photos de la base (préfixer par `NODE_USE_ENV_PROXY=1` en session cloud). Ouvre-les. Sans photo, pars de l'anatomie réelle et dis à l'utilisateur que tu as dessiné sans modèle.
2. **Écrire trois traits** qui font reconnaître l'aliment (framboise : grains luisants, creux au centre, feuilles dentées). Chacun doit se voir dans le dessin.
3. **Construire** dans un fichier `refined-*.mjs`, sur la toile de 200 de `craft.mjs`, et enregistrer le nom exact de la fiche. Supprime l'ancien dessin du même nom.
4. **Rendre** : `measure.mjs`, `build.mjs`, puis `review.mjs <planche.png> <slug…>` (dans `scripts/ingredient-art/` ; `npm i --no-save @resvg/resvg-js` si besoin). La planche montre avant, après et la taille réelle.
5. **Critiquer** l'image contre la liste ci-dessous, corriger, recommencer. Deux passes au minimum ; un dessin seulement « correct » se refait.
6. **Montrer** la planche à l'utilisateur, par lots d'une dizaine. Pas de mise en production sans son accord.

## Construire comme la nature

- **Jamais de grille ni de rangées droites** pour des grains, écailles, graines ou fleurons : c'est l'effet « boxy ». Répartis-les sur un volume avec l'angle d'or (`GOLDEN`, `berry`), aplatis et resserrés vers le contour, tailles variées d'environ 20 %.
- **Silhouette d'abord** : en noir plein, l'aliment doit rester reconnaissable. Pas de rectangle arrondi ni d'ovale parfait pour une chose vivante.
- **Asymétrie** : éléments de tailles, d'angles et de profondeurs différents, qui se recouvrent. Pas de copie en miroir.
- **Suivre la forme** : fibres, nervures, anneaux et stries épousent la courbure.
- **Pâtes et rubans** : brins croisés à largeur constante (`nest`), longs, sans bouts coupés au milieu.
- **La matière avant le bol** : un tas de sucre est du sable fin (`sand`), le sel de petits cubes (`cube`), le piment des éclats (`flake`), le sésame des gouttes plates (`seed`). Jamais de billes ni de gélules par défaut : `textures.mjs` liste les formes.
- **Une seule perspective par dessin** : toutes les pièces (bloc, tranches, assiette) partagent les mêmes axes, comme `plane` pour le beurre.
- **Outils prêts** : `volume` (aliment rond : ombre, zone éclairée, reflet), `solid` (forme simple), `heap` (tas d'éléments), `chips` (éclats, taches), `fruitLeaf`, `toothedLeaf`, `stalk` ; `vessels.mjs` pour bols, bouteilles, bocaux et pots ; `filledDish` pour un bol de liquide. Réutilise un dessin existant comme garniture plutôt que d'en refaire un petit.
- **Irrégularité reproductible** : `rng(seed)`, jamais `Math.random`.

## Garder le style de la collection

- Aplats nets, lumière en haut à gauche, sans dégradé, flou ni filtre.
- `tones()` pour les couleurs : ombres qui glissent vers une teinte froide, lumières vers le jaune, jamais de simple gris.
- Contour fin dans un ton foncé de l'aliment, jamais noir. Un reflet principal, petit et franc.
- 45 Ko au plus par dessin : l'app les garde tous hors ligne.

## Refuser le dessin si

- on hésite sur l'aliment à 44 px, ou il se confond avec un voisin de la même famille ;
- le contour est raide, les éléments alignés ou tous identiques ;
- une partie semble flotter, coupée ou collée après coup ;
- il est nettement plus petit, plus sombre ou plus détaillé que ses voisins dans la liste.
