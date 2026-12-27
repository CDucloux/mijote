// @vitest-environment jsdom
import { useState } from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { User } from "firebase/auth";

vi.mock("@/lib/firebase/masterDb.js", () => ({
  subscribeMasterDB: vi.fn(() => () => {}),
  writeMasterSlices: vi.fn(() => Promise.resolve()),
}));

import { subscribeMasterDB, writeMasterSlices, type MasterDB } from "@/lib/firebase/masterDb.js";
import { useMasterSync } from "../useMasterSync.js";

const EMPTY: MasterDB = { ingredients: [], utensils: [], techniques: [], sources: [], categories: {} };
const FULL = { ...EMPTY, ingredients: [{ id: "a" }, { id: "b" }] } as MasterDB;
const USER = { uid: "me" } as User;
const observer = () => vi.mocked(subscribeMasterDB).mock.calls.at(-1)![0];
const setSyncStatus = vi.fn();
const cloudLoaded = { current: true };

const mount = (initial: MasterDB) => renderHook(() => {
  const [masterDB, setMasterDB] = useState(initial);
  const status = useMasterSync({ user: USER, isAdmin: true, cloudLoaded, masterDB, setMasterDB, setSyncStatus });
  return { masterDB, setMasterDB, status };
});

beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());

describe("useMasterSync", () => {
  it("applique la base reçue sans la réécrire, et la garde en copie locale", () => {
    const { result } = mount(EMPTY);
    expect(result.current.status).toBe("loading");
    act(() => observer().onData(FULL, true));
    expect(result.current.masterDB).toEqual(FULL);
    expect(result.current.status).toBe("ready");
    expect(writeMasterSlices).not.toHaveBeenCalled();
    expect(localStorage.getItem("rf_masterDB_cache")).toContain('"a"');
  });

  it("lecture refusée : base injoignable et non vide, puis rétablie (non-régression)", () => {
    const { result } = mount(EMPTY);
    act(() => observer().onError(new Error("permission-denied")));
    expect(result.current.status).toBe("unavailable");
    act(() => observer().onData(FULL, true));
    expect(result.current.status).toBe("ready");
  });

  it("sans réponse, la base finit par être annoncée injoignable", () => {
    const { result } = mount(EMPTY);
    act(() => { vi.advanceTimersByTime(12_000); });
    expect(result.current.status).toBe("unavailable");
  });

  it("une base en copie locale reste utilisable malgré une lecture refusée", () => {
    const { result } = mount(FULL);
    act(() => observer().onError(new Error("permission-denied")));
    expect(result.current.status).toBe("ready");
    expect(result.current.masterDB).toEqual(FULL);
  });

  it("admin : aucune écriture depuis une base jamais confirmée (non-régression)", () => {
    const { result } = mount(EMPTY);
    act(() => result.current.setMasterDB(prev => ({ ...prev, techniques: [{ id: "t" }] as unknown as MasterDB["techniques"] })));
    expect(writeMasterSlices).not.toHaveBeenCalled();
    expect(setSyncStatus).toHaveBeenCalledWith("error");
  });

  it("admin : une base reçue puis dépassée n'est jamais réécrite (non-régression)", () => {
    const received: MasterDB[] = [];
    const setMasterDB = (next: unknown) => { received.push(next as MasterDB); };
    const { rerender } = renderHook(({ masterDB }) => useMasterSync({ user: USER, isAdmin: true, cloudLoaded, masterDB, setMasterDB, setSyncStatus }), { initialProps: { masterDB: EMPTY } });
    const older = { ...FULL, utensils: [{ id: "old" }] } as MasterDB;
    act(() => { observer().onData(older, false); observer().onData(FULL, true); });
    rerender({ masterDB: received[0] }); // l'effet passe avec l'ancienne base, après la nouvelle réception
    expect(writeMasterSlices).not.toHaveBeenCalled();
  });

  it("serveur vidé : la liste de l'appareil reste, puis repart avec la prochaine édition (non-régression)", () => {
    const { result } = mount(FULL);
    act(() => observer().onData(EMPTY, true));
    expect(result.current.masterDB.ingredients).toHaveLength(2);
    expect(writeMasterSlices).not.toHaveBeenCalled();
    act(() => result.current.setMasterDB(prev => ({ ...prev, techniques: [{ id: "t" }] as unknown as MasterDB["techniques"] })));
    expect(vi.mocked(writeMasterSlices).mock.calls[0][1]).toEqual(["ingredients", "techniques"]);
  });

  it("admin : seul le document modifié est écrit", () => {
    const { result } = mount(EMPTY);
    act(() => observer().onData(FULL, true));
    act(() => result.current.setMasterDB(prev => ({ ...prev, techniques: [{ id: "t" }] as unknown as MasterDB["techniques"] })));
    expect(writeMasterSlices).toHaveBeenCalledTimes(1);
    expect(vi.mocked(writeMasterSlices).mock.calls[0][1]).toEqual(["techniques"]);
  });
});
