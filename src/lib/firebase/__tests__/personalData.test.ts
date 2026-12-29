import { describe, it, expect, vi, beforeEach } from "vitest";

type Next = (snap: unknown) => void;
const fs = vi.hoisted(() => ({ next: {} as Record<string, unknown>, setDoc: vi.fn((..._args: unknown[]) => Promise.resolve()) }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, path: string) => path,
  setDoc: (...args: unknown[]) => fs.setDoc(...args),
  arrayUnion: (...values: string[]) => ({ union: values }),
  arrayRemove: (...values: string[]) => ({ remove: values }),
  onSnapshot: (path: string, _options: unknown, next: Next) => { fs.next[path] = next; return () => { delete fs.next[path]; }; },
}));
vi.mock("@/lib/firebase/firebase.js", () => ({ db: {} }));

import { subscribePersonalData, writePersonalDbChange, writePreferencesChange } from "../personalData.js";

const deliver = (name: string, data: unknown, metadata = { fromCache: false, hasPendingWrites: false }) =>
  (fs.next[`users/me/meta/${name}`] as Next)({ exists: () => data !== undefined, data: () => data, metadata });

beforeEach(() => { fs.setDoc.mockClear(); });

describe("données personnelles", () => {
  it("écrit en fusion, sans les champs inchangés", async () => {
    await writePreferencesChange("me", {
      diet: "vegan", allergens: { kind: "remove", values: ["Soja"] },
      cookLog: { "2026-01-02": { kind: "add", values: ["r3"] }, "2026-01-03": { kind: "replace", values: ["r1", "r1"] } },
    });
    expect(fs.setDoc).toHaveBeenCalledWith("users/me/meta/preferences", {
      diet: "vegan", allergens: { remove: ["Soja"] }, cookLog: { "2026-01-02": { union: ["r3"] }, "2026-01-03": ["r1", "r1"] },
    }, { merge: true });
    await writePersonalDbChange("me", { utensils: [] });
    expect(fs.setDoc).toHaveBeenLastCalledWith("users/me/meta/userDB", { utensils: [] }, { merge: true });
  });

  it("livre les valeurs du serveur, tait les écritures en attente et l'absence du cache", () => {
    const onPreferences = vi.fn(), onPersonalDb = vi.fn();
    const close = subscribePersonalData("me", { onPreferences, onPersonalDb, onError: vi.fn() });
    deliver("preferences", undefined, { fromCache: true, hasPendingWrites: false });
    deliver("preferences", { diet: "vegan" }, { fromCache: true, hasPendingWrites: true });
    expect(onPreferences).not.toHaveBeenCalled();
    deliver("preferences", { diet: "vegan", allergens: "abîmé" });
    expect(onPreferences).toHaveBeenCalledWith(expect.objectContaining({ diet: "vegan", allergens: [] }));
    deliver("userDB", { ingredients: "abîmé" });
    expect(onPersonalDb).toHaveBeenCalledWith({ ingredients: [], utensils: [] });
    close();
    expect(fs.next).toEqual({});
  });
});
