/**
 * Photos transportées dans un fichier d'import. Un JSON peut embarquer la photo de
 * couverture en `data:` : l'app l'envoie dans le stockage au moment de l'import, car
 * une image en base64 laissée dans la recette alourdirait chaque synchronisation.
 *
 * @module recipes/importedPhotos
 */
import type { SavedRecipe } from "@/lib/types.js";

const EMBEDDED = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+=*)$/;

const nameKey = (recipe: Pick<SavedRecipe, "name">): string => (recipe.name || "").toLowerCase().trim();

/**
 * @param image - Champ `image` d'une recette importée.
 * @returns `true` si l'image est dans le fichier (et non un lien).
 */
export function isEmbeddedImage(image: unknown): image is string {
  return typeof image === "string" && image.startsWith("data:");
}

/**
 * @param image - Image embarquée (`data:image/…;base64,…`).
 * @returns Le fichier image, ou `null` si le contenu n'est pas une photo lisible.
 */
export function embeddedImageBlob(image: string): Blob | null {
  const match = EMBEDDED.exec(image);
  if (!match) return null;
  try {
    return new Blob([Uint8Array.from(atob(match[2]), char => char.charCodeAt(0))], { type: match[1] });
  } catch { return null; }
}

/** Bibliothèque après import, et ce qui a changé. */
export interface ImportMerge {
  recipes: SavedRecipe[];
  added: SavedRecipe[];
  /** Recettes déjà présentes, sans photo, qui reçoivent celle du fichier. */
  completed: SavedRecipe[];
  duplicates: number;
}

/**
 * Ajoute les recettes importées à la bibliothèque. Une recette du même nom n'est
 * jamais remplacée ; seule sa photo manquante est complétée.
 *
 * @param existing - Bibliothèque actuelle.
 * @param incoming - Recettes validées du fichier.
 * @returns La bibliothèque fusionnée et le bilan.
 */
export function mergeImportedRecipes(existing: SavedRecipe[], incoming: SavedRecipe[]): ImportMerge {
  const byName = new Map(existing.map(recipe => [nameKey(recipe), recipe]));
  const added = incoming.filter(recipe => !byName.has(nameKey(recipe)));
  const completed = incoming.flatMap(recipe => {
    const current = byName.get(nameKey(recipe));
    return current && !current.image && recipe.image ? [{ ...current, image: recipe.image }] : [];
  });
  const byId = new Map(completed.map(recipe => [recipe.id, recipe]));
  return {
    recipes: added.length || completed.length ? [...added, ...existing.map(recipe => byId.get(recipe.id) ?? recipe)] : existing,
    added, completed,
    duplicates: incoming.length - added.length - completed.length,
  };
}

/**
 * Remplace les photos embarquées par leur adresse dans le stockage. Une photo
 * illisible ou un envoi raté n'empêche pas l'import : la recette arrive sans photo.
 *
 * @param incoming - Recettes validées du fichier.
 * @param needed - Recettes dont la photo servira ; les autres ne sont pas envoyées.
 * @param upload - Envoi d'une image, rend son adresse.
 * @returns Les recettes sans aucune image embarquée, et le nombre de photos perdues.
 */
export async function hostEmbeddedPhotos(
  incoming: SavedRecipe[],
  needed: (recipe: SavedRecipe) => boolean,
  upload: (photo: Blob) => Promise<string>,
): Promise<{ recipes: SavedRecipe[]; failed: number }> {
  let failed = 0;
  const recipes = await Promise.all(incoming.map(async recipe => {
    if (!isEmbeddedImage(recipe.image)) return recipe;
    if (!needed(recipe)) return { ...recipe, image: "" };
    const photo = embeddedImageBlob(recipe.image);
    try {
      if (!photo) throw new Error("photo illisible");
      return { ...recipe, image: await upload(photo) };
    } catch { failed++; return { ...recipe, image: "" }; }
  }));
  return { recipes, failed };
}
