/**
 * Changements à envoyer pour les données personnelles (préférences, ajouts perso).
 * Un appareil resté fermé ou hors ligne ne connaît pas ce qui a été modifié ailleurs :
 * envoyer tout le document remettrait ses vieilles valeurs. On n'envoie donc que ce
 * que l'utilisateur vient de toucher. Logique pure, sans I/O.
 *
 * @module sync/personalChanges
 */
import type { Preferences } from "@/constants/preferences.js";
import type { PersonalDB } from "@/lib/firebase/masterDb.js";
import { sameData } from "@/lib/household/importMerge.js";

/** Modification d'une liste : ajout ou retrait (fusionnables), sinon remplacement. */
export type ListChange =
  | { kind: "add"; values: string[] }
  | { kind: "remove"; values: string[] }
  | { kind: "replace"; values: string[] };

/** Champs de préférences modifiés ; un champ absent n'est pas à écrire. */
export interface PreferencesChange extends Partial<Pick<Preferences, "displayName" | "diet" | "giftImportUsed">> {
  allergens?: ListChange;
  /** Seuls les jours modifiés du journal de cuisine. */
  cookLog?: Record<string, ListChange>;
}

/**
 * Plus petite modification menant d'une liste à l'autre.
 *
 * @param before - Dernière liste connue du serveur.
 * @param after - Liste locale.
 * @returns La modification, ou `null` si rien ne change. Un doublon ajouté (même
 *   recette cuisinée deux fois le même jour) impose un remplacement.
 */
export function listChange(before: string[], after: string[]): ListChange | null {
  if (sameData(before, after)) return null;
  const added = after.filter(value => !before.includes(value));
  const removed = before.filter(value => !after.includes(value));
  if (!removed.length && after.length === before.length + added.length && new Set(added).size === added.length) return { kind: "add", values: added };
  if (!added.length && before.length === after.length + removed.length) return { kind: "remove", values: removed };
  return { kind: "replace", values: after };
}

/**
 * @param before - Dernières préférences connues du serveur.
 * @param after - Préférences locales.
 * @returns Les seuls champs modifiés, ou `null` si rien ne change.
 */
export function preferencesChange(before: Preferences, after: Preferences): PreferencesChange | null {
  const change: PreferencesChange = {};
  if (before.displayName !== after.displayName) change.displayName = after.displayName;
  if (before.diet !== after.diet) change.diet = after.diet;
  if (before.giftImportUsed !== after.giftImportUsed) change.giftImportUsed = after.giftImportUsed;
  const allergens = listChange(before.allergens, after.allergens);
  if (allergens) change.allergens = allergens;
  const days = Object.entries(after.cookLog).flatMap(([day, ids]) => {
    const dayChange = listChange(before.cookLog[day] ?? [], ids);
    return dayChange ? [[day, dayChange] as const] : [];
  });
  if (days.length) change.cookLog = Object.fromEntries(days);
  return Object.keys(change).length ? change : null;
}

/**
 * @param before - Derniers ajouts perso connus du serveur.
 * @param after - Ajouts perso locaux.
 * @returns Les seules listes modifiées, ou `null` si rien ne change.
 */
export function personalDbChange(before: PersonalDB, after: PersonalDB): Partial<PersonalDB> | null {
  const change: Partial<PersonalDB> = {};
  if (!sameData(before.ingredients, after.ingredients)) change.ingredients = after.ingredients;
  if (!sameData(before.utensils, after.utensils)) change.utensils = after.utensils;
  return Object.keys(change).length ? change : null;
}
