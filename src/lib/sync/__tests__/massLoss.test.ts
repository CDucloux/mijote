import { describe, it, expect } from "vitest";
import { isMassLoss } from "../massLoss.js";

describe("isMassLoss", () => {
  it("permet ajouts et retraits un par un, jusqu'au dernier", () => {
    for (let size = 12; size > 0; size--) expect(isMassLoss(size, size - 1)).toBe(false);
    expect(isMassLoss(0, 0)).toBe(false);
    expect(isMassLoss(3, 40)).toBe(false);
  });
  it("refuse une liste vidée ou amputée de plus de la moitié", () => {
    expect(isMassLoss(2, 0)).toBe(true);
    expect(isMassLoss(69, 1)).toBe(true);
    expect(isMassLoss(10, 5)).toBe(false);
  });
});
