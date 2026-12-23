/**
 * Copie locale de la base Master, pour peindre ingrédients et techniques dès
 * l'ouverture, avant toute réponse de Firestore.
 *
 * @module data/masterCache
 */
import { DEFAULT_CATEGORIES } from "@/constants/categories.js";
import { hasMasterData } from "@/lib/data/masterSync.js";
import { reportError } from "@/lib/observability/observability.js";
import type { MasterDB } from "@/lib/firebase/masterDb.js";

const CACHE_KEY = "rf_masterDB_cache";

const listOf = <T,>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);

/**
 * Relit la copie locale.
 *
 * @returns La base, ou `null` si la copie est absente, illisible ou vide.
 */
export function readMasterCache(): MasterDB | null {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null") as Partial<MasterDB> | null;
    if (!cached || !hasMasterData(cached)) return null;
    return {
      ingredients: listOf(cached.ingredients),
      utensils: listOf(cached.utensils),
      techniques: listOf(cached.techniques),
      sources: listOf(cached.sources),
      categories: cached.categories ?? DEFAULT_CATEGORIES,
    };
  } catch {
    return null;
  }
}

let writeFailureReported = false;

/**
 * Enregistre la copie locale. Une base vide n'est jamais enregistrée : elle
 * remplacerait une copie valide et l'app rouvrirait sans ingrédients.
 *
 * @param masterDb - Base à conserver.
 */
export function writeMasterCache(masterDb: MasterDB): void {
  if (!hasMasterData(masterDb)) return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(masterDb));
  } catch (error) {
    // Quota dépassé : l'app dépend alors du réseau à chaque ouverture. Signalé une fois.
    if (!writeFailureReported) reportError(error, { where: "masterCache:write" });
    writeFailureReported = true;
  }
}
