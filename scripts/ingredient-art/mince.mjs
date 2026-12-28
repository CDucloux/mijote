/** Viandes hachées (toile de 200) : des boudins continus et marbrés, jamais des tronçons isolés. */
import { canvas, fill, mix, n, rng, spline, tones } from "./craft.mjs";

const { sin, cos, round, hypot } = Math;

/** Fabrique de boudins : cerne, chair, bandes de gras irrégulières, reflet. `depth` 0 à 1 assombrit. */
const strands = (color, deep, fat, random) => {
  const t = tones(color, deep), trace = (d, c, w, extra = "") => `<path d="${d}" stroke="${c}" stroke-width="${n(w)}"${extra}/>`;
  const dashes = (...lengths) => ` stroke-dasharray="${lengths.map(v => n(v * (0.4 + random() * 1.2))).join(" ")}" stroke-dashoffset="${round(random() * 40)}"`;
  return (points, width, depth = 0) => {
    const d = spline(points).replace(/\d+\.\d+/g, v => String(round(v))), c = mix(mix(color, "#ffffff", random() * 0.1), deep, depth * 0.34);
    return trace(d, t.line, width + 2.2) + trace(d, c, width) + trace(d, mix(c, fat, 0.26), width * 0.94, `${dashes(4, 13, 7, 9)} stroke-linecap="butt"`) + trace(d, mix(c, fat, 0.62), width * 0.5, dashes(1.5, 24, 3, 31))
      + (depth < 0.4 ? trace(d, mix(c, "#ffffff", 0.5), width * 0.16, `${dashes(9, 12, 4, 17)} transform="translate(${n(-width * 0.14)} ${n(-width * 0.26)})"`) : "");
  };
};

/**
 * Pain à la sortie du hachoir, vu de trois quarts : boudins qui courent sur le dessus, passent
 * l'arête et retombent sur la face gauche ; la face droite montre les couches repliées en boucles.
 * `wave` : ampleur des méandres, partagés entre voisins ; `turns` : leur nombre ; `loose` : fils libres posés dessus.
 */
export const mince = (color, deep, fat, { seed, herb = "", wave = 1.6, turns = 7, rows = 10, width = 8, loose = 0 }) => {
  const random = rng(seed), strand = strands(color, deep, fat, random), out = [], tall = 38;
  const at = (u, v, z) => [20 + u * 74 + v * 88, 126 + u * 42 - v * 46 - z * tall];
  for (let k = 0; k < 4; k++) for (let v = 0.02; v < 0.94;) {
    const reach = 0.26 + random() * 0.2, end = Math.min(1, v + reach), z = 0.1 + k * 0.23 + (random() - 0.5) * 0.08, lift = (random() < 0.5 ? 1 : -1) * 0.13;
    out.push(strand([[v + 0.05, z + lift], [v, z + lift * 0.2], [v + 0.04, z - lift * 0.5], [(v + end) / 2, z - lift * 0.3], [end - 0.05, z - lift * 0.6], [end, z + lift * 0.1], [end - 0.06, z + lift]].map(([p, q]) => at(1, p, q)), width * 0.88, 0.9 - k * 0.12));
    v = end - 0.05;
  }
  for (let i = 0; i <= rows; i++) {
    const u = (i + (i && i < rows ? (random() - 0.5) * 0.5 : 0)) / rows, a = i * 0.42 + random() * 0.8, back = 0.9 + random() * 0.13, foot = 0.02 + random() * 0.16, size = width * (0.88 + random() * 0.24), points = [];
    const count = 5 + round(wave * 0.8);
    for (let k = 0; k <= count; k++) {
      const v = back - (back - 0.1) * k / count, [x, y] = at(u, v, 1 + (k ? 0.02 : -0.05) + sin(u * 5 + v * 6) * 0.05), sway = sin(a + v * turns) * wave;
      points.push([x + sway * 0.62 + cos(a + v * turns * 2) * wave * 0.35, y + sway * 0.8]);
    }
    for (const [v, z] of [[0.015, 0.93], [-0.02, 0.64], [-0.01, 0.34], [0.01, foot]]) { const [x, y] = at(u, v, z); points.push([x + sin(a + z * 6) * wave * 0.8, y]); }
    out.push(strand(points, size, u < 0.12 ? 0.3 : 0));
  }
  for (let i = 0; i < loose; i++) {
    const [x, y] = at(0.2 + (i * 0.37) % 0.72, 0.16 + (i * 0.29) % 0.7, 1.08), turn = random() * 6, side = i % 2 ? 1 : -1, reach = 9 + random() * 5;
    out.push(strand([[-2.1, 0.1], [-1.3, -0.5], [-0.5, 0.1], [0, 0.8], [0.7, 0.6], [0.7, -0.3], [1.4, -0.7], [2.1, -0.1]].map(([p, q]) => { const l = hypot(p, q) * reach, b = Math.atan2(q * side, p) + sin(turn) * 0.7 - 0.3; return [x + cos(b) * l, y + sin(b) * l * 0.68]; }), width * 0.94));
  }
  const ground = [at(0, 0, 0.08), at(1, 0, 0.08), at(1, 0.94, 0.08), at(1, 0.88, 0.9), at(0.6, 0.8, 0.95), at(0, 0.8, 0.95), at(0, 0, 1)].map(p => p.map(n).join(" ")).join("L");
  return canvas(fill(`M${ground}Z`, mix(color, deep, 0.62)) + `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${out.join("")}</g>` + herb);
};
