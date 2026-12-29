import { describe, it, expect } from "vitest";
import { buildCookPages, buildCookSections, cookPagePosition, cookProgressAt, sectionPosition, sectionSummary, segmentFills } from "@/lib/cookSession/cookPages.js";
import { ingredientView } from "@/lib/cookSession/misEnPlace.js";
import { cookPageLabel, pageKeyOf } from "@/lib/cookSession/together.js";
import { cookPageSpeech } from "@/lib/cookSession/voiceCommands.js";
import type { IngredientLine, Recipe, Step } from "@/lib/types.js";

const step = (group: string | undefined, ingredients: string[] = [], over: Partial<Step> = {}): Step =>
  ({ id: `s-${group}-${ingredients.join("")}`, text: "Mélanger.", group, ingredients, duration: 10, activeTime: 10, durationEstimated: false, ...over }) as Step;
const ing = (id: string, group?: string): IngredientLine => ({ id, name: id, amount: 10, unit: "g", group }) as IngredientLine;
const sectionsOf = (steps: Step[], ingredients: IngredientLine[] = []) => buildCookSections({ steps, ingredients } as Recipe);

/** Meringue, sirop, puis retour à la meringue. */
const nougat = () => sectionsOf(
  [step("Meringue", ["blanc"]), step("Sirop", ["miel"]), step("Meringue", []), step("Montage", ["blanc", "framboise"]), step("Montage")],
  [ing("blanc", "Meringue"), ing("miel", "Sirop"), ing("framboise")],
);

describe("buildCookSections", () => {
  it("n'annonce rien sans partie, ou avec une seule", () => {
    expect(buildCookSections({} as Recipe)).toEqual([]);
    expect(sectionsOf([])).toEqual([]);
    expect(sectionsOf([step(undefined), step(undefined)])).toEqual([]);
    expect(sectionsOf([step("Pâte"), step("Pâte")])).toEqual([]);
  });

  it("numérote les parties et reconnaît un retour", () => {
    expect(nougat().map(s => [s.name, s.number, s.total, s.resumed, s.start])).toEqual([
      ["Meringue", 1, 3, false, 0], ["Sirop", 2, 3, false, 1], ["Meringue", 1, 3, true, 2], ["Montage", 3, 3, false, 3],
    ]);
  });

  it("n'annonce chaque ingrédient qu'une fois", () => {
    expect(nougat().map(s => s.ingredients.map(i => i.name))).toEqual([["blanc"], ["miel"], [], ["framboise"]]);
  });

  it("rattache aux étapes un ingrédient dont la partie n'existe pas", () => {
    const [first, second] = sectionsOf([step("Pâte", ["a"]), step("Crème", ["a", "b"]), step("Crème")], [ing("a", "Autre"), ing("b"), ing("jamais")]);
    expect(first.ingredients.map(i => i.id)).toEqual(["a"]);
    expect(second.ingredients.map(i => i.id)).toEqual(["b"]);
  });

  it("rappelle la partie quittée et celles déjà faites", () => {
    expect(nougat().map(s => s.previous)).toEqual([null, "Meringue", "Sirop", "Meringue"]);
    expect(nougat()[3].finished).toEqual(["Meringue", "Sirop"]);
  });

  it("compte chaque passage hors partie comme nouveau", () => {
    const sections = sectionsOf([step(undefined), step("Pâte"), step(undefined), step("Crème"), step(undefined), step(undefined)]);
    expect(sections.map(s => s.name)).toEqual(["Pour commencer", "Pâte", "Ensuite", "Crème", "Pour finir"]);
    expect(sections.some(s => s.resumed)).toBe(false);
    expect(sections[1].previous).toBeNull();
  });

  it("n'annonce rien quand presque chaque étape est une partie", () => {
    const names = ["Soffritto", "Tostatura", "Sfumatura", "Cottura", "Mantecatura"];
    expect(sectionsOf(names.map(name => step(name)))).toEqual([]);
    expect(sectionsOf([...names, "Mantecatura"].map(name => step(name)))).toHaveLength(5);
  });

  it("ne prend pas un trempage sans temps de travail pour du travail", () => {
    const [soupe] = sectionsOf([step("Soupe", [], { duration: 720, activeTime: undefined }), step("Soupe"), step("Sauce")]);
    expect(soupe.time).toEqual({ total: 730, active: null, estimated: false });
    expect(sectionSummary(soupe)).toBe("2 étapes, 12 h 10 en tout");
  });

  it("sépare travail et attente, et se tait sans durée fiable", () => {
    const [mousse, pate] = sectionsOf([step("Mousse", [], { duration: 485, activeTime: 5 }), step("Pâte", [], { duration: undefined, activeTime: undefined, text: "Voilà." }), step("Pâte")]);
    expect(mousse.time).toEqual({ total: 485, active: 5, estimated: false });
    expect(pate.time).toBeNull();
  });
});

describe("pages", () => {
  const steps = [step("Pâte"), step("Pâte"), step("Crème")];
  const sections = sectionsOf(steps);
  const pages = buildCookPages(steps, sections, { overview: true, bases: false });

  it("intercale une annonce avant chaque partie, avec une clé propre", () => {
    expect(pages.map(pageKeyOf)).toEqual(["overview", "section:0", "step:0", "step:1", "section:2", "step:2"]);
    expect(new Set(pages.map(pageKeyOf)).size).toBe(pages.length);
  });

  it("garde les pages d'avant quand il n'y a pas de partie", () => {
    expect(buildCookPages([step(undefined)], [], { overview: true, bases: true }).map(pageKeyOf)).toEqual(["overview", "bases", "step:0"]);
    expect(buildCookPages(undefined, [], { overview: false, bases: false })).toEqual([]);
  });

  it("situe chaque page sans compter les annonces comme des étapes", () => {
    expect(pages.map(page => cookPagePosition(page, 3))).toEqual(["Mise en place", "Partie 1 / 2", "Étape 1 / 3", "Étape 2 / 3", "Partie 2 / 2", "Étape 3 / 3"]);
    expect(cookPageLabel(pages[4])).toBe("Crème");
  });

  it("remplit chaque morceau de la barre à la fin de sa partie", () => {
    const fillsAt = (index: number) => segmentFills([2, 1], cookProgressAt(pages, index, sections));
    expect(pages.map((_, i) => fillsAt(i))).toEqual([[0, 0], [0, 0], [50, 0], [100, 0], [100, 0], [100, 100]]);
  });

  it("garde l'avancement par page sans partie", () => {
    const plain = buildCookPages([step(undefined), step(undefined)], [], { overview: true, bases: false });
    expect(Math.round(cookProgressAt(plain, 0, []))).toBe(33);
    expect(segmentFills([1], 40)).toEqual([40]);
    expect(segmentFills([], 40)).toEqual([]);
  });
});

describe("textes d'une partie", () => {
  it("dit la position ou la reprise", () => {
    expect(sectionPosition({ number: 2, total: 4, resumed: false })).toBe("Partie 2 sur 4");
    expect(sectionPosition({ number: 2, total: 4, resumed: true })).toBe("On reprend");
  });

  it("résume les étapes et le temps", () => {
    expect(sectionSummary({ stepCount: 4, time: { total: 525, active: 40, estimated: true } })).toBe("4 étapes, environ 40 min de travail et 8 h 05 d'attente");
    expect(sectionSummary({ stepCount: 1, time: { total: 63, active: 60, estimated: false } })).toBe("1 étape, 1 h de travail");
    expect(sectionSummary({ stepCount: 1, time: { total: 3, active: 0, estimated: false } })).toBe("1 étape, 3 min d'attente");
    expect(sectionSummary({ stepCount: 2, time: null })).toBe("2 étapes");
  });

  it("se lit à voix haute", () => {
    expect(cookPageSpeech({ kind: "section", position: "Partie 2 sur 4", name: "La mousse", ingredients: ["gélatine", " ", "citron vert"] }))
      .toBe("Partie 2 sur 4 : La mousse. À sortir : gélatine et citron vert.");
    expect(cookPageSpeech({ kind: "section", position: "On reprend", name: "La meringue", ingredients: [] })).toBe("On reprend : La meringue.");
  });
});

describe("ingredientView", () => {
  const imageOf = () => "photo.svg";
  it("prend le nom et l'image de la préparation de base", () => {
    const line = { id: "x", name: "pâte", recipeId: "r1" } as IngredientLine;
    expect(ingredientView(line, new Map([["r1", { id: "r1", name: "Pâte sablée", image: "p.jpg" } as Recipe]]), imageOf)).toEqual({ isBase: true, name: "Pâte sablée", image: "p.jpg" });
    expect(ingredientView({ id: "x", recipeId: "perdue" } as IngredientLine, undefined, imageOf)).toEqual({ isBase: true, name: "Préparation introuvable", image: "" });
  });
  it("garde l'ingrédient de la base tel quel", () => {
    expect(ingredientView(ing("sel"), undefined, imageOf)).toEqual({ isBase: false, name: "sel", image: "photo.svg" });
  });
});
