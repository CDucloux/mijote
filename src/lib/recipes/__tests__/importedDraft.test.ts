import { describe, expect, it } from "vitest";
import type { Recipe } from "@/lib/types.js";
import { finalizeImportedDraft } from "../importedDraft.js";

const DBS = {
  ingredientDB: [{ id: "db_oignon", name: "Oignon" }],
  utensilDB: [{ id: "db_four", name: "Four", appliance: "four" as const }, { id: "db_bol", name: "Bol" }],
};
const recipe = (over: Partial<Recipe> = {}): Recipe => ({
  name: "Gratin",
  ingredients: [{ id: "i0", name: "oignon", amount: 1, unit: "" }],
  utensils: [{ id: "u0", name: "Four", dbId: "" }, { id: "u1", name: "Sabre laser", dbId: "" }],
  steps: [{ id: "s0", text: "Enfourner.", ingredients: ["i0"], utensils: ["u0", "u1"], utensilParams: { u0: { temperature: 200, invente: 3 }, u1: { temperature: 5 } } }],
  ...over,
});

describe("finalizeImportedDraft", () => {
  it("relie aux bases et retire l'ustensile inconnu avec ses liens et réglages", () => {
    const draft = finalizeImportedDraft(recipe(), DBS);
    expect(draft.ingredients?.[0].dbId).toBe("db_oignon");
    expect(draft.utensils?.map(u => u.dbId)).toEqual(["db_four"]);
    expect(draft.steps?.[0].utensils).toEqual(["u0"]);
    expect(draft.steps?.[0].utensilParams).toEqual({ u0: { temperature: 200 } });
  });

  it("ne laisse ni réglages vides ni chef vide", () => {
    const draft = finalizeImportedDraft(recipe({ chef: "  ", steps: [{ id: "s0", text: "Servir.", utensilParams: { u0: { invente: 1 } } }] }), DBS);
    expect(draft.steps?.[0]).not.toHaveProperty("utensilParams");
    expect(draft).not.toHaveProperty("chef");
  });

  it("rend la recette d'origine quand elle est hors schéma, sans planter", () => {
    expect(finalizeImportedDraft(recipe({ name: "" }), DBS).name).toBe("");
    expect(finalizeImportedDraft({ name: "Vide" }, DBS)).toMatchObject({ name: "Vide", utensils: [], steps: [] });
  });
});
