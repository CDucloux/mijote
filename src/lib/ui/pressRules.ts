/**
 * Garde-fou du retour d'appui (cf. « Appui sans saut » dans `src/styles/interactions.css`).
 *
 * Un élément qui rétrécit sous le doigt est dessiné sur un calque à part, où son texte
 * se cale sur la grille de pixels. Si ce calque n'existe que pendant l'animation, le
 * texte bouge d'une fraction de pixel à l'appui puis revient d'un coup à la fin. Le
 * contrat : le calque est permanent (`will-change: transform` au repos).
 *
 * @module ui/pressRules
 */
import { selectorMembers, type CssRule } from "@/lib/ui/hoverRules.js";

/** Nature d'un écart : calque absent, calque retiré par une autre règle, texte remis en page. */
export type PressViolationKind = "unstable-layer" | "layer-dropped" | "layout-shift";

/** Écart détecté sur le retour d'appui d'un sélecteur. */
export interface PressViolation {
  kind: PressViolationKind;
  selector: string;
  line: number;
}

/** Propriétés qui déplacent le texte : jamais dans un état pressé. */
const LAYOUT_PROPERTY = /(?:^|[;\s])(?:padding|margin|gap|width|height|border-width|font-size|font-weight|letter-spacing|line-height|top|left|right|bottom)[\w-]*\s*:/;
const SHRINKS = /(?:^|[;\s])(?:transform\s*:[^;]*scale|scale\s*:)/;
const WILL_CHANGE = /(?:^|[;\s])will-change\s*:\s*([^;]+)/;

/** L'élément lui-même est pressé (`.a:active`), pas un de ses descendants (`.a:active svg`). */
const pressedSelf = (member: string): boolean => /:active[^\s>+~]*$/.test(member);

/**
 * Contrôle le retour d'appui de toutes les feuilles réunies : le calque d'un élément
 * peut être déclaré dans une autre feuille que son `:active`.
 *
 * @param rules - Règles à plat de l'app (cf. `parseCssRules`).
 * @returns Les écarts, dans l'ordre des règles (vide si tout est conforme).
 */
export function auditPressRules(rules: CssRule[]): PressViolation[] {
  const layers = rules.flatMap(rule => {
    const value = WILL_CHANGE.exec(rule.body)?.[1];
    return value === undefined ? [] : selectorMembers(rule.selector).map(member => ({ member, rule, stable: /\btransform\b/.test(value) }));
  });
  const pressed = rules.flatMap(rule => selectorMembers(rule.selector).filter(pressedSelf)
    .map(member => ({ rule, member, rest: member.replace(/:active/g, "") })));

  return pressed.flatMap(({ rule, member, rest }): PressViolation[] => {
    const found: PressViolation[] = [];
    if (LAYOUT_PROPERTY.test(rule.body)) found.push({ kind: "layout-shift", selector: member, line: rule.line });
    if (!SHRINKS.test(rule.body)) return found;
    // Le calque doit exister partout où l'appui joue : pas sous une condition de plus.
    const stable = layers.some(layer => layer.stable && layer.member === rest && layer.rule.atRules.every(at => rule.atRules.includes(at)));
    if (!stable) found.push({ kind: "unstable-layer", selector: member, line: rule.line });
    if (layers.some(layer => !layer.stable && (layer.member === rest || layer.member === member))) found.push({ kind: "layer-dropped", selector: member, line: rule.line });
    return found;
  });
}
