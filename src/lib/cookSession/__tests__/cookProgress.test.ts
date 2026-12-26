import { describe, expect, it } from "vitest";
import { startTimer } from "@/lib/planning/cookTimers.js";
import { isCookProgressLive, parseCookProgress, RESUME_WINDOW_MS, servingsForMult, type StoredCookProgress } from "../cookProgress.js";

const NOW = 1_700_000_000_000;
const progress = (over: Partial<StoredCookProgress> = {}): StoredCookProgress => ({
  uid: "me", recipeId: "r1", mult: 1.5, page: "step:3", startedAt: NOW - 1000,
  timers: [startTimer({ minutes: 10, label: "10 min", stepIdx: 4, stepLabel: "Étape 4" }, NOW)],
  checkedIngredients: ["a"], checkedUtensils: ["u"], checkedCuts: ["c"], spoonUnits: [["a", "cs"]], doneBases: ["b"],
  openBase: { recipeId: "b2", mult: 2 }, savedAt: NOW, left: false, ...over,
});

describe("parseCookProgress", () => {
  it("relit à l'identique ce qui a été enregistré", () => {
    const saved = progress();
    expect(parseCookProgress(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it.each([null, "x", [], {}, { uid: "me", recipeId: "", savedAt: NOW }, { uid: "me", recipeId: "r1" }])("refuse %j", raw => {
    expect(parseCookProgress(raw)).toBeNull();
  });

  it("garde l'étape quand un champ secondaire est abîmé", () => {
    const good = progress().timers[0];
    const parsed = parseCookProgress({
      ...progress(), mult: 0, checkedCuts: "?", spoonUnits: [["a"], 3], openBase: { recipeId: "b" },
      timers: [null, { id: "x" }, { ...good, id: "sans-echeance", endAt: null }, good],
    });
    expect(parsed).toMatchObject({ page: "step:3", mult: 1, checkedCuts: [], spoonUnits: [], openBase: null });
    expect(parsed?.timers).toEqual([good]);
  });
});

describe("isCookProgressLive", () => {
  it("expire après le délai, compté depuis l'échéance d'un long minuteur", () => {
    expect(isCookProgressLive(progress({ timers: [] }), NOW + RESUME_WINDOW_MS - 1)).toBe(true);
    expect(isCookProgressLive(progress({ timers: [] }), NOW + RESUME_WINDOW_MS)).toBe(false);
    const braise = startTimer({ minutes: 480, label: "8 h", stepIdx: 0, stepLabel: "" }, NOW);
    expect(isCookProgressLive(progress({ timers: [braise] }), NOW + RESUME_WINDOW_MS)).toBe(true);
  });
});

describe("servingsForMult", () => {
  it("retrouve les portions, sinon porte le facteur exact", () => {
    expect(servingsForMult(4, 1.5)).toEqual({ servings: 6, panFactor: 1 });
    expect(servingsForMult(3, 7 / 3)).toEqual({ servings: 7, panFactor: 1 });
    expect(servingsForMult(4, 1.3)).toEqual({ servings: 4, panFactor: 1.3 });
    expect(servingsForMult(4, 10)).toEqual({ servings: 4, panFactor: 10 });
  });
});
