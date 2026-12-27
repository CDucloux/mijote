import { describe, it, expect } from "vitest";
import { cookingStats, type DailyLog } from "@/lib/planning/cookingActivity.js";

const end = new Date("2026-07-15T12:00:00");

describe("cookingStats", () => {
  it("compte plats, jours actifs, 7 derniers jours et série en cours", () => {
    const log = { "2026-07-15": ["a", "b"], "2026-07-14": ["a"], "2026-07-13": ["a"], "2026-07-11": ["a"], "2026-07-01": ["a"] };
    expect(cookingStats(log, { end })).toEqual({ total: 6, activeDays: 5, thisWeek: 5, streak: 3 });
  });
  it("ignore ce qui sort de la fenêtre, les jours vides et les valeurs malformées", () => {
    const log = { "2026-07-15": [], "2026-07-14": null, "2026-01-01": ["a"], "2026-07-16": ["a"] } as unknown as DailyLog;
    expect(cookingStats(log, { weeks: 4, end })).toEqual({ total: 0, activeDays: 0, thisWeek: 0, streak: 0 });
  });
  it("journal vide", () => {
    expect(cookingStats({}, { end }).total).toBe(0);
  });
});
