import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { keepSubscribed } from "../keepSubscribed.js";

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

function setup() {
  const unsubscribe = vi.fn();
  const open = vi.fn<(alive: () => void, failed: (error: unknown) => void) => () => void>(() => unsubscribe);
  const onError = vi.fn();
  const close = keepSubscribed(open, onError);
  return { open, onError, close, unsubscribe, last: () => open.mock.calls.at(-1)! };
}

describe("keepSubscribed", () => {
  it("rouvre après une erreur, en espaçant, et repart de zéro après une livraison", () => {
    const { open, onError, last } = setup();
    last()[1](new Error("refus"));
    expect(onError).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(2_000);
    expect(open).toHaveBeenCalledTimes(2);
    last()[1](new Error("refus"));
    vi.advanceTimersByTime(2_000);
    expect(open).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(3_000);
    expect(open).toHaveBeenCalledTimes(3);
    last()[0]();
    last()[1](new Error("refus"));
    vi.advanceTimersByTime(2_000);
    expect(open).toHaveBeenCalledTimes(4);
  });

  it("fermé : se désabonne et ne relance plus rien", () => {
    const { open, close, unsubscribe, last } = setup();
    last()[1](new Error("refus"));
    close();
    vi.advanceTimersByTime(120_000);
    expect(open).toHaveBeenCalledTimes(1);
    expect(unsubscribe).toHaveBeenCalled();
  });
});
