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
    if (item.category && ANIMAL_CATEGORIES.has(item.category)) acc.animal = true;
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
