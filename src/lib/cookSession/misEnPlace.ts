import type { IngredientLine, Recipe } from "@/lib/types";
import { consumptionFraction } from "@/lib/recipes/recipeComponents";
import { findIngredientMatch, type DbEntry } from "@/lib/food/nameMatcher";
import { sortedCategoryEntries } from "@/constants/categories.js";
import type { IngredientCategories } from "@/lib/data/referenceData.js";


/** Rayon de la mise en place : un en-tête de catégorie et ses ingrédients. */
export interface IngredientGroup {
  key: string;
  label: string;
  icon?: string;
  items: IngredientLine[];
}

/** Préparation de base à réaliser avant la recette, avec son facteur d'échelle. */
export interface PendingComponent {
  line: IngredientLine;
  comp: Recipe;
  nestedMult: number;
}

/**
 * Regroupe les ingrédients d'une recette par rayon (catégorie), dans l'ordre
 * configuré, pour l'affichage « par catégorie » de la mise en place. La catégorie
 * d'un ingrédient est résolue par `dbId` puis, à défaut, par correspondance de nom ;
 * les ingrédients non résolus tombent dans « other ». Les rayons vides sont omis.
 *
 * @param ingredients - Les lignes d'ingrédients à regrouper (indéfini toléré).
 * @param ingredientDB - Base d'ingrédients pour résoudre la catégorie (par `dbId` ou nom).
 * @param categories - Table des rayons (fournit ordre, libellé et icône).
 * @returns Les rayons non vides, dans l'ordre configuré.
 */
export function groupIngredientsByCategory(
  ingredients: readonly IngredientLine[] | null | undefined,
  ingredientDB: DbEntry[],
  categories: IngredientCategories,
): IngredientGroup[] {
  const buckets: Record<string, IngredientLine[]> = {};
  for (const ing of ingredients || []) {
    const info = ingredientDB.find(d => d.id === ing.dbId) || (ing.name ? findIngredientMatch(ing.name, ingredientDB) : undefined);
    const cat = info?.category || "other";
    (buckets[cat] = buckets[cat] || []).push(ing);
  }
  const entries = sortedCategoryEntries(categories);
  return entries
    .filter(([k]) => buckets[k]?.length)
    .map(([k, c]) => ({ key: k, label: c.label || k, icon: c.icon, items: buckets[k] }));
}

/**
 * Liste les préparations de base (composants) référencées par la recette et absentes
 * du stock : ce sont celles à réaliser avant de commencer. Chaque entrée porte le
 * facteur d'échelle imbriqué (`nestedMult`), produit du multiplicateur courant et de
 * la fraction consommée du composant. Les composants introuvables sont ignorés.
 *
 * @param recipe - La recette dont on inspecte les ingrédients.
 * @param recipesById - Index des recettes par id (indéfini ⇒ aucune préparation).
 * @param stockSet - Ids des composants déjà en stock (donc à ne pas refaire).
 * @param mult - Multiplicateur d'échelle courant (défaut effectif 1).
 * @returns Les préparations de base à réaliser, avec leur facteur d'échelle imbriqué.
 */
export function buildPendingComponents(
  recipe: Recipe,
  recipesById: Map<string, Recipe> | null | undefined,
  stockSet: Set<string> | null | undefined,
  mult: number,
): PendingComponent[] {
  if (!recipesById) return [];
  const out: PendingComponent[] = [];
  for (const ing of recipe.ingredients || []) {
    if (!ing.recipeId || stockSet?.has(ing.recipeId)) continue;
    const comp = recipesById.get(ing.recipeId);
    if (!comp) continue;
    const f = consumptionFraction(ing, comp);
    out.push({ line: ing, comp, nestedMult: (mult || 1) * f });
  }
  return out;
}

/** Un ingrédient tel que le mode cuisine le montre. */
export interface IngredientView {
  /** Préparation de base plutôt qu'ingrédient de la base. */
  isBase: boolean;
  name: string | undefined;
  image: string;
}

/**
 * Nom et image d'une ligne : une préparation de base prend ceux de sa recette.
 *
 * @param ing - Ligne d'ingrédient.
 * @param recipesById - Recettes connues, par identifiant.
 * @param imageOf - Image d'un ingrédient de la base.
 */
export function ingredientView(
  ing: IngredientLine,
  recipesById: ReadonlyMap<string | undefined, Recipe> | undefined,
  imageOf: (dbId: string | undefined, name: string | undefined) => string,
): IngredientView {
  if (!ing.recipeId || ing.dbId) return { isBase: false, name: ing.name, image: imageOf(ing.dbId, ing.name) };
  const base = recipesById?.get(ing.recipeId);
  return { isBase: true, name: base?.name || ing.name || "Préparation introuvable", image: base?.image || "" };
}
