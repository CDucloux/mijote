// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";

// onAuthStateChanged est capturé pour piloter la connexion/déconnexion depuis les tests.
let authCb = null;
vi.mock("firebase/auth", () => ({
  getRedirectResult: vi.fn(() => Promise.resolve(null)),
  onAuthStateChanged: (_auth, cb) => { authCb = cb; return () => {}; },
}));
vi.mock("firebase/firestore", () => ({
  doc: vi.fn(() => ({})),
  setDoc: vi.fn(() => Promise.resolve()),
  onSnapshot: vi.fn(() => () => {}),
  arrayUnion: vi.fn(),
  arrayRemove: vi.fn(),
}));
// Session non restaurée localement : le démarrage passe par `authCb` (pilotage des tests).
vi.mock("@/lib/firebase/firebase.js", () => ({ auth: { currentUser: null, authStateReady: () => Promise.resolve() }, db: {} }));
// La couche d'accès Firestore est éclatée par domaine : on mocke chaque module et on
// réagrège en un seul alias `fs` pour garder le corps des tests inchangé.
vi.mock("@/lib/firebase/paths.js", () => ({
  metaDoc: vi.fn(() => ({})),
  recipesCol: vi.fn(() => ({})),
}));
vi.mock("@/lib/firebase/userDirectory.js", () => ({
  upsertOwnDirectoryEntry: vi.fn(() => Promise.resolve()),
}));
vi.mock("@/lib/firebase/masterDb.js", () => ({
  subscribeMasterDB: vi.fn(() => () => {}),
  writeMasterSlices: vi.fn(() => Promise.resolve()),
}));
// Les lectures de démarrage (« Fast ») délèguent aux mocks serveur : les tests
// pilotent `loadUserData` / `loadSharedData`, la course cache/serveur est testée à part.
vi.mock("@/lib/firebase/workspaceData.js", () => {
  const loadUserData = vi.fn();
  const loadSharedData = vi.fn();
  return {
    loadUserData,
    loadSharedData,
    loadSharedDataFromServer: vi.fn(ws => loadSharedData(ws)),
    loadUserDataFast: vi.fn(async ws => ({ value: await loadUserData(ws), source: "primary" })),
    loadSharedDataFast: vi.fn(async ws => ({ value: await loadSharedData(ws), source: "primary" })),
    migrateLegacyDoc: vi.fn(() => Promise.resolve(null)),
    syncRecipes: vi.fn(() => Promise.resolve(new Map())),
    writeSharedData: vi.fn(() => Promise.resolve(new Map())),
    deleteSharedRecipe: vi.fn(() => Promise.resolve()),
  };
});
vi.mock("@/lib/firebase/households.js", () => ({
  setHouseholdPointer: vi.fn(() => Promise.resolve()),
}));
vi.mock("@/lib/firebase/writeLock.js", () => ({
  setSharedWritesLocked: vi.fn(),
}));
vi.mock("@/lib/firebase/appConfig.js", () => ({
  loadAppConfig: vi.fn(() => Promise.resolve(null)),
  loadAppConfigFast: vi.fn(async server => ({ value: await server, source: "primary" })),
}));
vi.mock("@/lib/household/householdMigration.js", () => ({ mergeShared: (_local, remote) => ({ ...remote }) }));

import { onSnapshot, setDoc } from "firebase/firestore";
import * as paths from "@/lib/firebase/paths.js";
import * as userDirectory from "@/lib/firebase/userDirectory.js";
import * as masterDb from "@/lib/firebase/masterDb.js";
import * as workspaceData from "@/lib/firebase/workspaceData.js";
import * as households from "@/lib/firebase/households.js";
import * as writeLock from "@/lib/firebase/writeLock.js";
import { loadAppConfig, loadAppConfigFast } from "@/lib/firebase/appConfig.js";

// Alias agrégé : les mocks ci-dessus exposent des références de fonctions stables,
// donc `fs.X` reste la même instance mockée que celle vue par le hook.
const fs = { ...paths, ...userDirectory, ...masterDb, ...workspaceData, ...households, ...writeLock };
import { useFirestoreSync } from "../useFirestoreSync.js";

const SETTER_NAMES = ["setUser", "setSyncStatus", "setRecipes", "setCollections", "setMealPlan", "setShoppingLists", "setStock", "setLowStock", "setPreferences", "setMasterDB", "setUserDB"];

function makeProps(over = {}) {
  const setters = Object.fromEntries(SETTER_NAMES.map(n => [n, vi.fn()]));
  return {
    user: null, isAdmin: false, householdPointer: null,
    recipes: [], collections: [], mealPlan: {}, shoppingLists: [], stock: [], lowStock: [],
    preferences: {}, masterDB: { ingredients: [], utensils: [] }, userDB: { ingredients: [], utensils: [] },
    ...setters, ...over,
  };
}

beforeEach(() => {
  authCb = null;
  localStorage.clear();
  vi.clearAllMocks();
  fs.migrateLegacyDoc.mockResolvedValue(null);
  fs.syncRecipes.mockResolvedValue(new Map());
  fs.writeSharedData.mockResolvedValue(new Map());
  fs.upsertOwnDirectoryEntry.mockResolvedValue();
});

describe("useFirestoreSync", () => {
  it("déconnexion : remet l'utilisateur à null sans rien charger", async () => {
    const props = makeProps();
    renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb(null); });
    expect(props.setUser).toHaveBeenCalledWith(null);
    expect(fs.loadUserData).not.toHaveBeenCalled();
    expect(fs.subscribeMasterDB).not.toHaveBeenCalled();
  });

  it("connexion (solo) : charge et applique les données perso, statut synchronisé", async () => {
    fs.loadUserData.mockResolvedValue({
      recipes: [{ id: "r1", name: "X" }], collections: [{ id: "c" }], mealPlan: { d: 1 },
      shoppingLists: [], stock: [], lowStock: [], userDB: { ingredients: [], utensils: [] },
      preferences: { diet: "omnivore" },
    });
    const props = makeProps();
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me", email: "a@b.c" }); });
    rerender({ ...props, user: { uid: "me", email: "a@b.c" } }); // reflète setUser côté App

    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("synced"));
    expect(props.setRecipes).toHaveBeenCalledWith([{ id: "r1", name: "X" }]);
    expect(props.setCollections).toHaveBeenCalledWith([{ id: "c" }]);
    expect(props.setMealPlan).toHaveBeenCalledWith({ d: 1 });
    await waitFor(() => expect(fs.upsertOwnDirectoryEntry).toHaveBeenCalled());
  });

  it("suppression : removeRecipe fait un deleteDoc explicite (jamais par absence)", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [{ id: "r1" }], userDB: { ingredients: [], utensils: [] } });
    const props = makeProps();
    const { result, rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me", email: "a@b.c" }); });
    rerender({ ...props, user: { uid: "me", email: "a@b.c" } });
    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("synced"));

    await act(async () => { result.current.removeRecipe("r1"); });
    expect(fs.deleteSharedRecipe).toHaveBeenCalledWith(expect.anything(), "r1");
  });

  it("garde-fou : un client déclassé verrouille les écritures, passe en 'blocked' et n'écrit rien", async () => {
    loadAppConfig.mockResolvedValueOnce({ minimumVersion: "999.0.0" }); // au-dessus du bundle courant
    fs.loadUserData.mockResolvedValue({ recipes: [{ id: "r1" }], userDB: { ingredients: [], utensils: [] } });
    const props = makeProps();
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me", email: "a@b.c" }); });
    rerender({ ...props, user: { uid: "me", email: "a@b.c" } });

    await waitFor(() => expect(fs.setSharedWritesLocked).toHaveBeenCalledWith(true));
    expect(props.setSyncStatus).toHaveBeenCalledWith("blocked");
    expect(props.setSyncStatus).not.toHaveBeenCalledWith("synced");
    expect(fs.syncRecipes).not.toHaveBeenCalled(); // push initial sauté
    expect(props.setRecipes).toHaveBeenCalledWith([{ id: "r1" }]); // lecture seule : données visibles
  });

  it("garde-fou tardif : config de démarrage en cache, la version serveur déclasse ensuite le client", async () => {
    let serveServer;
    loadAppConfig.mockReturnValueOnce(new Promise(r => { serveServer = r; }));
    loadAppConfigFast.mockResolvedValueOnce({ value: null, source: "fallback" }); // cache : aucune contrainte
    fs.loadUserData.mockResolvedValue({ recipes: [{ id: "r1" }], userDB: { ingredients: [], utensils: [] } });
    const props = makeProps();
    renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me", email: "a@b.c" }); });
    expect(fs.setSharedWritesLocked).toHaveBeenLastCalledWith(false); // démarrage en écriture

    await act(async () => { serveServer({ minimumVersion: "999.0.0" }); });
    await waitFor(() => expect(fs.setSharedWritesLocked).toHaveBeenLastCalledWith(true));
    expect(props.setSyncStatus).toHaveBeenCalledWith("blocked");
  });

  it("membre d'un foyer (déjà migré) : le coordinateur charge et applique les données du foyer", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockResolvedValue({ recipes: [{ id: "hr" }], collections: [], mealPlan: {}, shoppingLists: [], stock: [], lowStock: [] });
    const props = makeProps({ householdPointer: { id: "h1", migrated: true } });
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    rerender({ ...props, user: { uid: "me" } });

    await waitFor(() => expect(props.setRecipes).toHaveBeenCalledWith([{ id: "hr" }]));
    expect(fs.loadSharedData).toHaveBeenCalled();
    expect(fs.writeSharedData).not.toHaveBeenCalled(); // déjà migré → pas de fusion/écriture
  });

  it("dissolution : une ré-émission du pointeur pendant le retour en solo ne bloque pas le workspace (non-régression)", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockResolvedValue({ recipes: [{ id: "hr" }], collections: [], mealPlan: {}, shoppingLists: [], stock: [], lowStock: [] });
    const props = makeProps({ user: { uid: "me" }, householdPointer: { id: "h1", migrated: true } });
    const { result, rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(result.current.workspaceReady).toBe(true));

    // Retour en solo : la lecture de l'espace perso reste en vol pendant que le
    // pointeur est ré-émis (nouvel objet, même cible « sans foyer »).
    let release;
    fs.loadSharedData.mockImplementationOnce(() => new Promise(r => { release = r; }));
    rerender({ ...props, householdPointer: { id: null } });
    await waitFor(() => expect(result.current.workspaceReady).toBe(false));
    rerender({ ...props, householdPointer: { id: null } });
    await act(async () => { release({ recipes: [], collections: [], mealPlan: {}, shoppingLists: [], stock: [], lowStock: [] }); });

    await waitFor(() => expect(result.current.workspaceReady).toBe(true));
    expect(props.setSyncStatus).toHaveBeenLastCalledWith("synced");
  });

  it("changement de compte : purge immédiate des données du compte précédent (anti-bleed)", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [{ id: "r1" }], userDB: { ingredients: [], utensils: [] } });
    const props = makeProps();
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    // 1re connexion (compte A)
    await act(async () => { await authCb({ uid: "userA", email: "a@x.c" }); });
    rerender({ ...props, user: { uid: "userA", email: "a@x.c" } });
    vi.clearAllMocks();
    fs.loadUserData.mockResolvedValue({ recipes: [{ id: "r2" }], userDB: { ingredients: [], utensils: [] } });
    // Bascule vers le compte B : les slices partagés + userDB sont vidés d'emblée.
    await act(async () => { await authCb({ uid: "userB", email: "b@x.c" }); });
    expect(props.setRecipes).toHaveBeenCalledWith([]);
    expect(props.setCollections).toHaveBeenCalledWith([]);
    expect(props.setMealPlan).toHaveBeenCalledWith({});
    expect(props.setUserDB).toHaveBeenCalledWith({ ingredients: [], utensils: [] });
  });

  it("foyer hors-ligne : si la lecture partagée échoue, on NE retombe PAS sur le solo", async () => {
    // Foyer connu (cache local) + lecture du foyer qui échoue (hors-ligne) : on reste
    // sur le foyer (l'abonnement temps réel repeuplera depuis le cache Firestore), on
    // n'écrase pas l'état avec les données solo (ex. 10 recettes).
    localStorage.setItem("rf_active_hid_me", "h1");
    fs.loadUserData.mockResolvedValue({ recipes: [{ id: "solo1" }], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockRejectedValue(new Error("offline"));
    const props = makeProps();
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    rerender({ ...props, user: { uid: "me" } });
    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("synced"));
    // Jamais les recettes du solo appliquées par-dessus le foyer.
    expect(props.setRecipes).not.toHaveBeenCalledWith([{ id: "solo1" }]);
  });

  it("foyer jamais lu : un ajout local n'écrase pas les carnets, puis l'écriture reprend une fois lus (non-régression)", async () => {
    localStorage.setItem("rf_active_hid_me", "h1");
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockRejectedValue(new Error("offline"));
    fs.metaDoc.mockImplementation((_ws, name) => ({ name }));
    const props = makeProps({ user: { uid: "me" }, householdPointer: { id: "h1", migrated: true } });
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("synced"));
    const collectionWrites = () => vi.mocked(setDoc).mock.calls.filter(([ref]) => ref.name === "collections");

    rerender({ ...props, collections: [{ id: "nouveau" }] });
    expect(collectionWrites()).toHaveLength(0);
    expect(props.setSyncStatus).toHaveBeenLastCalledWith("error");

    const listen = vi.mocked(onSnapshot).mock.calls.find(([ref]) => ref.name === "collections")[2];
    act(() => listen({ exists: () => true, data: () => ({ items: [{ id: "ancien" }] }), metadata: { fromCache: false, hasPendingWrites: false } }));
    expect(props.setCollections).toHaveBeenLastCalledWith([{ id: "ancien" }]);
    rerender({ ...props, collections: [{ id: "ancien" }, { id: "nouveau" }] });
    expect(collectionWrites()).toHaveLength(1);
  });

  it("pointeur de foyer inconnu : reste en chargement au lieu d'afficher l'espace perso (non-régression)", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    const props = makeProps({ user: { uid: "me" }, householdPointer: undefined });
    const { result, rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("synced"));
    expect(result.current.workspaceReady).toBe(false);
    rerender({ ...props, householdPointer: null });
    await waitFor(() => expect(result.current.workspaceReady).toBe(true));
  });

  it("foyer jamais lu puis dissous : l'espace perso n'est pas remplacé par du vide (non-régression)", async () => {
    localStorage.setItem("rf_active_hid_me", "h1");
    const solo = { recipes: [{ id: "solo1" }], collections: [{ id: "perso" }], mealPlan: {}, shoppingLists: [], stock: ["sel"], lowStock: [] };
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockRejectedValueOnce(new Error("offline"));
    const props = makeProps({ user: { uid: "me" }, householdPointer: { id: "h1", migrated: true } });
    const { rerender, result } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(result.current.workspaceReady).toBe(true));
    fs.loadSharedData.mockResolvedValue(solo);
    rerender({ ...props, householdPointer: null });
    await waitFor(() => expect(fs.writeSharedData).toHaveBeenCalled());
    expect(fs.writeSharedData.mock.calls[0][1]).toEqual(solo);
    await waitFor(() => expect(result.current.sharedHydrating).toBe(false));
  });

  it("fusion dans un foyer : serveur injoignable, rien n'est réécrit (non-régression)", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockResolvedValue({ recipes: [], collections: [], mealPlan: {}, shoppingLists: [], stock: [], lowStock: [] }); // cache vide
    fs.loadSharedDataFromServer.mockRejectedValueOnce(new Error("unavailable"));
    const props = makeProps({ user: { uid: "me" }, householdPointer: { id: "h1", migrated: false } });
    renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("error"));
    expect(fs.writeSharedData).not.toHaveBeenCalled();
    expect(fs.setHouseholdPointer).not.toHaveBeenCalled();
  });

  it("carnets vidés d'un coup : l'écriture est refusée, un retrait simple passe (non-régression)", async () => {
    const three = [{ id: "a" }, { id: "b" }, { id: "c" }];
    fs.loadUserData.mockResolvedValue({ recipes: [], collections: three, userDB: { ingredients: [], utensils: [] } });
    fs.metaDoc.mockImplementation((_ws, name) => ({ name }));
    const props = makeProps({ user: { uid: "me" }, collections: three });
    const { rerender } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(props.setSyncStatus).toHaveBeenCalledWith("synced"));
    const writes = () => vi.mocked(setDoc).mock.calls.filter(([ref]) => ref.name === "collections");
    rerender({ ...props, collections: [] });
    expect(writes()).toHaveLength(0);
    rerender({ ...props, collections: three.slice(1) });
    expect(writes()).toHaveLength(1);
  });

  it("solo : les carnets modifiés sur un autre appareil arrivent sans rechargement (non-régression)", async () => {
    fs.loadUserData.mockResolvedValue({ recipes: [], collections: [{ id: "a" }], userDB: { ingredients: [], utensils: [] } });
    fs.metaDoc.mockImplementation((_ws, name) => ({ name }));
    const props = makeProps({ user: { uid: "me" } });
    const { result } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(result.current.workspaceReady).toBe(true));
    const listen = vi.mocked(onSnapshot).mock.calls.find(([ref]) => ref.name === "collections")[2];
    act(() => listen({ exists: () => true, data: () => ({ items: [{ id: "a" }, { id: "b" }] }), metadata: { fromCache: false, hasPendingWrites: false } }));
    expect(props.setCollections).toHaveBeenLastCalledWith([{ id: "a" }, { id: "b" }]);
  });

  it("dissolution d'un foyer sans carnet : ceux de l'espace perso restent (non-régression)", async () => {
    const none = { recipes: [], collections: [], mealPlan: {}, shoppingLists: [], stock: [], lowStock: [] };
    fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
    fs.loadSharedData.mockResolvedValue(none);
    const props = makeProps({ user: { uid: "me" }, householdPointer: { id: "h1", migrated: true } });
    const { rerender, result } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    await act(async () => { await authCb({ uid: "me" }); });
    await waitFor(() => expect(result.current.workspaceReady).toBe(true));
    fs.loadSharedData.mockResolvedValue({ ...none, collections: [{ id: "perso" }] });
    rerender({ ...props, householdPointer: null });
    await waitFor(() => expect(fs.writeSharedData).toHaveBeenCalled());
    expect(fs.writeSharedData.mock.calls[0][1].collections).toEqual([{ id: "perso" }]);
  });

  it("démarrage échoué : nouvel essai automatique (non-régression)", async () => {
    vi.useFakeTimers();
    try {
      fs.loadUserData.mockRejectedValueOnce(new Error("offline"));
      renderHook(p => useFirestoreSync(p), { initialProps: makeProps({ user: { uid: "me" } }) });
      await act(async () => { await authCb({ uid: "me" }); });
      fs.loadUserData.mockResolvedValue({ recipes: [], userDB: { ingredients: [], utensils: [] } });
      await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
      expect(fs.loadUserData).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });

  it("expose les drapeaux cloudLoaded et workspaceReady", () => {
    const props = makeProps();
    const { result } = renderHook(p => useFirestoreSync(p), { initialProps: props });
    expect(result.current.cloudLoaded).toHaveProperty("current");
    expect(typeof result.current.workspaceReady).toBe("boolean");
  });
});
