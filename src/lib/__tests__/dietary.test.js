import { describe, it, expect } from "vitest";
import { isRecipeVegan } from "@/lib/food/dietary.js";

// resolver simple : name -> { id, category } d'après une petite base.
const DB = {
  tomate: { id: "tomate", category: "vegetable" },
  basilic: { id: "basilic", category: "herbs" },
  poulet: { id: "poulet", category: "meat" },
  saumon: { id: "saumon", category: "fish_seafood" },
  parmesan: { id: "parmesan", category: "dairy" },
  farine: { id: "farine", category: "grain" },
  oeuf: { id: "oeuf", category: "egg" },
};
const resolver = (name) => DB[(name || "").toLowerCase()] || null;
const ing = (name, extra = {}) => ({ name, ...extra });

describe("isRecipeVegan", () => {
  it("vegan si aucun ingrédient animal", () => {
    const r = { ingredients: [ing("Tomate"), ing("Basilic"), ing("Farine")] };
    expect(isRecipeVegan(r, resolver)).toBe(true);
  });

  it("non vegan avec de la viande", () => {
    expect(isRecipeVegan({ ingredients: [ing("Tomate"), ing("Poulet")] }, resolver)).toBe(false);
  });

  it("non vegan avec du poisson", () => {
    expect(isRecipeVegan({ ingredients: [ing("Saumon")] }, resolver)).toBe(false);
  });

  it("non vegan avec un produit laitier (fromage)", () => {
    expect(isRecipeVegan({ ingredients: [ing("Tomate"), ing("Parmesan")] }, resolver)).toBe(false);
  });

  it("non vegan avec un œuf (non-régression : l'œuf était classé « Autres »)", () => {
    expect(isRecipeVegan({ ingredients: [ing("Farine"), ing("Oeuf")] }, resolver)).toBe(false);
  });

  it("false si aucun ingrédient identifié (on n'affirme pas vegan à l'aveugle)", () => {
    expect(isRecipeVegan({ ingredients: [ing("Ingrédient inconnu")] }, resolver)).toBe(false);
    expect(isRecipeVegan({ ingredients: [] }, resolver)).toBe(false);
  });

  it("hérite de la non-véganité d'une préparation de base", () => {
    const base = { id: "bechamel", ingredients: [ing("Parmesan"), ing("Farine")] };
    const parent = { ingredients: [ing("Tomate"), ing("base", { recipeId: "bechamel" })] };
    expect(isRecipeVegan(parent, resolver, { recipes: [base] })).toBe(false);
  });

  it("non-régression : une viande absente de la base ne donne pas un chili vegan", () => {
    expect(isRecipeVegan({ ingredients: [ing("Tomate"), ing("Bœuf à braiser")] }, resolver)).toBe(false);
  });

  it("préparation de base introuvable ou au contenu inconnu : pas de badge", () => {
    const parent = { ingredients: [ing("Tomate"), ing("base", { recipeId: "b" })] };
    expect(isRecipeVegan(parent, resolver, { recipes: [] })).toBe(false);
    expect(isRecipeVegan(parent, resolver, { recipes: [{ id: "b", ingredients: [ing("Mystère")] }] })).toBe(false);
    expect(isRecipeVegan(parent, resolver, { recipes: [{ id: "b", ingredients: [ing("Basilic")] }] })).toBe(true);
  });

  it("produit animal rangé dans une catégorie neutre (miel, mayonnaise…)", () => {
    const named = (name) => ({ id: name, name, category: "sauce" });
    for (const name of ["Miel", "Mayonnaise", "Pesto", "Chocolat au lait"]) expect(isRecipeVegan({ ingredients: [ing(name)] }, named)).toBe(false);
    expect(isRecipeVegan({ ingredients: [ing("Moutarde")] }, named)).toBe(true);
  });
});
