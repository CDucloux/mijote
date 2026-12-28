import { S, E, B, at, el, ball, leaf, dots } from "./kit.mjs";

const G = "#6ca943";
/** Tranche d'agrume. */
export const slice = (x, y, r, rind, flesh, pith = "#fdf5d6", n = 4) => {
  const k = r * 0.76, spokes = Array.from({ length: n }, (_, i) => { const a = i * Math.PI / n; return `M${(x - Math.cos(a) * k).toFixed(1)} ${(y - Math.sin(a) * k).toFixed(1)}L${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join("");
  return E(x, y, r, r, rind) + E(x, y, r * 0.92, r * 0.92, pith) + B(el(x, y, k, k), flesh, { dx: -2, dy: -3 }) + S(spokes, pith, 1.900) + E(x, y, r * 0.12, r * 0.12, pith);
};
const stem = (x, y, c = "#7a5a34") => S(`M${x} ${y}C${x} ${y - 5} ${x + 1} ${y - 8} ${x + 3} ${y - 10}`, c, 2.800);
const apple = () => B("M32 20C40 11 59 14 58 33C57 48 47 60 39 60C36 60 34 58.500 32 58.500S28 60 25 60C17 60 7 48 6 33C5 14 24 11 32 20Z", "#d5402f", { dx: -9, i: E(32, 17, 12, 5.500, "#a62a22") + dots([[22, 44], [30, 38], [40, 46], [36, 30], [26, 52]], 0.700, "#f0a07c"), hl: [15, 30, 3, 7, 18] }) + stem(32, 20) + at(35, 13, 62, 0.66, leaf(G, 8));
const grapes = (c, pts) => pts.map(([x, y]) => ball(x, y, 7.300, 7.600, c)).join("");
const BUNCH = [[14, 24], [26, 21], [38, 21], [50, 24], [20, 34], [32, 32], [44, 34], [26, 44], [38, 44], [32, 54]];

export { apple, grapes, BUNCH };
