import { describe, it, expect } from "vitest";
import { shouldAnimateDismiss, DETAIL_DISMISS_MS } from "@/lib/ui/screenTransition.js";

const base = { isDesktop: false, onDetail: true, reducedMotion: false };

describe("shouldAnimateDismiss", () => {
  it("anime la sortie sur mobile, fiche affichée", () => {
    expect(shouldAnimateDismiss(base)).toBe(true);
  });

  it("n'anime pas en disposition desktop", () => {
    expect(shouldAnimateDismiss({ ...base, isDesktop: true })).toBe(false);
  });

  it("n'anime rien s'il n'y a pas de fiche affichée", () => {
    expect(shouldAnimateDismiss({ ...base, onDetail: false })).toBe(false);
  });

  it("respecte la réduction des animations (accessibilité)", () => {
    expect(shouldAnimateDismiss({ ...base, reducedMotion: true })).toBe(false);
  });

  it("expose une durée de sortie positive alignée sur le CSS", () => {
    expect(DETAIL_DISMISS_MS).toBeGreaterThan(0);
  });
});
