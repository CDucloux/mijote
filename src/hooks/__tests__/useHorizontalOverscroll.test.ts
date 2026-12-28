// @vitest-environment jsdom
import { createElement } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { OverscrollRow } from "@/components/ui/OverscrollRow.jsx";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

/** Rangée de 600 px dans une vue de 300 px, avec ou sans animations réduites. */
function renderRow({ reduce = false, stretch = true } = {}) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") && reduce, media: query, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("innerWidth", 390);
  const { container } = render(createElement(OverscrollRow, { stretch }, "Ingrédients"));
  const outer = container.firstElementChild as HTMLElement, row = outer.firstElementChild as HTMLElement;
  Object.defineProperties(outer, { scrollWidth: { value: 600 }, clientWidth: { value: 300 } });
  Object.defineProperty(row, "scrollWidth", { value: 600 });
  return { outer, row };
}
const touch = (x: number) => ({ touches: [{ clientX: x, clientY: 0 }] });

describe("rangée élastique", () => {
  it.each([true, false])("garde son calque avant, pendant et après le geste : rien ne saute au relâcher (stretch %s)", (stretch) => {
    const { outer, row } = renderRow({ stretch });
    expect(row.style.willChange).toBe("transform");
    fireEvent.touchStart(outer, touch(0));
    fireEvent.touchMove(outer, touch(80));
    expect(row.style.transform).toMatch(stretch ? /^scaleX\(1\.0[1-5]/ : /^translateX\(/);
    fireEvent.touchEnd(outer);
    fireEvent.transitionEnd(row);
    expect(row.style.transform).toBe(stretch ? "scaleX(1)" : "");
    expect(row.style.willChange).toBe("transform");
  });

  it("animations réduites : ni étirement ni calque", () => {
    const { outer, row } = renderRow({ reduce: true });
    fireEvent.touchStart(outer, touch(0));
    fireEvent.touchMove(outer, touch(80));
    expect(row.style.transform).toBe("");
    expect(row.style.willChange).toBe("");
  });
});
