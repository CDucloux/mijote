/**
 * Éligibilité d'une recette selon les contraintes DURES (logique pure). Prédicat
 * binaire partagé par le générateur de planning et le « selon mes préférences » de
 * Découvrir : régime et allergènes filtrent le
 * vivier, jamais un score. Les préférences douces (saison, variété…)
 * relèvent du scoring (voir mealPlanner), pas d'ici.
 *
 * Limite assumée : la base ingrédients ne porte pas (encore) de tags allergènes.
 * Le filtre allergènes est donc HEURISTIQUE (catégorie + mots-clés sur le nom) ;
 * à durcir le jour où les ingrédients porteront un champ `allergens` explicite.
 *
 * @module food/dietFilter
 */
import { dietCategory, isRecipeVegan } from "@/lib/food/dietary.js";
import { normalizeName, type IngredientResolver } from "@/lib/food/nameMatcher.js";
import type { Recipe } from "@/lib/types.js";

/** Résolveur nom → fiche, absent quand la base n'est pas encore chargée. */
type OptionalResolver = IngredientResolver | null | undefined;

/** Recette inspectée (descend dans les préparations de base via `recipeId`). */
export type EligibleRecipe = Pick<Recipe, "id" | "ingredients">;

/** Contexte de résolution : résolveur + liste de recettes (pour les bases). */
export interface EligibilityContext {
  resolver?: OptionalResolver;
  recipes?: EligibleRecipe[];
  byId?: Map<string, EligibleRecipe>;
}

/** Préférences alimentaires (contraintes dures uniquement). */
export interface DietPreferences {
  diet?: string;
  allergens?: string[];
}

/** Signaux agrégés des ingrédients d'une recette. */
export interface IngredientSignals {
  categories: Set<string>;
  names: string[];
  resolved: number;
}

/** Catégories d'ingrédient d'origine animale (miroir de `dietary.js`). */
const MEAT = "meat";
const FISH = "fish_seafood";

/** Signaux d'un allergène. */
export interface AllergenSignals {
  categories: string[];
  keywords: string[];
  /** Tournures sans danger, effacées du nom avant la recherche des mots-clés. */
  safe?: RegExp;
}

/**
 * Noms sans gluten qui contiennent pourtant un mot-clé : farines d'autres plantes,
 * pâtes de fruits secs ou de fruits, sucre semoule, mots finissant par « ble » (érable, comestible).
 */
const GLUTEN_SAFE = /.*\bsans gluten\b.*|\bfarines? (de |d )?(chataigne|noisette|amande|riz|mais|sarrasin|pois chiche|lentille|coco|quinoa|millet|manioc|teff|souchet|soja)s?\b|\bpates? (de |d )(pistache|amande|noisette|sesame|curry|datte|coing|piment|fruit|cacahuete|tomate)s?\b|\bpates? a tartiner\b|\bsucre semoule\b|\b[a-z]+bles?\b/g;

/** Laits, crèmes et beurres végétaux : un mot-clé laitier dans le nom, aucun lactose. */
const LACTOSE_SAFE = /\b(laits?|cremes?|beurres?|yaourts?) (de |d )?(noix de )?(coco|amande|soja|avoine|riz|cajou|noisette|epeautre|marron|chataigne|cacao|cacahuete)s?\b|\blaitues?\b/g;

/**
 * Signaux heuristiques par allergène : catégorie(s) d'ingrédient et/ou mots-clés
 * (normalisés, sans accents) recherchés dans le nom de l'ingrédient.
 */
export const ALLERGEN_SIGNALS: Record<string, AllergenSignals> = {
  "Gluten": { categories: [], keywords: ["ble", "farine", "gluten", "seigle", "orge", "epeautre", "pain", "pate", "pates", "semoule", "boulgour", "boulghour", "couscous", "chapelure", "panko", "biscuit", "boudoir", "crouton", "baguette", "brioche", "pita", "brick", "biere", "sauce soja",
    "spaghetti", "linguin", "penne", "tagliatelle", "fusilli", "farfalle", "rigatoni", "bucatini", "ziti", "lasagne", "macaroni", "conchiglie", "orecchiette", "orzo", "pappardelle", "trofie", "fettuccin", "cannelloni", "ravioli", "tortellini", "gnocchi", "udon", "spaetzle", "crozet", "shaoxing"], safe: GLUTEN_SAFE },
  "Lactose": { categories: ["dairy"], keywords: ["lait", "creme", "beurre", "fromage", "yaourt", "mozzarella", "parmesan", "ricotta", "mascarpone", "labneh", "pate a tartiner"], safe: LACTOSE_SAFE },
  "Œuf": { categories: ["egg"], keywords: ["oeuf", "jaune d", "blanc d", "meringue", "biscuits a la cuillere", "biscuit a la cuillere", "boudoir"] },
  "Arachide": { categories: [], keywords: ["arachide", "cacahu"] },
  "Fruits à coque": { categories: ["nuts_seeds"], keywords: ["amande", "noisette", "noix", "cajou", "pistache", "pecan", "macadamia", "praline"] },
  "Soja": { categories: [], keywords: ["soja", "tofu", "edamame", "tamari", "miso"] },
  "Poisson": { categories: [FISH], keywords: ["poisson", "saumon", "thon", "cabillaud", "morue", "sardine", "maquereau", "anchois", "truite", "bar", "dorade", "colin", "lieu", "hareng"] },
  "Crustacés": { categories: [], keywords: ["crevette", "crabe", "homard", "langoustine", "gamba", "ecrevisse", "langouste", "tourteau"] },
  "Sésame": { categories: [], keywords: ["sesame", "tahin"] },
  "Moutarde": { categories: [], keywords: ["moutarde"] },
  "Céleri": { categories: [], keywords: ["celeri"] },
  "Sulfites": { categories: ["alcohol"], keywords: ["vin", "vinaigre", "sulfite", "fruits secs"] },
};

/**
 * Collecte récursive des signaux des ingrédients d'une recette : catégories
 * rencontrées, noms (normalisés) et nombre d'ingrédients réellement identifiés.
 * Descend dans les préparations de base (`recipeId`).
 *
 * @param recipe - La recette à analyser.
 * @param ctx - Contexte de résolution.
 * @param ctx.resolver - Résolveur nom → ingrédient de la base.
 * @param ctx.byId - Index des recettes (descente dans les composants).
 * @param ctx.seen - Ids déjà visités (garde-fou anti-cycle).
 * @returns `{ categories, names, resolved }` agrégés sur la recette et ses bases.
 */
export function collectIngredientSignals(
  recipe: EligibleRecipe | null | undefined,
  { resolver, byId = new Map(), seen = new Set<string>() }: { resolver?: OptionalResolver; byId?: Map<string, EligibleRecipe>; seen?: Set<string> } = {},
): IngredientSignals {
  const categories = new Set<string>();
  const names: string[] = [];
  let resolved = 0;
  const walk = (r: EligibleRecipe | null | undefined): void => {
    for (const ing of r?.ingredients || []) {
      if (ing.recipeId) {
        const base = byId.get(ing.recipeId);
        if (base && base.id && !seen.has(base.id)) { seen.add(base.id); walk(base); }
        continue;
      }
      if (ing.name) names.push(normalizeName(ing.name));
      const item = resolver ? resolver(ing.name) : null;
      if (item) { resolved++; const category = dietCategory(item); if (category) categories.add(category); }
    }
  };
  walk(recipe);
  return { categories, names, resolved };
}

const dietOk = (diet: string, sig: IngredientSignals, recipe: EligibleRecipe | null | undefined, ctx: EligibilityContext): boolean => {
  switch (diet) {
    case "vegan": return isRecipeVegan(recipe, ctx.resolver, { recipes: ctx.recipes });
    case "vegetarien": return !sig.categories.has(MEAT) && !sig.categories.has(FISH);
    case "pescatarien": return !sig.categories.has(MEAT);
    default: return true; // omnivore, flexitarien → pas de contrainte dure
  }
};

const hasAllergen = (allergen: string, sig: IngredientSignals): boolean => {
  const s = ALLERGEN_SIGNALS[allergen];
  if (!s) return false;
  if (s.categories?.some(c => sig.categories.has(c))) return true;
  const { safe } = s;
  const names = safe ? sig.names.map(n => n.replace(safe, " ")) : sig.names;
  return s.keywords.some(kw => names.some(n => n.includes(kw)));
};

/**
 * Une recette est-elle éligible au regard des préférences (contraintes dures :
 * régime, allergènes) ?
 *
 * @param recipe - La recette à tester.
 * @param preferences - Préférences alimentaires (régime, allergènes).
 * @param ctx - Résolveur d'ingrédients + liste/index des recettes (pour les bases).
 * @returns `true` si la recette respecte toutes les contraintes dures.
 */
export function isEligible(
  recipe: EligibleRecipe | null | undefined,
  preferences: DietPreferences = {},
  ctx: EligibilityContext = {},
): boolean {
  if (!recipe) return false;
  const byId = ctx.byId || new Map((ctx.recipes || []).map(r => [r.id as string, r]));
  const sig = collectIngredientSignals(recipe, { resolver: ctx.resolver, byId });

  const diet = preferences.diet || "omnivore";
  if (!dietOk(diet, sig, recipe, { ...ctx, byId })) return false;

  const allergens = preferences.allergens || [];
  if (allergens.some(a => hasAllergen(a, sig))) return false;

  return true;
}
