import { describe, it, expect } from "vitest";
import { pullIndicatorFrame, PULL_ARC_CIRCUMFERENCE } from "@/lib/ui/pullIndicator.js";

describe("pullIndicatorFrame", () => {
  it("ne trace rien au repos", () => {
    const frame = pullIndicatorFrame(0);
    expect(frame.arc).toBe(0);
    expect(frame.dash).toBe(0);
    expect(frame.armed).toBe(false);
  });

  it("trace l'arc à mesure du geste, sans jamais reculer", () => {
    const arcs = [0.1, 0.3, 0.5, 0.7, 0.9, 1].map(p => pullIndicatorFrame(p).arc);
    arcs.slice(1).forEach((arc, i) => expect(arc).toBeGreaterThan(arcs[i]));
  });

  it("ferme entièrement l'anneau au seuil, et pas avant", () => {
    const frame = pullIndicatorFrame(1);
    expect(frame.armed).toBe(true);
    expect(frame.arc).toBe(1);
    expect(frame.dash).toBeCloseTo(PULL_ARC_CIRCUMFERENCE);
    const before = pullIndicatorFrame(0.8);
    expect(before.armed).toBe(false);
    expect(before.arc).toBeCloseTo(0.8);
  });

  it("borne les entrées hors plage ou invalides", () => {
    expect(pullIndicatorFrame(3)).toEqual(pullIndicatorFrame(1));
    expect(pullIndicatorFrame(-1)).toEqual(pullIndicatorFrame(0));
    expect(pullIndicatorFrame(Number.NaN)).toEqual(pullIndicatorFrame(0));
  });
});
