// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { readMasterCache, writeMasterCache } from "../masterCache.js";
import type { MasterDB } from "@/lib/firebase/masterDb.js";

const KEY = "rf_masterDB_cache";
const EMPTY: MasterDB = { ingredients: [], utensils: [], techniques: [], sources: [], categories: {} };
const FULL = { ...EMPTY, ingredients: [{ id: "i" }] } as MasterDB;

beforeEach(() => localStorage.clear());

describe("masterCache", () => {
  it("relit ce qui a été écrit", () => {
    writeMasterCache(FULL);
    expect(readMasterCache()).toEqual(FULL);
  });

  it("une base vide n'écrase pas une copie valide (non-régression)", () => {
    writeMasterCache(FULL);
    writeMasterCache(EMPTY);
    expect(readMasterCache()).toEqual(FULL);
  });

  it("ignore une copie absente, illisible ou vide", () => {
    expect(readMasterCache()).toBeNull();
    for (const raw of ["{oups", "null", JSON.stringify(EMPTY)]) {
      localStorage.setItem(KEY, raw);
      expect(readMasterCache()).toBeNull();
    }
  });

  it("complète une ancienne copie sans techniques ni sources", () => {
    localStorage.setItem(KEY, JSON.stringify({ ingredients: [{ id: "i" }] }));
    expect(readMasterCache()).toMatchObject({ utensils: [], techniques: [], sources: [] });
  });
});
