/**
 * Règles de synchronisation de la base Master (ingrédients, ustensiles,
 * techniques, sources, catégories). La base est commune à tous les comptes : un
 * appareil qui l'a mal chargée ne doit ni la croire vide, ni réécrire ce vide.
 *
 * @module data/masterSync
 */
import type { MasterDB } from "@/lib/firebase/masterDb.js";

/** Un document de `master/*`. */
export type MasterSlice = keyof MasterDB;

/** Les documents de la base, dans l'ordre d'écriture. */
export const MASTER_SLICES: readonly MasterSlice[] = ["ingredients", "utensils", "techniques", "sources", "categories"];

/** Où en est la base côté appareil : en attente, utilisable, ou injoignable et encore vide. */
export type MasterStatus = "loading" | "ready" | "unavailable";

/** Signature de chaque document, pour distinguer une vraie modification d'un écho. */
export type MasterSignatures = Record<MasterSlice, string>;

/**
 * La base contient-elle de quoi faire tourner l'app ?
 *
 * @param master - Base à examiner, éventuellement partielle (ancien cache local).
 * @returns `true` dès qu'elle porte des ingrédients ou des ustensiles.
 */
export function hasMasterData(master: Partial<MasterDB> | null | undefined): boolean {
  return !!(master?.ingredients?.length || master?.utensils?.length);
}

/**
 * Signature de chaque document de la base.
 *
 * @param master - Base à signer, éventuellement partielle (ancien cache local).
 * @returns Une signature par document ; un document manquant vaut un document vide.
 */
export function masterSignatures(master: Partial<MasterDB>): MasterSignatures {
  return {
    ingredients: JSON.stringify(master.ingredients ?? []),
    utensils: JSON.stringify(master.utensils ?? []),
    techniques: JSON.stringify(master.techniques ?? []),
    sources: JSON.stringify(master.sources ?? []),
    categories: JSON.stringify(master.categories ?? {}),
  };
}

/** Décision d'écriture : documents à envoyer, documents dont l'envoi est refusé. */
export interface MasterWritePlan {
  write: MasterSlice[];
  refused: MasterSlice[];
}

/**
 * Décide quels documents l'admin peut écrire. Seuls les documents réellement
 * modifiés partent : corriger une technique ne réécrit pas les ingrédients.
 *
 * @param known - Signatures de la dernière base reçue ou écrite.
 * @param next - Signatures de la base locale.
 * @param confirmed - Le serveur a-t-il livré la base pendant cette session ? Sinon,
 *   l'état local peut être périmé ou vide, et rien ne part.
 * @returns Les documents à écrire et ceux refusés (base non confirmée, ou liste de
 *   plusieurs éléments vidée d'un seul coup).
 */
export function planMasterWrite(known: MasterSignatures, next: MasterSignatures, confirmed: boolean): MasterWritePlan {
  const changed = MASTER_SLICES.filter(slice => known[slice] !== next[slice]);
  if (!confirmed) return { write: [], refused: changed };
  const emptied = (slice: MasterSlice): boolean => next[slice] === "[]" && (JSON.parse(known[slice]) as unknown[]).length > 1;
  return { write: changed.filter(slice => !emptied(slice)), refused: changed.filter(emptied) };
}
