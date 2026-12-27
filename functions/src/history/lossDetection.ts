/**
 * Détecte qu'une écriture a fait disparaître du contenu d'un document de liste
 * (carnets, planning, courses, stock, base Master) ou déplacé un pointeur de foyer.
 * Logique pure, sans I/O.
 *
 * @module history/lossDetection
 */

type Doc = Record<string, unknown>;

/** Le retrait d'un seul élément compte : un carnet ou une fiche a de la valeur. */
const PRECIOUS = new Set(["collections", "ingredients", "utensils", "techniques", "sources"]);
/** Listes que l'usage normal raccourcit souvent : seule une perte groupée compte. */
const GROUPED_LOSS = 2;
const LIST_FIELDS = ["items", "low", "ingredients", "utensils"] as const;

function keyOf(entry: unknown): string {
  const id = entry && typeof entry === "object" ? (entry as Doc).id : entry;
  return typeof id === "string" ? id : JSON.stringify(entry);
}

function lostFrom(before: unknown, after: unknown): string[] {
  if (!Array.isArray(before)) return [];
  const kept = new Set((Array.isArray(after) ? after : []).map(keyOf));
  return before.map(keyOf).filter(key => !kept.has(key));
}

function filledDays(data: unknown): string[] {
  if (!data || typeof data !== "object") return [];
  return Object.entries(data).filter(([, meals]) => Array.isArray(meals) && meals.length > 0).map(([date]) => date);
}

/**
 * @param docName - Nom du document (`collections`, `mealPlan`, `household`, `utensils`…).
 * @param before - Contenu avant l'écriture, `undefined` à la création.
 * @param after - Contenu après l'écriture, `undefined` à la suppression.
 * @returns Les éléments disparus à archiver ; vide si l'écriture est ordinaire.
 */
export function detectLoss(docName: string, before: Doc | undefined, after: Doc | undefined): string[] {
  if (!before) return [];
  if (docName === "household") return before.id && before.id !== after?.id ? [String(before.id)] : [];
  const lost = [
    ...LIST_FIELDS.flatMap(field => lostFrom(before[field], after?.[field])),
    ...lostFrom(filledDays(before.data), filledDays(after?.data)),
  ];
  return lost.length >= (PRECIOUS.has(docName) ? 1 : GROUPED_LOSS) ? lost : [];
}
