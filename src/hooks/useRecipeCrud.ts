import type { Dispatch, SetStateAction } from "react";
import { prepareRecipeForSave, upsertRecipe, recomputeCollectionCounts, buildShoppingItems } from "@/lib/recipes/recipeActions.js";
import { recipesReferencing } from "@/lib/recipes/recipeComponents.js";
import { buildRecipeIndex } from "@/lib/recipes/nutriscore.js";
import { cleanRecipeForExport } from "@/lib/recipes/recipeSchema.js";
import { prepareRecipeImport } from "@/lib/recipes/recipeImport.js";
import { hostEmbeddedPhotos, isEmbeddedImage, mergeImportedRecipes } from "@/lib/recipes/importedPhotos.js";
import { uploadImage } from "@/lib/firebase/storage.js";
import type { NutriDbItem } from "@/lib/recipes/nutriscore.js";
import { canAddRecipes, FREE_RECIPE_LIMIT } from "@/lib/recipes/plan.js";
import { deleteImageByUrl } from "@/lib/firebase/storage.js";
import { printRecipe } from "@/lib/recipes/recipePdf.js";
import type { Recipe, SavedRecipe, IngredientLine, Notebook, UtensilDbItem } from "@/lib/types.js";
import type { ShoppingList } from "@/lib/food/shoppingAggregate.js";
import type { ActivityInput } from "@/lib/notifications/activity.js";
import type { ComponentRecipe } from "@/lib/recipes/recipeComponents.js";
import { exportTextFile } from "@/lib/ui/fileExport.js";
import { reportError } from "@/lib/observability/observability.js";

/** Dépendances injectées (état de l'app + setters + notify/navigate). */
export interface RecipeCrudDeps {
  recipes: SavedRecipe[];
  setRecipes: Dispatch<SetStateAction<SavedRecipe[]>>;
  setCollections: Dispatch<SetStateAction<Notebook[]>>;
  setEditingRecipe: (r: Recipe | null) => void;
  shoppingLists: ShoppingList[];
  setShoppingLists: Dispatch<SetStateAction<ShoppingList[]>>;
  ingredientDB: NutriDbItem[];
  utensilDB: Pick<UtensilDbItem, "id" | "name" | "image">[];
  techniques: unknown[];
  stock: string[];
  isPlus: boolean;
  notify: (msg: string, type?: string) => void;
  navigate: (path: string) => void;
  logActivity: (input: ActivityInput) => void;
  /** Suppression explicite côté serveur (deleteDoc ciblé), jamais par absence. */
  removeRecipe: (id: string) => void;
}

/** Index de recettes tel qu'attendu par les helpers courses/PDF (composants). */
const componentIndex = (recipes: Recipe[]): Map<string, ComponentRecipe> =>
  buildRecipeIndex(recipes);

/**
 * Recettes, opérations cœur (CRUD, courses, import/export). Sauvegarde, suppression
 * (avec déliage des bases référencées), ajout aux courses, import/export JSON et
 * impression PDF.
 *
 * @param deps - État de l'app, setters et `notify`/`navigate`.
 * @returns `{ saveRecipe, deleteRecipe, addToShopping, exportJSON, importJSON, exportPDF }`.
 */
export function useRecipeCrud({
  recipes, setRecipes, setCollections, setEditingRecipe, shoppingLists, setShoppingLists,
  ingredientDB, utensilDB, techniques, stock, isPlus, notify, navigate, logActivity, removeRecipe,
}: RecipeCrudDeps) {
  // Quota du plan gratuit : bloque la création au-delà de la limite. `redirect`
  // renvoie vers l'offre, désactivé depuis l'éditeur (qui masquerait /plan).
  const guardQuota = (adding = 1, redirect = true): boolean => {
    if (canAddRecipes(recipes, isPlus, adding)) return true;
    notify(`Plan gratuit limité à ${FREE_RECIPE_LIMIT} recettes. Passe à Cardamome+ pour en créer plus.`, "warning");
    if (redirect) navigate("/plan");
    return false;
  };

  const saveRecipe = (r: Recipe): boolean => {
    const result = prepareRecipeForSave(r, { recipes, ingredientDB });
    if ("error" in result) { notify(result.error, "error"); return false; }
    // Création d'une NOUVELLE recette (≠ édition) : soumise au quota du plan.
    // Filet de sécurité (l'ouverture est déjà gardée en amont) → sans redirection.
    const isNew = !recipes.some(x => x.id === result.recipe.id) && !result.recipe.isComponent;
    if (isNew && !guardQuota(1, false)) return false;
    const updatedRecipes = upsertRecipe(recipes, result.recipe);
    setRecipes(updatedRecipes);
    setCollections(prev => recomputeCollectionCounts(prev, updatedRecipes));
    setEditingRecipe(null);
    notify("Recette sauvegardée");
    // Une base (isComponent) n'est pas un ajout de recette « visible » : on ne la
    // journalise pas comme telle. On distingue création et édition pour le libellé.
    if (!result.recipe.isComponent) logActivity({ type: isNew ? "recipe.add" : "recipe.edit", target: result.recipe.name, targetId: result.recipe.id });
    return true;
  };

  const deleteRecipe = (id: string): void => {
    const r = recipes.find(x => x.id === id);
    if (r?.isComponent) {
      const refs = recipesReferencing(id, recipes);
      if (refs.length > 0) {
        const names = refs.slice(0, 3).map(x => `« ${x.name} »`).join(", ");
        const extra = refs.length > 3 ? ` et ${refs.length - 3} autre(s)` : "";
        const ok = window.confirm(
          `Cette base est utilisée dans ${refs.length} recette(s) : ${names}${extra}.\n\nLes lignes qui y font référence seront supprimées. Continuer ?`
        );
        if (!ok) return;
        // Délie les lignes orphelines dans les recettes référencées.
        setRecipes(prev => prev.map(recipe => {
          if (!refs.some(x => x.id === recipe.id)) return recipe;
          return { ...recipe, ingredients: (recipe.ingredients || []).filter(ing => ing.recipeId !== id) };
        }).filter(recipe => recipe.id !== id));
        if (r?.image) deleteImageByUrl(r.image);
        removeRecipe(id); // suppression explicite côté serveur (doc ciblé)
        navigate("/recipes");
        notify("Base supprimée");
        return;
      }
    }
    if (r?.image) deleteImageByUrl(r.image);
    setRecipes(prev => prev.filter(x => x.id !== id));
    removeRecipe(id); // suppression explicite côté serveur (doc ciblé)
    navigate("/recipes");
    notify("Recette supprimée");
    if (r) logActivity({ type: "recipe.delete", target: r.name });
  };

  const addToShopping = (recipe: Recipe, selectedIngredients: IngredientLine[] | null | undefined, mult = 1): void => {
    const items = buildShoppingItems(recipe, selectedIngredients, mult, ingredientDB, componentIndex(recipes), new Set(stock));
    if (items.length === 0) return;
    // Id de la liste cible (existante ou nouvelle), résolu sur l'état courant pour
    // un lien profond fiable (les updaters React ne s'exécutent pas de façon synchrone).
    const existing = shoppingLists.find(l => l.type === "recipe" && l.recipeId === recipe.id);
    const listId = existing ? existing.id : "sl" + Date.now();
    setShoppingLists(prev => {
      if (prev.find(l => l.id === listId)) return prev.map(l => l.id === listId ? { ...l, items: [...(l.items || []), ...items] } : l);
      return [...prev, { id: listId, name: recipe.name, type: "recipe", recipeId: recipe.id, items }];
    });
    notify(`${items.length} ingrédient(s) ajoutés aux courses`);
    logActivity({ type: "shopping.add", target: recipe.name, targetId: listId, count: items.length });
  };

  const exportJSON = (recipe: Recipe): void => {
    const filename = `${(recipe.name || "recette").split(" ").join("_")}.json`;
    exportTextFile(filename, JSON.stringify(cleanRecipeForExport(recipe), null, 2), "application/json")
      .then(outcome => { if (outcome === "downloaded") notify("Export JSON téléchargé"); })
      .catch(e => { reportError(e, { action: "export", filename }); notify("Export JSON impossible", "error"); });
  };

  const importJSON = async (json: string): Promise<void> => {
    const result = prepareRecipeImport(json, { ingredientDB, utensilDB });
    if ("error" in result) { notify(result.error, "error"); return; }
    const { prepared, linked, rejected } = result;
    // Quota du plan : seules les recettes réellement ajoutées comptent.
    const plan = mergeImportedRecipes(recipes, prepared);
    if (plan.added.length && !guardQuota(plan.added.filter(r => !r.isComponent).length)) return;
    const photosNeeded = new Set([...plan.added, ...plan.completed].map(r => r.image).filter(isEmbeddedImage));
    if (photosNeeded.size) notify("Envoi des photos…", "info");
    const { recipes: incoming, failed } = await hostEmbeddedPhotos(prepared, r => photosNeeded.has(r.image ?? ""), photo => uploadImage(photo, "recipes"));
    const { added, completed, duplicates } = mergeImportedRecipes(recipes, incoming);
    // La bibliothèque a pu changer pendant l'envoi : fusion sur l'état le plus récent.
    setRecipes(prev => mergeImportedRecipes(prev, incoming).recipes);
    const done = [
      added.length > 0 ? `${added.length} recette(s) importée(s)` : "",
      completed.length > 0 ? `${completed.length} photo(s) ajoutée(s)` : "",
    ].filter(Boolean).join(" · ");
    const extras = [
      linked > 0 ? `${linked} élément(s) reliés à ta base` : "",
      duplicates > 0 ? `${duplicates} doublon(s) ignoré(s)` : "",
      failed > 0 ? `${failed} photo(s) non envoyée(s), réimporte le fichier pour réessayer` : "",
      rejected > 0 ? `${rejected} recette(s) non conforme(s) écartée(s)` : "",
    ].filter(Boolean).join(" · ");
    notify(`${done || "Aucune recette importée"}${extras ? ` · ${extras}` : ""}`, done ? undefined : "error");
    if (added.length > 0) logActivity({ type: "recipe.import", count: added.length });
  };

  const exportPDF = (recipe: Recipe): void => {
    notify("Ouverture de l'aperçu d'impression…");
    printRecipe(recipe, {
      ingredientDB, utensilDB,
      recipesById: buildRecipeIndex(recipes),
      techniques,
    }).catch(() => notify("Impression indisponible sur cet appareil.", "error"));
  };

  return { saveRecipe, deleteRecipe, addToShopping, exportJSON, importJSON, exportPDF };
}
