/**
 * Découpe des légumes pour la mise en place. Trois responsabilités pures :
 *   1. un VOCABULAIRE fermé des formes de découpe ({@link FORMES}) ;
 *   2. le NARROWING de la découpe telle que renvoyée par le LLM ou lue en base
 *      (payload `unknown` → {@link Cut} validé, cf. {@link parseCut}) ;
 *   3. la DÉRIVATION des « postes de découpe » regroupés et ordonnés à partir des
 *      lignes d'ingrédients ({@link buildPostesDecoupe}).
 *
 * La même fonction de regroupement se rebranchera sur plusieurs recettes (cuisine
 * par lot) sans réécriture : elle ne fait qu'agréger des lignes d'ingrédients.
 * Aucun I/O, aucun React.
 *
 * @module recipes/decoupe
 */

import type { Calibre, Cut, FormeDecoupe, IngredientLine, Step } from "@/lib/types.js";
import { fmtQtyUnit, pluralizeName } from "@/lib/format.js";
import { normalizeStr } from "@/lib/food/parseIngredient.js";
import { normTech, type TechniqueEntry, type TechniqueIndex } from "@/lib/recipes/techniques.js";

/** Vocabulaire canonique, dans l'ordre de mise en place (gestes regroupés). Cet
 *  ordre sert aussi de tri par défaut des postes. À garder synchronisé avec le
 *  prompt d'import (`functions/prompts/recipeExtract.md`). */
export const FORMES: readonly FormeDecoupe[] = [
  "rape", "emince", "cisele", "hache", "concasse", "chiffonade",
  "des", "brunoise", "mirepoix", "paysanne", "julienne", "batonnet",
  "lamelle", "rondelle", "troncon", "quartier",
];

/** Libellé impératif d'un geste, pour une ligne de check-list (« Ciseler : 3 oignons »).
 *  Le `Record` exhaustif garde le vocabulaire complet : un ajout à {@link FormeDecoupe}
 *  sans libellé casse la compilation. */
export const FORME_LABEL: Record<FormeDecoupe, string> = {
  emince: "Émincer",
  cisele: "Ciseler",
  des: "Tailler en dés",
  brunoise: "Tailler en brunoise",
  mirepoix: "Tailler en mirepoix",
  paysanne: "Tailler en paysanne",
  julienne: "Tailler en julienne",
  batonnet: "Tailler en bâtonnets",
  lamelle: "Tailler en lamelles",
  rondelle: "Détailler en rondelles",
  troncon: "Détailler en tronçons",
  quartier: "Tailler en quartiers",
  rape: "Râper",
  hache: "Hacher",
  concasse: "Concasser",
  chiffonade: "Ciseler en chiffonade",
};

/** Phrases candidates pour relier une forme au glossaire des gestes ({@link TechniqueIndex}) :
 *  la plus spécifique d'abord, repli sur le mot nu. */
const FORME_GESTE: Record<FormeDecoupe, string[]> = {
  emince: ["émincer"],
  cisele: ["ciseler"],
  des: ["tailler en dés", "dés"],
  brunoise: ["tailler en brunoise", "brunoise"],
  mirepoix: ["tailler en mirepoix", "mirepoix"],
  paysanne: ["tailler en paysanne", "paysanne"],
  julienne: ["tailler en julienne", "julienne"],
  batonnet: ["tailler en bâtonnets", "bâtonnets"],
  lamelle: ["tailler en lamelles", "en lamelles", "lamelles", "trancher"],
  rondelle: ["détailler en rondelles", "rondelles"],
  troncon: ["détailler en tronçons", "tronçons"],
  quartier: ["tailler en quartiers", "quartiers"],
  rape: ["râper"],
  hache: ["hacher"],
  concasse: ["concasser"],
  chiffonade: ["ciseler en chiffonade", "chiffonade"],
};

/** Légumes salissants/odorants relégués en fin de mise en place (planche gardée propre). */
const SALISSANTS = new Set([
  "ail", "echalote", "gingembre", "piment", "persil", "coriandre", "ciboulette",
  "basilic", "menthe", "aneth", "estragon", "cerfeuil", "oseille",
]);

/** Ingrédients jamais taillés au couteau sur une planche (matières grasses, poudres,
 *  liquides, œufs…) : même quand le LLM leur colle une découpe par erreur (« émincer le
 *  beurre »), la ligne n'a rien à faire dans la mise en place. Filet de sécurité côté
 *  affichage, qui rattrape aussi les recettes déjà importées avec une découpe aberrante. */
const NON_DECOUPABLE = new Set([
  "beurre", "farine", "sucre", "oeuf", "œuf", "lait", "creme", "eau", "huile",
  "sel", "poivre", "miel", "sirop", "levure", "bicarbonate", "fecule", "maizena",
  "cacao", "vanille", "gelatine",
]);

/** Normalisation d'une formulation libre pour l'appariement (accents/casse ignorés, espaces compactés). */
const normPhrase = (s: string): string => normalizeStr(s).replace(/\s+/g, " ");

/** Table alias → forme canonique (clés déjà normalisées, sans accent). */
const FORME_ALIASES: Record<string, FormeDecoupe> = (() => {
  const raw: Record<FormeDecoupe, string[]> = {
    emince: ["émincer", "émincé", "émincés", "émincé fin", "finement émincé", "émincé finement"],
    cisele: ["ciseler", "ciselé", "ciselés", "ciselé fin", "ciselé finement"],
    des: ["dés", "en dés", "cubes", "en cubes", "coupé en dés", "petits dés", "dés moyens", "gros dés", "macédoine"],
    brunoise: ["brunoise", "en brunoise", "très petits dés"],
    mirepoix: ["mirepoix", "en mirepoix"],
    paysanne: ["paysanne", "en paysanne"],
    julienne: ["julienne", "en julienne", "tailler en julienne", "filaments"],
    batonnet: ["bâtonnet", "bâtonnets", "en bâtonnets", "bâtons", "jardinière"],
    lamelle: ["lamelle", "lamelles", "en lamelles", "fines lamelles", "en fines lamelles", "tranches", "en tranches", "tranches fines", "en fines tranches", "trancher", "trancher finement", "tranché", "tranché finement", "à la mandoline", "à la trancheuse"],
    rondelle: ["rondelle", "rondelles", "en rondelles", "rouelle", "rouelles", "en rouelles"],
    troncon: ["tronçon", "tronçons", "en tronçons", "sifflet", "en sifflet", "biseau", "en biseau"],
    quartier: ["quartier", "quartiers", "en quartiers"],
    rape: ["râper", "râpé", "râpés", "râpée", "en fils"],
    hache: ["hacher", "haché", "hachés", "haché menu", "en hachis"],
    concasse: ["concasser", "concassé", "concassés", "concassée", "concassées", "grossièrement haché", "grossièrement hachés", "haché grossièrement", "hachés grossièrement"],
    chiffonade: ["chiffonade", "en chiffonade"],
  };
  const map: Record<string, FormeDecoupe> = {};
  for (const forme of FORMES) {
    map[forme] = forme; // l'identité canonique reste un alias valide
    for (const alias of raw[forme]) map[normPhrase(alias)] = forme;
  }
  return map;
})();

/** Alias lisibles dans une consigne, les plus longs d'abord (« très petits dés » avant
 *  « dés »). Sans « des » nu, homographe de l'article. */
const TEXT_ALIASES: [RegExp, FormeDecoupe][] = Object.entries(FORME_ALIASES)
  .filter(([alias]) => alias !== "des")
  .sort(([a], [b]) => b.length - a.length)
  .map(([alias, forme]) => [new RegExp(`(^|[^a-z0-9])${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`), forme]);

/**
 * Forme de découpe nommée dans le texte d'une étape (« couper en brunoise »), pour
 * les recettes dont les ingrédients ne portent pas de découpe structurée.
 *
 * @param text - Texte de l'étape.
 * @returns La forme la plus spécifique trouvée, ou `null`.
 */
export function formeInText(text: string | null | undefined): FormeDecoupe | null {
  const haystack = normPhrase(text ?? "");
  return TEXT_ALIASES.find(([re]) => re.test(haystack))?.[1] ?? null;
}

/** Parse un calibre grossier ; synonymes courants ramenés à fin/moyen/gros. */
function parseCalibre(raw: unknown): Calibre | undefined {
  if (typeof raw !== "string") return undefined;
  const n = normPhrase(raw);
  if (n === "fin" || n === "petit" || n === "petite") return "fin";
  if (n === "moyen" || n === "moyenne") return "moyen";
  if (n === "gros" || n === "grosse" || n === "grand" || n === "grande") return "gros";
  return undefined;
}

/**
 * Valide une découpe venue de l'extérieur (réponse LLM, doc Firestore) : accepte une
 * chaîne (« émincé »), un objet `{ forme, calibre }`, ou leurs variantes libres, et
 * ramène le tout au vocabulaire fermé. N'invente jamais : toute forme inconnue rend
 * `null`, ce qui exclut simplement la ligne de la mise en place.
 *
 * @param raw - Payload brut, de forme inconnue.
 * @returns La découpe canonique, ou `null` si non reconnue.
 */
export function parseCut(raw: unknown): Cut | null {
  let formeRaw: unknown;
  let calibreRaw: unknown;
  if (typeof raw === "string") {
    formeRaw = raw;
  } else if (raw && typeof raw === "object") {
    formeRaw = (raw as Record<string, unknown>).forme;
    calibreRaw = (raw as Record<string, unknown>).calibre;
  } else {
    return null;
  }
  if (typeof formeRaw !== "string") return null;
  const forme = FORME_ALIASES[normPhrase(formeRaw)];
  if (!forme) return null;
  const calibre = parseCalibre(calibreRaw);
  return calibre ? { forme, calibre } : { forme };
}

/** Un poste de mise en place : un même geste appliqué à un même légume, quantités agrégées. */
export interface PosteDecoupe {
  /** Clé stable (légume + forme + calibre + unité) : cochage et déduplication. */
  key: string;
  forme: FormeDecoupe;
  calibre: Calibre | null;
  /** Nom d'ingrédient au singulier canonique (première ligne du groupe). */
  name: string;
  /** Quantité totale agrégée, ou `null` si les lignes ne sont pas toutes sommables (unités hétérogènes). */
  amount: number | null;
  /** Unité canonique commune au groupe (`""` = à la pièce). */
  unit: string;
  /** Ids des lignes d'ingrédients regroupées (liaison + cochage). */
  ingredientIds: string[];
  /** Geste correspondant dans le glossaire, si un index est fourni et le geste connu. */
  technique: TechniqueEntry | null;
}

/** Convertit une quantité (nombre ou saisie « 1,5 ») en nombre fini, sinon `null`. */
function num(v: number | string | undefined): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) ? n : null;
}

/** Repère un geste dans l'index à partir des phrases candidates de la forme. */
function findTechnique(forme: FormeDecoupe, index: TechniqueIndex | null | undefined): TechniqueEntry | null {
  if (!index || index.phrases.size === 0) return null;
  for (const phrase of FORME_GESTE[forme]) {
    const hit = index.phrases.get(normTech(phrase));
    if (hit) return hit;
  }
  return null;
}

interface Bucket {
  forme: FormeDecoupe;
  calibre: Calibre | null;
  name: string;
  unit: string;
  ids: string[];
  amounts: (number | null)[];
}

/**
 * Dérive les postes de mise en place à partir de lignes d'ingrédients : ne retient que
 * celles qui portent une découpe reconnue, REGROUPE par (légume, forme, calibre, unité)
 * en sommant les quantités homogènes, et ORDONNE les postes (gestes regroupés, légumes
 * salissants en dernier pour garder la planche propre).
 *
 * @param ings - Les lignes d'ingrédients (d'une ou, à terme, plusieurs recettes).
 * @param techniqueIndex - Glossaire des gestes, pour lier chaque poste à sa technique (optionnel).
 * @returns Les postes de découpe, prêts à afficher/cocher, triés.
 */
export function buildPostesDecoupe(
  ings: readonly IngredientLine[] | null | undefined,
  techniqueIndex?: TechniqueIndex | null,
): PosteDecoupe[] {
  const buckets = new Map<string, Bucket>();

  for (const line of ings || []) {
    const cut = parseCut(line?.cut);
    if (!cut) continue;
    const name = (line.name || "").trim();
    if (!name) continue;
    if (normalizeStr(name).split(" ").some((w) => NON_DECOUPABLE.has(w))) continue;
    const unit = (line.unit || "").trim();
    const calibre = cut.calibre ?? null;
    const key = [normalizeStr(line.dbId || name), cut.forme, calibre || "", normalizeStr(unit)].join("|");

    let b = buckets.get(key);
    if (!b) {
      b = { forme: cut.forme, calibre, name, unit, ids: [], amounts: [] };
      buckets.set(key, b);
    }
    if (line.id) b.ids.push(line.id);
    b.amounts.push(num(line.amount));
  }

  const postes: PosteDecoupe[] = [];
  for (const [key, b] of buckets) {
    // Somme fiable seulement si CHAQUE ligne du groupe porte une quantité numérique.
    const allNum = b.amounts.length > 0 && b.amounts.every((a) => a != null);
    const amount = allNum ? b.amounts.reduce((s: number, a) => s + (a as number), 0) : null;
    postes.push({
      key, forme: b.forme, calibre: b.calibre, name: b.name, amount, unit: b.unit,
      ingredientIds: b.ids,
      technique: findTechnique(b.forme, techniqueIndex),
    });
  }

  const order = new Map(FORMES.map((f, i) => [f, i]));
  const salissant = (name: string): number =>
    normalizeStr(name).split(" ").some((w) => SALISSANTS.has(w)) ? 1 : 0;
  postes.sort((a, b) =>
    (salissant(a.name) - salissant(b.name)) ||
    ((order.get(a.forme) ?? 0) - (order.get(b.forme) ?? 0)) ||
    a.name.localeCompare(b.name, "fr"),
  );
  return postes;
}

/** Marqueurs de découpe (verbes et formes non ambiguës) pour reconnaître l'étape où une
 *  taille est décrite. Volontairement sans les mots courts homographes du français
 *  courant (« dés » → « des ») qui déclencheraient de faux positifs. */
const CUT_MARKERS: readonly string[] = [
  "couper", "tailler", "detailler", "decouper", "trancher",
  "emincer", "eminc", "ciseler", "cisel", "hacher", "hach", "concass", "raper", "rape",
  "rondelle", "lamelle", "tranche", "julienne", "brunoise", "mirepoix",
  "paysanne", "chiffonade", "batonnet", "troncon", "quartier",
];

/**
 * L'étape nomme-t-elle un geste de découpe (couper, émincer, râper…) ?
 *
 * @param text - Texte de l'étape.
 * @returns `true` si un marqueur de découpe y figure.
 */
export function mentionsCutGesture(text: string | null | undefined): boolean {
  const normalized = normPhrase(text ?? "");
  return CUT_MARKERS.some((marker) => normalized.includes(marker));
}

/**
 * Repère l'étape de la recette où la découpe d'un poste est décrite, pour permettre d'y
 * naviguer et de vérifier la classification. Une étape « relie » le poste si elle le cite
 * dans ses liens `ingredients` OU nomme le légume dans son `text` (beaucoup d'étapes ne
 * remplissent pas les liens mais écrivent « couper l'aubergine »). Cherche la PREMIÈRE
 * étape qui relie le poste ET mentionne un geste de découpe (`CUT_MARKERS`) ; à
 * défaut, la première étape qui relie simplement le poste. Renvoie `-1` si aucune ne s'y
 * rattache.
 *
 * @param poste - Le poste de découpe (porte les ids de lignes et le nom du légume).
 * @param ings - Les lignes d'ingrédients, pour résoudre les ids en noms liés dans les étapes.
 * @param steps - Les étapes de la recette, dans l'ordre.
 * @returns L'index de l'étape dans `steps`, ou `-1` si aucune ne correspond.
 */
export function findDecoupeStepIndex(
  poste: PosteDecoupe,
  ings: readonly IngredientLine[] | null | undefined,
  steps: readonly Step[] | null | undefined,
): number {
  if (!steps || steps.length === 0) return -1;
  const names = new Set<string>();
  const byId = new Map((ings || []).map((i) => [i.id, i]));
  for (const id of poste.ingredientIds) {
    const line = byId.get(id);
    if (line?.name) names.add(normalizeStr(line.name));
  }
  if (poste.name) names.add(normalizeStr(poste.name));

  // Appariement tolérant au pluriel : chaque mot du nom peut porter un « s » final, y
  // compris au milieu d'un nom composé (« pomme de terre » ↔ « pommes de terre »). Le
  // simple `includes` échouait sur ce pluriel interne.
  // Tolérant aussi au qualificatif : le nom-tête doit être présent, mais les mots qui le
  // suivent (adjectif, précision) sont optionnels, car l'étape désigne souvent l'ingrédient
  // par son seul nom (« râper le gingembre » pour une ligne « gingembre frais »).
  const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const nameRes = [...names]
    .filter((n) => n.length > 0)
    .map((n) => {
      const [head, ...tail] = n.split(" ").map((w) => escapeRe(w) + "s?");
      const suffix = tail.length ? `(?:\\s+${tail.join("\\s+")})?` : "";
      return new RegExp(`(^|[^a-z0-9])${head}${suffix}([^a-z0-9]|$)`);
    });
  const matchesName = (haystack: string): boolean => nameRes.some((re) => re.test(haystack));

  const linksIngredient = (step: Step): boolean =>
    (step.ingredients || []).some((n) => matchesName(normPhrase(n))) || matchesName(normPhrase(step.text || ""));
  const mentionsCut = (step: Step): boolean => mentionsCutGesture(step.text);

  let firstLink = -1;
  for (let i = 0; i < steps.length; i++) {
    const linked = linksIngredient(steps[i]);
    if (linked && mentionsCut(steps[i])) return i;
    if (linked && firstLink < 0) firstLink = i;
  }
  return firstLink;
}

/**
 * Réordonne les postes dans l'ordre où la recette les utilise : on taille d'abord ce
 * qui part en premier dans la casserole. Tri stable : à étape égale, l'ordre de
 * {@link buildPostesDecoupe} (gestes regroupés, salissants en dernier) départage ; un
 * poste rattaché à aucune étape (`-1` ou absent) passe à la fin.
 *
 * @param postes - Les postes, dans l'ordre de {@link buildPostesDecoupe}.
 * @param stepIndexByKey - Index d'étape par clé de poste (cf. {@link findDecoupeStepIndex}).
 * @returns Une nouvelle liste triée (l'entrée n'est pas modifiée).
 */
export function sortPostesByStep(
  postes: readonly PosteDecoupe[],
  stepIndexByKey: ReadonlyMap<string, number>,
): PosteDecoupe[] {
  const rank = (poste: PosteDecoupe): number => {
    const idx = stepIndexByKey.get(poste.key);
    return idx == null || idx < 0 ? Number.POSITIVE_INFINITY : idx;
  };
  return [...postes].sort((a, b) => rank(a) - rank(b));
}

/**
 * Sépare le geste de ce qu'on découpe, pour qu'un écran étroit les empile au lieu de
 * tronquer la fin. Les quantités à la pièce s'écrivent en fraction (« ½ », jamais « 0.5 »).
 *
 * @param poste - Le poste de découpe.
 * @returns Le geste et son calibre (« Tailler en dés (fin) »), l'aliment et sa quantité (« ½ poivron rouge »).
 */
export function posteLabelParts(poste: PosteDecoupe): { gesture: string; item: string } {
  const gesture = FORME_LABEL[poste.forme] + (poste.calibre ? ` (${poste.calibre})` : "");
  if (poste.amount == null) return { gesture, item: poste.name };
  const name = poste.unit ? poste.name : pluralizeName(poste.amount, poste.name);
  return { gesture, item: `${fmtQtyUnit(poste.amount, poste.unit)} ${name}` };
}

/**
 * Libellé d'un poste en une phrase (« Ciseler : 3 oignons »), pour la lecture vocale.
 *
 * @param poste - Le poste de découpe.
 * @returns Le libellé prêt à afficher.
 */
export function posteLabel(poste: PosteDecoupe): string {
  const { gesture, item } = posteLabelParts(poste);
  return `${gesture} : ${item}`;
}
