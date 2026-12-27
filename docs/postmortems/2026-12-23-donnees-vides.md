# Postmortem : catalogue, carnets et stock vides (23 décembre 2026)

**État : ouvert.** Le mécanisme est établi par la lecture du code et par des tests.
Le déclencheur du jour et l'état des données du foyer restent à confirmer.

## Résumé

Sur mobile, l'app a affiché un catalogue, des carnets et un stock vides alors que les
recettes étaient là. Cause de fond : **l'app confond « je n'ai pas pu lire » et « il
n'y a rien »**. Firestore, sans réponse du serveur, sert son cache local ; un document
absent de ce cache est livré comme inexistant. L'app affichait ce vide, l'enregistrait
parfois sur l'appareil, et pouvait dans certains cas le réécrire sur le serveur.

## Impact

| Donnée | Constat |
|---|---|
| Catalogue (`master/*`) | Intact sur le serveur (visible en navigation privée) |
| Recettes | Présentes |
| Appartenance au foyer | Conservée |
| Carnets et données perso | Absents de l'écran, y compris en navigation privée ; perte côté serveur non confirmée |

## Chronologie (heure de Paris)

| Heure | Fait |
|---|---|
| 10 h 33 | Mise en prod de la v4.91.0 (animation des onglets, sans changement de la synchronisation) |
| 10 h 38 | Signalement : catalogue vide, stock à 0 |
| Matinée | v4.91.1 : corrige la lecture du catalogue seulement. Les carnets sont signalés vides ensuite |
| Matinée | v4.91.2 : corrige la détection du foyer. Les carnets restent vides |
| Matinée | Navigation privée : catalogue présent, carnets toujours absents |
| Matinée | Troisième correctif préparé : lecture serveur obligatoire avant une réécriture en bloc |

## Causes

### Cause de fond
Aucun type ni aucune règle ne distinguait trois états : *pas encore lu*, *lecture
échouée* et *vide confirmé par le serveur*. Chaque abonnement décidait seul, et presque
tous choisissaient « vide ».

### Comment elle s'est manifestée
1. **Catalogue** : un document absent du cache devenait une liste vide, qui remplaçait
   ensuite la copie de secours de l'appareil. Une écoute refusée n'était jamais relancée.
2. **Foyer** : une réponse vide du cache valait « aucun foyer ». L'app passait sur
   l'espace perso et supprimait le pointeur vers le foyer sur le serveur.
3. **Changement d'espace** : l'app lit l'espace cible, puis réécrit en bloc carnets,
   planning, courses et stock. Cette lecture pouvait venir du cache.

### Carnets : cause inconnue, une hypothèse à vérifier
Le foyer est resté disponible à l'écran pendant tout l'incident : rien n'indique donc un
changement d'espace. Ce constat ne l'exclut pas non plus, car l'écran du foyer lit la
liste des membres, alors que les carnets dépendent du pointeur `users/{uid}/meta/household`.

Le point 3 laisserait des recettes intactes et tout le reste vide, comme observé, mais
« Tout effacer » (profil) laisse la même trace. Seuls le pointeur, le contenu et les
heures de modification des documents `meta` des deux espaces permettent de trancher.

### Déclencheur du jour (inconnu)
Il faut une lecture lente, refusée ou un cache local abîmé. Aucun incident Firebase
déclaré, quota non dépassé, site branché sur la bonne base. Les défauts existaient avant
la v4.91.0 : elle a provoqué un rechargement de l'app, sans qu'un lien soit démontré.

## Pourquoi c'est revenu plusieurs fois
Le changelog garde la trace d'au moins trois correctifs voisins (v3.10.47, v4.59.12, v4.59.13) : « 10 recettes /
0 carnet », « partage de foyer réparé », « partage de foyer durci ». Chacun a traité un
symptôme, aucun n'a posé la règle générale.

## Ce qui a mal fonctionné pendant l'incident
- La v4.91.1 a été présentée comme la solution alors qu'elle ne couvrait que le
  catalogue ; les autres abonnements n'avaient pas été relus.
- Un effacement du catalogue côté serveur a été annoncé à tort, sur un constat fait
  avant la fin du chargement de la console.
- Le test en navigation privée et le relevé des dates de modification auraient dû
  venir en premier.
- Aucune sauvegarde ni PITR confirmé : la récupération dépend d'une fenêtre d'une heure.
- Les tests simulaient une lecture réussie ou en erreur, jamais un cache vide.

## Actions

| Action | État |
|---|---|
| Catalogue : seul le serveur peut dire « vide », écoute relancée, écritures protégées | Fait, v4.91.1 |
| Foyer : absence établie exigée, squelette tant que l'état est inconnu | Fait, v4.91.2 |
| Aucune écriture d'un document partagé jamais lu | Fait, v4.91.2 |
| Lecture serveur obligatoire avant une réécriture en bloc | Fait |
| Relever dates et contenu des documents `meta`, puis restaurer | À faire, prioritaire |
| Activer le PITR et des sauvegardes planifiées Firestore | À faire |
| Bloquer les anciennes versions (`minimumVersion` dans `config/app`) | À faire, après mise à jour de l'app Android |
| Un type commun « inconnu / vide confirmé / présent » pour toutes les lectures partagées | À faire, correctif de fond |
| Refuser à l'écriture la perte de plus de la moitié d'une liste (app et règles Firestore) | Codé et testé, à déployer |
| Plusieurs foyers : suivre le pointeur, plus l'ordre des identifiants | Codé et testé, à mettre en prod |
| « Tout effacer » retiré du profil | Codé, à mettre en prod |
| Archive serveur des pertes (`dataHistory`, 90 jours, avec heure et compte) | Codé et testé, à déployer |

## Récidive du 27 décembre 2026
Ustensiles et techniques signalés disparus. État du serveur non vérifié au moment d'écrire.
La relecture de tous les chemins d'écriture a trouvé ce que l'analyse du 23 avait manqué :

1. **Les anciennes versions installées écrivent toujours.** Avant la v4.91.1, une édition
   admin réécrit les cinq documents Master. Corriger l'app ne les arrête pas : il faut une
   protection sur le serveur.
2. **Plusieurs foyers** : l'app prenait le premier par identifiant, puis réécrivait le
   pointeur vers lui. Les carnets de l'autre foyer semblaient perdus.
3. **« Tout effacer »** vidait carnets, planning, courses et stock de tout le foyer, mais
   aucune recette sur le serveur : la trace exacte observée le 23.
4. **En solo**, un appareil resté ouvert réécrivait ses vieilles listes sur les récentes.

Aucun de ces chemins n'est prouvé comme déclencheur : rien n'enregistrait qui écrit quoi.
C'est le rôle de `dataHistory`.

### Limite connue
Les listes restent écrites en bloc : deux modifications simultanées hors ligne gardent la
dernière arrivée. Les éléments perdus sont archivés, pas fusionnés.
