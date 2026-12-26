// @vitest-environment jsdom
import { createElement, type ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CookProgress } from "@/lib/cookSession/cookProgress.js";
import { isCookingNow, readCookProgress, writeCookProgress } from "@/lib/cookSession/cookProgressStore.js";
import { startTimer } from "@/lib/planning/cookTimers.js";
import { useCookClock } from "../useCookClock.js";
import { useCookProgress } from "../useCookProgress.js";
import { useCookResume } from "../useCookResume.js";
import { useCookTimers } from "../useCookTimers.js";

const NOW = 1_700_000_000_000;
const MIN = 60_000;
const progress = (over: Partial<CookProgress> = {}): CookProgress => ({
  uid: "me", recipeId: "r1", mult: 1, page: "step:2", startedAt: NOW, timers: [], checkedIngredients: [],
  checkedUtensils: [], checkedCuts: [], spoonUnits: [], doneBases: [], openBase: null, ...over,
});
const tenMinutes = () => startTimer({ minutes: 10, label: "10 min", stepIdx: 2, stepLabel: "Étape 2" }, NOW);

beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); vi.setSystemTime(NOW); });
afterEach(() => { vi.useRealTimers(); });

describe("useCookProgress", () => {
  it("suit chaque changement, sans rien devoir au démontage", () => {
    const view = renderHook(({ page }) => useCookProgress("main", progress({ page }), true), { initialProps: { page: "step:2" } });
    view.rerender({ page: "step:3" });
    // App tuée ici : aucun nettoyage React n'est passé.
    expect(readCookProgress("main")).toMatchObject({ page: "step:3", left: false });
    expect(isCookingNow()).toBe(true);
  });

  it("une sortie voulue garde la progression sans la rouvrir d'office", () => {
    renderHook(() => useCookProgress("main", progress(), true)).unmount();
    expect(readCookProgress("main")).toMatchObject({ page: "step:2", left: true });
    expect(isCookingNow()).toBe(false);
  });

  it("une recette finie est oubliée, même après démontage", () => {
    const view = renderHook(({ active }) => useCookProgress("main", progress(), active), { initialProps: { active: true } });
    view.rerender({ active: false });
    view.unmount();
    expect(readCookProgress("main")).toBeNull();
  });
});

describe("minuteurs repris", () => {
  it("le restant tient compte du temps passé app fermée", () => {
    const { result } = renderHook(() => useCookTimers(undefined, undefined, [tenMinutes()]));
    expect(result.current.timers[0]).toMatchObject({ endAt: NOW + 10 * MIN, running: true });
  });

  it("un minuteur échu pendant l'absence sonne au retour, une fois ; un ancien terminé se tait", () => {
    vi.setSystemTime(NOW + 15 * MIN);
    const notify = vi.fn();
    const old = { ...tenMinutes(), id: "old", label: "vieux", running: false, endAt: null, done: true };
    const { result } = renderHook(() => useCookTimers(notify, undefined, [tenMinutes(), old]));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(result.current.timers.every(t => t.done)).toBe(true);
    expect(notify.mock.calls).toEqual([["Minuteur terminé, 10 min"]]);
  });
});

describe("useCookClock", () => {
  it("garde le vrai lancement quand la session à deux est repartie de zéro", () => {
    expect(renderHook(() => useCookClock({ resumedAt: NOW - 30 * MIN, sharedAt: NOW, running: true })).result.current).toEqual({ startedAt: NOW - 30 * MIN, elapsed: 1800 });
    expect(renderHook(() => useCookClock({ resumedAt: null, sharedAt: NOW - MIN, running: true })).result.current.elapsed).toBe(60);
  });
});

describe("useCookResume", () => {
  const launch = (path: string, uid = "me") => renderHook(({ recipes }) => { useCookResume(uid, recipes); return useLocation().pathname; }, {
    initialProps: { recipes: [] as { id: string }[] },
    wrapper: ({ children }: { children: ReactNode }) => createElement(MemoryRouter, { initialEntries: [path] }, children),
  });
  const RECIPES = [{ id: "r1" }];

  it("au démarrage à froid, rouvre le pas à pas dès que la recette est connue", () => {
    writeCookProgress("main", progress());
    const view = launch("/home");
    expect(view.result.current).toBe("/home");
    view.rerender({ recipes: RECIPES });
    expect(view.result.current).toBe("/recipes/r1/cookmode");
  });

  it("n'ouvre rien ailleurs qu'à l'accueil, pour un autre compte, ou une cuisson trop vieille", () => {
    writeCookProgress("main", progress());
    for (const view of [launch("/stock"), launch("/home", "autre")]) {
      view.rerender({ recipes: RECIPES });
      expect(view.result.current).not.toContain("cookmode");
    }
    vi.setSystemTime(NOW + 7 * 60 * MIN);
    const late = launch("/home");
    late.rerender({ recipes: RECIPES });
    expect(late.result.current).toBe("/home");
  });
});
