/**
 * Boîte à outils des illustrations d'ingrédients : viewBox 64, lumière en haut à
 * gauche, aplats, une seule ombre nette. Toutes les fonctions rendent du SVG en texte.
 */
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
export const dk = (c, t = 0.2) => mix(c, "#3b1626", t);
export const lt = (c, t = 0.35) => mix(c, "#fffaf0", t);
/** Contour teinté : jamais noir, toujours un ton profond de la matière. */
export const edge = (d, c, w = 1.5) => `<path d="${d}" fill="${dk(c, 0.42)}" stroke="${dk(c, 0.42)}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const r1 = n => +n.toFixed(1);

let uid = 0;
export const resetIds = () => { uid = 0; };
export const nextId = () => "i" + (uid++).toString(36);

export const F = (d, c, o = "") => `<path d="${d}" fill="${c}"${o ? " " + o : ""}/>`;
export const S = (d, c, w = 1.6, o = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o ? " " + o : ""}/>`;
export const E = (x, y, a, b, c, r = 0) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${c}"${r ? ` transform="rotate(${r} ${r1(x)} ${r1(y)})"` : ""}/>`;
export const R = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
/** Place un dessin : translation, rotation, échelle, autour de l'origine du dessin. */
export const at = (x, y, r, s, g) => `<g transform="translate(${r1(x)} ${r1(y)})${r ? ` rotate(${r})` : ""}${s !== 1 ? ` scale(${s})` : ""}">${g}</g>`;
/** Réduit un dessin complet (boîte 64) centré sur (x, y) : emblèmes d'étiquette. */
export const mini = (x, y, s, g, r = 0) => at(x, y, r, s, `<g transform="translate(-32 -32)">${g}</g>`);

/** Chemins de base. */
export const el = (x, y, a, b) => `M${r1(x - a)} ${y}A${a} ${b} 0 1 1 ${r1(x + a)} ${y}A${a} ${b} 0 1 1 ${r1(x - a)} ${y}Z`;
export const box = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

export const clip = (d, inner) => { const i = nextId(); return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${inner}</g>`; };
/**
 * Volume : contour teinté, ombre en deux temps vers le bas à droite, liseré de lumière
 * en haut à gauche. `i` se dessine par-dessus, découpé dans la forme ; `hl` est un
 * reflet [x, y, rx, ry, angle].
 */
export const B = (d, c, { s = dk(c), dx = -7, dy = -3, i = "", hl } = {}) =>
  edge(d, c) + clip(d, F(d, dk(s, 0.13)) + F(d, s, `transform="translate(${r1(dx * 0.45)} ${r1(dy * 0.45)})"`) + F(d, c, `transform="translate(${dx} ${dy})"`) + S(d, lt(c, 0.42), 1.5, 'opacity=".75" transform="translate(1.1 1.1)"') + i + (hl ? E(hl[0], hl[1], hl[2], hl[3], lt(c, 0.62), hl[4] || 0) : ""));
export const ball = (x, y, a, b, c, o = {}) => B(el(x, y, a, b), c, { dx: r1(-a * 0.32), dy: r1(-b * 0.18), hl: [x - a * 0.45, y - b * 0.4, r1(a * 0.16), r1(b * 0.27), 28], ...o });

/** Feuille simple, base à l'origine, pointe vers le haut (longueur 29, demi-largeur `w`). */
export const leaf = (c = "#6ca943", w = 10) => {
  const d = `M0 0C${r1(-w * 1.2)}-5 ${r1(-w * 1.3)}-20 0-29C${r1(w * 1.3)}-20 ${r1(w * 1.2)}-5 0 0Z`, a = r1(w * 0.62), b = r1(w * 0.5);
  return edge(d, c, 1.3) + F(d, c) + F(`M0 0C${r1(w * 1.2)}-5 ${r1(w * 1.3)}-20 0-29C1.5-19 1.5-9 0 0Z`, dk(c, 0.17))
    + S(`M0-6L${-a}-11M0-6L${a}-11M0-12L${-a}-17M0-12L${a}-17M0-18L${-b}-22M0-18L${b}-22`, dk(c, 0.3), 0.6) + S("M0-1V-25", lt(c, 0.5), 0.9);
};

/** Suite pseudo-aléatoire stable : le même dessin à chaque génération. */
export const rng = seed => { let s = seed * 7919 + 17; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };
/** Points répartis sur une grille irrégulière. */
export const spread = (x0, y0, x1, y1, step, seed = 1) => {
  const q = rng(seed), o = [];
  for (let y = y0, k = 0; y <= y1; y += step * 0.8, k++) for (let x = x0 + (k % 2) * step / 2; x <= x1; x += step) o.push([x + (q() - 0.5) * step * 0.4, y + (q() - 0.5) * step * 0.3, q()]);
  return o;
};
/** Grains : segments courts à bouts ronds (longueur 0 = billes), avec leur ombre. */
export const grains = (pts, { len = 0, w = 3, c, alt = c, s = dk(c, 0.35) }) => {
  const seg = p => p.map(([x, y, q]) => { const a = q * 6.3; return `M${r1(x)} ${r1(y)}l${r1(Math.cos(a) * len) || 0.1} ${r1(Math.sin(a) * len * 0.7)}`; }).join("");
  return S(seg(pts), s, w, 'transform="translate(.5 .9)"') + S(seg(pts.filter((_, i) => i % 3)), c, w) + S(seg(pts.filter((_, i) => !(i % 3))), alt, w);
};
export const dots = (pts, r, c) => S(pts.map(([x, y]) => `M${r1(x)} ${r1(y)}h.1`).join(""), c, r * 2);
