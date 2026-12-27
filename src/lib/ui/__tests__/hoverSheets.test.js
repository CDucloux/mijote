import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { auditHoverRules, parseCssRules, selectorMembers } from "../hoverRules.js";
import { auditPressRules } from "../pressRules.js";

// Lecture disque (et non `import.meta.glob` + `?raw`) : Vitest vide le contenu des
// CSS par défaut, ce qui ferait passer ces contrôles à vide.
const dir = join(process.cwd(), "src/styles");
const sheets = readdirSync(dir).filter((f) => f.endsWith(".css")).map((f) => [f, readFileSync(join(dir, f), "utf8")]);

describe("feuilles de l'app", () => {
  it("les feuilles sont lues et non vides", () => {
    const registry = sheets.find(([name]) => name === "interactions.css");
    expect(registry?.[1].length).toBeGreaterThan(0);
  });

  it.each(sheets)("%s respecte le contrat de survol", (file, css) => {
    const violations = auditHoverRules(css)
      .map((v) => `${file}:${v.line} ${v.kind} ${v.selector}${v.detail ? ` (${v.detail})` : ""}`);
    expect(violations).toEqual([]);
  });

  it("registre : tout membre d'une teinte ou du liseré est inscrit au voile", () => {
    const registry = sheets.find(([name]) => name === "interactions.css")?.[1] ?? "";
    const rules = parseCssRules(registry).filter((r) => r.selector.startsWith(":where("));
    const veil = rules.find((r) => r.body.includes("--veil-on: 0") && r.body.includes("isolation"));
    const enrolled = new Set([...selectorMembers(veil?.selector ?? ""), ".hover-ring", ".hover-text"]);
    // Un membre peut raffiner un inscrit par un état ou une variante :
    // `.filter-chip[data-on]`, `.btn-ghost.btn-ghost-plain`.
    const isEnrolled = (m) => [...enrolled].some((e) => m === e || (m.startsWith(e) && /^[[:.]/.test(m.slice(e.length))));
    const strays = rules.filter((r) => r !== veil)
      .flatMap((r) => selectorMembers(r.selector)).filter((m) => !isEnrolled(m));
    expect(veil).toBeDefined();
    expect(strays).toEqual([]);
  });

  // Sans nom de keyframe, la minification du build réduit `animation: 0.3s ease` à
  // `none` : la durée est perdue et l'animation ne joue qu'en développement (glissement
  // d'onglets muet en prod depuis la v4.91.0). Écrire alors les propriétés détaillées.
  it("tout raccourci `animation` nomme sa keyframe", () => {
    const css = sheets.map(([, text]) => text).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
    const bootPage = readFileSync(join(process.cwd(), "index.html"), "utf8");
    const keyframes = new Set([...(css + bootPage).matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
    const nameless = [...css.matchAll(/[\s;{]animation:\s*([^;}]+)/g)].map((m) => m[1].trim())
      .filter((value) => !/^(none|inherit|unset|initial)\b/.test(value) && !value.includes("var("))
      .filter((value) => !value.split(/[\s,()]+/).some((word) => keyframes.has(word)));
    expect(keyframes.size).toBeGreaterThan(10);
    expect(nameless).toEqual([]);
  });

  // Un bouton qui rétrécit sans calque permanent voit son texte sauter en fin d'animation.
  it("aucun texte ne saute quand on presse un bouton", () => {
    const rules = sheets.flatMap(([, css]) => parseCssRules(css));
    expect(rules.filter((r) => /:active/.test(r.selector) && /scale/.test(r.body)).length).toBeGreaterThan(10);
    expect(auditPressRules(rules).map((v) => `${v.line} ${v.kind} ${v.selector}`)).toEqual([]);
  });

  // Masquée en animations réduites, l'onde laissait le rétrécissement comme seul retour,
  // et son encre restait dans le DOM faute d'`animationend`.
  it("l'onde tactile reste visible et animée quand les animations sont réduites", () => {
    const inks = sheets.flatMap(([, css]) => parseCssRules(css)).filter((r) => selectorMembers(r.selector).includes(".ripple-ink"));
    const reduced = inks.filter((r) => r.atRules.some((at) => at.includes("prefers-reduced-motion")));
    expect(reduced).toHaveLength(1);
    expect(reduced[0].body).toContain("animation: rippleFade");
    expect(inks.filter((r) => /display:\s*none|animation:\s*none/.test(r.body))).toEqual([]);
  });
});
