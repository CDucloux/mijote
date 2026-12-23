/**
 * Base Master partagée (ingrédients, ustensiles, techniques, sources, catégories).
 *
 * `master/{doc}` : documents partagés en lecture seule pour tout compte vérifié,
 * écrits par l'admin (cf. firestore.rules). Lecture en temps réel.
 *
 * @module firebase/masterDb
 */
import { doc, onSnapshot, setDoc, type DocumentData, type Unsubscribe } from "firebase/firestore";
import { db } from "@/lib/firebase/firebase.js";
import { DEFAULT_CATEGORIES } from "@/constants/categories.js";
import { mergeIngredientCategories, type IngredientCategories } from "@/lib/data/referenceData.js";
import { MASTER_SLICES, type MasterSlice } from "@/lib/data/masterSync.js";
import type { TechniqueEntry } from "@/lib/recipes/techniques.js";
import type { RecommendedSource } from "@/lib/sources/recommendedSources.js";
import type { IngredientDbItem, UtensilDbItem } from "@/lib/types.js";

/** Base Master partagée (ingrédients, ustensiles, techniques, sources, catégories), écrite par l'admin. */
export interface MasterDB {
  ingredients: IngredientDbItem[];
  utensils: UtensilDbItem[];
  techniques: TechniqueEntry[];
  sources: RecommendedSource[];
  categories: IngredientCategories;
}

/** Ajouts personnels d'un utilisateur à la base (hors Master). */
export interface PersonalDB {
  ingredients: IngredientDbItem[];
  utensils: UtensilDbItem[];
}

/** Normalise le doc `master/categories` (fusion défauts + overrides, filtré aux clés connues). */
function normCategories(data: DocumentData | undefined): IngredientCategories {
  return mergeIngredientCategories(DEFAULT_CATEGORIES, data?.map);
}

/** Délais (ms) avant de rouvrir un abonnement refusé ; le dernier se répète. */
const RETRY_DELAYS_MS = [2_000, 5_000, 15_000, 60_000];

/** Rappels de {@link subscribeMasterDB}. */
export interface MasterDbObserver {
  /**
   * Base complète, à chaque changement.
   * @param fromServer - `false` tant qu'un document vient encore du cache local.
   */
  onData: (masterDb: MasterDB, fromServer: boolean) => void;
  /** Lecture refusée ou interrompue ; une nouvelle tentative est déjà programmée. */
  onError: (error: unknown) => void;
}

/**
 * Abonnement TEMPS RÉEL à la base Master. N'émet que des bases complètes, et jamais
 * un vide supposé : un document absent du cache local n'est pas un document vide,
 * seul le serveur peut dire qu'il n'existe pas. Firestore ferme définitivement un
 * abonnement en erreur (jeton pas encore prêt, App Check) : il est rouvert ici.
 *
 * @param observer - Rappels de données et d'erreur.
 * @returns La fonction de désabonnement.
 */
export function subscribeMasterDB({ onData, onError }: MasterDbObserver): Unsubscribe {
  const latest: Partial<MasterDB> = {};
  const confirmed = new Set<keyof MasterDB>();
  const unsubs = new Map<keyof MasterDB, Unsubscribe>();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let closed = false;

  const bind = <K extends keyof MasterDB>(name: K, pick: (data: DocumentData | undefined) => MasterDB[K], attempt = 0): void => {
    let failures = attempt;
    unsubs.set(name, onSnapshot(doc(db, "master", name), { includeMetadataChanges: true }, snap => {
      failures = 0;
      if (snap.metadata.fromCache && !snap.exists()) return;
      // Écho d'une écriture locale : on la retient (un autre document peut émettre avant
      // l'accusé du serveur) sans la rejouer vers l'état, qui la contient déjà.
      const isEcho = snap.metadata.hasPendingWrites && name in latest;
      latest[name] = pick(snap.data());
      if (isEcho) return;
      if (!snap.metadata.fromCache) confirmed.add(name);
      if (MASTER_SLICES.every(slice => slice in latest)) onData({ ...latest } as MasterDB, confirmed.size === MASTER_SLICES.length);
    }, error => {
      onError(error);
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!closed) bind(name, pick, failures + 1);
      }, RETRY_DELAYS_MS[Math.min(failures, RETRY_DELAYS_MS.length - 1)]);
      timers.add(timer);
    }));
  };
  bind("ingredients", data => data?.items || []);
  bind("utensils", data => data?.items || []);
  bind("techniques", data => data?.items || []);
  bind("sources", data => data?.items || []);
  bind("categories", normCategories);

  return () => {
    closed = true;
    timers.forEach(clearTimeout);
    unsubs.forEach(unsubscribe => unsubscribe());
  };
}

/**
 * Écrit les documents désignés de la base Master (admin uniquement, cf. firestore.rules).
 *
 * @param masterDb - Base locale à publier.
 * @param slices - Documents à écrire ; les autres ne sont pas touchés.
 */
export async function writeMasterSlices(masterDb: MasterDB, slices: readonly MasterSlice[]): Promise<void> {
  await Promise.all(slices.map(slice => setDoc(
    doc(db, "master", slice),
    slice === "categories" ? { map: masterDb.categories } : { items: masterDb[slice] ?? [] },
  )));
}
