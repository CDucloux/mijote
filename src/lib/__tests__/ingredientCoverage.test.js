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
    ["Pétale de rose", "Pétale de rose"], ["Eau de rose", "Eau de rose"], ["Café", "Café"], ["Café instantané", "Café instantané"], ["Thé noir", "Thé noir"],
    ["Pâte à tartiner pistache", "Pâte à tartiner pistache"], ["Pâte de pistache pure", "Pâte de pistache"], ["Liqueur de pistache", "Liqueur de pistache"], ["Pistaches émondées non salées", "Pistaches"],
    ["Farine type 45", "Farine de blé"], ["Cœurs d'artichauts", "Coeur d'artichaut"], ["Mélange 4 épices", "Quatre-épices"], ["Mélasse de grenade", "Mélasse de grenade"],
    ["fromage", "Fromage"], ["petits oignons blancs", "Oignon grelot"], ["margarine", "Margarine"], ["sucre semoule", "Sucre Blanc"],
    ["Beurre de cacao", "Beurre de cacao"], ["Biscuits à la cuillère", "Biscuit à la cuillère"], ["Vergeoise", "Vergeoise"],
    ["poivre blanc", "Poivre blanc"], ["graisse d'oie", "Graisse d'oie"], ["sirop de datte", "Sirop de datte"], ["graine de carvi", "Graines de carvi"], ["mirin", "Mirin"],
    ["crème de coco", "Crème de coco"], ["châtaigne", "Châtaigne"], ["marrons cuits", "Châtaigne"], ["vin de Shaoxing", "Vin de Shaoxing"], ["labneh", "Labneh"],
    ["matcha", "Matcha"], ["thé matcha", "Matcha"], ["Poudre de matcha", "Matcha"], ["thé vert matcha", "Matcha"],
    ["fruits rouges", "Fruits rouges surgelés"], ["Fruits rouges surgelés", "Fruits rouges surgelés"], ["mélange de fruits rouges", "Fruits rouges surgelés"],
    ["boule de glace à la vanille", "Glace à la vanille"], ["Glace vanille", "Glace à la vanille"], ["crème glacée à la vanille", "Glace à la vanille"],
    ["confiture de framboises", "Confiture de framboise"], ["confiture de fraise", "Confiture de fraise"], ["Confiture de figues", "Confiture de figue"],
    ["sirop de glucose", "Sirop de glucose"], ["glucose", "Sirop de glucose"], ["coulis de framboises", "Coulis de framboise"], ["coulis de framboise", "Coulis de framboise"],
    ["pectine", "Pectine NH"], ["pectine NH", "Pectine NH"], ["gélatine", "Gélatine"], ["feuilles de gélatine", "Gélatine"], ["gélatine en poudre", "Gélatine"], ["gélatine alimentaire", "Gélatine"],
    ["os à moelle", "Os à moelle"], ["plat de côtes", "Plat de côtes"], ["plat de côtes de bœuf", "Plat de côtes"], ["queue de bœuf", "Queue de boeuf"],
    ["gros sel", "Gros sel"], ["gros sel gris", "Gros sel"], ["sel rose de l'Himalaya", "Sel rose de l'Himalaya"], ["sel de l'Himalaya", "Sel rose de l'Himalaya"], ["sel himalaya", "Sel rose de l'Himalaya"],
    ["oignon vert", "Cébette"], ["raisin rouge", "Raisin"], ["mezze maniche", "Rigatoni"],
  ])("« %s » trouve la fiche « %s »", (name, entry) => {
    expect(resolve(name)?.name).toBe(entry);
  });

  it("les alias ne débordent pas sur des ingrédients voisins", () => {
    expect(resolve("fromage frais")?.name).toBe("Fromage frais");
    expect(resolve("fromages râpés")?.name).toBe("Emmental");
    expect(resolve("fromage de chèvre")?.name).toBe("Fromage de chèvre");
    expect(resolve("artichauts")?.name).toBe("Artichaut");
    expect(resolve("thé vert")).toBeNull();
    expect(resolve("farine complète")).toBeNull();
    expect(resolve("céleri rave")?.name).toBe("Céleri rave");
    expect(resolve("coriandre fraîche")?.name).toBe("Coriandre");
    expect(resolve("citron")?.name).toBe("Citron Jaune");
    expect(resolve("poivre")?.name).toBe("Poivre Noir");
    expect(resolve("farine de châtaigne")?.name).toBe("Farine de châtaigne");
    expect(resolve("lait de coco")?.name).toBe("Lait de coco");
    expect(resolve("vin blanc")?.name).toBe("Vin Blanc");
    expect(resolve("vin jaune")?.name).toBe("Vin jaune");
    expect(resolve("datte")?.name).toBe("Datte");
    expect(resolve("framboise surgelée")?.name).toBe("Framboise");
    expect(resolve("fraise")?.name).toBe("Fraise");
    expect(resolve("figue")?.name).toBe("Figue");
    expect(resolve("vanille")?.name).toBe("Vanille");
    expect(resolve("sucre glace")?.name).toBe("Sucre glace");
    expect(resolve("confiture d'abricot")).toBeNull();
    expect(resolve("coulis de tomate")?.name).not.toBe("Coulis de framboise");
    expect(resolve("sirop d'agave")?.name).toBe("Sirop d'agave");
    expect(resolve("agar-agar")).toBeNull();
    expect(resolve("sel")?.name).toBe("Sel");
    expect(resolve("sel fin")?.name).toBe("Sel");
    expect(resolve("fleur de sel")?.name).toBe("Fleur de sel");
    expect(resolve("paleron de bœuf")?.name).toBe("Boeuf à braiser");
    expect(resolve("graines de cumin")?.name).toBe("Graines de cumin");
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
    expect(eligible("Gluten", "farine de châtaigne", "Farine de noisettes", "farine de riz", "farine de maïs", "Farine de pois chiches", "Pâtes sans gluten", "Sirop d'érable", "sucre semoule", "Pâte de pistache pure", "Pâte à tartiner pistache", "Pétales de rose comestibles")).toBe(true);
  });
  it.each(["farine", "farine de blé", "farine complète", "mélange farine de riz et farine de blé", "Spaghetti", "Pâtes bucatini", "Lasagne", "Biscuits à la cuillère", "Sauce soja", "Farine type 45", "Pâte feuilletée", "Pâtes fraîches", "semoule de blé"])("écarte « %s » sans gluten", (name) => {
    expect(eligible("Gluten", name)).toBe(false);
  });
  it("le biscuit à la cuillère contient de l'œuf : ni vegan, ni sans œuf", () => {
    expect(isRecipeVegan(recipe("Biscuits à la cuillère", "Fraise"), resolve)).toBe(false);
    expect(eligible("Œuf", "Biscuits à la cuillère")).toBe(false);
  });
  it("la pâte à tartiner contient du lait, la margarine non", () => {
    expect(isRecipeVegan(recipe("Pâte à tartiner pistache"), resolve)).toBe(false);
    expect(eligible("Lactose", "Pâte à tartiner pistache")).toBe(false);
    expect(isRecipeVegan(recipe("margarine"), resolve)).toBe(true);
    expect(eligible("Lactose", "margarine")).toBe(true);
  });
  it("le vin de Shaoxing contient du blé, pas le mirin", () => {
    expect(eligible("Gluten", "vin de Shaoxing")).toBe(false);
    expect(eligible("Gluten", "mirin")).toBe(true);
  });
  it("les laits et crèmes végétaux restent sans lactose, le labneh non", () => {
    expect(eligible("Lactose", "crème de coco", "Lait de coco", "lait d'amande", "beurre de cacahuète", "crème de marrons", "laitue")).toBe(true);
    expect(isRecipeVegan(recipe("crème de coco"), resolve)).toBe(true);
    expect(isRecipeVegan(recipe("labneh"), resolve)).toBe(false);
    expect(isEligible(recipe("labneh"), { allergens: ["Lactose"] }, {})).toBe(false);
    expect(eligible("Lactose", "lait de coco et crème liquide")).toBe(false);
  });
  it("la gélatine vient du porc ou du bœuf, la pectine d'un fruit", () => {
    for (const diet of ["vegan", "vegetarien", "pescatarien"]) expect(isEligible(recipe("feuilles de gélatine", "Fraise"), { diet }, { resolver: resolve }), diet).toBe(false);
    expect(isEligible(recipe("gélatine", "Fraise"), { diet: "omnivore" }, { resolver: resolve })).toBe(true);
    expect(isRecipeVegan(recipe("pectine NH", "coulis de framboise", "sirop de glucose"), resolve)).toBe(true);
  });
  it("la graisse d'oie n'est pas végétarienne, la châtaigne n'est pas un fruit à coque", () => {
    expect(isEligible(recipe("graisse d'oie"), { diet: "vegetarien" }, { resolver: resolve })).toBe(false);
    expect(eligible("Fruits à coque", "châtaigne")).toBe(true);
  });
  it("reconnaît « œuf » avec sa ligature même sans fiche", () => {
    expect(isEligible(recipe("Œufs"), { allergens: ["Œuf"] }, {})).toBe(false);
  });
});
