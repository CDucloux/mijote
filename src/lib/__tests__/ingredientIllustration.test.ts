import { describe, it, expect } from "vitest";
import { INGREDIENT_ILLUSTRATIONS } from "@/constants/ingredientIllustrations.js";
import { parseIngredientsYaml } from "@/lib/household/dataYaml.js";
import { illustrationFor, illustrationSlug, isIllustration, withIllustration, withoutIllustration } from "@/lib/food/ingredientIllustration.js";

const DRAWINGS = import.meta.glob<string>("/public/ingredients/*.svg", { query: "?raw", import: "default", eager: true });
const BASE = import.meta.glob<string>("/data/ingredients.yaml", { query: "?raw", import: "default", eager: true })["/data/ingredients.yaml"];
const PHOTO = "https://img.test/tomate.png";

describe("illustrationSlug", () => {
  it("retire accents, ligatures, apostrophes et espaces doubles", () => {
    expect(illustrationSlug("Bleu d'Auvergne")).toBe("bleu-d-auvergne");
    expect(illustrationSlug("Bœuf haché")).toBe("boeuf-hache");
    expect(illustrationSlug(" Pavé de  Saumon ")).toBe("pave-de-saumon");
  });
});

describe("illustrationFor", () => {
  it("rend le chemin du dessin, rien pour un nom inconnu ou absent", () => {
    expect(illustrationFor("Tomate")).toBe("/ingredients/tomate.svg");
    expect(illustrationFor("Fruit du dragon")).toBeUndefined();
    expect(illustrationFor("")).toBeUndefined();
    expect(illustrationFor(undefined)).toBeUndefined();
  });

  it("chaque dessin listé a son fichier, et réciproquement", () => {
    const slugOfPath = (path: string) => path.replace(/^.*\/|\.svg$/g, "");
    expect(Object.keys(DRAWINGS).map(slugOfPath).sort()).toEqual([...INGREDIENT_ILLUSTRATIONS].sort());
    for (const [path, svg] of Object.entries(DRAWINGS)) {
      expect(svg.startsWith("<svg"), path).toBe(true);
      expect(/NaN|undefined/.test(svg), path).toBe(false);
    }
  });

  it("chaque découpe d'un dessin a son propre identifiant", () => {
    for (const [path, svg] of Object.entries(DRAWINGS)) {
      const ids = [...svg.matchAll(/ id="([^"]*)"/g)].map(match => match[1]);
      expect(new Set(ids).size, path).toBe(ids.length);
      expect(ids.every(id => id && svg.includes(`url(#${id})`)), path).toBe(true);
    }
  });

  it("reste assez léger pour être gardé hors ligne", () => {
    for (const [path, svg] of Object.entries(DRAWINGS)) expect(svg.length, path).toBeLessThan(50_000);
  });

  it("couvre toute la base exportée", () => {
    const { items } = parseIngredientsYaml(BASE);
    expect(items.length).toBeGreaterThan(300);
    expect(items.filter(item => !illustrationFor(item.name)).map(item => item.name)).toEqual([]);
  });
});

describe("withIllustration / withoutIllustration", () => {
  it("affiche le dessin et restitue la photo d'origine à l'écriture", () => {
    const item = { id: "a", name: "Tomate", image: PHOTO };
    const shown = withIllustration(item);
    expect(shown.image).toBe("/ingredients/tomate.svg");
    expect(withoutIllustration(shown)).toEqual(item);
  });

  it("garde la photo d'un ingrédient sans dessin", () => {
    const item = { id: "a", name: "Fruit du dragon", image: PHOTO };
    expect(withIllustration(item)).toBe(item);
    expect(withoutIllustration(item)).toEqual(item);
  });

  it("n'enregistre jamais un chemin de dessin, même sans photo d'origine", () => {
    expect(withoutIllustration(withIllustration({ id: "a", name: "Tomate" }))).toStrictEqual({ id: "a", name: "Tomate" });
    expect(withoutIllustration({ name: "Tomate", image: "/ingredients/tomate.svg" })).toStrictEqual({ name: "Tomate" });
  });

  it("conserve une nouvelle photo envoyée depuis la fiche illustrée", () => {
    const draft = { ...withIllustration({ id: "a", name: "Tomate", image: PHOTO }), image: "https://img.test/neuve.png" };
    expect(withoutIllustration(draft)).toEqual({ id: "a", name: "Tomate", image: "https://img.test/neuve.png" });
  });
});

describe("isIllustration", () => {
  it("ne confond pas dessin et photo", () => {
    expect(isIllustration("/ingredients/tomate.svg")).toBe(true);
    expect(isIllustration(PHOTO)).toBe(false);
    expect(isIllustration("")).toBe(false);
    expect(isIllustration(undefined)).toBe(false);
  });
});
