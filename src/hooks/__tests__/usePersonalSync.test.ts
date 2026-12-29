// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useState } from "react";
import { renderHook, act } from "@testing-library/react";
import type { User } from "firebase/auth";
import type { PersonalDataHandlers } from "@/lib/firebase/personalData.js";

const data = vi.hoisted(() => ({ handlers: null as unknown, writePreferencesChange: vi.fn(() => Promise.resolve()), writePersonalDbChange: vi.fn(() => Promise.resolve()) }));
vi.mock("@/lib/firebase/personalData.js", () => ({
  writePreferencesChange: data.writePreferencesChange,
  writePersonalDbChange: data.writePersonalDbChange,
  subscribePersonalData: (_uid: string, handlers: unknown) => { data.handlers = handlers; return () => {}; },
}));
vi.mock("@/lib/observability/observability.js", () => ({ reportError: vi.fn() }));

import { usePersonalSync } from "../usePersonalSync.js";
import { DEFAULT_PREFERENCES, type Preferences } from "@/constants/preferences.js";
import type { PersonalDB } from "@/lib/firebase/masterDb.js";

const user = { uid: "me" } as User;
const setSyncStatus = vi.fn();
const remote = () => data.handlers as PersonalDataHandlers;

/** Appareil complet : état React + synchro, démarrage piloté par `loaded`. */
function device(local: Preferences, loaded: { preferences?: Partial<Preferences> | null; userDB?: PersonalDB }) {
  const cloudLoaded = { current: false };
  const view = renderHook(() => {
    const [preferences, setPreferences] = useState(local);
    const [userDB, setUserDB] = useState<PersonalDB>({ ingredients: [], utensils: [] });
    const sync = usePersonalSync({ user, cloudLoaded, bootstrapped: true, preferences, setPreferences, userDB, setUserDB, setSyncStatus });
    return { ...sync, preferences, setPreferences, userDB, setUserDB };
  });
  act(() => view.result.current.applyLoaded("me", loaded));
  cloudLoaded.current = true;
  return view.result;
}

beforeEach(() => { vi.clearAllMocks(); });

describe("usePersonalSync", () => {
  it("appareil sur une vieille copie : seul le réglage touché part (non-régression)", () => {
    const app = device(DEFAULT_PREFERENCES, { preferences: { diet: "omnivore", allergens: [], cookLog: { "2026-01-01": ["r1"] } } });
    expect(data.writePreferencesChange).not.toHaveBeenCalled(); // le chargement ne réécrit rien
    act(() => app.current.setPreferences(p => ({ ...p, displayName: "Camille" })));
    expect(data.writePreferencesChange).toHaveBeenCalledExactlyOnceWith("me", { displayName: "Camille" });
  });

  it("changement d'un autre appareil : appliqué, sans être renvoyé", () => {
    const app = device(DEFAULT_PREFERENCES, { preferences: {}, userDB: { ingredients: [{ id: "i1", name: "Riz" }], utensils: [] } });
    act(() => {
      remote().onPreferences({ ...DEFAULT_PREFERENCES, allergens: ["Soja"] });
      remote().onPersonalDb({ ingredients: [{ id: "i1", name: "Riz" }, { id: "i2", name: "Yuzu" }], utensils: [] });
    });
    expect(app.current.preferences.allergens).toEqual(["Soja"]);
    expect(app.current.userDB.ingredients).toHaveLength(2);
    expect(data.writePreferencesChange).not.toHaveBeenCalled();
    expect(data.writePersonalDbChange).not.toHaveBeenCalled();
  });

  it("ajouts perso : seule la liste modifiée part", () => {
    const app = device(DEFAULT_PREFERENCES, { userDB: { ingredients: [{ id: "i1", name: "Riz" }], utensils: [{ id: "u1", name: "Wok" }] } });
    act(() => app.current.setUserDB(db => ({ ...db, ingredients: [] })));
    expect(data.writePersonalDbChange).toHaveBeenCalledExactlyOnceWith("me", { ingredients: [] });
  });

  it("pseudo saisi ici mais absent du serveur : gardé, et lui seul est envoyé", () => {
    const app = device({ ...DEFAULT_PREFERENCES, displayName: "Camille", diet: "vegan" }, { preferences: { diet: "omnivore" } });
    expect(app.current.preferences).toMatchObject({ displayName: "Camille", diet: "omnivore" });
    expect(data.writePreferencesChange).toHaveBeenCalledExactlyOnceWith("me", { displayName: "Camille" });
  });
});
