/** Doit rester identique à `illustrationSlug` (src/lib/food/ingredientIllustration.ts). */
export const slugOf = name => name.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
