// @vitest-environment jsdom
import { createElement, StrictMode, type ReactElement } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TabStage } from "@/components/layout/TabStage.jsx";
import { PageStage } from "@/components/ui/PageStage.jsx";
import { playLeavingPage, stepTurnDirection, tabSlideDirection } from "@/lib/ui/pageTransition.js";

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

describe("stepTurnDirection", () => {
  it("tourne vers la suite, revient en arrière, reste immobile sinon", () => {
    expect(stepTurnDirection(0, 1)).toBe("forward");
    expect(stepTurnDirection(4, 1)).toBe("backward");
    expect(stepTurnDirection(null, 3)).toBeNull();
    expect(stepTurnDirection(2, 2)).toBeNull();
  });
});

describe("playLeavingPage", () => {
  afterEach(() => { vi.useRealTimers(); });

  it("remplace la sortie en cours et se retire même sans animationend", () => {
    vi.useFakeTimers();
    const stage = document.createElement("div");
    playLeavingPage(stage, { node: document.createElement("p"), scrolls: [] }, "forward", "tab");
    playLeavingPage(stage, { node: document.createElement("section"), scrolls: [] }, "backward", "tab");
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

describe("PageStage entre deux étapes", () => {
  afterEach(cleanup);
  const step = (index: number): ReactElement =>
    createElement(PageStage<number>, { pageKey: index, transition: "step", directionOf: stepTurnDirection, children: createElement("div", { "data-testid": "page" }, `Étape ${index}`) });

  it("tourne la page quittée, défilée là où on la lisait, et ouvre la suivante en haut", () => {
    const view = render(step(1));
    expect(view.container.querySelector("[class*=step-]")).toBeNull();
    view.getByTestId("page").scrollTop = 90;
    view.rerender(step(2));

    const ghost = view.container.querySelector<HTMLElement>(".step-ghost--forward");
    expect(ghost?.textContent).toBe("Étape 1");
    expect(ghost?.firstElementChild?.scrollTop).toBe(90);
    const page = view.container.querySelector(".step-page--forward");
    expect(page?.textContent).toBe("Étape 2");
    expect(page?.firstElementChild?.scrollTop).toBe(0);
    if (ghost) fireEvent.animationEnd(ghost);
    expect(view.container.querySelector(".step-ghost")).toBeNull();

    view.rerender(step(1));
    expect(view.container.querySelector(".step-ghost--backward")?.textContent).toBe("Étape 2");
    expect(view.container.querySelector(".step-page--backward")?.textContent).toBe("Étape 1");
  });
});
