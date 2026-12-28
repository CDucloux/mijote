import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { createIngredientResolver } from "@/lib/food/nameMatcher.js";
import { isEligible } from "@/lib/food/dietFilter.js";
import { isRecipeVegan } from "@/lib/food/dietary.js";

const { ingredients } = parse(readFileSync("data/ingredients.yaml", "utf8"));
const resolve = createIngredientResolver(ingredients);
const recipe = (...names) => ({ id: "r", ingredients: names.map(name => ({ name })) });

describe("base d'ingrédients : noms de recettes réels", () => {
  it.each([
    ["Bœuf haché", "Boeuf haché"], ["gîte de bœuf", "Boeuf à braiser"], ["Porc haché", "Porc haché"],
    ["Blancs de poulet", "Filet de poulet"], ["Cuisses de canard confit", "Cuisse de canard confit"], ["Graisse de canard", "Graisse de canard"],
    ["Bouillon de viande", "Bouillon de boeuf"], ["Céleri", "Céleri branche"], ["Jeune pousse d'épinard", "Épinard"], ["Piment frais", "Piment Rouge"],
    ["Passata", "Purée de tomate"], ["Pulpe de tomate", "Purée de tomate"], ["Croûtes de pecorino", "Pecorino Romano"], ["Fromage râpé", "Emmental"],
    ["Lasagne", "Lasagne"], ["Pâtes bucatini", "Bucatini"], ["ziti", "Ziti"], ["Riz carnaroli", "Riz carnaroli"], ["farine de noisette", "Farine de noisette"],
    ["Épices pour chili", "Épices pour chili"], ["Quatre-épices en poudre", "Quatre-épices"], ["Girofle moulue", "Clou de girofle"], ["Muscade", "Noix de muscade"],
    ["Coriandre en poudre", "Coriandre en poudre"], ["Flocons de piment", "Flocons de piment"], ["Sumac", "Sumac"], ["Bouquet garni", "Bouquet garni"],
    ["Citron confit", "Citron confit"], ["Datte medjool", "Datte"], ["Noix de coco râpée", "Noix de coco râpée"], ["Jus de pamplemousse", "Jus de pamplemousse"],
    ["Huile", "Huile de tournesol"], ["Vinaigre de xérès", "Vinaigre de xérès"], ["Vin jaune", "Vin jaune"], ["Cognac", "Cognac"],
    ["Beurre de cacao", "Beurre de cacao"], ["Biscuits à la cuillère", "Biscuit à la cuillère"], ["Vergeoise", "Vergeoise"],
  ])("« %s » trouve la fiche « %s »", (name, entry) => {
    expect(resolve(name)?.name).toBe(entry);
  });

  it("les alias ne débordent pas sur des ingrédients voisins", () => {
    expect(resolve("fromage frais")).toBeNull();
    expect(resolve("céleri rave")?.name).toBe("Céleri rave");
    expect(resolve("coriandre fraîche")?.name).toBe("Coriandre");
    expect(resolve("citron")?.name).toBe("Citron Jaune");
  });

  it("aucun nom ni alias n'est revendiqué par deux fiches", () => {
    const owners = new Map();
    for (const { id, name, aliases = [] } of ingredients) {
      for (const form of [name, ...aliases]) {
        const key = form.toLowerCase();
        expect(owners.get(key) ?? id, form).toBe(id);
        owners.set(key, id);
      }
    }
  });
});

describe("régimes sur la base réelle", () => {
  const eligible = (allergen, ...names) => isEligible(recipe(...names), { allergens: [allergen] }, { resolver: resolve });
  it("garde les farines sans gluten", () => {
    expect(eligible("Gluten", "farine de châtaigne", "Farine de noisettes", "farine de riz", "farine de maïs", "Farine de pois chiches", "Pâtes sans gluten", "Sirop d'érable")).toBe(true);
  });
  it.each(["farine", "farine de blé", "farine complète", "mélange farine de riz et farine de blé", "Spaghetti", "Pâtes bucatini", "Lasagne", "Biscuits à la cuillère", "Sauce soja"])("écarte « %s » sans gluten", (name) => {
    expect(eligible("Gluten", name)).toBe(false);
  });
  it("le biscuit à la cuillère contient de l'œuf : ni vegan, ni sans œuf", () => {
    expect(isRecipeVegan(recipe("Biscuits à la cuillère", "Fraise"), resolve)).toBe(false);
    expect(eligible("Œuf", "Biscuits à la cuillère")).toBe(false);
  });
  it("reconnaît « œuf » avec sa ligature même sans fiche", () => {
    expect(isEligible(recipe("Œufs"), { allergens: ["Œuf"] }, {})).toBe(false);
  });
});
