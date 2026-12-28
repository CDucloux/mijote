/**
 * Boîte à outils des dessins soignés : toile de 200, volumes, rubans et feuilles
 * construits comme dans la nature plutôt qu'assemblés en formes simples.
 * Méthode complète : .claude/skills/draw-ingredient/SKILL.md
 */
import { mix, rng, clip } from "./kit.mjs";

export { mix, rng, clip };
export const n = value => +value.toFixed(1);
/** Nombre d'or en radians : la spirale des bourgeons, des grains et des écailles. */
export const GOLDEN = 2.39996;

/** Six tons d'une couleur : l'ombre glisse vers une teinte froide, la lumière vers le jaune. */
export const tones = (color, shade = "#3b1626", light = "#fff3c4") => ({
  line: mix(color, shade, 0.52), dark: mix(color, shade, 0.3), shade: mix(color, shade, 0.15),
  base: color, light: mix(color, light, 0.32), shine: mix(color, "#ffffff", 0.72),
});

export const fill = (d, color, extra = "") => `<path d="${d}" fill="${color}"${extra}/>`;
export const line = (d, color, width, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
export const oval = (x, y, rx, ry, color, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${color}"${extra}/>`;
export const place = (x, y, angle, scale, drawing) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${scale})">${drawing}</g>`;
export const beads = (points, radius, color) => line(points.map(([x, y]) => `M${n(x)} ${n(y)}h.1`).join(""), color, n(radius * 2));
/** Réduit la toile de 200 à la boîte de 64 du catalogue. */
export const canvas = drawing => `<g transform="scale(.32)">${drawing}</g>`;

/** Courbe souple passant par tous les points. */
export const spline = points => {
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const before = points[Math.max(0, i - 1)], from = points[i], to = points[i + 1], after = points[Math.min(points.length - 1, i + 2)];
    d += `C${n(from[0] + (to[0] - before[0]) / 6)} ${n(from[1] + (to[1] - before[1]) / 6)} ${n(to[0] - (after[0] - from[0]) / 6)} ${n(to[1] - (after[1] - from[1]) / 6)} ${n(to[0])} ${n(to[1])}`;
  }
  return d;
};
/** Arc d'ellipse incliné, prêt pour `spline`. */
export const arc = (cx, cy, rx, ry, tilt, start, end, steps = 9) => Array.from({ length: steps + 1 }, (_, i) => {
  const angle = start + (end - start) * i / steps, u = rx * Math.cos(angle), v = ry * Math.sin(angle);
  return [cx + u * Math.cos(tilt) - v * Math.sin(tilt), cy + u * Math.sin(tilt) + v * Math.cos(tilt)];
});

/**
 * Baie à grains (mûre, framboise) : les grains s'enroulent autour d'un volume, vus de
 * face ils s'aplatissent et se resserrent vers le contour. Jamais de grille droite.
 */
export const berry = ({ x, y, rx, ry, angle, seed, grain = 9.4, count = 68, ink, deep, bright, shine }) => {
  const random = rng(seed), cells = [];
  for (let i = 0; i < count; i++) {
    const v = 1 - 2 * (i + 0.5) / count, ring = Math.sqrt(1 - v * v), turn = i * GOLDEN + seed, z = ring * Math.cos(turn);
    if (z < -0.16) continue;
    const taper = 1 - 0.17 * Math.max(0, -v) - 0.05 * Math.max(0, v);
    cells.push({ u: ring * Math.sin(turn) * taper + (random() - 0.5) * 0.05, v: -v + (random() - 0.5) * 0.04, z, size: 0.9 + random() * 0.24 });
  }
  cells.sort((a, b) => a.z - b.z);
  const cell = ({ u, v, z, size }) => {
    const r = grain * size, flat = 0.66 + 0.34 * Math.max(0, z), lit = Math.max(0, Math.min(1, -u * 0.5 - v * 0.55 + z * 0.42));
    const color = mix(deep, bright, lit * 0.95), cx = u * rx, cy = v * ry;
    const turned = (dx, dy, tilt) => ` transform="rotate(${Math.round(tilt)} ${n(cx + dx)} ${n(cy + dy)})"`;
    return oval(cx, cy, r * flat, r, mix(color, ink, 0.3), `${turned(0, 0, Math.atan2(v, u) * 180 / Math.PI)} stroke="${ink}" stroke-width="1.6"`)
      + oval(cx - r * 0.14 * flat, cy - r * 0.17, r * flat * 0.76, r * 0.76, color)
      + (lit > 0.22 ? oval(cx - r * 0.3 * flat, cy - r * 0.36, r * 0.21, r * 0.13, shine, `${turned(-r * 0.3 * flat, -r * 0.36, -32)} opacity="${n(0.45 + lit * 0.5)}"`) : "");
  };
  return place(x, y, angle, 1, oval(0, 0, rx * 0.95, ry * 0.95, ink) + cells.map(cell).join(""));
};

/** Feuille dentée, base à l'origine, pointe vers le haut (64 de long). */
export const toothedLeaf = (x, y, angle, scale, color) => {
  const t = tones(color, "#12331f", "#eef6a0"), teeth = Array.from({ length: 6 }, (_, i) => {
    const u = (i + 0.55) / 6, w = 19 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.06)) ** 0.8;
    return [[w, 3 - u * 58], [w * 0.8, -3 - u * 58]];
  }).flat();
  const d = `M0 0${teeth.map(([w, h]) => `L${n(-w)} ${n(h)}`).join("")}L0-64${teeth.reverse().map(([w, h]) => `L${n(w)} ${n(h)}`).join("")}Z`;
  return place(x, y, angle, scale, clip(d, fill(d, t.base) + fill("M0 2V-66H30V2Z", t.shade)) + `<path d="${d}" fill="none" stroke="${t.base}" stroke-width="2" stroke-linejoin="round"/>`
    + line("M0 0V-56M0-12L-12-22M0-12L12-22M0-26L-13-37M0-26L13-37M0-40L-8-49M0-40L8-49", t.dark, 1.5));
};
/** Collerette de sépales. */
export const sepals = (x, y, angle, scale = 1) => place(x, y, angle, scale, [-70, -35, 0, 35, 70].map((a, i) => place(0, 0, a, 1, fill("M0 3C-6-2-5-12 0-19C5-12 6-2 0 3Z", i % 2 ? "#6fa04a" : "#8bbb5c"))).join("") + line("M0 0V-14", "#5d8c36", 3.4));

/** Ruban de pâte plat : tranche sombre, face mate, un liseré clair sur le bord éclairé. */
const ribbon = (d, ink, width, color) => [[ink, width + 2.2, ""], [mix(color, "#fff6c8", 0.5), width, ""], [color, width - 2.6, ' transform="translate(.7 .8)"']]
  .map(([stroke, w, move]) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${n(w)}" stroke-linejoin="round"${move}/>`).join("");
/** Pâte ronde et épaisse : reflet décalé vers la lumière. */
const tube = (d, ink, width, color) => line(d, ink, width + 2.2) + line(d, color, width) + line(d, mix(color, "#ffffff", 0.65), n(width * 0.24), ` transform="translate(${n(-width * 0.16)} ${n(-width * 0.2)})"`);

/** Nid de pâtes : brins croisés, du plus large au plus serré, boucles qui dépassent, quelques brins jetés par-dessus. */
export const nest = ({ width, count, seed, inner, outer, loops, over, round = false, reach = 1.9, color = "#f0c052", shade = "#8a4a12" }) => {
  const random = rng(seed), t = tones(color, shade, "#fff6c0"), palette = [t.shade, t.base, mix(t.base, t.light, 0.45), t.base], strand = round ? tube : ribbon;
  let g = oval(100, 102, outer - 4, outer * 0.9, t.line) + loops.map((d, i) => strand(d, t.line, width, palette[i % 4])).join("");
  for (let i = 0; i < count; i++) {
    const r = inner + (outer - inner) * (1 - i / count) + (random() - 0.5) * 6, start = random() * Math.PI * 2, end = start + reach + random() * 1.9;
    g += strand(spline(arc(100 + (random() - 0.5) * 16, 102 + (random() - 0.5) * 14, r, r * (0.78 + random() * 0.16), random() * Math.PI, start, end)), t.line, width, palette[i % 4]);
  }
  return g + over.map((o, i) => strand(spline(arc(...o)), t.line, width, palette[(i + 1) % 4])).join("");
};

/** Contour fermé souple passant par tous les points. */
export const loop = points => {
  const at = i => points[(i + points.length) % points.length];
  return points.reduce((d, from, i) => {
    const before = at(i - 1), to = at(i + 1), after = at(i + 2);
    return `${d}C${n(from[0] + (to[0] - before[0]) / 6)} ${n(from[1] + (to[1] - before[1]) / 6)} ${n(to[0] - (after[0] - from[0]) / 6)} ${n(to[1] - (after[1] - from[1]) / 6)} ${n(to[0])} ${n(to[1])}`;
  }, `M${n(points[0][0])} ${n(points[0][1])}`) + "Z";
};
/** Ovale irrégulier : `wobble` règle l'écart au tracé parfait, `corners` le nombre de bosses. */
export const blob = (x, y, rx, ry, random, wobble = 0.12, corners = 8) => loop(Array.from({ length: corners }, (_, i) => {
  const angle = i / corners * Math.PI * 2, k = 1 - wobble / 2 + random() * wobble;
  return [x + rx * k * Math.cos(angle), y + ry * k * Math.sin(angle)];
}));
/** Forme cernée d'un trait de sa propre teinte, dont le détail reste à l'intérieur. */
export const solid = (d, t, inner = "", width = 2.4) => `<path d="${d}" fill="${t.base}" stroke="${t.line}" stroke-width="${n(width * 2)}" stroke-linejoin="round"/>` + clip(d, fill(d, t.base) + inner);
/** Éclat anguleux léger (quelques octets) : moisissures, croûtes, miettes, persillage. */
export const chip = (x, y, r, random) => `M${[0, 1, 2, 3, 4].map(i => { const a = i * 1.26 + random(), k = r * (0.8 + random() * 0.7); return `${n(x + Math.cos(a) * k)} ${n(y + Math.sin(a) * k)}`; }).join("L")}Z`;
/** Nuage d'éclats dans un rectangle, à découper dans la forme voulue. */
export const chips = (random, count, [x0, y0, x1, y1], size, color, extra = "") => fill(Array.from({ length: count }, () => chip(x0 + random() * (x1 - x0), y0 + random() * (y1 - y0), size * (0.5 + random()), random)).join(""), color, extra);
/** Tas naturel : positions en spirale dans un disque aplati, premier plan en dernier. */
export const heap = (count, rx, ry, seed, one) => {
  const random = rng(seed);
  return Array.from({ length: count }, (_, i) => { const r = Math.sqrt((i + 0.6) / count), a = i * GOLDEN; return { x: 100 + Math.cos(a) * r * rx + (random() - 0.5) * 8, y: 104 + Math.sin(a) * r * ry + (random() - 0.5) * 8, turn: random() * 360, size: 0.92 + random() * 0.2, i }; })
    .sort((a, b) => a.y - b.y).map(one).join("");
};
