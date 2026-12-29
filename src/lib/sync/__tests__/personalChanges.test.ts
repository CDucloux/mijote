import { describe, it, expect } from "vitest";
import { listChange, personalDbChange, preferencesChange } from "../personalChanges.js";
import { DEFAULT_PREFERENCES } from "@/constants/preferences.js";

describe("listChange", () => {
  it("distingue ajout, retrait et liste inchangée", () => {
    expect(listChange(["a"], ["a"])).toBeNull();
    expect(listChange([], [])).toBeNull();
    expect(listChange(["a"], ["a", "b"])).toEqual({ kind: "add", values: ["b"] });
    expect(listChange(["a", "b"], ["b"])).toEqual({ kind: "remove", values: ["a"] });
  });

  it("remplace la liste quand un ajout fusionné perdrait un doublon ou mélangerait deux gestes", () => {
    expect(listChange(["a"], ["a", "a"])).toEqual({ kind: "replace", values: ["a", "a"] });
    expect(listChange([], ["a", "a"])).toEqual({ kind: "replace", values: ["a", "a"] });
    expect(listChange(["a"], ["b"])).toEqual({ kind: "replace", values: ["b"] });
  });
});

describe("preferencesChange", () => {
  it("ne retient que les champs modifiés", () => {
    expect(preferencesChange(DEFAULT_PREFERENCES, { ...DEFAULT_PREFERENCES })).toBeNull();
    expect(preferencesChange(DEFAULT_PREFERENCES, { ...DEFAULT_PREFERENCES, diet: "vegan", allergens: ["Soja"] }))
      .toEqual({ diet: "vegan", allergens: { kind: "add", values: ["Soja"] } });
  });

  it("journal de cuisine : seul le jour modifié part, jamais les jours absents", () => {
    const before = { ...DEFAULT_PREFERENCES, cookLog: { "2026-01-01": ["r1"], "2026-01-02": ["r2"] } };
    const after = { ...before, cookLog: { "2026-01-02": ["r2", "r3"] } };
    expect(preferencesChange(before, after)).toEqual({ cookLog: { "2026-01-02": { kind: "add", values: ["r3"] } } });
  });
});

describe("personalDbChange", () => {
  it("ne retient que la liste modifiée", () => {
    const before = { ingredients: [{ id: "i1", name: "Riz" }], utensils: [{ id: "u1", name: "Wok" }] };
    expect(personalDbChange(before, { ...before })).toBeNull();
    expect(personalDbChange(before, { ...before, ingredients: [] })).toEqual({ ingredients: [] });
  });
});
