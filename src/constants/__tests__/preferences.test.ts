import { describe, it, expect } from "vitest";
import { normalizePreferences } from "../preferences.js";

describe("normalizePreferences", () => {
  it("oublie les réglages retirés, garde le reste", () => {
    const prefs = normalizePreferences({ diet: "vegan", allergens: ["Soja", 3], excludedCategories: ["meat"], dislikes: ["Coriandre"], cookLog: { "2026-07-15": ["r1"] } });
    expect(prefs).toEqual({ displayName: "", diet: "vegan", allergens: ["Soja"], cookLog: { "2026-07-15": ["r1"] }, giftImportUsed: false });
  });
  it("donnée absente ou malformée : valeurs par défaut", () => {
    expect(normalizePreferences(null).diet).toBe("omnivore");
  });
});
