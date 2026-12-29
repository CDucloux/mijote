<div align="center">

# Cardamome<span>·</span>

**Cuisinez mieux, organisez moins.**

Toutes vos recettes, votre planning repas et vos courses, au même endroit,
toujours avec vous.

<br />

![Version](https://img.shields.io/badge/version-4.95.16-6e9a3f?style=for-the-badge)
![License](https://img.shields.io/badge/licence-propri%C3%A9taire-8fba7a?style=for-the-badge)
![PWA](https://img.shields.io/badge/PWA-installable-5b9cf6?style=for-the-badge)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Cloud Functions](https://img.shields.io/badge/Cloud_Functions-Node_22-4285F4?style=flat-square&logo=googlecloud&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-10-4B32C3?style=flat-square&logo=eslint&logoColor=white)

</div>

---

## Sommaire

- [✨ Fonctionnalités](#-fonctionnalités)
- [🛠️ Stack technique](#️-stack-technique)
- [🚀 Démarrage](#-démarrage)
  - [Prérequis](#prérequis)
  - [Installation](#installation)
  - [Configuration](#configuration)
  - [Lancer en développement](#lancer-en-développement)
- [📜 Scripts](#-scripts)
- [☁️ Déploiement](#️-déploiement)
- [🔖 Versionner](#-versionner)
- [🏗️ Architecture](#️-architecture)
- [📄 Licence](#-licence)

## ✨ Fonctionnalités

- 📖 **Recettes** : éditeur complet (ingrédients, ustensiles, étapes liées,
  **chef** optionnel affiché avec une toque), recherche (plat, chef, cuisine,
  ingrédient), filtres (dont le chef) et tri (par défaut : les plus récentes d'abord). Chaque
  étape peut porter une photo et une astuce, reprises dans la fiche et le mode
  pas-à-pas. Les **ustensiles** sont rangés par famille, et les **appareils**
  (four, blender…) portent des réglages propres à chaque étape (température,
  mode, vitesse, durée) résumés sur leur pastille. Un tap sur une quantité en
  donne l'**équivalent en cuillères** (à soupe / à café) pour qui n'a pas de
  balance, et l'unité choisie peut remplacer la quantité d'origine dans toute la
  mise en place.
- 🧩 **Préparations de base** : une recette peut consommer une « base »
  réutilisable (sauce, pâte, appareil) avec un rendement ; les courses éclatent
  automatiquement la base en ingrédients bruts.
- 🤖 **Import intelligent** : importez une recette depuis une **URL** (un reel
  Instagram ou une vidéo TikTok est lu par sa légende), **1 à 2
  photos** d'un livre, un **texte collé** (mail, note, message) ou un **fichier
  PDF** : extraction,
  structuration et liaison des ingrédients / ustensiles par Claude, qui
  repère le **chef** qui signe la recette, **extrait aussi la découpe de chaque ingrédient** (émincé, ciselé, en dés,
  en lamelles, en rondelles, concassé, râpé…) pour alimenter le poste « Découpe » du
  mode cuisine (éditable ensuite dans l'éditeur via une feuille guidée :
  découpes usuelles de l'ingrédient d'abord, formes rangées par résultat avec
  pictogramme, résultat attendu et taille en repères concrets ; jamais proposée pour alcools, huiles,
  vinaigres, sauces et sucres ; chaque étape de découpe reçoit un **bol** pour
  réserver ce qui vient d'être taillé), et
  **détecte les préparations de base** (caramel, pâte, fond…) et leur
  rendement estimé, et donne à chaque étape sa **durée** et sa part « mains
  occupées » (lues ou estimées, corrigeables dans l'éditeur) (réservé aux abonnés **Cardamome+**, sur un pool mensuel de
  **100 crédits intelligents** : 1 crédit par lien / texte / PDF, 2 par photo,
  avec un garde-fou journalier discret ; illimité pour l'administrateur). Les quatre modes vivent sur un écran unique à
  onglets, avec une sélection de **sources recommandées** (configurable en console
  admin) sur l'import depuis un lien. Les liens vers les créatrices portent
  `ref=cardamome` et chaque clic est compté par site et par mois (bilan affiché en
  console admin). Un **premier import offert** accueille les
  non-abonnés avec une recette découverte, pour goûter la fonctionnalité sans
  abonnement.
- ⏱ **Servir à…** : sur une fiche recette, l'heure de départ et le déroulé à
  rebours pour servir à l'heure voulue, réglée au quart d'heure (rappels dans
  l'app Android).
- 📓 **Carnets** : rangez vos recettes dans des carnets colorés (manuels ou
  « intelligents », dérivés d'un filtre).
- 🌍 **Style de cuisine** : un champ unique parmi une liste prédéfinie
  (Française, Italienne, Marocaine, Japonaise…) qui sert aussi de filtre.
- 📝 **Journal d'itérations** : chaque modification de recette est versionnée
  avec un diff visuel, un commentaire et l'avatar de l'auteur.
- 🥗 **Nutri-Score & score santé** : calculés automatiquement à partir des
  ingrédients et de la base nutritionnelle (données Ciqual, chaque fiche
  ingrédient reliée à son aliment source), avec difficulté
  estimée et son calcul détaillé ligne par ligne (geste dominant, variété des
  gestes techniques, sous-recette, total), plus une charge de travail affichée à
  part (nombre d'étapes).
- 🌿 **Saisonnalité** : déduite des ingrédients ; badge « De saison » et filtre
  dédié.
- 💡 **Qualité & précautions** : recommandation discrète de forme à l'achat pour
  certains ingrédients (frais / surgelé…), en recette et en courses ; précautions
  d'utilisation éditoriales des ustensiles (chaleur, revêtement…) sur leur fiche et
  en contexte de recette, la puissance conseillée dessinée en bouton de plaque à 6 crans.
- 🏠 **Accueil** : sur desktop, deux colonnes : le prochain repas en grand (photo,
  services du repas, accès direct au mode cuisine) et l'aperçu de la semaine
  créneau par créneau ; à côté, l'ingrédient du moment, les courses et le stock à
  suivre, le foyer. Sur mobile, une colonne unique.
- 📅 **Planning repas** : semainier glisser-déposer, menu contextuel par repas
  (ouvrir, replanifier vers une autre semaine, retirer), **générateur de semaine**
  (styles facile / équilibré / aventureux, repas composés, affinité de saison,
  priorité aux ingrédients déjà en stock hors basiques de placard),
  **session batch** (une session calée sur un jour et une heure, en trois temps :
  découpe groupée dans un ordre de travail, cuisson en frise avec four partagé,
  chaque étape s'ouvrant au tap dans l'habit du mode cuisine et se cochant une
  fois faite, rangement frigo ou congélateur repas par repas),
  **organiser le service** d'un repas à plusieurs plats (page `/retroplanning` :
  tout le repas prêt à l'heure choisie, heure de départ de chaque plat, four et
  mains partagés, frise aux couleurs et icônes des catégories de gestes (découpe, cuisson, préparation),
  pivotée sur téléphone ; durées d'étape chiffrées :
  préchauffage selon la température, calé juste avant l'enfournement, découpe
  ingrédient par ingrédient selon la forme, gestes courants), **apports du jour**
  (repère par journée pour le sel, les protéines, les fibres et l'énergie, détail au tap) et
  export `.ics`.
- 🛒 **Listes de courses** : ajout par collage, tri par rayon, gestes de swipe
  (→ j'achète, ← je supprime).
- 🎨 **Aliments dessinés** : 413 ingrédients illustrés en SVG dans un même style,
  disponibles hors ligne ; un ingrédient sans dessin affiche sa photo.
- 📦 **Stock** : inventaire présenté en **mur d'étagères**, chaque ingrédient
  un bocal en verre dont le niveau de remplissage dit l'état (en stock / bientôt
  vide / à racheter) ; les achats non périssables rejoignent automatiquement le
  stock, et la fiche recette signale ce que vous avez déjà. Un **appui long** sur
  un bocal ouvre son menu : niveau en un geste, recettes à cuisiner avec
  l'ingrédient (les plus faisables d'abord) et accès à sa fiche.
- 🏡 **Foyer** : partage temps réel des recettes, du planning et des courses
  entre les membres d'un même foyer (invitation par e-mail). Un **journal
  d'activité** (page dédiée, accessible d'un bouton sur l'accueil) retrace les
  dernières actions du foyer, attribuées à leur auteur, chaque entrée renvoyant
  vers l'onglet concerné.
- 🧭 **Découvrir & partager** : recettes publiées par la communauté, avec un feed
  éditorial (favoris, tendances, bases, de saison, rapides, mosaïque par cuisine),
  des catégories défilantes et des **favoris** propres à chaque utilisateur ;
  clonables en un geste ; publication depuis vos propres recettes (une recette
  importée d'une source externe reste privée, par respect de sa créatrice). Le partage
  d'une recette publique génère un lien à l'**aperçu riche** (vignette 1200×630 légère + titre, rendus
  côté serveur pour WhatsApp / iMessage…), lisible même sans compte.
- 👨‍🍳 **Mode cuisine** : guidage pas-à-pas plein écran, une page annonce chaque partie de la recette, mise en place cochable
  (regroupable par catégorie via un interrupteur, quantités affichables en
  cuillères à soupe ou à café au choix), avec un **poste « Découpe »** qui
  regroupe tous les gestes de taille (émincer, ciseler, tailler en dés,
  râper…) dans l'ordre des étapes, mis à l'échelle du nombre de convives, photos et astuces d'étape incluses, et
  **minuteurs à notification native** (l'alerte sonne même écran verrouillé),
  proposés d'après les durées de la consigne et des appareils réglés (« Four
  180 °C · 45 min ») ou lancés librement à n'importe quelle étape, et
  sur mobile une **barre de suivi façon lecteur média** dans les notifications
  (pochette de la recette, barre de progression du minuteur, texte de l'étape,
  boutons précédent / pause / suivant) pour garder un œil sur la cuisson en
  faisant autre chose. L'écran reste allumé, et une cuisson interrompue (app fermée
  par le système, rechargement) **reprend à la même étape**, minuteurs compris. Les
  gestes techniques repérés dans les étapes ouvrent un **glossaire enrichi**
  (définition, résultat attendu, erreurs fréquentes, à ne pas confondre).
  **Cuisiner à deux** : un membre du foyer rejoint le pas-à-pas en cours (bandeau
  « Rejoindre » sur tous les écrans), chacun voit l'avancée de l'autre, et les
  minuteurs sont partagés (lancé ou arrêté sur un téléphone, il l'est sur
  l'autre, avec l'avatar de qui l'a lancé).
  **Mains libres** : un micro dans l'en-tête lit chaque page à voix haute et
  pilote le pas-à-pas à la voix (« suivant », « étape 3 », « mise en place »,
  « ingrédients », « combien de beurre », « technique », « astuce », « minuteur
  10 minutes », « pause », « stop », « temps restant », « terminé »…), avec une
  aide listant toutes les commandes (« commandes ») et la fin des minuteurs
  annoncée à voix haute. Web Speech API dans Chrome, Edge et Safari ; dictée et
  synthèse vocale du système dans l'app Android (plugin natif). Toutes les
  hypothèses de la dictée sont examinées et, sur Android 13+, les mots des
  commandes sont favorisés : pas besoin de forcer la voix.
- 📱 **Lanceur Android** : à l'appui long sur l'icône, des **raccourcis qui suivent
  le foyer** (prochain repas planifié, courses restantes, ajout en photo, planning),
  et trois **widgets** d'écran d'accueil : « Au menu » (repas du jour avec photos),
  « Courses » (liste qui défile, articles à cocher ou décocher sans ouvrir l'app,
  achetés barrés en fin de liste) et
  « Import intelligent » (photo, lien copié collé tout seul, texte ou PDF).
- 🖨️ **Export** : impression PDF propre (texte sélectionnable, étapes non
  coupées, badges vegan / cuisine (drapeau compris) / difficulté, chef sous le
  titre, pied de page signé de la gousse) et JSON (export ; import
  réservé à Cardamome+, depuis « Nouvelle recette »).
- 👤 **Profil** : nom d'affichage, chiffres d'activité cuisine, régime et
  allergènes, et zone de danger (purge ciblée, **suppression de compte** RGPD).
- 📜 **Informations légales** : mentions légales, confidentialité, CGU, CGV
  (abonnement Cardamome+) et cookies (Markdown), présentées en sommaire avec
  temps de lecture, consultables même déconnecté.
- 🪧 **Vitrine publique** : la racine du site présente Cardamome avant toute
  connexion (manifeste, scènes vivantes en CSS et SVG dont un frigo illustré,
  démo de l'import intelligent sur ses quatre sources, offre) en
  slides plein écran sur desktop et défilement naturel sur mobile, barre de
  navigation à ancres, thème clair / sombre. Elle se prolonge par un écran de
  connexion assorti (deux panneaux sur desktop, colonne épurée sur mobile,
  connexion Google en un geste).
- ☁️ **Synchro cloud** : persistance Firestore hors-ligne (IndexedDB), base de
  référence partagée synchronisée **en temps réel**, connexion Google. Démarrage
  depuis le cache local quand le serveur ne répond pas (1,2 s de budget, immédiat
  hors ligne), session restaurée sans réseau, polices auto-hébergées.
- 🔒 **Anti-abus** : attestation d'origine (Firebase App Check) et règles
  Firestore durcies contre l'aspiration des données.
- 🌗 **Thème clair / sombre** et interface responsive mobile + desktop (PWA
  installable), avec onboarding illustré.
- 📖 **Guide d'utilisation** intégré : un écran d'aide (`/guide`) qui explique
  chaque fonctionnalité sujet par sujet, accessible depuis le menu du compte,
  l'accueil et la barre latérale (desktop).
- 💳 **Cardamome+** : abonnement (mensuel ou annuel, paiement Stripe) qui débloque
  l'import intelligent, le générateur de semaine, la session batch, le foyer partagé, le
  détail du calcul Nutri-Score et les recettes illimitées (50 en plan gratuit).

## 🛠️ Stack technique

| Domaine | Technologie |
|---|---|
| UI | React 19, React Router 7 |
| Build | Vite 8 (Rolldown), `vite-plugin-pwa` |
| Backend | Firebase 12 (Auth, Firestore, Storage) |
| Serveur | Cloud Functions v2 (Node 22, `europe-west1`) |
| IA | Claude (Anthropic) pour l'import de recettes : Haiku 5.5 pour le texte (lien, texte collé, PDF), Sonnet 5 pour la vision (photos), effort bas sur toutes les extractions |
| Tests | Vitest 4 (1904 tests unitaires sur les libs et hooks critiques) |
| Observabilité | Sentry (erreurs de prod uniquement, région UE, source maps au build) |
| CI | GitHub Actions (test + build sur chaque push) |
| Qualité | ESLint 10 |

## 🚀 Démarrage

### Prérequis

- Node.js 22+ et npm
- Un projet [Firebase](https://console.firebase.google.com/) (Auth Google +
  Firestore + Storage activés ; Cloud Functions pour l'import IA)

### Installation

```shell
npm install
```

### Configuration

Créez un fichier `.env` à la racine avec vos clés Firebase :

```shell
# Firebase (obligatoire)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

# Contrôle d'accès (optionnel)
VITE_ALLOWED_EMAIL=...   # restreint la connexion à cet e-mail
VITE_ADMIN_EMAIL=...     # e-mail admin (édition de la base de référence, import IA)

# App Check / anti-scraping (optionnel : voir Déploiement)
VITE_FIREBASE_RECAPTCHA_SITE_KEY=...   # active App Check (reCAPTCHA v3) si renseignée
VITE_APPCHECK_DEBUG_TOKEN=...          # jeton de debug, en développement uniquement

# Cardamome+ / Stripe (optionnel : voir docs/stripe-mijote-plus.md)
VITE_STRIPE_PRICE_MONTHLY=...   # id du tarif mensuel (price_…)
VITE_STRIPE_PRICE_YEARLY=...    # id du tarif annuel (price_…)

# Sentry (optionnel : erreurs de prod). Sans DSN, rien n'est envoyé.
VITE_SENTRY_DSN=...             # DSN du projet (public, n'est pas un secret)
# Build uniquement (Vercel), pour envoyer les source maps : SENTRY_AUTH_TOKEN
# (secret), SENTRY_ORG, SENTRY_PROJECT. Pour l'APK Android, construit en local,
# mettre VITE_SENTRY_DSN dans .env.production.local.
```

> [!IMPORTANT]
> Sans les variables `VITE_FIREBASE_*`, Firebase ne s'initialise pas et la
> connexion échoue. Le fichier `.env` ne doit **jamais** être commité, il est
> ignoré par git.

> [!NOTE]
> `VITE_ALLOWED_EMAIL` verrouille l'application à une seule adresse Google.
> Laissez la variable vide pour autoriser n'importe quel compte Google.
> L'import IA (Cloud Functions) requiert en plus le secret serveur
> `ANTHROPIC_API_KEY` et le paramètre `ADMIN_EMAIL` (voir `functions/README.md`).
> Tant que `VITE_STRIPE_PRICE_*` est absent, le CTA « Passer à Cardamome+ »
> affiche « arrive bientôt » (voir `docs/stripe-mijote-plus.md` pour la mise
> en place complète, y compris les secrets `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET`
> côté fonctions).

### Lancer en développement

```shell
npm run dev
```

L'application est disponible sur `http://localhost:5173`.

> [!TIP]
> Cardamome est une PWA : depuis le navigateur (mobile ou desktop), utilisez
> « Installer l'application » pour l'épingler comme une app native, avec un
> fonctionnement hors-ligne.

## 📜 Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement (HMR) |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualise le build de production |
| `npm test` | Lance la suite de tests Vitest |
| `npm run lint` | Analyse statique ESLint |
| `npm run cap:sync` | Build web puis synchronise dans le projet natif Capacitor |
| `npm run cap:android` | Ouvre le projet Android dans Android Studio |

> Empaquetage mobile (Android via Capacitor, iOS à terme) : voir [`MOBILE.md`](MOBILE.md).

## ☁️ Déploiement

Le **front** est hébergé sur Vercel (déploiement à chaque push sur `main`).
Le **backend Firebase** se déploie via la CLI :

```shell
# Règles de sécurité + Cloud Functions
npx firebase deploy --only firestore:rules,storage:rules,functions

# Cloud Functions seules (délai d'analyse du code relevé à 60 s)
cd functions && npm run deploy
```

**Protection des données** : les règles refusent les pertes en masse, et les fonctions
`archive*Loss` copient la version précédente dans `dataHistory`. Pour les pannes plus larges,
activer une fois la récupération à 7 jours et les sauvegardes quotidiennes :

```shell
npx firebase firestore:databases:update "(default)" --point-in-time-recovery ENABLED --delete-protection ENABLED
npx firebase firestore:backups:schedules:create --recurrence DAILY --retention 30d
```

> [!TIP]
> « User code failed to load… Timeout after 10000 » au premier déploiement :
> la CLI n'attend que 10 s le chargement à froid des dépendances. `npm run deploy`
> (dans `functions/`) relève ce délai ; avec la commande `npx firebase deploy`
> directe, exportez `FUNCTIONS_DISCOVERY_TIMEOUT=60` au préalable.

> [!NOTE]
> **App Check** : renseignez `VITE_FIREBASE_RECAPTCHA_SITE_KEY` et déployez le
> front *avant* d'activer le mode *Enforce* (console Firebase → App Check) sur
> Firestore / Functions / Storage, sinon vous bloqueriez vos propres requêtes.
> L'aperçu riche des liens partagés lit une recette publique **sans
> authentification** (côté serveur, pour les robots de prévisualisation) : garder
> Firestore en mode *monitor*, ou prévoir un endpoint dédié si vous passez en
> *Enforce*.

## 🔖 Versionner

Cardamome suit le [versionnage sémantique](https://semver.org/lang/fr/).
Utilisez `npm version` pour incrémenter la version et créer le tag git associé :

```shell
npm version major   # changement incompatible        (1.0.7 → 2.0.0)
npm version minor   # nouvelle fonctionnalité          (1.0.7 → 1.1.0)
npm version patch   # correction de bug                (1.0.7 → 1.0.8)
```

> [!NOTE]
> Le nom de code de version (ex. « Safran ») et l'historique affichés dans
> l'app sont dérivés automatiquement de [`CHANGELOG.md`](./CHANGELOG.md), une
> seule source de vérité à maintenir.

## 🏗️ Architecture

Le code est organisé en couches, du plus pur au plus visuel, les dépendances
ne vont jamais en sens inverse :

```
src/
├── main.tsx         # Bootstrap : choisit la zone (vitrine / ou app /app) + service worker
├── PublicApp.tsx    # Vitrine publique montée à la racine (/)
├── App.tsx          # Racine de l'app (sous /app) : garde d'auth, routes publiques
├── AppInner.tsx     # App connectée : état global, synchro, écran déduit de l'URL
├── context/         # Concerns transverses (AppShellContext)
├── hooks/           # Hooks réutilisables (useFirestoreSync, useHousehold, useLS…)
├── lib/             # Logique pure : domaine (Nutri-Score, planning, parsing,
│                    #   import/export, PDF) + infra Firebase
├── constants/       # Constantes d'UI et chargeurs des données de data/ (créneaux, onglets…)
├── content/         # Contenu Markdown (documents légaux)
├── components/      # Composants de présentation réutilisables
├── pages/           # Écrans (Home, MealPlan, Shopping, Recipes, Profile…)
└── styles/          # index.css importe les feuilles communes dans l'ordre (tokens, base, boutons, modales, écrans…) ; interactions.css : registre du survol

api/                 # Fonctions serverless Vercel (aperçu Open Graph des liens partagés)
functions/           # Cloud Functions (import IA, paiement Stripe), extraction pure testée à part
data/                # Données de référence en YAML : bases importées en console (ingrédients,
                     #   ustensiles, techniques), listes embarquées au build (chefs, cuisines,
                     #   types de recette, catégories, sources, repères nutritionnels)
                     #   + table Ciqual 2025 de l'ANSES
scripts/             # Outils (seed de la base de référence, dessins des ingrédients :
                     # `node scripts/ingredient-art/build.mjs`,
                     # import de recette sans API : `scripts/recipe-import.mjs`,
                     # piloté par la commande Claude Code `/import-recipe`)
```

La logique métier (calcul nutritionnel, rapprochement d'ingrédients, génération
du planning, import de recettes, PDF) vit dans `lib/` et `functions/`, découplée
de React et de tout I/O, donc testable en isolation.

## 📄 Licence

> [!WARNING]
> Logiciel **propriétaire** : tous droits réservés. Le code source, le design
> et les contenus associés ne peuvent être copiés, distribués ou modifiés sans
> autorisation écrite. Voir [`LICENSE`](./LICENSE).

---

<div align="center">
<sub>© 2026 Cardamome · Tous droits réservés</sub>
</div>
