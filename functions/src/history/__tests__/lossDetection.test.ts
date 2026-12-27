import { describe, it, expect } from "vitest";
import { detectLoss } from "../lossDetection.js";

const list = (...ids: string[]) => ({ items: ids.map(id => ({ id })) });

describe("detectLoss", () => {
  it("création, ajout et réordonnancement : rien", () => {
    expect(detectLoss("collections", undefined, list("a"))).toEqual([]);
    expect(detectLoss("collections", list("a", "b"), list("b", "c", "a"))).toEqual([]);
  });
  it("liste vidée, champ absent ou document supprimé : tout est perdu", () => {
    expect(detectLoss("utensils", list("a", "b"), list())).toEqual(["a", "b"]);
    expect(detectLoss("utensils", list("a", "b"), {})).toEqual(["a", "b"]);
    expect(detectLoss("utensils", list("a", "b"), undefined)).toEqual(["a", "b"]);
  });
  it("voit une perte masquée par une taille identique", () => {
    expect(detectLoss("collections", list("a", "b"), list("a", "z"))).toEqual(["b"]);
  });
  it("stock : un article retiré est ordinaire, plusieurs non", () => {
    expect(detectLoss("stock", { items: ["sel", "riz"], low: [] }, { items: ["sel"], low: [] })).toEqual([]);
    expect(detectLoss("stock", { items: ["sel", "riz"], low: [] }, { items: [], low: [] })).toEqual(["sel", "riz"]);
  });
  it("planning : compte les jours remplis", () => {
    const before = { data: { "2026-12-01": [{ recipeId: "r" }], "2026-12-02": [{ recipeId: "r" }], "2026-12-03": [] } };
    expect(detectLoss("mealPlan", before, { data: {} })).toEqual(["2026-12-01", "2026-12-02"]);
  });
  it("pointeur de foyer : changement ou suppression, pas la fin de la fusion", () => {
    expect(detectLoss("household", { id: "h1", migrated: false }, { id: "h1", migrated: true })).toEqual([]);
    expect(detectLoss("household", { id: "h1" }, { id: "h2" })).toEqual(["h1"]);
    expect(detectLoss("household", { id: "h1" }, undefined)).toEqual(["h1"]);
  });
  it("contenu malformé : ne lève pas", () => {
    expect(detectLoss("collections", { items: "x", data: 3 }, { items: null })).toEqual([]);
    expect(detectLoss("preferences", { diet: "omnivore" }, {})).toEqual([]);
  });
});
