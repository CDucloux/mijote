/**
 * Progression d'un pas à pas, gardée sur l'appareil.
 *
 * Android tue l'app laissée en veille et le web se recharge à chaque mise à jour :
 * tout ce qui ne vit qu'en mémoire (étape, minuteurs, cases cochées) disparaissait
 * en pleine cuisson. Les minuteurs portent une échéance absolue, leur restant est
 * donc encore juste à la relecture.
 *
 * @module cookSession/cookProgress
 */
import type { CookTimer } from "@/lib/planning/cookTimers.js";

/** Recette principale, ou préparation de base ouverte par-dessus. */
export type CookProgressSlot = "main" | "base";

/** Préparation de base en cours de réalisation. */
export interface CookProgressBase {
  recipeId: string;
  mult: number;
}

/** Ce qu'il faut pour reprendre un pas à pas là où il s'est arrêté. */
export interface CookProgress {
  uid: string;
  recipeId: string;
  /** Facteur des quantités (portions × moule) au moment de cuisiner. */
  mult: number;
  /** Clé de la page courante (cf. `pageKeyOf`). */
  page: string;
  startedAt: number;
  timers: CookTimer[];
  checkedIngredients: string[];
  checkedUtensils: string[];
  checkedCuts: string[];
  /** Unité cuillère choisie, par id d'ingrédient. */
  spoonUnits: [string, string][];
  doneBases: string[];
  openBase: CookProgressBase | null;
}

/** Progression enregistrée. */
export interface StoredCookProgress extends CookProgress {
  /** Dernier signe de vie (epoch ms). */
  savedAt: number;
  /** Quitté volontairement : se reprend en rouvrant la recette, jamais d'office. */
  left: boolean;
}

/** Délai (ms) au-delà duquel une progression ne vaut plus : ce n'est plus la même cuisson. */
export const RESUME_WINDOW_MS = 6 * 60 * 60 * 1000;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function parseTimer(raw: unknown): CookTimer | null {
  if (!isRecord(raw) || typeof raw.id !== "string" || !raw.id || !isNum(raw.totalSec) || raw.totalSec <= 0) return null;
  const running = raw.running === true;
  if (running && !isNum(raw.endAt)) return null;
  return {
    id: raw.id,
    label: typeof raw.label === "string" ? raw.label : "",
    totalSec: raw.totalSec,
    running,
    endAt: running && isNum(raw.endAt) ? raw.endAt : null,
    remainingMs: isNum(raw.remainingMs) ? Math.max(0, raw.remainingMs) : 0,
    done: raw.done === true,
    stepIdx: isNum(raw.stepIdx) ? Math.max(0, raw.stepIdx) : 0,
    stepLabel: typeof raw.stepLabel === "string" ? raw.stepLabel : "",
    ...(typeof raw.startedBy === "string" && raw.startedBy ? { startedBy: raw.startedBy } : {}),
  };
}

/**
 * Valide une progression relue du stockage. Un champ secondaire abîmé retombe sur
 * une valeur neutre : mieux vaut reprendre à la bonne étape sans une case cochée
 * que tout perdre.
 *
 * @param raw - Contenu désérialisé, non fiable.
 * @returns La progression, ou `null` sans recette, utilisateur ou date lisibles.
 */
export function parseCookProgress(raw: unknown): StoredCookProgress | null {
  if (!isRecord(raw) || typeof raw.uid !== "string" || typeof raw.recipeId !== "string" || !raw.recipeId || !isNum(raw.savedAt)) return null;
  const base = raw.openBase;
  return {
    uid: raw.uid,
    recipeId: raw.recipeId,
    mult: isNum(raw.mult) && raw.mult > 0 ? raw.mult : 1,
    page: typeof raw.page === "string" ? raw.page : "",
    startedAt: isNum(raw.startedAt) ? raw.startedAt : raw.savedAt,
    timers: Array.isArray(raw.timers) ? raw.timers.map(parseTimer).filter((t): t is CookTimer => t !== null) : [],
    checkedIngredients: strings(raw.checkedIngredients),
    checkedUtensils: strings(raw.checkedUtensils),
    checkedCuts: strings(raw.checkedCuts),
    spoonUnits: Array.isArray(raw.spoonUnits)
      ? raw.spoonUnits.filter((e): e is [string, string] => Array.isArray(e) && typeof e[0] === "string" && typeof e[1] === "string")
      : [],
    doneBases: strings(raw.doneBases),
    openBase: isRecord(base) && typeof base.recipeId === "string" && isNum(base.mult) ? { recipeId: base.recipeId, mult: base.mult } : null,
    savedAt: raw.savedAt,
    left: raw.left === true,
  };
}

/**
 * La progression vaut-elle encore ? Compte depuis le dernier signe de vie ou, si un
 * minuteur courait plus loin (braisé de 8 h), depuis son échéance.
 *
 * @param progress - Progression enregistrée.
 * @param now - Horloge courante (epoch ms).
 */
export function isCookProgressLive(progress: StoredCookProgress, now: number): boolean {
  const lastSign = progress.timers.reduce((latest, t) => Math.max(latest, t.endAt ?? 0), progress.savedAt);
  return now - lastSign < RESUME_WINDOW_MS;
}

/** Réglages de la fiche recette qui redonnent un facteur de quantités. */
export interface ServingsChoice {
  servings: number;
  panFactor: number;
}

/**
 * Retrouve portions et facteur de moule depuis le facteur global. Un facteur qui ne
 * tombe pas sur un nombre de portions entier est porté par le moule : les quantités
 * restent exactes.
 *
 * @param baseServings - Portions d'origine de la recette.
 * @param mult - Facteur global à retrouver.
 */
export function servingsForMult(baseServings: number, mult: number): ServingsChoice {
  const servings = Math.round(baseServings * mult);
  const exact = Math.abs(servings - baseServings * mult) < 1e-6 && servings >= 1 && servings <= 24;
  return exact ? { servings, panFactor: 1 } : { servings: baseServings, panFactor: mult };
}
