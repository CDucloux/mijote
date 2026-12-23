import { describe, it, expect } from "vitest";
import { hasMasterData, masterSignatures, planMasterWrite } from "../masterSync.js";
import type { MasterDB } from "@/lib/firebase/masterDb.js";

const base = (over: Partial<MasterDB> = {}): MasterDB => ({
  ingredients: [{ id: "i1" }, { id: "i2" }], utensils: [{ id: "u1" }], techniques: [], sources: [], categories: {}, ...over,
} as MasterDB);
const empty = base({ ingredients: [], utensils: [] });

describe("hasMasterData", () => {
  it("reconnaît une base vide, absente ou partielle", () => {
    expect(hasMasterData(null)).toBe(false);
    expect(hasMasterData({})).toBe(false);
    expect(hasMasterData(empty)).toBe(false);
    expect(hasMasterData(base())).toBe(true);
  });
});

describe("planMasterWrite", () => {
  const known = masterSignatures(base());

  it("n'écrit que le document modifié", () => {
    const next = masterSignatures(base({ utensils: [{ id: "u1" }, { id: "u2" }] as MasterDB["utensils"] }));
    expect(planMasterWrite(known, next, true)).toEqual({ write: ["utensils"], refused: [] });
  });

  it("n'écrit rien sans changement", () => {
    expect(planMasterWrite(known, known, true)).toEqual({ write: [], refused: [] });
  });

  it("refuse tout tant que le serveur n'a pas livré la base (non-régression)", () => {
    const local = masterSignatures(empty);
    const next = masterSignatures({ ...empty, ingredients: [{ id: "new" }] as MasterDB["ingredients"] });
    expect(planMasterWrite(local, next, false)).toEqual({ write: [], refused: ["ingredients"] });
  });

  it("refuse de vider une liste entière, mais accepte la suppression du dernier élément", () => {
    expect(planMasterWrite(known, masterSignatures(empty), true)).toEqual({ write: ["utensils"], refused: ["ingredients"] });
  });
});
