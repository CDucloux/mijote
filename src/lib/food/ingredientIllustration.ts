/**
 * Illustrations SVG des ingrédients (générées par `scripts/ingredient-art`).
 * Un ingrédient dessiné montre son dessin, les autres gardent leur photo : la base
 * Firestore n'est jamais modifiée, la substitution n'existe que dans la vue.
 *
 * @module food/ingredientIllustration
 */
import { INGREDIENT_ILLUSTRATIONS } from "@/constants/ingredientIllustrations.js";
import type { IngredientDbItem } from "@/lib/types.js";

const ILLUSTRATION_DIR = "/ingredients/";
const illustratedSlugs: ReadonlySet<string> = new Set(INGREDIENT_ILLUSTRATIONS);

/** Fiche de la vue : `photo` garde l'image d'origine quand un dessin la remplace. */
type Illustrated<T> = T & { photo?: string };
type WithImage = Pick<IngredientDbItem, "name" | "image">;

/**
 * Nom de fichier d'un ingrédient. Doit rester identique à `slugOf`
 * (`scripts/ingredient-art/slug.mjs`), qui nomme les fichiers générés.
 * @param name - Nom de la fiche.
 */
export function illustrationSlug(name: string): string {
  return name.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/**
 * Chemin du dessin d'un ingrédient.
 * @param name - Nom de la fiche.
 * @returns Le chemin servi par l'app, ou `undefined` si rien n'est dessiné.
 */
export function illustrationFor(name: string | undefined): string | undefined {
  const slug = illustrationSlug(name ?? "");
  return illustratedSlugs.has(slug) ? `${ILLUSTRATION_DIR}${slug}.svg` : undefined;
}

/**
 * Distingue un dessin d'une photo : les deux ne se posent pas sur le même fond.
 * @param src - Source d'image affichée.
 */
export function isIllustration(src: string | undefined): boolean {
  return !!src && src.startsWith(ILLUSTRATION_DIR);
}

/**
 * Fiche telle que l'app l'affiche : le dessin prend la place de la photo.
 * @param item - Fiche de la base.
 * @returns Une copie illustrée, ou la fiche elle-même sans dessin disponible.
 */
export function withIllustration<T extends WithImage>(item: T): Illustrated<T> {
  const illustration = illustrationFor(item.name);
  return illustration ? { ...item, image: illustration, photo: item.image } : item;
}

/**
 * Inverse de {@link withIllustration}, à appliquer avant toute écriture ou tout
 * export : un chemin de dessin enregistré ferait perdre l'URL de la photo. Une photo
 * que l'admin vient d'envoyer (`image` n'est plus un dessin) est conservée.
 * @param item - Fiche issue de la vue ou de la base.
 */
export function withoutIllustration<T extends WithImage>(item: T): T {
  const copy: Illustrated<T> = { ...item };
  const { photo } = copy;
  delete copy.photo;
  if (!isIllustration(copy.image)) return copy;
  if (photo && !isIllustration(photo)) copy.image = photo;
  else delete copy.image;
  return copy;
}
