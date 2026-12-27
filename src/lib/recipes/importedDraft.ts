/**
 * Mise au propre d'une recette extraite (IA) avant relecture ou export : liaison aux
 * bases, ustensiles hors base écartés, réglages d'appareils validés, chef canonique.
 *
 * @module recipes/importedDraft
 */
import { CHEFS } from "@/constants/chefs.js";
import { canonicalChef } from "@/lib/recipes/chefs.js";
import { prepareRecipeImport } from "@/lib/recipes/recipeImport.js";
import { sanitizeStepUtensilParams } from "@/lib/utensils/appliances.js";
import type { DbEntry } from "@/lib/food/nameMatcher.js";
import type { NutriDbItem } from "@/lib/recipes/nutriscore.js";
import type { Recipe, UtensilDbItem } from "@/lib/types.js";

/** Ustensile de la base, tel que l'import en a besoin. */
export type ImportUtensil = Pick<DbEntry, "id" | "name"> & Pick<UtensilDbItem, "appliance">;

/**
 * Finalise une recette extraite. Un ustensile absent de la base disparaît avec ses
 * liens d'étapes, et un réglage n'est gardé que s'il est valide pour son appareil :
 * l'extraction peut en proposer d'inventés.
 *
 * @param recipe - Recette extraite (ids et liens posés).
 * @param dbs - Bases d'ingrédients et d'ustensiles.
 * @returns Le brouillon ; la recette d'origine sert de repli si elle est hors schéma.
 */
export function finalizeImportedDraft(recipe: Recipe, { ingredientDB, utensilDB }: { ingredientDB: NutriDbItem[]; utensilDB: ImportUtensil[] }): Recipe {
  const result = prepareRecipeImport(JSON.stringify(recipe), { ingredientDB, utensilDB });
  const linked: Recipe = ("prepared" in result ? result.prepared[0] : undefined) || recipe;
  const utensils = (linked.utensils || []).filter(u => u.dbId);
  const keptIds = new Set(utensils.map(u => u.id));
  const applianceById = new Map<string, unknown>();
  for (const u of utensils) {
    const appliance = utensilDB.find(d => d.id === u.dbId)?.appliance;
    if (appliance) applianceById.set(u.id ?? "", appliance);
  }
  const draft: Recipe = {
    ...linked,
    utensils,
    steps: (linked.steps || []).map(s => {
      const params = sanitizeStepUtensilParams(s.utensilParams, id => applianceById.get(id));
      const step = { ...s, utensils: (s.utensils || []).filter(id => keptIds.has(id)) };
      if (Object.keys(params).length) step.utensilParams = params;
      else delete step.utensilParams;
      return step;
    }),
  };
  const chef = canonicalChef(CHEFS, draft.chef);
  if (chef) draft.chef = chef;
  else delete draft.chef;
  return draft;
}
