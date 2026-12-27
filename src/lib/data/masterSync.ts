/**
 * Règles de synchronisation de la base Master (ingrédients, ustensiles,
 * techniques, sources, catégories). La base est commune à tous les comptes : un
 * appareil qui l'a mal chargée ne doit ni la croire vide, ni réécrire ce vide.
 *
 * @module data/masterSync
 */
import type { MasterDB } from "@/lib/firebase/masterDb.js";
import { isMassLoss } from "@/lib/sync/massLoss.js";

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
 * @returns Les documents à écrire et ceux refusés (base non confirmée, ou liste
 *   amputée de plus de la moitié d'un seul coup).
 */
export function planMasterWrite(known: MasterSignatures, next: MasterSignatures, confirmed: boolean): MasterWritePlan {
  const changed = MASTER_SLICES.filter(slice => known[slice] !== next[slice]);
  if (!confirmed) return { write: [], refused: changed };
  const size = (signature: string): number => (JSON.parse(signature) as unknown[]).length;
  const gutted = (slice: MasterSlice): boolean => slice !== "categories" && isMassLoss(size(known[slice]), size(next[slice]));
  return { write: changed.filter(slice => !gutted(slice)), refused: changed.filter(gutted) };
}

/** Base reçue, complétée si besoin par la copie de l'appareil. */
export interface RescuedMaster {
  master: MasterDB;
  /** Listes arrivées vides et conservées depuis la copie de l'appareil. */
  rescued: MasterSlice[];
}

/**
 * Conserve les listes que l'appareil connaît quand le serveur les livre vides : le
 * serveur a pu être vidé par une ancienne version de l'app. L'app reste utilisable, et
 * la prochaine modification de l'admin renvoie la liste conservée au serveur.
 *
 * @param local - Base actuellement en mémoire.
 * @param fresh - Base reçue.
 * @returns La base à appliquer et les listes conservées.
 */
export function rescueEmptied(local: Partial<MasterDB>, fresh: MasterDB): RescuedMaster {
  const rescued = MASTER_SLICES.filter(slice => slice !== "categories"
    && (local[slice]?.length ?? 0) > 1 && !fresh[slice]?.length);
  return { master: { ...fresh, ...Object.fromEntries(rescued.map(slice => [slice, local[slice]])) }, rescued };
}
