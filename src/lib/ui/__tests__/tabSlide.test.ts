// @vitest-environment jsdom
import { createElement, StrictMode, type ReactElement } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TabStage } from "@/components/layout/TabStage.jsx";
import { slideOut, tabSlideDirection } from "@/lib/ui/tabSlide.js";

const ORDER = ["home", "recipes", "stock"];

describe("tabSlideDirection", () => {
  it("suit l'ordre de la barre", () => {
    expect(tabSlideDirection(ORDER, "home", "stock")).toBe("forward");
    expect(tabSlideDirection(ORDER, "stock", "recipes")).toBe("backward");
  });

  it("ne glisse pas sans position relative", () => {
    expect(tabSlideDirection(ORDER, null, "home")).toBeNull();
    expect(tabSlideDirection(ORDER, "home", "home")).toBeNull();
    expect(tabSlideDirection(ORDER, "profile", "home")).toBeNull();
    expect(tabSlideDirection(ORDER, "home", "profile")).toBeNull();
  });
});

describe("slideOut", () => {
  afterEach(() => { vi.useRealTimers(); });

  it("remplace la sortie en cours et se retire même sans animationend", () => {
    vi.useFakeTimers();
    const stage = document.createElement("div");
    slideOut(stage, { node: document.createElement("p"), scrolls: [] }, "forward");
    slideOut(stage, { node: document.createElement("section"), scrolls: [] }, "backward");
    expect(Array.from(stage.children, child => child.tagName)).toEqual(["SECTION"]);
    vi.runAllTimers();
    expect(stage.children).toHaveLength(0);
  });
});

describe("TabStage", () => {
  afterEach(cleanup);
  const stage = (tab: string, slide = true): ReactElement =>
    createElement(TabStage, { tab, slide, children: createElement("div", { "data-testid": tab }, tab) });

  it.each([["prod", false], ["StrictMode", true]])("fait sortir la page quittée avec son défilement, puis la retire (%s)", (_label, strict) => {
    const view = render(stage("home"), strict ? { wrapper: StrictMode } : {});
    view.getByTestId("home").scrollTop = 120;
    view.rerender(stage("stock"));

    const ghost = view.container.querySelector<HTMLElement>(".tab-ghost--forward");
    expect(ghost?.textContent).toBe("home");
    expect(ghost?.getAttribute("aria-hidden")).toBe("true");
    expect(view.getByTestId("home").scrollTop).toBe(120);
    expect(view.container.querySelector(".tab-page--forward")?.textContent).toBe("stock");

    // Une animation interne à la page ne met pas fin à la sortie.
    fireEvent.animationEnd(view.getByTestId("home"));
    expect(view.container.querySelector(".tab-ghost")).not.toBeNull();
    if (ghost) fireEvent.animationEnd(ghost);
    expect(view.container.querySelector(".tab-ghost")).toBeNull();

    view.rerender(stage("recipes"));
    expect(view.container.querySelector(".tab-ghost--backward")?.textContent).toBe("stock");
  });

  it("garde l'entrée en fondu sur grand écran et hors de la barre", () => {
    const view = render(stage("home", false));
    view.rerender(stage("stock", false));
    expect(view.container.querySelector(".tab-ghost")).toBeNull();
    view.rerender(stage("profile"));
    expect(view.container.querySelector(".tab-ghost")).toBeNull();
    expect(view.container.querySelector(".page-enter")?.textContent).toBe("profile");
  });
});
