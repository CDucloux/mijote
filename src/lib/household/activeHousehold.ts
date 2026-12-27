/**
 * Dernier foyer réellement chargé sur cet appareil. Permet de démarrer directement
 * dessus (pas de passage visible par l'espace perso), et de le retrouver quand le
 * pointeur serveur manque alors que l'utilisateur appartient à plusieurs foyers.
 *
 * @module household/activeHousehold
 */
const hidCacheKey = (uid: string): string => "rf_active_hid_" + uid;

/**
 * @param uid - L'utilisateur.
 * @returns L'identifiant du dernier foyer chargé, ou `null`.
 */
export function readCachedHid(uid: string): string | null {
  try { return localStorage.getItem(hidCacheKey(uid)) || null; } catch { return null; }
}

/**
 * @param uid - L'utilisateur.
 * @param hid - Le foyer chargé, ou `null` pour l'oublier (retour à l'espace perso).
 */
export function writeCachedHid(uid: string, hid: string | null): void {
  try { if (hid) localStorage.setItem(hidCacheKey(uid), hid); else localStorage.removeItem(hidCacheKey(uid)); } catch { /* quota */ }
}
