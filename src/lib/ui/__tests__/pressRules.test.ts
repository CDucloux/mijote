import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseCssRules } from "../hoverRules.js";
import { auditPressRules } from "../pressRules.js";

const kinds = (css: string) => auditPressRules(parseCssRules(css)).map(v => [v.kind, v.selector]);

describe("auditPressRules", () => {
  it("rétrécissement sans calque permanent : le texte saute à la fin de l'animation", () => {
    expect(kinds(".a:active { transform: scale(0.96) !important; }")).toEqual([["unstable-layer", ".a:active"]]);
    expect(kinds(".a:active { scale: .9; }")).toEqual([["unstable-layer", ".a:active"]]);
  });

  it("calque permanent, seul ou en liste → conforme", () => {
    expect(kinds(":where(.a, .b) { will-change: transform; }\n.a:active, .b:active { transform: scale(0.96); }")).toEqual([]);
  });

  it("calque posé seulement pendant l'appui, ou sous une condition de plus → refusé", () => {
    expect(kinds(".a:active { will-change: transform; transform: scale(0.96); }")).toEqual([["unstable-layer", ".a:active"]]);
    expect(kinds("@media (hover: none) { .a { will-change: transform; } }\n.a:active { transform: scale(0.96); }")).toEqual([["unstable-layer", ".a:active"]]);
    expect(kinds("@media (hover: none) { .a { will-change: transform; } .a:active { transform: scale(0.96); } }")).toEqual([]);
  });

  it("calque retiré ailleurs", () => {
    expect(kinds(".a { will-change: transform; }\n.a:active { transform: scale(0.96); }\n.a { will-change: auto; }")).toEqual([["layer-dropped", ".a:active"]]);
  });

  it("propriété de mise en page à l'appui : le texte bouge", () => {
    expect(kinds(".a:active { padding-left: 4px; }")).toEqual([["layout-shift", ".a:active"]]);
  });

  it("teinte à l'appui, icône d'un parent pressé, feuille vide → rien à signaler", () => {
    expect(kinds(".a:active { background: red; }\n.a:active svg { transform: scale(1.1); }")).toEqual([]);
    expect(kinds("")).toEqual([]);
  });
});

describe("feuilles de l'app", () => {
  // Lecture disque : Vitest vide le contenu des CSS importées.
  const dir = join(process.cwd(), "src/styles");
  const rules = readdirSync(dir).filter(file => file.endsWith(".css"))
    .flatMap(file => parseCssRules(readFileSync(join(dir, file), "utf8")).map(rule => ({ ...rule, file })));

  it("aucun texte ne saute quand on presse un bouton", () => {
    expect(rules.filter(rule => /:active/.test(rule.selector) && /scale/.test(rule.body)).length).toBeGreaterThan(10);
    expect(auditPressRules(rules).map(v => `${rules.find(rule => rule.line === v.line && rule.selector.includes(v.selector))?.file}:${v.line} ${v.kind} ${v.selector}`)).toEqual([]);
  });
});
