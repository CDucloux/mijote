/**
 * Stockage local de la progression du pas à pas (cf. `cookProgress`). Toute erreur
 * de stockage est avalée : la cuisine continue, simplement sans filet.
 *
 * @module cookSession/cookProgressStore
 */
import { isCookProgressLive, parseCookProgress, type CookProgress, type CookProgressSlot, type StoredCookProgress } from "@/lib/cookSession/cookProgress.js";

// Préfixe `rf_` : effacé avec le reste à la suppression du compte.
const KEYS: Record<CookProgressSlot, string> = { main: "rf_cookProgress", base: "rf_cookProgressBase" };

/**
 * Relit une progression encore valable.
 * @param slot - Recette principale ou préparation de base.
 */
export function readCookProgress(slot: CookProgressSlot): StoredCookProgress | null {
  try {
    const progress = parseCookProgress(JSON.parse(localStorage.getItem(KEYS[slot]) || "null"));
    return progress && isCookProgressLive(progress, Date.now()) ? progress : null;
  } catch {
    return null;
  }
}

/** Enregistre la progression, datée de maintenant. */
export function writeCookProgress(slot: CookProgressSlot, progress: CookProgress): void {
  const stored: StoredCookProgress = { ...progress, savedAt: Date.now(), left: false };
  try { localStorage.setItem(KEYS[slot], JSON.stringify(stored)); } catch { /* quota */ }
}

/** Oublie la progression (recette terminée). */
export function clearCookProgress(slot: CookProgressSlot): void {
  try { localStorage.removeItem(KEYS[slot]); } catch { /* stockage indisponible */ }
}

/** Note que le pas à pas a été quitté volontairement. */
export function markCookProgressLeft(slot: CookProgressSlot): void {
  const progress = readCookProgress(slot);
  if (!progress) return;
  try { localStorage.setItem(KEYS[slot], JSON.stringify({ ...progress, left: true })); } catch { /* quota */ }
}

/** Un pas à pas est-il ouvert (ou interrompu malgré lui) sur cet appareil ? */
export function isCookingNow(): boolean {
  const progress = readCookProgress("main");
  return !!progress && !progress.left;
}
