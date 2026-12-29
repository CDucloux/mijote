/**
 * Pages du pas à pas : mise en place, préparations de base, étapes, et une page
 * d'annonce à chaque changement de partie (« La gelée », puis « La mousse »).
 *
 * @module cookSession/cookPages
 */
import { recipeTiming } from "@/lib/planning/stepTiming.js";
import { hasGroups, looseRunLabel, sectionRuns } from "@/lib/recipes/recipeGroups.js";
import type { IngredientLine, Recipe, Step } from "@/lib/types.js";

/** Une partie de la recette, telle que sa page d'annonce la présente. */
export interface CookSection {
  name: string;
  /** Rang de la partie (1 pour la première), inchangé quand on y revient. */
  number: number;
  /** Nombre de parties distinctes de la recette. */
  total: number;
  /** On revient à une partie déjà commencée (meringue, sirop, meringue). */
  resumed: boolean;
  /** Index réel (dans `recipe.steps`) de sa première étape. */
  start: number;
  stepCount: number;
  /** Ingrédients à sortir : ceux de la partie, chacun annoncé une seule fois. */
  ingredients: IngredientLine[];
  /** Partie qu'on vient de quitter, `null` au début ou si elle n'a pas de nom. */
  previous: string | null;
  /** Parties nommées déjà terminées, sans doublon. */
  finished: string[];
  /**
   * Minutes en tout, dont `active` mains occupées (`null` si une étape ne le dit pas :
   * un trempage passerait pour du travail). `null` si une étape n'a aucune durée.
   */
  time: { total: number; active: number | null; estimated: boolean } | null;
}

/** Une page du pas à pas. */
export type CookPage =
  | { kind: "overview" }
  | { kind: "bases" }
  | { kind: "section"; section: CookSection }
  | { kind: "step"; step: Step; realIdx: number };

/** En dessous, il y aurait une annonce avant presque chaque étape (risotto en 8 temps). */
const MIN_STEPS_PER_SECTION = 1.2;
/** Une attente plus courte ne libère pas les mains (minutes). */
const MIN_WAITING = 5;

type SectionedRecipe = Pick<Recipe, "steps" | "ingredients" | "prepTime" | "cookTime">;

/**
 * Parties de la recette dans l'ordre du pas à pas, une par changement. Un ingrédient
 * rangé dans une partie s'annonce avec elle ; à défaut, avec la première partie dont
 * une étape l'utilise.
 *
 * @param recipe - Étapes, ingrédients et temps déclarés.
 * @returns Les parties, vide si elles ne valent pas une annonce : une seule partie,
 *   ou presque autant de parties que d'étapes.
 */
export function buildCookSections(recipe: SectionedRecipe): CookSection[] {
  const steps = recipe.steps ?? [];
  const runs = sectionRuns(steps);
  if (runs.length < 2 || steps.length < runs.length * MIN_STEPS_PER_SECTION || !hasGroups(steps)) return [];

  const firstRunOf = new Map<string, number>();
  runs.forEach((run, i) => { if (run.group && !firstRunOf.has(run.group)) firstRunOf.set(run.group, i); });
  // Un passage hors partie est toujours nouveau : « Ensuite » ne se reprend pas.
  const isNew = runs.map((run, i) => !run.group || firstRunOf.get(run.group) === i);
  const numbers = runs.map((_, i) => isNew.slice(0, i + 1).filter(Boolean).length);
  const linkedIds = runs.map(run => new Set(run.items.flatMap(step => step.ingredients ?? [])));
  const runOfIngredient = (ing: IngredientLine): number =>
    firstRunOf.get(ing.group?.trim() ?? "") ?? linkedIds.findIndex(ids => !!ing.id && ids.has(ing.id));
  const timings = recipeTiming(recipe).steps;

  return runs.map((run, i) => {
    const own = timings.slice(run.start, run.start + run.items.length);
    const split = run.items.every(step => typeof step.activeTime === "number");
    const firstRun = run.group ? firstRunOf.get(run.group) ?? i : i;
    return {
      name: looseRunLabel(run, i, runs.length, true) ?? "",
      number: numbers[firstRun],
      total: numbers[numbers.length - 1],
      resumed: !isNew[i],
      start: run.start,
      stepCount: run.items.length,
      ingredients: (recipe.ingredients ?? []).filter(ing => runOfIngredient(ing) === i),
      previous: i > 0 ? runs[i - 1].group : null,
      finished: [...new Set(runs.slice(0, i).flatMap(before => before.group ?? []))],
      time: own.some(timing => timing.source === "fallback") ? null
        : {
          total: own.reduce((sum, timing) => sum + timing.minutes, 0),
          active: split ? own.reduce((sum, timing) => sum + timing.active, 0) : null,
          estimated: own.some(timing => timing.source !== "recipe"),
        },
    };
  });
}

/**
 * Suite des pages du pas à pas.
 *
 * @param steps - Étapes de la recette.
 * @param sections - Parties à annoncer (cf. {@link buildCookSections}).
 * @param before - Pages d'ouverture présentes : mise en place, bases à réaliser.
 */
export function buildCookPages(steps: readonly Step[] | undefined, sections: readonly CookSection[], before: { overview: boolean; bases: boolean }): CookPage[] {
  const sectionAt = new Map(sections.map(section => [section.start, section]));
  return [
    ...(before.overview ? [{ kind: "overview" } as const] : []),
    ...(before.bases ? [{ kind: "bases" } as const] : []),
    ...(steps ?? []).flatMap((step, realIdx): CookPage[] => {
      const section = sectionAt.get(realIdx);
      const page: CookPage = { kind: "step", step, realIdx };
      return section ? [{ kind: "section", section }, page] : [page];
    }),
  ];
}

/**
 * Position courte d'une page : en-tête, barre du bas et notification.
 *
 * @param page - Page courante.
 * @param stepCount - Nombre d'étapes réelles.
 */
export function cookPagePosition(page: CookPage, stepCount: number): string {
  if (page.kind === "overview") return "Mise en place";
  if (page.kind === "bases") return "Bases";
  if (page.kind === "section") return sectionPosition(page.section, " / ");
  return `Étape ${page.realIdx + 1} / ${stepCount}`;
}

/**
 * « Partie 2 sur 4 », ou « On reprend » quand on revient à une partie commencée.
 *
 * @param section - Partie annoncée.
 * @param of - Séparateur entre le rang et le total.
 */
export function sectionPosition(section: Pick<CookSection, "number" | "total" | "resumed">, of = " sur "): string {
  return section.resumed ? "On reprend" : `Partie ${section.number}${of}${section.total}`;
}

/**
 * Avancement (0-100) à une page. Avec des parties, il se compte en étapes, pour que
 * chaque morceau de la barre se remplisse exactement à la fin de sa partie.
 *
 * @param pages - Pages du pas à pas.
 * @param index - Index de la page.
 * @param sections - Parties de la recette, vide si elle n'en a pas.
 */
export function cookProgressAt(pages: readonly CookPage[], index: number, sections: readonly CookSection[]): number {
  if (!sections.length) return ((index + 1) / (pages.length || 1)) * 100;
  const page = pages[index];
  const stepCount = sections.reduce((sum, section) => sum + section.stepCount, 0);
  const stepsDone = page?.kind === "step" ? page.realIdx + 1 : page?.kind === "section" ? page.section.start : 0;
  return (stepsDone / stepCount) * 100;
}

/**
 * Remplissage (0-100) de chaque morceau de la barre de progression.
 *
 * @param sizes - Nombre d'étapes de chaque morceau.
 * @param progress - Avancement d'ensemble (0-100).
 */
export function segmentFills(sizes: readonly number[], progress: number): number[] {
  const total = sizes.reduce((sum, size) => sum + size, 0);
  let start = 0;
  return sizes.map(size => {
    const fill = size > 0 ? ((progress / 100) * total - start) / size : 0;
    start += size;
    return Math.round(Math.max(0, Math.min(1, fill)) * 100);
  });
}

function longDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}

/**
 * Ce qui attend dans la partie : « 4 étapes, environ 40 min de travail et 8 h d'attente ».
 *
 * @param section - Partie annoncée.
 */
export function sectionSummary({ stepCount, time }: Pick<CookSection, "stepCount" | "time">): string {
  const steps = `${stepCount} étape${stepCount > 1 ? "s" : ""}`;
  if (!time?.total) return steps;
  const waiting = time.active === null ? 0 : time.total - time.active;
  const parts = time.active === null ? [`${longDuration(time.total)} en tout`] : [
    time.active ? `${longDuration(time.active)} de travail` : "",
    waiting >= MIN_WAITING || !time.active ? `${longDuration(waiting)} d'attente` : "",
  ].filter(Boolean);
  return `${steps}, ${time.estimated ? "environ " : ""}${parts.join(" et ")}`;
}
