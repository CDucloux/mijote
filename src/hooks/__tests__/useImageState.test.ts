// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useImageState } from "../useImageState.js";

describe("useImageState", () => {
  it("une image déjà affichée est prête dès le premier rendu d'un nouveau montage", () => {
    const first = renderHook(() => useImageState("oeuf.svg"));
    expect(first.result.current.loaded).toBe(false);
    act(() => first.result.current.onLoad());
    expect(first.result.current.loaded).toBe(true);

    const renders: boolean[] = [];
    renderHook(() => { const state = useImageState("oeuf.svg"); renders.push(state.loaded); return state; });
    expect(renders[0]).toBe(true);
  });

  it("une autre source repart en chargement", () => {
    const { result, rerender } = renderHook(({ src }) => useImageState(src), { initialProps: { src: "oeuf.svg" } });
    rerender({ src: "farine.svg" });
    expect(result.current.loaded).toBe(false);
  });
});
