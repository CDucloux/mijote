import { useEffect, useRef, useCallback, useState } from "react";
import { getRedirectResult, onAuthStateChanged, type User } from "firebase/auth";
import { setDoc, onSnapshot, type DocumentData, type Unsubscribe } from "firebase/firestore";
import { auth } from "@/lib/firebase/firebase.js";
import { reportError, logEvent, setObservabilityUser } from "@/lib/observability/observability.js";
import { metaDoc, recipesCol, type WorkspaceRef } from "@/lib/firebase/paths.js";
import { upsertOwnDirectoryEntry } from "@/lib/firebase/userDirectory.js";
import type { MasterDB, PersonalDB } from "@/lib/firebase/masterDb.js";
import {
  migrateLegacyDoc, syncRecipes,
  loadSharedData, loadSharedDataFromServer, loadUserDataFast, loadSharedDataFast, writeSharedData, deleteSharedRecipe,
} from "@/lib/firebase/workspaceData.js";
import { setHouseholdPointer } from "@/lib/firebase/households.js";
import { setSharedWritesLocked } from "@/lib/firebase/writeLock.js";
import { loadAppConfig, loadAppConfigFast } from "@/lib/firebase/appConfig.js";
import { bootReadBudget } from "@/lib/sync/preferWithin.js";
import { evaluateAppGuard } from "@/lib/appGuard.js";
import { normalizePreferences } from "@/constants/preferences.js";
import { soloWorkspace, householdWorkspace, type Workspace } from "@/lib/household/workspace.js";
import { readCachedHid, writeCachedHid } from "@/lib/household/activeHousehold.js";
import { isMassLoss } from "@/lib/sync/massLoss.js";
import { mergeShared, type SharedData } from "@/lib/household/householdMigration.js";
import { isSavedRecipe } from "@/lib/recipes/savedRecipes.js";
import { sameData } from "@/lib/household/importMerge.js";
import { keepSubscribed } from "@/lib/sync/keepSubscribed.js";
import { reuseUnchanged } from "@/lib/recipes/recipeSync.js";
import { useMasterSync } from "./useMasterSync.js";
import type { SyncStatus } from "../context/AppShellContext.jsx";
import type { Dispatch, SetStateAction } from "react";
import type { Notebook, MealPlan, Recipe, SavedRecipe } from "@/lib/types.js";
import type { ShoppingList } from "@/lib/food/shoppingAggregate.js";
import type { Preferences } from "@/constants/preferences.js";


/** Slices partagés (recettes, carnets, planning, listes, stock), formes opaques. */
interface SharedSlices {
  recipes?: SavedRecipe[] | null;
  collections?: Notebook[] | null;
  mealPlan?: MealPlan | null;
  shoppingLists?: ShoppingList[] | null;
  stock?: string[] | null;
  lowStock?: string[] | null;
}

/** Données de bootstrap (workspace solo/foyer), recettes garanties, reste optionnel. */
interface BootData {
  recipes: SavedRecipe[];
  collections?: Notebook[] | null;
  mealPlan?: MealPlan | null;
  shoppingLists?: ShoppingList[] | null;
  stock?: string[] | null;
  lowStock?: string[] | null;
  userDB?: PersonalDB | null;
  preferences?: DocumentData | null;
}

/** Pointeur du foyer actif. */
interface HouseholdPointer { id?: string; migrated?: boolean }

/** Dépendances : utilisateur, statut, pointeur foyer + slices d'état et leurs setters. */
export interface FirestoreSyncDeps {
  user: User | null;
  setUser: (u: User | null) => void;
  isAdmin: boolean;
  setSyncStatus: (s: SyncStatus) => void;
  householdPointer: HouseholdPointer | null | undefined;
  recipes: SavedRecipe[];
  setRecipes: Dispatch<SetStateAction<SavedRecipe[]>>;
  collections: Notebook[];
  setCollections: Dispatch<SetStateAction<Notebook[]>>;
  mealPlan: MealPlan;
  setMealPlan: Dispatch<SetStateAction<MealPlan>>;
  shoppingLists: ShoppingList[];
  setShoppingLists: Dispatch<SetStateAction<ShoppingList[]>>;
  stock: string[];
  setStock: Dispatch<SetStateAction<string[]>>;
  lowStock: string[];
  setLowStock: Dispatch<SetStateAction<string[]>>;
  preferences: Preferences;
  setPreferences: Dispatch<SetStateAction<Preferences>>;
  masterDB: MasterDB;
  setMasterDB: Dispatch<SetStateAction<MasterDB>>;
  userDB: PersonalDB;
  setUserDB: Dispatch<SetStateAction<PersonalDB>>;
}

const mapOf = (recipes: DocumentData[] | null | undefined): Map<string, Recipe> => {
  const m = new Map<string, Recipe>();
  for (const r of (recipes || [])) if (r.id) m.set(r.id, r);
  return m;
};

// Pause avant de relancer un chargement échoué (démarrage, bascule de foyer).
const LOAD_RETRY_MS = 5000;

// Documents méta partagés, réécrits en bloc (cf. pushSharedMeta).
const SHARED_META_NAMES = ["collections", "mealPlan", "shoppingLists", "stock"] as const;

/**
 * Couche de synchronisation Firestore. Les slices PARTAGÉS (recettes, carnets,
 * planning, listes, stock) sont lus/écrits dans le « workspace actif » (espace perso
 * solo ou foyer) ; les slices PERSONNELS (préférences, ajouts perso) restent en solo.
 * Le pointeur `users/{uid}/meta/household` désigne le foyer actif ; le coordinateur
 * bascule le namespace et migre les données une seule fois (à l'adhésion), sans
 * course ni écho destructeur.
 *
 * @param deps - Utilisateur, statut de sync, pointeur foyer, slices d'état + setters.
 * @returns `{ cloudLoaded, workspaceReady }`.
 */
export function useFirestoreSync({
  user, setUser, isAdmin, setSyncStatus, householdPointer,
  recipes, setRecipes,
  collections, setCollections,
  mealPlan, setMealPlan,
  shoppingLists, setShoppingLists,
  stock, setStock,
  lowStock, setLowStock,
  preferences, setPreferences,
  masterDB, setMasterDB,
  userDB, setUserDB,
}: FirestoreSyncDeps) {
  const cloudLoaded = useRef(false);
  const recipeSyncMap = useRef<Map<string, Recipe>>(new Map());
  const activeHidRef = useRef<string | null>(null);   // hid du workspace partagé chargé (null = solo)
  const migratingRef = useRef(false);  // true pendant la bascule/migration → suspend l'autosave
  const metaSigRef = useRef<Record<string, string>>({});       // signatures JSON des méta partagées (anti-écho push/snapshot)
  const unreadMetaRef = useRef(new Set<string>()); // méta du foyer jamais lues (lecture initiale échouée) : le vide affiché ne doit pas être écrit
  const metaTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});       // timers de debounce par méta (écritures groupées, ex. planning)
  const metaPending = useRef<Record<string, { payload: unknown; ws: WorkspaceRef }>>({});      // { name: { payload, ws } } en attente de flush
  const recipesSigRef = useRef<string | null>(null);  // signature des recettes appliquées (load/snapshot) → l'autosave n'écrit QUE sur une vraie modif utilisateur
  const transitionTargetRef = useRef<string | null | undefined>(undefined); // cible d'une bascule en cours (anti-concurrence)
  const [loadedHid, setLoadedHid] = useState<string | null>(null); // foyer chargé → déclenche les abonnements temps réel
  const [transitionRetry, setTransitionRetry] = useState(0); // relance d'une bascule dont la lecture a échoué
  const [bootstrapped, setBootstrapped] = useState(false); // miroir d'état de cloudLoaded → ré-exécute le coordinateur quand le bootstrap finit
  const [workspaceReady, setWorkspaceReady] = useState(false); // true quand le namespace chargé == le namespace voulu (évite le flash 404 pendant la bascule solo→foyer)
  const [sharedHydrating, setSharedHydrating] = useState(false); // vrai quand on attend la 1re livraison du foyer (lecture initiale échouée → cache temps réel) : évite le flash « bibliothèque vide » avant l'arrivée des recettes

  // Mémorise les signatures des méta partagées chargées (un snapshot identique ne ré-applique rien).
  const seedSigs = useCallback((d: SharedSlices) => {
    metaSigRef.current = {
      collections: JSON.stringify(d.collections || []),
      mealPlan: JSON.stringify(d.mealPlan || {}),
      shoppingLists: JSON.stringify(d.shoppingLists || []),
      stock: JSON.stringify({ items: d.stock || [], low: d.lowStock || [] }),
    };
  }, []);

  // Snapshot live des slices partagés (pour capturer l'état local au moment d'une fusion).
  const sharedRef = useRef<SharedSlices>({});
  sharedRef.current = { recipes, collections, mealPlan, shoppingLists, stock, lowStock };
  // Miroir des préférences locales (perso) : permet au bootstrap de ne pas perdre
  // un displayName saisi localement mais pas encore synchronisé (sinon un
  // rechargement l'écrasait par le displayName vide du cloud).
  const prefsRef = useRef<{ displayName?: string } | null | undefined>(preferences as { displayName?: string } | null | undefined);
  prefsRef.current = preferences as { displayName?: string } | null | undefined;

  const desiredHid = householdPointer?.id || null;
  // Pointeur pas encore connu : ni « prêt » (l'espace perso passerait pour celui du
  // foyer), ni bascule, ni écriture partagée (elle partirait dans le mauvais espace).
  const pointerKnown = householdPointer !== undefined;
  const pointerKnownRef = useRef(pointerKnown); pointerKnownRef.current = pointerKnown;
  // Refs « valeur la plus récente » : les effets d'autosave les lisent au moment de
  // s'exécuter (et non via leur closure, potentiellement périmée), sinon une écriture
  // tardive réécrirait une vieille valeur par-dessus un changement distant reçu entre-temps.
  const desiredHidRef = useRef<string | null>(null); desiredHidRef.current = desiredHid;
  // Le workspace est « prêt » quand le bootstrap est fini ET que le foyer chargé
  // (loadedHid) correspond au foyer voulu (desiredHid). Tant qu'une bascule
  // solo→foyer est en cours, on reste « pas prêt » → l'écran 404 ne flashe pas.
  useEffect(() => { setWorkspaceReady(bootstrapped && pointerKnown && loadedHid === desiredHid); }, [bootstrapped, pointerKnown, loadedHid, desiredHid]);
  const soloReady = workspaceReady && !loadedHid && !desiredHid;
  const sharedWsNow = (uid: string): Workspace => (desiredHidRef.current ? householdWorkspace(desiredHidRef.current) : soloWorkspace(uid));
  const applyShared = useCallback((d: SharedSlices) => {
    setRecipes(d.recipes || []);
    setCollections(d.collections || []);
    setMealPlan(d.mealPlan || {});
    setShoppingLists(d.shoppingLists || []);
    setStock(d.stock || []);
    setLowStock(d.lowStock || []);
  }, [setRecipes, setCollections, setMealPlan, setShoppingLists, setStock, setLowStock]);

  // ── Bootstrap auth : charge perso + partagé SOLO, master, migration legacy ────
  useEffect(() => {
    getRedirectResult(auth).catch(() => { });
    // Anti double-démarrage : le repli hors-ligne (plus bas) et la 1re émission du
    // listener peuvent viser le même utilisateur ; on ne bootstrape qu'une fois par
    // uid (les émissions ultérieures pour le même uid, refresh de jeton, sont ignorées).
    let bootstrappedUid: string | null | undefined = undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const handle = async (u: User | null): Promise<void> => {
      if (bootstrappedUid !== undefined && bootstrappedUid === (u?.uid ?? null)) return;
      bootstrappedUid = u?.uid ?? null;
      cloudLoaded.current = false;
      setBootstrapped(false);
      recipeSyncMap.current = new Map();
      activeHidRef.current = null;
      // Purge immédiate des slices du compte précédent. Les données partagées
      // (recettes, carnets, planning, listes, stock) + perso (userDB) ne sont
      // PAS en cache localStorage : elles ne vivent qu'en état React, qui survit
      // à la transition `onAuthStateChanged`. Sans ce reset, au changement de
      // compte on voit le contenu de l'ancien compte le temps que le nouveau se
      // charge (bleed inter-comptes) → on repart d'un état vide (écran de
      // chargement) plutôt que d'afficher les données d'un autre utilisateur.
      // Le guard par uid ci-dessus garantit qu'on ne purge pas sur un simple
      // refresh de jeton (même uid) : uniquement bascule de compte / déconnexion.
      setRecipes([]);
      setCollections([]);
      setMealPlan({});
      setShoppingLists([]);
      setStock([]);
      setLowStock([]);
      setUserDB({ ingredients: [], utensils: [] });
      recipesSigRef.current = null;
      metaSigRef.current = {};
      unreadMetaRef.current.clear();
      setUser(u);
      setObservabilityUser(u ? { id: u.uid, email: u.email } : null); // corrèle les erreurs à l'utilisateur
      if (!u) return;
      setSyncStatus("syncing");
      try {
        // Démarrage rapide : chaque lecture laisse au serveur un court budget, puis
        // sert le cache Firestore local (hors ligne déclaré : tout de suite). Les
        // abonnements temps réel rafraîchissent ensuite. Sans ça, le SDK attend ~10 s
        // avant de conclure « hors ligne » (Wi-Fi sans internet, signal faible).
        const budget = bootReadBudget(navigator.onLine);
        const bootStart = performance.now();
        // Garde-fou anti-client périmé : lu en parallèle du reste, appliqué AVANT
        // toute écriture partagée (cf. verrou plus bas). Réévalué quand le serveur
        // répond si la valeur de démarrage venait du cache.
        const appConfigServer = loadAppConfig();
        const appConfigPromise = loadAppConfigFast(appConfigServer, budget);
        const ws = soloWorkspace(u.uid); // espace perso (préférences/base + partagé solo)
        // Foyer connu du dernier passage → on charge DIRECTEMENT ses données partagées
        // (pas de flash solo→foyer au reload). Le coordinateur confirmera/corrigera.
        const bootHid = readCachedHid(u.uid);

        // Lecture du foyer lancée EN PARALLÈLE du solo (au lieu d'attendre l'un puis
        // l'autre) : deux allers-retours Firestore concurrents, pas séquentiels → le
        // skeleton se lève d'autant plus tôt. On capture ok/échec sur la promesse pour
        // qu'un rejet éventuel ne file jamais sans gestionnaire pendant l'attente du solo.
        const sharedProbe = bootHid
          ? loadSharedDataFast(householdWorkspace(bootHid), budget).then(
              d => ({ ok: true as const, data: d.value as BootData }),
              (e: unknown) => ({ ok: false as const, err: e }))
          : null;

        const userRead = await loadUserDataFast(ws, budget);
        let data: BootData = userRead.value;
        const isEmpty = !bootHid && data.recipes.length === 0 && !data.collections && !data.userDB
          && !data.mealPlan && !data.shoppingLists && !data.stock;
        if (isEmpty) {
          const legacy = await migrateLegacyDoc(u.uid);
          if (legacy) {
            data = {
              recipes: legacy.recipes || [],
              collections: legacy.collections || null,
              mealPlan: legacy.mealPlan || null,
              shoppingLists: legacy.shoppingLists || null,
              userDB: { ingredients: legacy.ingredientDB || [], utensils: legacy.utensilDB || [] },
            };
          }
        }

        // Slices PARTAGÉS : depuis le foyer si connu, sinon depuis le solo (`data`).
        // IMPORTANT (hors-ligne) : si un foyer est connu (bootHid en cache), on RESTE
        // sur le foyer quoi qu'il arrive. Basculer sur le solo afficherait un tout autre
        // jeu de données (ex. 10 recettes / 0 carnet). En cas d'échec de lecture (réseau,
        // jeton), on part d'un partagé VIDE et on laisse l'abonnement temps réel, servi
        // par le cache Firestore, repeupler ; on ne retombe JAMAIS sur le solo.
        let shared: BootData = data, loadedFromHousehold = false, sharedLoadFailed = false;
        if (sharedProbe) {
          loadedFromHousehold = true;
          const probe = await sharedProbe;
          if (probe.ok) shared = probe.data;
          else {
            shared = { recipes: [] }; sharedLoadFailed = true;
            SHARED_META_NAMES.forEach(name => unreadMetaRef.current.add(name));
            reportError(probe.err, { where: "sync:bootstrap:loadShared", bootHid });
            // On attend la 1re livraison de l'abonnement temps réel (cache Firestore)
            // avant de conclure « bibliothèque vide » : le squelette reste tant que ni le
            // cache ni le serveur n'ont livré les recettes.
            setSharedHydrating(true);
          }
        }

        // Sur échec de lecture du foyer, on n'ÉCRASE PAS l'état courant (potentiellement
        // déjà peuplé par le cache) avec du vide : on laisse l'abonnement temps réel remplir.
        if (!sharedLoadFailed) {
          setRecipes(shared.recipes || []);
          if (shared.collections) setCollections(shared.collections);
          if (shared.mealPlan) setMealPlan(shared.mealPlan);
          if (shared.shoppingLists) setShoppingLists(shared.shoppingLists);
          if (shared.stock) setStock(shared.stock);
          if (shared.lowStock) setLowStock(shared.lowStock);
        }
        // Préférences (perso, toujours solo). On préserve un displayName saisi
        // localement mais non encore synchronisé : si le cloud ne l'a pas (vide),
        // on garde le local ET on le repousse pour qu'il se propage aux autres
        // appareils. Évite la perte du pseudo au rechargement / sur un 2e appareil.
        {
          const localName = (prefsRef.current?.displayName || "").trim();
          let prefs = data.preferences ? normalizePreferences(data.preferences) : (localName ? normalizePreferences(prefsRef.current) : null);
          if (prefs) {
            if (!prefs.displayName && localName) {
              prefs = { ...prefs, displayName: localName };
              setDoc(metaDoc(ws, "preferences"), prefs).catch(() => { }); // resynchronise le pseudo
            }
            setPreferences(prefs);
          }
        }
        setUserDB(data.userDB || { ingredients: [], utensils: [] });               // perso : toujours solo
        recipeSyncMap.current = mapOf(shared.recipes);
        recipesSigRef.current = JSON.stringify(shared.recipes || []);

        // Garde-fou : si le client est déclassé (version trop vieille ou hôte non
        // canonique), on VERROUILLE toute écriture partagée AVANT le moindre push.
        // La lecture (snapshots) reste active : l'utilisateur voit ses données en
        // lecture seule, sans jamais pouvoir écraser la base depuis un cache périmé.
        const guard = evaluateAppGuard({
          currentVersion: __APP_VERSION__,
          host: window.location.hostname,
          config: (await appConfigPromise).value,
        });
        setSharedWritesLocked(!guard.ok);
        // Config de démarrage lue en cache : la version serveur peut déclasser ce
        // client après coup. On verrouille alors les écritures dès qu'elle arrive.
        let lateBlocked = false;
        void appConfigServer.then(config => {
          if (!guard.ok || bootstrappedUid !== u.uid) return;
          const late = evaluateAppGuard({ currentVersion: __APP_VERSION__, host: window.location.hostname, config });
          if (late.ok) return;
          lateBlocked = true;
          setSharedWritesLocked(true);
          cloudLoaded.current = false;
          setSyncStatus("blocked");
          reportError(new Error(`client déclassé: ${late.reason}`), { where: "sync:guard:late", host: window.location.hostname });
        });
        if (!guard.ok) {
          setSyncStatus("blocked");
          reportError(new Error(`client déclassé: ${guard.reason}`), { where: "sync:guard", host: window.location.hostname });
        }

        seedSigs(shared);
        if (loadedFromHousehold) {
          // Le foyer est déjà chargé : on s'aligne pour que le coordinateur ne rebascule pas.
          activeHidRef.current = bootHid;
          setLoadedHid(bootHid);
        } else if (guard.ok && isEmpty && data.recipes && (data.recipes.length || data.userDB)) {
          await Promise.all([
            syncRecipes(ws, data.recipes, new Map()).then(m => { recipeSyncMap.current = m; }),
            setDoc(metaDoc(ws, "collections"), { items: data.collections || [] }),
            setDoc(metaDoc(ws, "mealPlan"), { data: data.mealPlan || {} }),
            setDoc(metaDoc(ws, "shoppingLists"), { items: data.shoppingLists || [] }),
            setDoc(metaDoc(ws, "stock"), { items: [], low: [] }),
            setDoc(metaDoc(ws, "userDB"), data.userDB || { ingredients: [], utensils: [] }),
          ]);
        }

        // Client déclassé : on lève le skeleton (données lisibles) mais on n'active
        // JAMAIS `cloudLoaded` (les autosaves restent inertes) et on conserve l'état
        // "blocked". Client sain : bascule normale en écriture.
        setTimeout(() => {
          setBootstrapped(true);
          if (guard.ok && !lateBlocked) { cloudLoaded.current = true; setSyncStatus("synced"); }
          // Mesure du démarrage (fil d'Ariane Sentry + logcat Android) : où partent
          // les secondes, et si le cache a servi.
          const timing = { authMs: Math.round(bootStart), readyMs: Math.round(performance.now()), dataMs: Math.round(performance.now() - bootStart), source: userRead.source, online: navigator.onLine };
          logEvent("boot:ready", timing);
          console.info("[boot]", timing);
        }, 0);
      } catch (e) {
        setSyncStatus("error");
        reportError(e, { where: "sync:bootstrap" });
        retryTimer = setTimeout(() => {
          if (bootstrappedUid !== u.uid) return; // compte changé entre-temps
          bootstrappedUid = undefined;
          void handle(u);
        }, LOAD_RETRY_MS);
      }
    };

    const unsub = onAuthStateChanged(auth, handle);
    // ── Démarrage hors-ligne (PWA installée) ──────────────────────────────────
    // Sur un lancement à froid sans réseau, la 1re émission de `onAuthStateChanged`
    // peut tarder très longtemps (jeton d'auth en attente d'un refresh réseau qui
    // n'aboutira pas). Dès que l'utilisateur persisté est disponible (`auth.currentUser`,
    // restauré depuis IndexedDB), on démarre nous-mêmes depuis le cache Firestore sans
    // attendre le réseau. Court-circuité si le listener a déjà démarré (garde par uid).
    // `authStateReady` se résout dès la restauration locale de la session (sans
    // réseau) : c'est le déclencheur principal. Le sondage reste un filet si elle tarde.
    let tries = 0;
    let offlineTimer: ReturnType<typeof setTimeout>;
    const tryOfflineBoot = (): void => {
      if (bootstrappedUid !== undefined) return;                 // le listener a déjà démarré
      if (auth.currentUser) { void handle(auth.currentUser); return; }
      if (++tries < 20) offlineTimer = setTimeout(tryOfflineBoot, 250);
    };
    auth.authStateReady().then(() => { if (bootstrappedUid === undefined && auth.currentUser) void handle(auth.currentUser); }, () => { });
    offlineTimer = setTimeout(tryOfflineBoot, navigator.onLine ? 1200 : 150);
    return () => { clearTimeout(offlineTimer); clearTimeout(retryTimer); unsub(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Coordinateur de workspace : bascule solo↔foyer + migration unique ─────────
  useEffect(() => {
    if (!user || !bootstrapped || !pointerKnown) return;
    if (activeHidRef.current === desiredHid) return; // déjà sur le bon namespace
    if (transitionTargetRef.current === desiredHid) return; // bascule déjà en cours vers cette cible
    const target = desiredHid;
    transitionTargetRef.current = target;
    // Abandon seulement si la CIBLE a changé entre-temps (une nouvelle bascule a pris
    // le relais). Pas d'annulation au nettoyage de l'effet : `householdPointer` change
    // d'identité sans changer de cible (re-émission du pointeur à la dissolution), le
    // relancement court-circuite alors sur la garde ci-dessus, et une bascule annulée
    // ne serait jamais reprise (workspace « pas prêt » pour de bon, écran de chargement).
    const cancelledNow = (): boolean => desiredHidRef.current !== target;
    (async () => {
      migratingRef.current = true;
      setSyncStatus("syncing");
      try {
        if (desiredHid) {
          const ws = householdWorkspace(desiredHid);
          // Une fusion réécrit le foyer en bloc : elle ne part que d'une lecture serveur.
          const remote = await (householdPointer?.migrated ? loadSharedData(ws) : loadSharedDataFromServer(ws));
          if (cancelledNow()) return;
          if (householdPointer?.migrated) {
            applyShared(remote);                       // membre déjà à jour : simple chargement
            recipeSyncMap.current = mapOf(remote.recipes as DocumentData[]);
            recipesSigRef.current = JSON.stringify(remote.recipes || []);
            seedSigs(remote);
          } else {
            // 1ère adhésion : fusion additive de MES données (snapshot local) dans le foyer.
            const merged = mergeShared(sharedRef.current as SharedData, remote);
            const newMap = await writeSharedData(ws, merged, mapOf(remote.recipes as DocumentData[]));
            if (cancelledNow()) return;
            applyShared(merged);
            recipeSyncMap.current = newMap;
            recipesSigRef.current = JSON.stringify(merged.recipes || []);
            seedSigs(merged);
            await setHouseholdPointer(user.uid, desiredHid, true); // marque la migration faite
          }
          unreadMetaRef.current.clear();
          activeHidRef.current = desiredHid;
          writeCachedHid(user.uid, desiredHid); // mémorise pour un chargement direct au prochain reload
          setLoadedHid(desiredHid);
        } else {
          // Retour en solo (départ / dissolution). On CONSERVE tel quel l'état vécu
          // dans le foyer (recettes, carnets, planning, listes, stock) et on l'écrit
          // dans l'espace perso, qui REMPLACE l'ancienne sauvegarde solo (potentiellement
          // périmée : vieilles listes de courses, etc.). Aucune donnée ne « ressuscite »,
          // et rien ne disparaît, le foyer contenait déjà tout (nos données solo y ont
          // été fusionnées à l'adhésion). Transition additive → pas de flicker.
          const soloWs = soloWorkspace(user.uid);
          const soloPrev = await loadSharedDataFromServer(soloWs); // réécrit en bloc ensuite : lecture serveur obligatoire
          if (cancelledNow()) return;
          // Foyer jamais lu (démarrage dégradé) : l'état local est vide faute de lecture,
          // il ne doit pas remplacer l'espace perso.
          const keep = unreadMetaRef.current.size ? soloPrev : {
            recipes: sharedRef.current.recipes || [],
            // Un foyer sans carnet ne prouve pas qu'on n'en veut plus : ceux de l'espace perso restent.
            collections: sharedRef.current.collections?.length ? sharedRef.current.collections : soloPrev.collections || [],
            mealPlan: sharedRef.current.mealPlan || {},
            shoppingLists: sharedRef.current.shoppingLists || [],
            stock: sharedRef.current.stock || [],
            lowStock: sharedRef.current.lowStock || [],
          };
          const newMap = await writeSharedData(soloWs, keep as SharedData, mapOf(soloPrev.recipes as DocumentData[]));
          if (cancelledNow()) return;
          applyShared(keep);
          recipeSyncMap.current = newMap;
          recipesSigRef.current = JSON.stringify(keep.recipes || []);
          seedSigs(keep); // signatures méta à jour → l'autosave ne ré-émet pas d'écho
          activeHidRef.current = null;
          writeCachedHid(user.uid, null); // sorti du foyer → on retire le cache
          unreadMetaRef.current.clear();
          setLoadedHid(null);
        }
        setSharedHydrating(false);
        setSyncStatus("synced");
      } catch (e) {
        setSyncStatus("error");
        reportError(e, { where: "sync:coordinator", desiredHid });
        // Sans nouvel essai, l'app resterait sur l'écran de chargement jusqu'au rechargement.
        if (!cancelledNow()) setTimeout(() => setTransitionRetry(n => n + 1), LOAD_RETRY_MS);
      }
      finally {
        migratingRef.current = false;
        if (transitionTargetRef.current === target) transitionTargetRef.current = undefined;
      }
    })();
  }, [user, bootstrapped, transitionRetry, pointerKnown, desiredHid, householdPointer, applyShared, setSyncStatus, seedSigs]);

  // Autosave d'un slice partagé : uniquement quand le workspace est totalement chargé
  // (activeHidRef aligné sur desiredHid) et hors fenêtre de migration → pas d'écho.
  const canAutosaveShared = (): boolean => cloudLoaded.current && pointerKnownRef.current && !migratingRef.current && activeHidRef.current === desiredHidRef.current;

  const saveMeta = useCallback(async (name: string, payload: unknown, ws: WorkspaceRef) => {
    if (!user || !cloudLoaded.current) return;
    setSyncStatus("syncing");
    try { await setDoc(metaDoc(ws, name), payload as DocumentData); setSyncStatus("synced"); }
    catch (e) {
      setSyncStatus("error");
      reportError(e, { where: "sync:saveMeta", name });
    }
  }, [user, setSyncStatus]);

  // Recettes (slice partagé) – upsert par id vers le workspace actif. On lit la
  // DERNIÈRE valeur (sharedRef) pour envoyer l'état le plus à jour.
  useEffect(() => {
    if (!user || !canAutosaveShared()) return;
    const latest = sharedRef.current.recipes || [];
    // N'écrire QUE sur une vraie modif utilisateur : si la signature courante est celle
    // qu'on vient d'appliquer (chargement / snapshot distant), on ne touche à rien
    // (évite l'écho et les upserts inutiles au reload). La synchro n'ajoute/modifie
    // que ; elle ne supprime jamais par absence (cf. removeRecipe pour la suppression).
    const sig = JSON.stringify(latest);
    if (recipesSigRef.current === sig) return;
    recipesSigRef.current = sig;
    const ws = sharedWsNow(user.uid);
    setSyncStatus("syncing");
    syncRecipes(ws, latest, recipeSyncMap.current)
      .then(map => { recipeSyncMap.current = map; setSyncStatus("synced"); })
      .catch(e => { setSyncStatus("error"); reportError(e, { where: "sync:recipes" }); });
  }, [recipes, user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Suppression EXPLICITE d'une recette : un deleteDoc ciblé vers le workspace actif.
  // C'est le SEUL chemin qui retire une recette côté serveur. L'autosave ci-dessus
  // ne supprime jamais par absence, donc un état local périmé ne peut rien effacer.
  const removeRecipe = useCallback((id: string): void => {
    if (!user || !canAutosaveShared()) return;
    const ws = sharedWsNow(user.uid);
    recipeSyncMap.current.delete(id); // la recette n'est plus « déjà synchronisée »
    setSyncStatus("syncing");
    deleteSharedRecipe(ws, id)
      .then(() => setSyncStatus("synced"))
      .catch(e => { setSyncStatus("error"); reportError(e, { where: "removeRecipe" }); });
  }, [user, setSyncStatus]);

  // Écrit une méta partagée si elle a changé (signature) : on note la signature avant
  // d'écrire, si bien que le snapshot de notre propre écriture (même JSON) est ignoré.
  // `localVal` est toujours lu depuis sharedRef (valeur la plus récente).
  const pushSharedMeta = (name: string, localVal: unknown, payload: unknown, { debounce = 0 }: { debounce?: number } = {}): void => {
    if (!user || !canAutosaveShared()) return;
    const sig = JSON.stringify(localVal);
    if (metaSigRef.current[name] === sig) return; // écho ou no-op
    if (unreadMetaRef.current.has(name)) {
      setSyncStatus("error");
      reportError(new Error("écriture partagée refusée : contenu du foyer jamais lu"), { where: "sync:pushMeta", name });
      return;
    }
    // Les carnets ne se suppriment qu'un par un : une disparition en masse est un état mal chargé.
    if (name === "collections" && isMassLoss((JSON.parse(metaSigRef.current[name] ?? "[]") as unknown[]).length, (localVal as unknown[]).length)) {
      setSyncStatus("error");
      reportError(new Error("écriture partagée refusée : perte en masse"), { where: "sync:pushMeta", name });
      return;
    }
    metaSigRef.current[name] = sig;
    const ws = sharedWsNow(user.uid);
    if (debounce > 0) {
      // Écritures groupées : glisser/déposer et éditions rapides du planning ne
      // déclenchent qu'un seul setDoc après la pause. Flush garanti (unmount/pagehide).
      metaPending.current[name] = { payload, ws };
      clearTimeout(metaTimers.current[name]);
      setSyncStatus("syncing");
      metaTimers.current[name] = setTimeout(() => {
        const p = metaPending.current[name];
        delete metaPending.current[name]; delete metaTimers.current[name];
        if (p) saveMeta(name, p.payload, p.ws);
      }, debounce);
      return;
    }
    saveMeta(name, payload, ws);
  };

  // Flush des méta debouncées encore en attente (fermeture d'onglet, démontage).
  useEffect(() => {
    const flush = (): void => {
      for (const name of Object.keys(metaPending.current)) {
        clearTimeout(metaTimers.current[name]);
        const p = metaPending.current[name];
        delete metaPending.current[name]; delete metaTimers.current[name];
        if (p) saveMeta(name, p.payload, p.ws);
      }
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => { window.removeEventListener("pagehide", flush); window.removeEventListener("beforeunload", flush); flush(); };
  }, [saveMeta]);

  // Méta partagées → workspace actif (anti-écho, valeur la plus récente via sharedRef).
  useEffect(() => { const v = sharedRef.current.collections || []; pushSharedMeta("collections", v, { items: v }); }, [collections]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = sharedRef.current.mealPlan || {}; pushSharedMeta("mealPlan", v, { data: v }, { debounce: 700 }); }, [mealPlan]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = sharedRef.current.shoppingLists || []; pushSharedMeta("shoppingLists", v, { items: v }); }, [shoppingLists]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = { items: sharedRef.current.stock || [], low: sharedRef.current.lowStock || [] }; pushSharedMeta("stock", v, v); }, [stock, lowStock]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (user) saveMeta("preferences", preferences, soloWorkspace(user.uid)); }, [preferences]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (user) saveMeta("userDB", userDB, soloWorkspace(user.uid)); }, [userDB]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Temps réel : modifications des autres membres du foyer, ou de mes autres appareils ──
  // En solo aussi : sans écoute, un appareil resté ouvert réécrirait ses vieux carnets
  // par-dessus ceux modifiés ailleurs.
  // Les écritures locales (hasPendingWrites) sont ignorées ; les changements distants
  // mettent à jour l'état avec garde de signature/diff pour ne pas relancer d'écriture.
  useEffect(() => {
    if (!user || !(loadedHid || soloReady)) return;
    const ws = loadedHid ? householdWorkspace(loadedHid) : soloWorkspace(user.uid);
    const unsubs: Unsubscribe[] = [];
    const reportListenError = (error: unknown): void => reportError(error, { where: "sync:sharedListen" });
    // `includeMetadataChanges` : sans lui, « vide en cache » puis « vide au serveur » ne
    // livre rien la 2e fois, et on ne saurait jamais que le contenu est réellement vide.
    const live = { includeMetadataChanges: true };
    let recipesDelivered = false;
    // Recettes : un document chacune, écrites en diff, donc sans risque d'écrasement en solo.
    if (loadedHid) unsubs.push(keepSubscribed((alive, failed) => onSnapshot(recipesCol(ws), live, snap => {
      alive();
      if (snap.metadata.hasPendingWrites) return;
      if (snap.metadata.fromCache && snap.empty) return; // ne pas écraser des données valides avec un cache vide
      if (recipesDelivered && !snap.docChanges().length) return; // simple accusé de réception
      recipesDelivered = true;
      setSharedHydrating(false);
      const remote = snap.docs.map(d => d.data()).filter(isSavedRecipe);
      recipeSyncMap.current = mapOf(remote);
      recipesSigRef.current = JSON.stringify(remote);
      // Partage structurel : l'écho de notre propre écriture ne recrée pas toute la
      // bibliothèque (sinon recalcul de tous les dérivés par recette à chaque bascule).
      setRecipes(prev => reuseUnchanged(prev, remote));
    }, failed), reportListenError));
    const metaSub = <T,>(name: string, fromSnap: (d: DocumentData) => T, apply: (v: T) => void): Unsubscribe => {
      let last: T | undefined;
      return keepSubscribed((alive, failed) => onSnapshot(metaDoc(ws, name), live, snap => {
        alive();
        if (snap.metadata.fromCache && !snap.exists()) return; // cache absent : ne pas réinitialiser
        unreadMetaRef.current.delete(name);
        const val = fromSnap(snap.exists() ? snap.data() : {});
        // Accusé de notre propre écriture : déjà appliqué, et peut-être dépassé par une
        // modification locale encore en attente d'envoi (planning).
        const repeated = last !== undefined && sameData(val, last);
        last = val;
        if (snap.metadata.hasPendingWrites || repeated) return;
        const sig = JSON.stringify(val);
        if (metaSigRef.current[name] === sig) return;
        metaSigRef.current[name] = sig;
        apply(val);
      }, failed), reportListenError);
    };
    unsubs.push(metaSub<Notebook[]>("collections", d => d.items || [], setCollections));
    unsubs.push(metaSub<MealPlan>("mealPlan", d => d.data || {}, setMealPlan));
    unsubs.push(metaSub<ShoppingList[]>("shoppingLists", d => d.items || [], setShoppingLists));
    unsubs.push(metaSub<{ items: string[]; low: string[] }>("stock", d => ({ items: d.items || [], low: d.low || [] }), v => { setStock(v.items); setLowStock(v.low); }));
    return () => unsubs.forEach(u => u());
  }, [user, loadedHid, soloReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ma fiche d'annuaire : un seul write par session (pour être invitable / affichable).
  // La LECTURE de l'annuaire est désormais à la demande (voir loadDirectory dans App) :
  // plus de getDocs global systématique, qui faisait exploser les lectures Firestore.
  useEffect(() => {
    if (!user) return;
    upsertOwnDirectoryEntry(user).catch(() => { });
  }, [user]);

  const masterStatus = useMasterSync({ user, isAdmin, cloudLoaded, masterDB, setMasterDB, setSyncStatus });

  return { cloudLoaded, workspaceReady, sharedHydrating, removeRecipe, masterStatus };
}
