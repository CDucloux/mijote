/** Herbes, champignons, légumineuses, fruits secs et graines. */
import { F, S, E, B, at, dk, lt, spread, dots } from "./kit.mjs";
import { bowl, jar, BOWL } from "./families.mjs";

const almond = c => B("M0-17C8-12 12-2 11 6C10 14 5 17 0 17S-10 14-11 6C-12-2-8-12 0-17Z", c, { dx: -4, i: S("M0-14C-5-4-5 6-3 14M0-14C5-4 5 6 3 14M0-14V14", dk(c, 0.24), 1.200) });
const peanut = () => B("M-19-1C-20-10-10-14-4-9C0-6 3-7 7-10C15-14 22-6 20 2C18 11 9 12 4 8C0 5-3 6-7 9C-13 12-19 7-19-1Z", "#d9a866", { dx: -3, dy: -4, i: S("M-14-6V4M-9-9V7M-3-7V5M4-6V6M9-9V8M15-8V6M-18-1H18", "#b07f42", 1.100) });
const walnut = () => B("M0-16C11-17 18-8 17 2C16 12 9 17 0 17S-16 12-17 2C-18-8-11-17 0-16Z", "#c9995c", { dx: -5, i: S("M0-16V17M-5-12C-12-8-6-2-12 2C-6 6-12 10-6 14M5-12C12-8 6-2 12 2C6 6 12 10 6 14", "#93662f", 1.700) });
const hazel = B("M0-15C10-14 16-6 15 3C14 11 8 15 0 15S-14 11-15 3C-16-6-10-14 0-15Z", "#b5713a", { dx: -5, i: F("M-18 6C-8 2 8 2 18 6V18H-18Z", "#dcb98a") + S("M0-14C-3-8-3-2-3 3M7-12C5-6 6 0 6 3", "#8f5426", 1.200), hl: [-7, -6, 1.700, 4, 26] });
const pistachio = B("M-15 0C-14-10 6-14 16-2C16 8-2 14-11 9C-14 7-15 4-15 0Z", "#e6d3a8", { dx: -3, dy: -3 }) + F("M-9-4C0-11 10-9 16-2C8 0-2 1-9-4Z", "#8a5a6a") + F("M-6-4.500C1-9 9-8 13-3C6-1.500-1-1-6-4.500Z", "#9cbf55");
export const flower = (petal, core, n = 12) => Array.from({ length: n }, (_, k) => at(32, 32, k * 360 / n, 1, F("M0-10C-7-16-6-26 0-30C6-26 7-16 0-10Z", k % 2 ? petal : dk(petal, 0.1)))).join("") + E(32, 32, 12, 12, core) + dots(spread(25, 25, 39, 39, 5, 3), 1, lt(core, 0.25));

export const plants = {
  "Lentilles Corail": () => bowl("#ee8f4e", { shape: "lens", step: 5, w: 3.4, len: 1.9, alt: "#f6a566" }),
  "Lentilles Vertes": () => bowl("#8d9145", { shape: "lens", step: 5, w: 3.6, len: 1.9, alt: "#747a36" }),
  "Pois cassés": () => bowl("#a5bd55", { shape: "lens", step: 5.6, w: 4.6, len: 1.2, alt: "#bcd06e", seed: 8 }),
  "Graines de chia": () => bowl("#6b655f", { step: 4, w: 2.700, alt: "#a49b8f", s: "#35302c" }, { b: BOWL.vert }),
  "Graines de lin": () => bowl("#9c5a2c", { shape: "seed", step: 4.6, w: 2.800, len: 2.400, alt: "#b8743c" }, { b: BOWL.vert }),
  "Graines de pavot": () => bowl("#4a5266", { step: 3.700, w: 2.100, alt: "#6a7388", s: "#262a36" }, { b: BOWL.vert }),
  "Graines de sésame": () => bowl("#f3e2b6", { shape: "seed", step: 4.2, w: 2.7, len: 1.8, alt: "#fbf0d2", s: "#c7a566" }, { b: BOWL.vert }),
  "Poudre d'amande": () => bowl("#f0dcb4", "powder", { b: BOWL.vert, front: at(49, 50, 34, 0.72, almond("#b9733c")) }),
  "Tahini": () => jar("#d9b57c", { lid: "#7f9c5a", em: `<g transform="translate(32 32) scale(1.900)">${[[-9, 2, -30], [0, -5, 0], [9, 2, 30], [0, 8, 0]].map(([x, y, r]) => at(x, y, r, 0.5, F("M0-10C6-4 6 6 0 9C-6 6-6-4 0-10Z", "#cfa35a"))).join("")}</g>` }),
};
export { walnut, peanut, hazel, pistachio };
