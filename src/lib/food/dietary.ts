/**
 * Régime alimentaire (pur). Détection « vegan » d'une recette à partir des
 * catégories de ses ingrédients : viande, poisson/fruits de mer, produits
 * laitiers et œufs l'excluent. Les préparations de base (sous-recettes) sont inspectées
 * récursivement, une béchamel rend non-vegan.
 *
 * Le badge est une affirmation : au moindre ingrédient non identifié (une viande
 * absente de la base, par exemple), on ne l'affiche pas.
 *
 * @module food/dietary
 */

import { normalizeStr } from "@/lib/food/parseIngredient.js";
import type { Resolver } from "@/lib/food/nameMatcher.js";
import type { IngredientDbItem, Recipe } from "@/lib/types.js";

type VeganRecipe = Pick<Recipe, "id" | "ingredients">;
/** Résolveur lu ici : seuls la catégorie et le nom de la fiche comptent. */
type VeganResolver = Resolver<Pick<IngredientDbItem, "id" | "category"> & Partial<Pick<IngredientDbItem, "name">>> | null | undefined;

/**
 * Catégories d'ingrédient d'origine animale : une seule suffit à exclure le
 * régime vegan. Source unique, partagée avec la dérivation des tags de régime.
 */
export const ANIMAL_CATEGORIES: ReadonlySet<string> = new Set(["meat", "fish_seafood", "dairy", "egg"]);

/** Produits d'origine animale rangés dans une catégorie qui ne le dit pas (sauces, sucres, féculents…). */
const HIDDEN_ANIMAL: ReadonlySet<string> = new Set(["miel", "mayonnaise", "pesto", "chocolat au lait", "chocolat blanc", "spaetzle", "biscuit a la cuillere", "pate a tartiner pistache"]);

/** Produits tirés d'animaux abattus sans être rangés avec les viandes : ni vegan, ni végétariens, ni pescatariens. */
const MEAT_DERIVED: ReadonlySet<string> = new Set(["gelatine"]);

/**
 * Catégorie d'une fiche du point de vue des régimes. Elle ne diffère de la catégorie
 * de rangement que pour les produits issus de la viande (la gélatine est au rayon pâtisserie).
 *
 * @param item - Fiche de la base.
 * @returns La catégorie à tester, `undefined` si la fiche n'en a pas.
 */
export function dietCategory(item: Partial<Pick<IngredientDbItem, "name" | "category">>): string | undefined {
  return item.name && MEAT_DERIVED.has(normalizeStr(item.name)) ? "meat" : item.category;
}

interface ScanAcc { resolved: number; animal: boolean; unknown: boolean }

function scan(recipe: VeganRecipe | null | undefined, resolver: VeganResolver, byId: Map<string, VeganRecipe>, seen: Set<string>, acc: ScanAcc): void {
  for (const ing of recipe?.ingredients || []) {
    if (ing.recipeId) {
      const base = byId.get(ing.recipeId);
      if (!base) acc.unknown = true;
      else if (base.id && !seen.has(base.id)) { seen.add(base.id); scan(base, resolver, byId, seen, acc); }
      continue;
    }
    const item = resolver ? resolver(ing.name) : null;
    if (!item) { acc.unknown = true; continue; }
    acc.resolved++;
    const category = dietCategory(item);
    if (category && ANIMAL_CATEGORIES.has(category)) acc.animal = true;
    if (item.name && HIDDEN_ANIMAL.has(normalizeStr(item.name))) acc.animal = true;
  }
}

/**
 * La recette est-elle vegan ? (tous ses ingrédients sont identifiés et aucun n'est
 * d'origine animale, préparations de base comprises).
 *
 * @param resolver - Résolveur `(name) => item` (avec `category`).
 * @param opts.recipes - Liste pour résoudre les bases référencées par `recipeId`.
 */
export function isRecipeVegan(recipe: VeganRecipe | null | undefined, resolver: VeganResolver, opts: { recipes?: VeganRecipe[] } = {}): boolean {
  const byId = new Map((opts.recipes || []).filter((r): r is VeganRecipe & { id: string } => !!r.id).map(r => [r.id, r]));
  const acc: ScanAcc = { resolved: 0, animal: false, unknown: false };
  scan(recipe, resolver, byId, new Set(), acc);
  return acc.resolved > 0 && !acc.animal && !acc.unknown;
}
