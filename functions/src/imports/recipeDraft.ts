/**
 * Normalisation du JSON produit d'après le prompt d'extraction, sans dépendance à
 * Firebase ni au SDK Anthropic : le même code sert les Cloud Functions et l'import
 * fait à la main depuis une session Claude (`scripts/recipe-import.mjs`), où aucun
 * appel d'API n'est facturé.
 *
 * @module imports/recipeDraft
 */
import {
  assignIdsAndLink, collectUtensils, filterUtensilsToKnown, formatAppliancesForPrompt,
  sanitizeChef, sanitizeCut, sanitizeStepTiming, CUISINE_LABELS,
  type ApplianceInfo, type Intermediate, type Recipe,
} from "./recipeExtract.js";

/** Formule du prompt qui nomme l'origine du contenu, remplacée hors page web. */
const DEFAULT_ORIGIN = "depuis le texte brut d'une page web";

/** Ce qui varie d'une extraction à l'autre dans le prompt. */
export interface PromptContext {
  knownUtensils: readonly string[];
  appliances: ApplianceInfo[];
  /** Origine du contenu (« depuis la légende d'une vidéo TikTok »…) ; page web par défaut. */
  origin?: string;
}

/**
 * Remplit le modèle de prompt (`prompts/recipeExtract.md`).
 *
 * @param template - Contenu du fichier Markdown.
 * @param context - Bases connues et origine du contenu.
 * @returns Le prompt système prêt à l'emploi.
 */
export function renderExtractionPrompt(template: string, { knownUtensils, appliances, origin = DEFAULT_ORIGIN }: PromptContext): string {
  // Remplacements par fonction : un `$` dans une valeur serait sinon interprété.
  return template
    .replace(DEFAULT_ORIGIN, () => origin)
    .replace("{{CUISINE_LIST}}", () => CUISINE_LABELS.join(", "))
    .replace("{{UTENSILS}}", () => (knownUtensils.length ? knownUtensils.join(", ") : "(aucun)"))
    .replace("{{APPLIANCES}}", () => formatAppliancesForPrompt(appliances));
}

/** Brouillon JSON brut renvoyé par le LLM (données externes non fiables). */
export type LlmDraft = Record<string, unknown> & {
  name?: string; prepTime?: number; cookTime?: number; servings?: number;
  cuisine?: string; category?: string;
  /** Chef qui signe la recette (borné ensuite par `sanitizeChef`). */
  chef?: unknown;
  ingredients?: { name?: string; amount?: unknown; unit?: unknown; raw?: string; group?: unknown; cut?: unknown }[];
  utensils?: { name?: string }[];
  steps?: { text?: string; tip?: string; image?: unknown; ingredients?: unknown[]; utensils?: unknown[]; utensilParams?: unknown; group?: unknown; duration?: unknown; activeTime?: unknown; durationEstimated?: unknown }[];
  /** Numéro (1-based) de l'image qui est la photo du plat, 0/absent si aucune. */
  coverPhoto?: unknown;
  /** Préparation de base réutilisable (caramel, pâte, fond…) plutôt qu'un plat fini. */
  isBase?: unknown;
  /** Famille de base (fond, appareil, pâte…), validée côté `recipeExtract`. */
  baseCategory?: unknown;
  /** Rendement estimé de la base (montant + unité g/ml/pièce). */
  yield?: { amount?: unknown; unit?: unknown };
};

/**
 * Borne structurellement les réglages d'appareils bruts du LLM (indexés par nom
 * d'appareil → réglages scalaires). Écarte tout ce qui n'est pas un scalaire
 * (nombre/booléen/chaîne courte), plafonne les tailles, et retourne `undefined`
 * si rien d'exploitable. La VALIDATION métier (bornes, choix, appareil réel) est
 * faite plus tard côté client contre le schéma de l'appareil.
 *
 * @param raw - La valeur `utensilParams` brute d'une étape (forme inconnue).
 * @returns Les réglages bornés (par nom), ou `undefined`.
 */
function sanitizeUtensilParams(raw: unknown): Record<string, Record<string, unknown>> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, Record<string, unknown>> = {};
  for (const [name, vals] of Object.entries(raw as Record<string, unknown>).slice(0, 12)) {
    if (!vals || typeof vals !== "object" || Array.isArray(vals)) continue;
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(vals as Record<string, unknown>).slice(0, 12)) {
      const key = String(k).slice(0, 40);
      if (typeof v === "number" || typeof v === "boolean") clean[key] = v;
      else if (typeof v === "string" && v.trim()) clean[key] = v.slice(0, 40);
    }
    if (Object.keys(clean).length) out[String(name).slice(0, 60)] = clean;
  }
  return Object.keys(out).length ? out : undefined;
}

/**
 * Normalise le brouillon LLM brut en forme INTERMÉDIAIRE (avant ids/liaisons) :
 * champs tronqués et bornés, `_raw` (ligne d'origine éditable) conservé, listes de
 * noms d'ingrédients/ustensiles par étape préservées pour la liaison ultérieure.
 *
 * @param d - Le brouillon brut du modèle.
 * @param sourceUrl - L'URL source (vide pour un import photo).
 * @returns Le brouillon intermédiaire prêt pour {@link assignIdsAndLink}.
 */
export function llmToIntermediate(d: LlmDraft, sourceUrl: string): Intermediate {
  const num = (s: unknown): number | undefined => { const n = Number(String(s ?? "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : undefined; };
  const inter: Intermediate = {
    name: (d.name || "").slice(0, 200),
    prepTime: d.prepTime, cookTime: d.cookTime, servings: d.servings,
    cuisine: d.cuisine || "",
    category: d.category || "",
    source: sourceUrl,
    chef: sanitizeChef(d.chef),
    ingredients: (d.ingredients || []).map((i) => {
      const ing: Intermediate["ingredients"][number] = { name: (i.name || "").slice(0, 120), _raw: (i.raw || "").slice(0, 160) };
      const a = num(i.amount); if (a != null) ing.amount = a;
      if (i.unit) ing.unit = String(i.unit).slice(0, 30);
      const group = (typeof i.group === "string" ? i.group : "").trim(); if (group) ing.group = group.slice(0, 80);
      const cut = sanitizeCut(i.cut); if (cut) ing.cut = cut;
      return ing;
    }).filter((i) => i.name),
    utensils: (d.utensils || []).map((u) => ({ name: (u.name || "").slice(0, 60) })).filter((u) => u.name),
    steps: (d.steps || []).map((s) => {
      const step: Intermediate["steps"][number] = {
        text: (s.text || "").slice(0, 2000),
        tip: (s.tip && s.tip.trim()) ? s.tip.slice(0, 500) : "",
        image: (s.image || "").toString().slice(0, 500),
        ingredients: Array.isArray(s.ingredients) ? s.ingredients.map((x) => String(x)) : [],
        utensils: Array.isArray(s.utensils) ? s.utensils.map((x) => String(x)) : [],
      };
      const params = sanitizeUtensilParams(s.utensilParams); if (params) step.utensilParams = params;
      const group = (typeof s.group === "string" ? s.group : "").trim(); if (group) step.group = group.slice(0, 80);
      Object.assign(step, sanitizeStepTiming(s.duration, s.activeTime, s.durationEstimated));
      return step;
    }).filter((s) => s.text),
  };
  // Base réutilisable : on transmet le marqueur, la famille et le rendement estimé
  // au brut ; la validation (famille connue, unité, montant) est faite en aval par
  // `assignIdsAndLink` (mêmes garanties que pour la catégorie de plat).
  if (d.isBase === true) {
    inter.isComponent = true;
    if (typeof d.baseCategory === "string") inter.baseCategory = d.baseCategory;
    const y = (d.yield && typeof d.yield === "object" ? d.yield : {}) as { amount?: unknown; unit?: unknown };
    inter.yield = {
      amount: typeof y.amount === "number" || typeof y.amount === "string" ? y.amount : undefined,
      unit: typeof y.unit === "string" ? y.unit : undefined,
    };
  }
  return inter;
}

/** Images fiables d'une page source. */
export interface DraftImages {
  /** Image principale du plat. */
  cover?: string;
  /** Images réellement présentes dans la page ; absent = aucune image d'étape. */
  page?: ReadonlySet<string>;
}

/**
 * Assemble la recette finale : ustensiles bornés à la base, images d'étape réduites
 * à celles de la page (jamais inventées, jamais la photo du plat), puis ids et liens.
 *
 * @param inter - Brouillon intermédiaire.
 * @param knownUtensils - Noms de la base d'ustensiles.
 * @param images - Images de la source, aucune par défaut (texte, PDF, photo).
 */
export function finalizeDraft(inter: Intermediate, knownUtensils: string[], { cover = "", page }: DraftImages = {}): Recipe {
  return assignIdsAndLink({
    ...inter,
    image: cover,
    utensils: filterUtensilsToKnown(collectUtensils(inter), knownUtensils),
    steps: inter.steps.map(step => ({ ...step, image: step.image && step.image !== cover && page?.has(step.image) ? step.image : "" })),
  }, knownUtensils);
}
