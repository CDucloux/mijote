/** Matières en tas : poudre, sable cristallin et grains, chacun avec sa vraie forme (boîte de 64). */
import { F, S, E, clip, edge, dk, lt, mix, rng, r1 } from "./kit.mjs";

const { PI, cos, sin, abs, sqrt, max } = Math;
/** Hauteur du tas à l'abscisse `x`. */
const crest = x => 36 - 21 * max(0, 1 - abs((x - 31) / 25.5) ** 2.1);

const HEART = "M8 35.500C13 30 15 25 20 21C24 17.500 39 17 43 21C48 26 51 31 56 35.500C52 39 44 40.500 32 40.500S12 39 8 35.500Z";
const DUNE = "M6.500 35C10 31 13.500 27 18 22.500C20.500 20 22 18.500 25 16.500C28 14 33 13 36 15.500C39 17 41 19.500 44 23C48 27.500 53 31 57.500 35C54 39 44 41 32 41S10 39 6.500 35Z";

/**
 * Contour d'un grain centré en (x, y), tourné de `a`, long de `l` et large de `w`.
 * `round` : bille ou grain émoussé ; `grain` : deux pointes (riz, blé) ; `seed` : goutte
 * plate (sésame, lin) ; `lens` : disque bombé (lentilles) ; `oat` : flocon aplati à sillon ; `flake` : éclat irrégulier ; `leaf` : brin effilé et vrillé.
 */
const OUTLINES = {
  round: ({ at, l, w }) => `M${at(-l, 0)}C${at(-l, -w * 1.3)} ${at(l, -w * 1.3)} ${at(l, 0)}S${at(-l, w * 1.3)} ${at(-l, 0)}Z`,
  grain: ({ at, l, w }) => `M${at(-l, 0)}C${at(-l * 0.6, -w * 1.25)} ${at(l * 0.5, -w * 1.25)} ${at(l, 0)}C${at(l * 0.5, w * 1.1)} ${at(-l * 0.6, w * 1.1)} ${at(-l, 0)}Z`,
  seed: ({ at, l, w }) => `M${at(-l, 0)}C${at(-l * 0.3, -w * 0.7)} ${at(l * 0.2, -w * 1.2)} ${at(l * 0.7, -w * 0.8)}C${at(l * 1.2, -w * 0.4)} ${at(l * 1.2, w * 0.4)} ${at(l * 0.7, w * 0.8)}C${at(l * 0.2, w * 1.2)} ${at(-l * 0.3, w * 0.7)} ${at(-l, 0)}Z`,
  lens: ({ at, l, w }) => `M${at(-l, 0)}C${at(-l * 0.9, -w * 1.1)} ${at(l * 0.9, -w * 1.1)} ${at(l, 0)}S${at(-l * 0.9, w * 1.1)} ${at(-l, 0)}Z`,
  oat: ({ at, l, w, random }) => { const k = random() * 0.3; return `M${at(-l, w * k)}C${at(-l, -w * 1.2)} ${at(l * 0.8, -w * 1.5)} ${at(l, -w * k)}C${at(l * 1.1, w * 1.2)} ${at(-l * 0.7, w * 1.6)} ${at(-l, w * k)}Z`; },
  leaf: ({ at, l, w, random }) => { const b = (random() - 0.5) * w * 2.6; return `M${at(-l, 0)}Q${at(0, b - w)} ${at(l, 0)}Q${at(0, b + w)} ${at(-l, 0)}Z`; },
  flake: ({ at, l, w, random }) => { const k = 5; return `M${Array.from({ length: k }, (_, i) => { const t = (i + random() * 0.7) / k * 2 * PI, q = 0.75 + random() * 0.5; return at(cos(t) * l * q, sin(t) * w * q); }).join("L")}Z`; },
};
/** Petit cristal cubique vu de trois quarts : contour, dessus, joue droite. */
const cube = ({ at, l }) => { const h = l * 0.95, up = l * 0.52; return { d: `M${at(0, -h)}L${at(l, -h + up)}L${at(l, h - up)}L${at(0, h)}L${at(-l, h - up)}L${at(-l, -h + up)}Z`, top: `M${at(0, -h)}L${at(l, -h + up)}L${at(0, -h + up * 2)}L${at(-l, -h + up)}Z`, side: `M${at(l, -h + up)}L${at(l, h - up)}L${at(0, h)}L${at(0, -h + up * 2)}Z` }; };

/** Grains rangée par rangée, du fond vers l'avant : cerne, teinte, lumière, et quelques grains tombés sur le bord. */
export const pile = (c, { shape = "round", step = 5, len = 0, w = 3, alt = c, s = dk(c, 0.42), seed = 3, share = 0.34 }) => {
  const random = rng(seed), rows = [], ball = shape === "round", gap = step * 0.62, long = (len + w) / 2 * (ball ? 1.1 : 1), loose = ball ? 0.36 : 0.5;
  for (let y = 15.5, k = 0; y < 41; y += gap, k++) {
    const cells = [];
    for (let x = 6 + (k % 2) * step / 2; x < 59; x += step * 0.92) {
      const px = x + (random() - 0.5) * step * loose, py = y + (random() - 0.5) * step * loose, a = shape === "cube" ? (random() - 0.5) * 0.9 : random() * PI * 2, size = ball ? 0.98 + random() * 0.16 : 0.84 + random() * 0.32;
      if (py < crest(px) + w * 0.42 || abs(px - 32) > 25.5 || py > 33.5 + 6.5 * sqrt(max(0, 1 - ((px - 32) / 26) ** 2))) continue;
      const flat = shape === "cube" ? 1 : ball ? 0.9 : 0.78, at = (u, v) => `${r1(px + (u * cos(a) - v * sin(a)) * size)} ${r1(py + (u * sin(a) + v * cos(a)) * size * flat)}`, g = { at, l: long, w: w * (ball ? 0.56 : 0.5), random };
      const form = shape === "cube" ? cube(g) : { d: OUTLINES[shape](g) };
      cells.push({ ...form, crease: `M${at(-long * 0.6, 0)}Q${at(0, w * 0.16)} ${at(long * 0.62, -w * 0.06)}`, shine: ball ? `M${r1(px - w * 0.18)} ${r1(py - w * 0.2)}h.1` : `M${at(-long * 0.45, -w * 0.2)}L${at(long * 0.15, -w * 0.24)}`, tone: px + (py - 20) * 0.5 > 45 ? 2 : random() < share ? 1 : 0 });
    }
    const paint = (list, key, color) => list.length ? F(list.map(g => g[key]).join(""), color) : "", of = t => cells.filter(g => g.tone === t), dim = mix(c, s, 0.26), all = cells.map(g => g.d).join("");
    if (!cells.length) continue;
    rows.push(`<path d="${all}" fill="${dim}" stroke="${mix(c, s, 0.75)}" stroke-width=".8" stroke-linejoin="round"/>` + paint(of(0), "d", c) + paint(of(1), "d", alt)
      + (shape === "oat" ? S(cells.map(g => g.crease).join(""), mix(c, s, 0.7), 0.7) : shape === "cube" ? paint(cells, "side", mix(c, s, 0.34)) + paint(cells.filter(g => g.tone < 2), "top", "#ffffff") : shape === "flake" || shape === "leaf" ? S(cells.filter(g => g.tone < 2).map(g => g.shine).join(""), lt(c, 0.4), 0.5) : S(cells.filter(g => g.tone < 2).map(g => g.shine).join(""), lt(alt, 0.62), r1(w * (ball ? 0.3 : 0.22)))));
  }
  return F(HEART, mix(c, s, 0.62)) + rows.join("");
};
/** Sable de cristaux (sucres, semoule) : dune mate dont on devine le grain, avec quelques éclats de lumière. */
export const sand = (c, { sand: size, alt = lt(c, 0.5), s = dk(c, 0.5), sparkle = "#ffffff" }) => {
  const random = rng(11), sets = [[], [], [], []];
  for (let i = 0; i < 620 / size; i++) {
    const x = 7 + random() * 50, y = crest(x) + 0.6 + random() ** 1.2 * 24, right = x + (y - 20) * 0.4 > 42;
    sets[right ? (random() < 0.7 ? 1 : 0) : random() < 0.12 ? 3 : random() < 0.55 ? 2 : 0].push(`M${r1(x)} ${r1(y)}h.1`);
  }
  const beaded = (color, width) => S(DUNE, color, r1(width), `stroke-dasharray="0.1 ${r1(size * 1.1)}"`);
  return edge(DUNE, mix(c, s, 0.25)) + beaded(mix(c, s, 0.6), 1.5 + size * 0.7) + beaded(c, 0.4 + size * 0.7) + clip(DUNE, F(DUNE, c) + F("M33 12C38 18 36 23 41 28C45 32 44 37 40 43H62V12Z", mix(c, s, 0.16)) + F("M41 18C45 24 47 28 51 32C53 35 52 39 49 42H62V18Z", mix(c, s, 0.28)) + F("M26 15C20 21 15 27 10 33C15 31 18 28 21 27C24 23 27 21 29 16Z", lt(c, 0.35)) + S(sets[0].join(""), mix(c, s, 0.26), size) + S(sets[1].join(""), mix(c, s, 0.46), size) + S(sets[2].join(""), alt, size) + S(sets[3].join(""), sparkle, size * 0.9));
};
/** Poudre : dune à deux versants, coulées et petits amas, sans texture mécanique. */
export const powder = (c, s = dk(c, 0.5)) => {
  const random = rng(5), specks = Array.from({ length: 34 }, () => { const x = 10 + random() * 44; return `M${r1(x)} ${r1(crest(x) + 2.5 + random() * 15)}h.1`; });
  return edge(DUNE, mix(c, s, 0.25)) + clip(DUNE, F(DUNE, c) + F("M33 12C38 18 36 23 41 28C45 32 44 37 40 43H62V12Z", mix(c, s, 0.2)) + F("M41 18C45 24 47 28 51 32C53 35 52 39 49 42H62V18Z", mix(c, s, 0.34)) + F("M26 15C20 21 15 27 10 33C15 31 18 28 21 27C24 23 27 21 29 16Z", lt(c, 0.42)) + S("M29 19C27 24 24 28 22 34M34 24C33 29 30 33 30 38M19 31C17 34 15 35 14 37", mix(c, s, 0.17), 1.3)
    + S(specks.filter((_, i) => i % 2).join(""), mix(c, s, 0.4), 0.9) + S(specks.filter((_, i) => !(i % 2)).join(""), lt(c, 0.6), 0.9) + E(24, 31, 2, 1.3, lt(c, 0.35)) + E(38, 35, 2.2, 1.4, mix(c, s, 0.08)) + E(33, 20, 1.5, 1, lt(c, 0.3)));
};
