/** Herbes, champignons, légumineuses, fruits secs et graines. */
import { F, S, E, B, at, el, clip, ball, leaf, dk, lt, spread, dots, mini } from "./kit.mjs";
import { bowl, jar, BOWL } from "./families.mjs";
import { sprigs } from "./vegetables.mjs";

const lobed = c => F("M0 0C-3-4-8-4-13-9C-9-10-9-12-13-17C-9-17-7-17-6-19C-7-23-5-27 0-32C5-27 7-23 6-19C7-17 9-17 13-17C9-12 9-10 13-9C8-4 3-4 0 0Z", c) + F("M0 0C3-4 8-4 13-9C9-10 9-12 13-17C9-17 7-17 6-19C7-23 5-27 0-32Z", dk(c, 0.18)) + S("M0-1V-24M0-7L-6-10M0-7L6-10M0-14L-6-16M0-14L6-16", dk(c, 0.38), 1);
const round = c => F("M0 0C-8-2-13-7-12-12C-11-14-9-14-8-15C-10-19-7-24-3-23C-1-26 1-26 3-23C7-24 10-19 8-15C9-14 11-14 12-12C13-7 8-2 0 0Z", c) + S("M0-1V-17M0-5L-6-11M0-5L6-11", dk(c, 0.32), 1);
const bouquet = (c, one, s = 0.92) => S("M32 62C32 50 32 42 32 32M32 52L16 40M32 52L48 40M32 42L20 24M32 42L44 24", dk(c, 0.22), 2.200) + [[16, 42, -58], [48, 42, 58], [20, 28, -30], [44, 28, 30], [32, 32, 0]].map(([x, y, r], k) => at(x, y, r, s, one(k % 2 ? c : lt(c, 0.1)))).join("");
/** Champignon générique : pied, dessous, chapeau. */
const shroom = (cap, stem, { under = "#8f6a4e", fat = 0, i = "" } = {}) =>
  B(fat ? "M24 34C24 42 14 48 16 56C18 62 46 62 48 56C50 48 40 42 40 34Z" : "M24 37C25 44 23 49 21 53C20 58 26 60 32 60S44 58 43 53C41 49 39 44 40 37Z", stem, { dx: -7, dy: 0 })
  + B("M7 33C7 18 18 8 32 8S57 18 57 33C57 38 48 39 32 39S7 38 7 33Z", cap, { dx: -10, dy: -2, i, hl: [21, 19, 7, 3, -32] }) + E(32, 37, 18, 3.700, under) + F("M24 36H40L39.500 42C35 44 29 44 24.600 42Z", dk(stem, 0.08));
/** Fruit sec posé en trio. */
const trio = (one, s = 1) => [[21, 23, -28], [44, 27, 24], [30, 46, 8]].map(([x, y, r]) => at(x, y, r, s, one)).join("");
const almond = c => B("M0-17C8-12 12-2 11 6C10 14 5 17 0 17S-10 14-11 6C-12-2-8-12 0-17Z", c, { dx: -4, i: S("M0-14C-5-4-5 6-3 14M0-14C5-4 5 6 3 14M0-14V14", dk(c, 0.24), 1.200) });
const cashew = B("M-14-6C-12-16 4-18 12-8C18 0 16 14 8 15C2 15 4 8 3 4C1-1-4 0-8 1C-12 1-15-2-14-6Z", "#eed3a0", { dx: -3, dy: -4, i: S("M-10-6C-4-12 6-10 10-2", "#fbecc8", 2) });
const peanut = () => B("M-19-1C-20-10-10-14-4-9C0-6 3-7 7-10C15-14 22-6 20 2C18 11 9 12 4 8C0 5-3 6-7 9C-13 12-19 7-19-1Z", "#d9a866", { dx: -3, dy: -4, i: S("M-14-6V4M-9-9V7M-3-7V5M4-6V6M9-9V8M15-8V6M-18-1H18", "#b07f42", 1.100) });
const walnut = () => B("M0-16C11-17 18-8 17 2C16 12 9 17 0 17S-16 12-17 2C-18-8-11-17 0-16Z", "#c9995c", { dx: -5, i: S("M0-16V17M-5-12C-12-8-6-2-12 2C-6 6-12 10-6 14M5-12C12-8 6-2 12 2C6 6 12 10 6 14", "#93662f", 1.700) });
const pecan = B("M0-18C9-14 12-4 11 4C10 13 5 18 0 18S-10 13-11 4C-12-4-9-14 0-18Z", "#9c5a2c", { dx: -4, i: S("M0-18V18", "#6a3716", 2.400) + S("M-3-12C-9-4-9 6-4 14M3-12C9-4 9 6 4 14", "#c07f48", 1.600) });
const hazel = B("M0-15C10-14 16-6 15 3C14 11 8 15 0 15S-14 11-15 3C-16-6-10-14 0-15Z", "#b5713a", { dx: -5, i: F("M-18 6C-8 2 8 2 18 6V18H-18Z", "#dcb98a") + S("M0-14C-3-8-3-2-3 3M7-12C5-6 6 0 6 3", "#8f5426", 1.200), hl: [-7, -6, 1.700, 4, 26] });
const macadamia = c => ball(0, 0, 14, 14, c, {});
const pistachio = B("M-15 0C-14-10 6-14 16-2C16 8-2 14-11 9C-14 7-15 4-15 0Z", "#e6d3a8", { dx: -3, dy: -3 }) + F("M-9-4C0-11 10-9 16-2C8 0-2 1-9-4Z", "#8a5a6a") + F("M-6-4.500C1-9 9-8 13-3C6-1.500-1-1-6-4.500Z", "#9cbf55");
const pine = B("M0-13C5-9 7 0 6 6C5 11 2 13 0 13S-5 11-6 6C-7 0-5-9 0-13Z", "#f2dfb0", { dx: -2.500, i: F("M-4-9L0-14L4-9Z", "#b98a50") });
const pumpkin = B("M0-14C7-8 9 0 8 6C7 11 3 13 0 13S-7 11-8 6C-9 0-7-8 0-14Z", "#7f9c4e", { dx: -3, i: S("M0-9C-4-2-4 5-2 10", "#a9c47a", 1.500) });
const sunseed = B("M0-15C6-8 8 2 7 7C6 12 3 14 0 14S-6 12-7 7C-8 2-6-8 0-15Z", "#3d3a36", { dx: -3, i: S("M-3-6V12M3-6V12M0-11V13", "#e9e2d0", 1.300) });
const scatter = (one, s = 1) => [[14, 20, -30], [32, 15, 12], [50, 22, 48], [22, 36, 70], [42, 36, -20], [14, 50, 20], [32, 52, -50], [51, 50, 14]].map(([x, y, r]) => at(x, y, r, s, one)).join("");
const beanPile = (c, alt, i = "") => [[17, 25, -24], [36, 19, 18], [51, 31, 60], [39, 36, -14], [25, 37, 14], [46, 46, -20], [16, 46, 40], [32, 54, 0]].map(([x, y, r], k) => at(x, y, r, 1, B("M-12 1C-13-7-4-10 0-6C4-10 13-7 12 1C11 8 5 9 0 8C-5 9-11 8-12 1Z", k % 2 ? alt : c, { dx: -3, dy: -3, hl: [-6, -3, 1.300, 3, 60] }) + i)).join("");
export const flower = (petal, core, n = 12) => Array.from({ length: n }, (_, k) => at(32, 32, k * 360 / n, 1, F("M0-10C-7-16-6-26 0-30C6-26 7-16 0-10Z", k % 2 ? petal : dk(petal, 0.1)))).join("") + E(32, 32, 12, 12, core) + dots(spread(25, 25, 39, 39, 5, 3), 1, lt(core, 0.25));

/** Tige de romarin : aiguilles serrées, dressées, plus courtes vers la pointe. */
const rosemary = S("M32 61C30 44 33 26 32 10", "#7d6242", 2.4) + Array.from({ length: 10 }, (_, k) => [-1, 1].map(m => at(32, 55 - k * 4.6 - (m > 0 ? 2 : 0), m * (52 - k * 2.5), 1 - k * 0.045, S("M0 0V-15", "#3f6248", 3.6) + S(`M${-m * 0.6} -1V-14.5`, k % 2 ? "#6f9670" : "#5d8562", 2))).join("")).join("") + at(32, 13, 0, 0.7, S("M0 0V-13", "#3f6248", 3.8) + S("M-.5-1V-12.5", "#6f9670", 2.2)) + [[27, 27], [38, 34], [26, 41]].map(([x, y]) => E(x - 1.6, y, 2.2, 2.6, "#a9b4e0", -30) + E(x + 1.6, y, 2.2, 2.6, "#8d99cf", 30)).join("");
export const plants = {
  "Aneth": () => S("M32 62V10", "#5f8f3a", 2.200) + [[52, 1.1], [42, 1.150], [32, 1], [22, 0.75]].map(([y, s]) => [-1, 1].map(m => `<g transform="translate(32 ${y}) scale(${m * s} ${s})">` + S("M0 0C8-4 15-8 21-17M7-4L8-12M7-4L15-2M12-8L12-17M12-8L20-7M17-12L17-20M17-12L24-13", "#74ad4a", 1.900) + "</g>").join("")).join("") + S("M32 14L27 5M32 14L37 5M32 12V3", "#74ad4a", 1.900),
  "Basilic": () => S("M32 61C33 50 32 44 32 34", "#5a8a31", 2.600) + [[45, -72, 0.95, "#5d9a37"], [45, 72, 0.95, "#5d9a37"], [37, -34, 0.98, "#6ca943"], [37, 34, 0.98, "#6ca943"], [34, 0, 0.95, "#83bd55"]].map(([y, r, s, c]) => at(32, y, r, s, leaf(c, 10) + S("M0-9L6-14M0-15L5-19.500M0-9L-6-14M0-15L-5-19.500", dk(c, 0.4), 1))).join(""),
  "Ciboulette": () => [[-22, 50], [-13, 54], [-6, 57], [0, 55], [6, 58], [13, 53], [21, 49]].map(([r, l], k) => at(32 + r * 0.25, 62, r, 1, S(`M0 0C1-${l * 0.4} -1-${l * 0.7} 0-${l}`, k % 2 ? "#5a9a3c" : "#74ad4a", 3.400))).join("") + S("M24 45C29 48 35 48 40 45", "#c98a4e", 3.600),
  "Coriandre": () => bouquet("#62a041", round, 1.050),
  "Laurier": () => S("M32 63V24", "#6b5a34", 2.400) + [[52, -56, 0.95], [48, 56, 0.95], [38, -44, 1], [34, 44, 1], [26, 0, 0.9]].map(([y, r, s], k) => at(32, y, r, s, leaf(k % 2 ? "#5b7d42" : "#6b8f4e", 7) + S("M0-8L4-12M0-8L-4-12M0-15L3-18M0-15L-3-18", "#435f30", 0.900))).join(""),
  "Menthe": () => S("M32 62V30", "#4f8a45", 2.600) + [[50, -68, 0.95], [50, 68, 0.95], [39, -40, 1], [39, 40, 1], [30, 0, 0.95]].map(([y, r, s], k) => at(32, y, r, s, F("M0 0L-6-3L-5-6L-10-8L-8-11L-11-15L-8-17L-9-22L-5-23L0-31L5-23L9-22L8-17L11-15L8-11L10-8L5-6L6-3Z", k % 2 ? "#3f9a5a" : "#55ad6c") + F("M0 0L6-3L5-6L10-8L8-11L11-15L8-17L9-22L5-23L0-31Z", "#37804a") + S("M0-1V-25M0-8L-6-12M0-8L6-12M0-15L-5-19M0-15L5-19", "#a3d9ae", 1))).join(""),
  "Persil": () => bouquet("#4c9440", lobed, 0.92),
  "Romarin": () => at(-6, 1, -7, 1, rosemary) + at(17, 9, 15, 0.82, rosemary),
  "Cèpe": () => shroom("#9c6236", "#f1e3c6", { fat: 1, under: "#e6d59a" }),
  "Champignon de Paris Blanc": () => shroom("#f4ecdc", "#fbf6ea", { under: "#c9a48c" }),
  "Champignon de Paris Brun": () => shroom("#bf9063", "#f0e2c9", { i: dots([[35, 16], [29, 25], [44, 24]], 1.200, "#a3754a") }),
  "Shiitaké": () => shroom("#7d4f33", "#ecdcc0", { under: "#f1e4c8", i: S("M20 18L27 21L25 27M36 13L38 20L45 21M42 28L49 27M31 27L34 31", "#d9b48a", 1.900) }),
  "Trompette de la mort": () => [[22, 14, -10, 0.9], [44, 20, 12, 0.78]].map(([x, y, r, s]) => at(x, y, r, s, B("M-20-2C-16-9-6-4 0-8C8-10 16-8 21 0C14 10 8 24 5 48C2 51-3 51-5 48C-7 26-12 10-20-2Z", "#4c443f", { dx: -5, dy: 0, i: S("M-11 6C-5 18-2 32-1 46M9 6C5 18 3 30 2 46", "#2f2a27", 1.500) }) + F("M-20-2C-16-9-6-4 0-8C8-10 16-8 21 0C10 7-8 8-20-2Z", "#756a62") + E(0, 0, 7, 2.200, "#26211f"))).join(""),
  "Edamame": () => [[24, 24, -28], [38, 43, -12]].map(([x, y, r], k) => at(x, y, r, 1, B("M-26 2C-22-10-14-10-9-7C-4-11 4-11 8-7C14-10 22-8 26 0C22 8 14 11 8 8C3 12-4 11-9 8C-15 11-23 10-26 2Z", k ? "#7fb84f" : "#6ca943", { dx: -3, dy: -4 }) + [-13, 0, 13].map(p => E(p, 0, 5, 4.500, k ? "#a5d077" : "#95c466")).join(""))).join("") + ball(52, 18, 6, 5, "#a5d077") + ball(13, 52, 6, 5, "#a5d077"),
  "Fève": () => at(27, 22, -26, 1, B("M-26 0C-24-12 14-14 27-4C24 8-6 16-20 10C-25 8-27 4-26 0Z", "#6ca943", { dx: -3, dy: -4, i: S("M-20 2C-6 6 12 4 22-3", "#4f8a30", 1.700) })) + [[20, 47, -20], [42, 42, 24], [38, 56, 0]].map(([x, y, r]) => at(x, y, r, 0.85, B("M-14 0C-14-10 12-12 14-1C14 10-14 12-14 0Z", "#b9d47c", { dx: -3, dy: -3, i: S("M-13-3C-13 0-13 2-12 4", "#5d6e34", 3) }))).join(""),
  "Flageolet": () => beanPile("#c9d9a0", "#b5ca88"),
  "Haricot blanc": () => beanPile("#f6eedc", "#ebdfc6"),
  "Haricot noir": () => beanPile("#38323c", "#463e4a", E(0, -5, 2.400, 1.100, "#f3ead8")),
  "Haricot rouge": () => beanPile("#8f2f34", "#a23a3c", E(0, -5, 2.400, 1.100, "#f3dcd0")),
  "Lentilles Corail": () => bowl("#ee8f4e", { step: 6, w: 5, alt: "#f6a566" }),
  "Lentilles Vertes": () => bowl("#8d9145", { step: 6, w: 5, alt: "#747a36" }),
  "Pois cassés": () => bowl("#a5bd55", { step: 7, w: 6, alt: "#bcd06e", seed: 8 }),
  "Pois chiches": () => [[17, 24], [35, 18], [51, 27], [26, 38], [44, 43], [14, 47], [31, 55]].map(([x, y]) => ball(x, y, 9.500, 9.300, "#e6bf7c") + F(`M${x + 2} ${y - 9}L${x + 7} ${y - 12}L${x + 7} ${y - 5}Z`, "#e6bf7c") + S(`M${x + 3} ${y - 7}C${x} ${y - 3} ${x + 1} ${y + 3} ${x + 3} ${y + 6}`, "#b98d4b", 1.200)).join(""),
  "Amandes": () => trio(almond("#b9733c")),
  "Cacahuètes": () => at(24, 21, -26, 1.050, peanut()) + at(39, 40, 16, 1.050, peanut()) + ball(15, 48, 6, 7, "#c98a55") + ball(25, 54, 6, 5, "#c98a55"),
  "Noisettes": () => trio(hazel),
  "Noix de cajou": () => trio(cashew),
  "Noix de macadamia": () => at(21, 23, 0, 1.050, macadamia("#8a5733")) + at(45, 27, 0, 1, macadamia("#f3e6c8")) + at(31, 46, 0, 1, macadamia("#f3e6c8")),
  "Noix de pécan": () => trio(pecan),
  "Pignons de pin": () => scatter(pine, 0.88),
  "Pistaches": () => trio(pistachio, 1.120),
  "Graines de courge": () => scatter(pumpkin, 0.88),
  "Graines de tournesol": () => scatter(sunseed, 0.84),
  "Graines de chia": () => bowl("#6b655f", { step: 4, w: 2.700, alt: "#a49b8f", s: "#35302c" }, { b: BOWL.vert }),
  "Graines de lin": () => bowl("#9c5a2c", { step: 5, w: 2.800, len: 2.400, alt: "#b8743c" }, { b: BOWL.vert }),
  "Graines de pavot": () => bowl("#4a5266", { step: 3.700, w: 2.100, alt: "#6a7388", s: "#262a36" }, { b: BOWL.vert }),
  "Graines de sésame": () => bowl("#f3e2b6", { step: 4.800, w: 2.700, len: 1.700, alt: "#fbf0d2", s: "#c7a566" }, { b: BOWL.vert }),
  "Poudre d'amande": () => bowl("#f0dcb4", "powder", { b: BOWL.vert, front: at(49, 50, 34, 0.72, almond("#b9733c")) }),
  "Tahini": () => jar("#d9b57c", { lid: "#7f9c5a", em: `<g transform="translate(32 32) scale(1.900)">${[[-9, 2, -30], [0, -5, 0], [9, 2, 30], [0, 8, 0]].map(([x, y, r]) => at(x, y, r, 0.5, F("M0-10C6-4 6 6 0 9C-6 6-6-4 0-10Z", "#cfa35a"))).join("")}</g>` }),
};
export { walnut, peanut, almond, hazel, pistachio };
