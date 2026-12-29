/**
 * Données personnelles (`users/{uid}/meta/preferences` et `meta/userDB`), toujours dans
 * l'espace perso, même en foyer. Écritures partielles : elles se fusionnent avec ce que
 * les autres appareils ont enregistré, y compris quand elles partent d'une file hors ligne.
 *
 * @module firebase/personalData
 */
import { arrayRemove, arrayUnion, onSnapshot, setDoc, type DocumentData, type FieldValue, type Unsubscribe } from "firebase/firestore";
import { metaDoc } from "@/lib/firebase/paths.js";
import type { PersonalDB } from "@/lib/firebase/masterDb.js";
import { normalizePreferences, type Preferences } from "@/constants/preferences.js";
import { soloWorkspace } from "@/lib/household/workspace.js";
import { keepSubscribed } from "@/lib/sync/keepSubscribed.js";
import type { ListChange, PreferencesChange } from "@/lib/sync/personalChanges.js";

/** Ajouts personnels d'un doc `meta/userDB` (listes absentes ou malformées = vides). */
export const personalDbOf = (data: DocumentData): PersonalDB => ({
  ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
  utensils: Array.isArray(data.utensils) ? data.utensils : [],
});

function listValue({ kind, values }: ListChange): string[] | FieldValue {
  if (kind === "add") return arrayUnion(...values);
  if (kind === "remove") return arrayRemove(...values);
  return values;
}

/**
 * Enregistre les seuls champs modifiés des préférences.
 *
 * @param uid - L'utilisateur.
 * @param change - Champs modifiés, cf. `preferencesChange`.
 */
export function writePreferencesChange(uid: string, { allergens, cookLog, ...fields }: PreferencesChange): Promise<void> {
  const data: DocumentData = { ...fields };
  if (allergens) data.allergens = listValue(allergens);
  if (cookLog) data.cookLog = Object.fromEntries(Object.entries(cookLog).map(([day, change]) => [day, listValue(change)]));
  return setDoc(metaDoc(soloWorkspace(uid), "preferences"), data, { merge: true });
}

/**
 * Enregistre les seules listes modifiées des ajouts personnels.
 *
 * @param uid - L'utilisateur.
 * @param change - Listes modifiées, cf. `personalDbChange`.
 */
export function writePersonalDbChange(uid: string, change: Partial<PersonalDB>): Promise<void> {
  return setDoc(metaDoc(soloWorkspace(uid), "userDB"), change, { merge: true });
}

/** Réception des données personnelles modifiées sur un autre appareil. */
export interface PersonalDataHandlers {
  onPreferences: (preferences: Preferences) => void;
  onPersonalDb: (personalDb: PersonalDB) => void;
  onError: (error: unknown) => void;
}

/**
 * Écoute les données personnelles. Une valeur qui contient une écriture locale pas
 * encore confirmée n'est pas livrée : la confirmation l'est ensuite.
 *
 * @param uid - L'utilisateur.
 * @param handlers - Réception des valeurs et des erreurs (l'écoute se relance seule).
 * @returns La fonction de désabonnement.
 */
export function subscribePersonalData(uid: string, { onPreferences, onPersonalDb, onError }: PersonalDataHandlers): Unsubscribe {
  const listen = (name: string, deliver: (data: DocumentData) => void): Unsubscribe => keepSubscribed(
    (alive, failed) => onSnapshot(metaDoc(soloWorkspace(uid), name), { includeMetadataChanges: true }, snap => {
      alive();
      if (snap.metadata.hasPendingWrites) return;
      if (snap.metadata.fromCache && !snap.exists()) return; // absent du cache ne veut pas dire vide
      deliver(snap.data() ?? {});
    }, failed), onError);
  const unsubscribes = [
    listen("preferences", data => onPreferences(normalizePreferences(data))),
    listen("userDB", data => onPersonalDb(personalDbOf(data))),
  ];
  return () => unsubscribes.forEach(unsubscribe => unsubscribe());
}
