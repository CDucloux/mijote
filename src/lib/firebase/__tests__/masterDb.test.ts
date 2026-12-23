import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

interface Listener { name: string; next: (snap: unknown) => void; error: (e: unknown) => void; unsubscribe: ReturnType<typeof vi.fn> }
const fs = vi.hoisted(() => ({ listeners: [] as unknown[], setDoc: vi.fn((..._args: unknown[]) => Promise.resolve()) }));
const listeners = fs.listeners as Listener[];

vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => path[path.length - 1],
  setDoc: (...args: unknown[]) => fs.setDoc(...args),
  onSnapshot: (name: string, _options: unknown, next: Listener["next"], error: Listener["error"]) => {
    const unsubscribe = vi.fn();
    fs.listeners.push({ name, next, error, unsubscribe });
    return unsubscribe;
  },
}));
vi.mock("@/lib/firebase/firebase.js", () => ({ db: {} }));

import { subscribeMasterDB, writeMasterSlices, type MasterDB } from "../masterDb.js";

const NAMES = ["ingredients", "utensils", "techniques", "sources", "categories"];
const last = (name: string) => listeners.filter(l => l.name === name).at(-1)!;
const send = (name: string, data: unknown, { fromCache = false, hasPendingWrites = false } = {}) =>
  last(name).next({ exists: () => data !== undefined, data: () => data, metadata: { fromCache, hasPendingWrites } });

function open() {
  const onData = vi.fn<(master: MasterDB, fromServer: boolean) => void>();
  const onError = vi.fn();
  return { onData, onError, close: subscribeMasterDB({ onData, onError }) };
}

beforeEach(() => { listeners.length = 0; fs.setDoc.mockClear(); vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());

describe("subscribeMasterDB", () => {
  it("cache local sans la base : n'émet pas une base vide (non-régression)", () => {
    const { onData } = open();
    NAMES.forEach(name => send(name, undefined, { fromCache: true }));
    expect(onData).not.toHaveBeenCalled();
    NAMES.forEach(name => send(name, { items: [{ id: name }] }));
    expect(onData).toHaveBeenCalledTimes(1);
    expect(onData.mock.calls[0][0].ingredients).toEqual([{ id: "ingredients" }]);
    expect(onData.mock.calls[0][1]).toBe(true);
  });

  it("signale que la base vient du cache tant que le serveur n'a pas tout confirmé", () => {
    const { onData } = open();
    NAMES.forEach(name => send(name, { items: [] }, { fromCache: true }));
    expect(onData).toHaveBeenLastCalledWith(expect.anything(), false);
    NAMES.forEach(name => send(name, { items: [] }));
    expect(onData).toHaveBeenLastCalledWith(expect.anything(), true);
  });

  it("un document absent du serveur est bien vide", () => {
    const { onData } = open();
    NAMES.forEach(name => send(name, undefined));
    expect(onData).toHaveBeenCalledWith(expect.objectContaining({ ingredients: [], techniques: [] }), true);
  });

  it("rouvre un abonnement refusé, en espaçant les tentatives (non-régression)", () => {
    const { onData, onError } = open();
    last("ingredients").error(new Error("permission-denied"));
    expect(onError).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(2_000);
    expect(listeners.filter(l => l.name === "ingredients")).toHaveLength(2);
    last("ingredients").error(new Error("permission-denied"));
    vi.advanceTimersByTime(2_000);
    expect(listeners.filter(l => l.name === "ingredients")).toHaveLength(2);
    vi.advanceTimersByTime(3_000);
    expect(listeners.filter(l => l.name === "ingredients")).toHaveLength(3);
    NAMES.forEach(name => send(name, { items: [{ id: name }] }));
    expect(onData).toHaveBeenCalledTimes(1);
  });

  it("une écriture en attente n'est pas rejouée, ni perdue si un autre document émet", () => {
    const { onData } = open();
    NAMES.forEach(name => send(name, { items: [] }));
    onData.mockClear();
    send("ingredients", { items: [{ id: "new" }] }, { hasPendingWrites: true });
    expect(onData).not.toHaveBeenCalled();
    send("utensils", { items: [{ id: "u" }] });
    expect(onData.mock.calls[0][0].ingredients).toEqual([{ id: "new" }]);
  });

  it("le désabonnement ferme tout et annule les tentatives", () => {
    const { close } = open();
    last("sources").error(new Error("x"));
    close();
    vi.advanceTimersByTime(120_000);
    expect(listeners).toHaveLength(5);
    expect(last("ingredients").unsubscribe).toHaveBeenCalled();
  });
});

describe("writeMasterSlices", () => {
  it("n'écrit que les documents demandés", async () => {
    const master = { ingredients: [{ id: "i" }], utensils: [], techniques: [], sources: [], categories: { x: {} } } as unknown as MasterDB;
    await writeMasterSlices(master, ["ingredients", "categories"]);
    expect(fs.setDoc.mock.calls).toEqual([["ingredients", { items: [{ id: "i" }] }], ["categories", { map: { x: {} } }]]);
  });
});
