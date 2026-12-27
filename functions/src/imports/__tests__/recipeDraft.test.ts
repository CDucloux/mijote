import { describe, expect, it } from "vitest";
import { finalizeDraft, llmToIntermediate, renderExtractionPrompt, type LlmDraft } from "../recipeDraft.js";
import template from "../../../prompts/recipeExtract.md?raw";

const DRAFT: LlmDraft = {
  name: "Soupe", servings: 4,
  ingredients: [{ name: "oignon", amount: "2", unit: "", cut: { forme: "emince" } }, { name: "", amount: "1" }, { name: "sel", amount: "0,5", unit: "g" }],
  utensils: [{ name: "Casserole" }, { name: "Sabre laser" }],
  steps: [
    { text: "Émincer l'oignon.", ingredients: ["oignon"], image: "https://x.fr/geste.jpg" },
    { text: "Cuire.", image: "https://x.fr/invente.jpg", utensils: ["Casserole"], utensilParams: { Casserole: { feu: "doux", liste: [1] }, x: 3 } },
    { text: "" },
  ],
};

describe("renderExtractionPrompt", () => {
  it("remplit tous les emplacements du vrai prompt et change l'origine", () => {
    const prompt = renderExtractionPrompt(template, {
      knownUtensils: ["Fouet", "Moule $& rond"], origin: "depuis une photo",
      appliances: [{ name: "Four", fields: [{ key: "temperature", label: "T", kind: "number", unit: "°C" }] }],
    });
    expect(prompt).not.toMatch(/\{\{\w+\}\}/);
    expect(prompt).toContain("Liste : Fouet, Moule $& rond");
    expect(prompt).toContain("Four : temperature (nombre, °C)");
    expect(prompt).toContain("Tu extrais une recette depuis une photo.");
  });

  it("annonce des bases vides sans laisser de trou", () => {
    expect(renderExtractionPrompt("{{UTENSILS}} {{APPLIANCES}}", { knownUtensils: [], appliances: [] })).toBe("(aucun) (aucun)");
  });
});

describe("llmToIntermediate", () => {
  it("écarte les entrées vides, lit la virgule décimale et ne garde que des réglages scalaires", () => {
    const inter = llmToIntermediate(DRAFT, "https://x.fr");
    expect(inter.ingredients.map(i => [i.name, i.amount])).toEqual([["oignon", 2], ["sel", 0.5]]);
    expect(inter.steps).toHaveLength(2);
    expect(inter.steps[1].utensilParams).toEqual({ Casserole: { feu: "doux" } });
    expect(inter.source).toBe("https://x.fr");
  });

  it("tolère un brouillon vide", () => {
    expect(llmToIntermediate({}, "")).toMatchObject({ name: "", ingredients: [], utensils: [], steps: [] });
  });
});

describe("finalizeDraft", () => {
  const known = ["Casserole"];
  it("ne garde que les images de la page, jamais la photo du plat ni une image inventée", () => {
    const page = new Set(["https://x.fr/geste.jpg", "https://x.fr/plat.jpg"]);
    const recipe = finalizeDraft(llmToIntermediate(DRAFT, ""), known, { cover: "https://x.fr/plat.jpg", page });
    expect(recipe.image).toBe("https://x.fr/plat.jpg");
    expect(recipe.steps.map(s => s.image)).toEqual(["https://x.fr/geste.jpg", ""]);
    expect(finalizeDraft(llmToIntermediate(DRAFT, ""), known, { cover: "https://x.fr/geste.jpg", page }).steps[0].image).toBe("");
  });

  it("sans page (texte, PDF, photo), aucune image ; un ustensile hors base disparaît", () => {
    const recipe = finalizeDraft(llmToIntermediate(DRAFT, ""), known);
    expect([recipe.image, ...recipe.steps.map(s => s.image)]).toEqual(["", "", ""]);
    expect(recipe.utensils.map(u => u.name)).toEqual(["Casserole"]);
  });
});
