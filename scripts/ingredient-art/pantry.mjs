/** Épicerie : huiles, vinaigres, sauces, épices, sucres, alcools et divers. */
import { F, S, E, R, B, at, box, el, clip, ball, leaf, dk, lt, spread, dots, mini } from "./kit.mjs";
import { bottle, jar, bowl, tub, BOWL } from "./families.mjs";
import { tomato, garlic, chili, oliveOne } from "./vegetables.mjs";
import { citrus, grapes, apple, BUNCH, slice } from "./fruits.mjs";
import { flower, walnut, peanut } from "./plants.mjs";
import { ear } from "./grains.mjs";

export const bunch = c => S("M32 20V8", "#7a5a34", 4) + grapes(c, BUNCH);
const rice = at(32, 60, 0, 1.100, ear("#d9b45a"));
const olive = oliveOne(26, 36, "#96a444", false) + at(34, 26, 50, 1, leaf("#5f8a35", 7));
const sesame = [[18, 26, -30], [32, 18, 0], [46, 26, 30], [25, 44, 14], [40, 44, -14]].map(([x, y, r]) => at(x, y, r, 1, F("M0-11C7-4 7 7 0 10C-7 7-7-4 0-11Z", "#d9a94e"))).join("");
const colza = [0, 90, 180, 270].map(a => at(32, 32, a + 45, 1, E(0, -16, 11, 14, "#f0c22e"))).join("") + E(32, 32, 7, 7, "#8aa03c");
const soy = [[18, 26], [44, 24], [31, 44]].map(([x, y]) => ball(x, y, 12, 11, "#d9b45a")).join("");
export const coco = () => ball(32, 32, 26, 25, "#7a4f30", { hl: 0 }) + E(32, 32, 20, 19, "#fbf7ec") + E(33, 33, 14, 13, "#ddd6c6");
const almondEm = F("M32 8C48 18 54 34 48 48C42 58 22 58 16 48C10 34 16 18 32 8Z", "#b9733c") + S("M32 16V50M24 24C20 36 22 44 26 50M40 24C44 36 42 44 38 50", "#8a4f24", 2.500);
const citrusEm = (c, f) => slice(32, 32, 27, c, f);
const vanilla = at(32, 32, 0, 1, [0, 72, 144, 216, 288].map(a => at(32 - 32, 0, a, 1, F("M0-4C-8-12-7-24 0-28C7-24 8-12 0-4Z", "#f3e2a0"))).join("") + E(0, 0, 6, 6, "#d9a63a"));

/** Coupelle d'épice moulue, avec l'épice entière posée devant. */
export const spice = (c, front, b = BOWL.ardoise) => bowl(c, "powder", { b, front, s: dk(c, 0.6) });
const roots = (c, cut) => at(48, 50, -18, 0.8, B("M-14 2C-16-5-8-8-3-6C-2-12 5-12 5-6C12-8 16-3 14 3C10 9-10 9-14 2Z", c, { dx: -3, dy: -3, i: S("M-8-5V6M2-6V7M8-6V6", dk(c, 0.25), 1.200) }) + E(14, 0, 3, 5, cut));
const cinnamon = at(49, 48, -30, 0.82, [[-4, 0], [5, 1]].map(([y]) => B(`M-15 ${y - 4}H15V${y + 4}H-15Z`, "#a9622f", { dx: 0, dy: -3 }) + E(15, y, 2.200, 4, "#7d431d") + S(`M14 ${y}a1 2 0 1 1 1 1`, "#d39a66", 0.900)).join(""));
/** Graines en vrac, sans contenant. */
const loose = (one, s = 1) => [[14, 18, -20], [30, 13, 34], [48, 18, -50], [22, 31, 60], [39, 31, 10], [55, 34, 36], [13, 45, 24], [30, 47, -40], [46, 48, 74], [36, 58, 8]].map(([x, y, r]) => at(x, y, r, s, one)).join("");
export const seedOne = c => B("M0-9C5-6 5 6 0 9C-5 6-5-6 0-9Z", c, { dx: -2, i: S("M0-8V8", dk(c, 0.3), 1.100) });
const driedHerb = (c, alt, front, b = BOWL.creme) => bowl(c, { step: 4.800, w: 2, len: 3.300, alt }, { b, front });
export const sprig = (c, leafC, n = 6, s = 0.200, w = 9) => S("M32 61C30 44 33 26 32 8", c, 2.200) + Array.from({ length: n }, (_, k) => [-1, 1].map(m => at(32, 54 - k * (44 / n), m * 56, s * 1.500 * (1 - k * 0.05), leaf(k % 2 ? leafC : lt(leafC, 0.12), w))).join("")).join("") + at(32, 12, 0, s * 1.500, leaf(leafC, w));
const crystals = (c, s) => bowl(c, { step: 4.600, w: 2.600, len: 0.700, alt: lt(c, 0.5), s }, { b: BOWL.bleu });
const cubes = (c) => at(47, 50, 0, 0.8, F("M-9-5L0-9L9-5L0-1Z", lt(c, 0.5)) + F("M-9-5V5L0 9V-1Z", c) + F("M9-5V5L0 9V-1Z", dk(c, 0.18)));
const choc = (c, wrap) => at(32, 32, -12, 1, B(box(-19, -27, 38, 54, 3), c, { dx: 0, dy: 0, s: dk(c, 0.1), i: [-27, -14, -1].map(y => [-19, -6.300, 6.300].map(x => R(x + 1.400, y + 1.400, 10, 10.300, 1.500, lt(c, 0.16)) + F(`M${x + 11.400} ${y + 1.400}V${y + 11.700}H${x + 1.400}L${x + 3.600} ${y + 9.400}H${x + 9.200}V${y + 3.600}Z`, dk(c, 0.22))).join("")).join("") }) + F("M-21 6L-14 2L-8 7L-1 1L6 7L13 2L21 6V28H-21Z", wrap) + F("M8 5L13 2L21 6V28H8Z", dk(wrap, 0.16)) + F("M-14 13H10V21H-14Z", "#fbf4df"));
const sachet = (c, em) => F("M14 8L18 5L22 8L26 5L30 8L34 5L38 8L42 5L46 8L50 5V60L46 57L42 60L38 57L34 60L30 57L26 60L22 57L18 60L14 57Z", c) + F("M42 5L46 8L50 5V60L46 57L42 60Z", dk(c, 0.16)) + S("M15 13H49M15 53H49", lt(c, 0.4), 1.500) + E(31, 33, 13, 13, "#fbf4df") + em;
const tube = (c, em) => at(32, 32, 28, 1, F("M-13-26H13L10 16H-10Z", c) + F("M4-26H13L10 16H3Z", dk(c, 0.2)) + F("M-14-30H14V-25H-14Z", "#c9d1cf") + B(box(-6.500, 16, 13, 12, 2), "#f6f1e2", { dx: -3, dy: 0, i: S("M-3 18V27M1 18V27", "#d3ccb8", 1.200) }) + F("M-12-14H12L11.500 2H-11.500Z", "#fbf4df")) + em;
const squeeze = (c, cap, em) => B("M20 20H44C48 24 49 30 49 38V56C49 60 47 61 44 61H20C17 61 15 60 15 56V38C15 30 16 24 20 20Z", c, { dx: -8, dy: 0, i: S("M20 30V54", lt(c, 0.45), 2.500) + R(8, 35, 50, 16, 0, "#fbf4df") + R(41, 35, 20, 16, 0, "#dfd5bd") }) + F("M20 20L24 12H40L44 20Z", cap) + F("M29 12L30.500 3H33.500L35 12Z", cap) + F("M36 12H40L44 20H38Z", dk(cap, 0.2)) + em;
const glass = (d, c, i) => B(d, c, { dx: -8, dy: 0, i });
const ice = (x, y, r, s = 1) => at(x, y, r, s, F("M-14-8L2-15L15-7L-1 1Z", "#eef7f8") + F("M-14-8L-1 1V17L-13 8Z", "#c4dfe6") + F("M15-7L-1 1V17L14 9Z", "#a3c9d4") + S("M-9-1L-6 1V6M5 5L9 3", "#ffffff", 1.700));
const cork = "#c9995c";

export const pantry = {
  "Huile d'arachide": () => bottle("oil", "#e3b95a", { cap: "#a8683a", em: peanutEm(), es: 0.300 }),
  "Huile d'olive": () => bottle("oil", "#b3a32c", { cap: "#3f5128", em: olive, es: 0.300 }),
  "Huile de coco": () => jar("#fbf9f2", { lid: "#7a4f30", em: coco(), es: 0.260 }),
  "Huile de colza": () => bottle("oil", "#f0cf4a", { cap: "#5f8f36", em: colza, es: 0.270 }),
  "Huile de noix": () => bottle("oil", "#c98a3a", { cap: "#6b4526", em: at(32, 32, 0, 1.500, walnut()), es: 0.270 }),
  "Huile de sésame": () => bottle("slim", "#a85f26", { cap: "#b3202e", em: sesame, es: 0.260 }),
  "Huile de tournesol": () => bottle("oil", "#f5dc6a", { cap: "#e0a23e", em: flower("#f0b42e", "#6b4526"), es: 0.250 }),
  "Jus de citron jaune": () => bottle("carafe", "#f8e07a", { label: "", air: [24, "#e6ebdf"] }) + mini(46, 47, 0.500, citrusEm("#f4c62c", "#f8d648")),
  "Jus de citron vert": () => bottle("carafe", "#cfdf8a", { label: "", air: [24, "#e6ebdf"] }) + mini(46, 47, 0.500, citrusEm("#79b33b", "#bcdc7c")),
  "Vinaigre balsamique": () => bottle("square", "#3b2422", { cap: cork, em: bunch("#5a2f5a"), es: 0.250 }),
  "Vinaigre de cidre": () => bottle("slim", "#e0a04a", { cap: cork, em: apple(), es: 0.240 }),
  "Vinaigre de riz": () => bottle("slim", "#eee3bf", { cap: "#c8433a", em: rice, es: 0.260 }),
  "Vinaigre de vin rouge": () => bottle("slim", "#9c2f3e", { cap: cork, em: bunch("#8e2850"), es: 0.250 }),

  "Bouillon de légumes": () => B("M5 32H59C59 47 49 57 32 57S5 47 5 32Z", "#6f8fa6", { dx: -10 }) + E(32, 32, 27, 8.500, "#8fabbf") + E(32, 32.500, 24, 6.600, "#d9b04a") + [[22, 32], [36, 30], [43, 34]].map(([x, y]) => E(x, y, 3.200, 1.600, "#ee8130")).join("") + [[29, 35], [16, 33], [48, 31]].map(([x, y]) => E(x, y, 1.900, 1.100, "#5f9c3b")).join("") + at(38, 24, 30, 0.700, leaf("#5f9c3b", 9)) + at(32, 26, -14, 0.700, leaf("#74ad47", 9)),
  "Concentré de tomate": () => tube("#c8332a", mini(34.500, 26, 0.260, tomato())),
  "Ketchup": () => squeeze("#cf3a2a", "#f6f1e2", mini(31.500, 43, 0.230, tomato())),
  "Mayonnaise": () => squeeze("#f8ebbd", "#3f73a8", ball(31.500, 43, 5.500, 5.500, "#f6b325")),
  "Miso": () => tub("#a8683a", "#b9783e", { band: R(8, 38, 50, 12, 0, "#f6f1e2") + R(43, 38, 20, 12, 0, "#dcd4c0"), em: mini(30, 44, 0.200, soy) }),
  "Moutarde": () => jar("#dcae34", { lid: "#c8433a", em: `${dots(spread(16, 16, 50, 50, 11, 3), 4, "#b98a24")}`, i: dots(spread(14, 20, 50, 60, 7, 2), 0.900, "#a87c1e") }),
  "Pesto": () => jar("#6f9c3a", { lid: "#c8a24a", i: dots(spread(14, 20, 50, 60, 6, 2), 1.400, "#4c7a2a") + dots(spread(16, 22, 50, 60, 11, 5), 1.100, "#d9dc94"), em: at(32, 56, 0, 1.600, leaf("#6ca943", 10)) }),
  "Purée de tomate": () => bottle("milk", "#d0402c", { cap: "#f6f1e2", em: tomato(), es: 0.240, lh: 17 }),
  "Sauce Soja": () => bottle("flute", "#2f1c18", { cap: "#c8332a", em: soy, es: 0.230, ly: 43, lh: 13 }),

  "Cannelle en poudre": () => spice("#b06a34", cinnamon),
  "Cardamome en poudre": () => spice("#b7a77c", [[43, 49, -20], [53, 47, 24]].map(([x, y, r]) => at(x, y, r, 1, B("M0-9C6-5 6 5 0 9C-6 5-6-5 0-9Z", "#a9bf6c", { dx: -2, i: S("M0-8V8M-3-5V5M3-5V5", "#7f964a", 1) }))).join("")),
  "Clou de girofle": () => [[15, 17, -34], [46, 15, 30], [32, 31, -6], [15, 47, 40], [49, 46, -28]].map(([x, y, r]) => at(x, y, r, 0.950, B("M-2.500-3H2.500L1.500 15H-1.500Z", "#6b3a24", { dx: -1.500, dy: 0 }) + F("M-8-8L-3-5H3L8-8L4 0H-4Z", "#7f4a2e") + ball(0, -8, 5, 5, "#94593a", {}))).join(""),
  "Cumin en poudre": () => spice("#a5793f", [[42, 50, 60], [50, 46, 20], [53, 53, 80]].map(([x, y, r]) => at(x, y, r, 0.8, seedOne("#c09a5c"))).join("")),
  "Curcuma en poudre": () => spice("#eda61f", roots("#b9793a", "#f08a1c")),
  "Curry en poudre": () => spice("#cf9a26", at(50, 55, -20, 0.560, leaf("#5b7d42", 7)) + at(50, 55, 36, 0.560, leaf("#6b8f4e", 7)) + at(50, 55, -74, 0.500, leaf("#6b8f4e", 7))),
  "Fleur de sel": () => bowl("#eef2f2", { step: 6.500, w: 4, len: 1.900, alt: "#ffffff", s: "#a9bcc4" }, { b: BOWL.ardoise }),
  "Sel": () => B("M20 22H44L50 56C50 59 48 61 45 61H19C16 61 14 59 14 56Z", "#eaf0ef", { s: "#c4d0d0", dx: -8, dy: 0, i: F("M10 36H56V64H10Z", "#ffffff") + F("M42 36H56V64H42Z", "#dde4e3") + S("M22 28L19 54", "#ffffff", 2.200) }) + B("M20 22C20 10 25 6 32 6S44 10 44 22Z", "#aebab6", { dx: -5, dy: 0 }) + dots([[27, 13], [32, 11], [37, 13], [29.500, 17], [34.500, 17]], 1.100, "#4d5a57"),
  "Gingembre": () => B("M4 40C4 32 12 30 18 32C16 22 22 14 29 17C34 20 32 27 34 30C40 24 48 20 54 25C60 31 56 39 48 40C50 47 46 54 39 53C33 52 33 46 30 44C24 50 5 50 4 40Z", "#d9b27a", { dx: -5, dy: -5, i: S("M12 32C11 37 11 41 13 46M21 32C20 38 20 42 22 47M33 30C32 35 32 40 33 45M42 25C42 30 43 36 46 40", "#b38a50", 1.500) }) + E(27, 17.500, 6, 4.300, "#f6e09c", 10) + E(53, 31, 4.600, 6.200, "#f6e09c", 8),
  "Graine de coriandre": () => loose(ball(0, 0, 6, 6, "#cda868", { i: S("M-2.500-5C-4-1-4 1-2.500 5M2-5C3.500-1 3.500 1 2 5", "#a37d3f", 0.900) }), 1.080),
  "Graines de cumin": () => loose(seedOne("#a97b40"), 1.020),
  "Graines de fenouil": () => loose(seedOne("#a9b86a"), 1.180),
  "Herbes de provence": () => driedHerb("#7f8f4e", "#a59a5a", at(48, 47, 0, 0.420, at(-32, -32, 24, 1, sprig("#8a6a3f", "#7f9c5a", 6, 0.260, 6)))),
  "Noix de muscade": () => B(el(24, 27, 18, 20), "#a8744a", { dx: -6, i: S("M16 12C20 20 14 28 18 44M26 8C30 18 24 30 28 46M35 14C38 24 34 32 36 40", "#855632", 1.500), hl: [15, 19, 2.500, 5, 20] }) + E(45, 46, 14, 12.500, "#8a5a36") + E(45, 45, 12.500, 11, "#e6c79a") + S("M36 44C40 40 42 48 45 43S51 46 55 42M38 50C42 47 44 53 48 49S52 50 54 48", "#8a5a36", 1.700),
  "Origan": () => driedHerb("#5f7a3a", "#86a052", at(48, 58, 18, 0.560, S("M0 0V-26", "#6b5a34", 2.200) + [[-6, -60], [-6, 60], [-14, -56], [-14, 56], [-21, -46], [-21, 46], [-25, 0]].map(([y, r]) => at(0, y, r, 0.420, leaf("#6ca943", 13))).join(""))),
  "Paprika doux": () => spice("#c8432a", at(48, 49, 14, 0.330, at(-32, -32, 0, 1, B("M31 18C24 12 9 14 7 28C6 42 14 58 23 59C27 60 29 57 32 57S37 60 41 59C50 58 58 42 57 28C55 14 40 12 33 18Z", "#d63c2c", {}) + F("M22 18C26 14 38 14 42 18C38 22 26 22 22 18Z", "#4f8a30") + S("M32 17V6", "#4f8a30", 5)))),
  "Piment d'Espelette": () => S("M6 10H58", "#c9a566", 2.600) + [[13, -6], [26, 4], [39, -3], [52, 6]].map(([x, r], k) => at(x, 12, r, 1, S("M0-2V5", "#6f8f38", 2.400) + B("M-6 5C-7 20-4 34 0 40C5 34 7 20 6 5C3 3-3 3-6 5Z", k % 2 ? "#b3261e" : "#c8322a", { dx: -4, dy: 0, hl: [-2.500, 14, 1.100, 5, 4] }) + F("M-6.500 6C-5 1 5 1 6.500 6C3 8-3 8-6.500 6Z", "#6f8f38"))).join(""),
  "Piment de Cayenne": () => spice("#d4502a", at(48, 49, 0, 0.480, at(-32, -32, 0, 1, chili("#c8281e")))),
  "Poivre Noir": () => loose(ball(0, 0, 6, 6, "#4a3f3a", { i: S("M-3-3C-1-1-3 1-1 3M2-4C4-1 1 1 3 4", "#2b2422", 1.100) }), 1.050),
  "Safran": () => at(32, 34, 0, 1, [[-26, -8, 20], [-14, 6, -30], [2, -12, 50], [14, 4, -14], [-4, 16, 12], [20, -10, 80], [-20, 14, 60], [8, 14, -50], [-8, -4, 100], [22, 14, 30]].map(([x, y, r], k) => at(x, y, r, 1, S("M-11 2C-5-4 3 5 9-1", k % 3 ? "#c8321e" : "#a52414", 2.300) + S("M9-1L13-4M9-1L13 1", k % 2 ? "#e8791e" : "#d9501e", 2.600))).join("")),
  "Thym": () => at(-9, 0, -8, 1, sprig("#8a6a4a", "#6f8f5a", 8, 0.230, 9)) + at(13, 4, 12, 0.92, sprig("#8a6a4a", "#7f9c66", 8, 0.230, 9)),
  "Vanille": () => at(22, 40, 0, 1, S("M-14 18C-2 6 10-8 18-30", "#2f1f1a", 4.200) + S("M-4 21C8 8 22-6 28-26", "#4a3027", 4.200) + S("M-13 16C-1 4 9-9 17-28", "#7a5444", 1.100)) + at(20, 22, 0, 0.62, [0, 60, 120, 180, 240, 300].map(a => at(0, 0, a, 1, F("M0-3C-9-10-8-24 0-29C8-24 9-10 0-3Z", a % 120 ? "#f3e6b4" : "#fbf4d6"))).join("") + E(0, 0, 6.500, 6.500, "#e0a83a")),
  "Zaatar": () => driedHerb("#7a8a42", "#a63f3a", dots([[20, 26], [30, 21], [40, 24], [26, 31], [36, 31], [46, 31]], 1.500, "#fbf0d2") + dots([[24, 23], [35, 26], [43, 28], [18, 32]], 1.300, "#a02f3a"), BOWL.terre),
  "Ail en poudre": () => spice("#efe3c2", mini(49, 48, 0.380, garlic("#f7ecd6"))),
  "Baie de genièvre": () => S("M8 16C24 12 40 18 58 10", "#7a5a34", 2.600) + S("M16 14L12 5M22 14L24 5M32 15L30 5M40 15L44 5M49 13L54 4M18 15L10 22M46 14L52 21", "#5b7d5a", 2.400) + [[20, 31], [41, 29], [30, 47], [51, 45], [12, 49]].map(([x, y]) => ball(x, y, 9, 9, "#3f4a6b", { i: S(`M${x - 3} ${y - 2}L${x} ${y + 1}L${x + 3} ${y - 2}M${x} ${y + 1}V${y + 4}`, "#6b789c", 1.300) })).join(""),
  "Extrait de vanille": () => bottle("slim", "#5a3320", { cap: "#2b2422", em: at(32, 32, 0, 1, vanilla), es: 0.260 }),

  "Bicarbonate de soude": () => F("M14 14L22 6H52L46 14Z", "#a9c4d4") + F("M14 14H46V60H14Z", "#6f9cb8") + F("M46 14L52 6V52L46 60Z", "#4f7a96") + F("M14 26H46V44H14Z", "#fbf8ee") + F("M46 26L52 18V36L46 44Z", "#d6d6ca") + dots([[22, 32], [28, 36], [34, 31], [39, 37], [24, 39], [32, 40]], 1.900, "#6f9cb8"),
  "Levure chimique": () => sachet("#d9668a", F("M24 39C20 34 24 28 28 29C30 23 38 25 37 30C42 30 42 37 38 39Z", "#e6b772") + S("M27 34C29 32 31 33 32 35", "#b98044", 1.300)),
  "Sucre vanillé": () => sachet("#e0b04a", at(31, 33, 0, 0.340, vanilla)),
  "Chocolat au lait": () => choc("#8f5a38", "#6f8fa6"),
  "Chocolat Blanc": () => choc("#f3e3bd", "#e0a23e"),
  "Chocolat Noir": () => choc("#4a2c22", "#b3342c"),

  "Cassonade": () => bowl("#c98a45", { step: 4.400, w: 2.600, len: 0.700, alt: "#e0ac6a" }, { b: BOWL.bleu, front: cubes("#c98a45") }),
  "Muscovado": () => bowl("#6b3f26", { step: 4.200, w: 2.700, len: 0.700, alt: "#8a5636" }, { b: BOWL.bleu, front: cubes("#6b3f26") }),
  "Sucre Blanc": () => crystals("#f6f6f2", "#b4bec2") + cubes("#f1f1ec"),
  "Sucre glace": () => bowl("#ffffff", "powder", { b: BOWL.prune, s: "#b9a9b4" }) + dots([[10, 28], [16, 20], [48, 18], [55, 27], [32, 11], [22, 13], [42, 12]], 1.100, "#cfd3cf"),
  "Miel": () => B("M14 24C14 18 20 17 32 17S50 18 50 24L53 48C53 58 46 61 32 61S11 58 11 48Z", "#eda628", { dx: -9, dy: 0, i: S("M17 28L15 48", "#fbd98a", 2.600) + F("M23 35L32 30L41 35V46L32 51L23 46Z", "#fbf0d2") + F("M28 38L32 35.500L36 38V43L32 45.500L28 43Z", "#eda628") }) + E(32, 18, 17, 4, "#fbd98a") + at(43, 13, 32, 1, S("M0 3V-14", "#a8683a", 3.200) + B(el(0, 6, 5.500, 7.500), "#c98440", { dx: -2, i: S("M-6 2H6M-6 6H6M-6 10H6", "#8a5528", 1.300) })),
  "Sirop d'agave": () => bottle("slim", "#e0a83a", { cap: "#5f8f36", em: [-60, -30, 0, 30, 60].map(a => at(32, 52, a, 1.300, leaf("#6f9c6a", 5))).join(""), es: 0.260 }),
  "Sirop d'érable": () => bottle("carafe", "#a8541e", { label: "", neck: S("M20 34C17 40 17 48 20 54", "#e0935a", 2.200) }) + S("M43 12C54 10 56 24 47 27", "#a8541e", 4) + B(box(21, 2, 23, 8, 2.500), "#5a3320", { dx: -5, dy: 0 }) + mini(32, 44, 0.360, F("M32 4L38 14L46 10L44 24L56 20L53 28L60 33L44 44L45 50L34 48V60H30V48L19 50L20 44L4 33L11 28L8 20L20 24L18 10L26 14Z", "#e2502c")),

  "Amaretto": () => bottle("square", "#b8662a", { cap: "#2b2422", em: almondEm, es: 0.270 }),
  "Bière": () => bottle("wine", "#8a5222", { cap: "#d9b04a", em: at(32, 60, 0, 1.150, ear("#dba63f")), es: 0.250, neck: R(24, 16, 20, 7, 0, "#fbf4df") }),
  "Cidre": () => bottle("wine", "#7f9148", { cap: cork, em: apple(), es: 0.250, neck: S("M27 14H37M27 18H37", "#e0c26a", 2) }),
  "Kirsch": () => bottle("flute", "#e3ebe6", { cap: "#b3202e", ly: 43, lh: 14, em: S("M22 40C24 24 32 14 44 8M44 42C46 26 45 16 44 8", "#5f8f36", 4) + ball(20, 44, 12, 12, "#b3202e") + ball(45, 46, 12, 12, "#c92a35"), es: 0.210 }),
  "Rhum": () => bottle("square", "#d08a3a", { cap: cork, em: S("M22 60V8M34 60V12M46 60V8", "#7fae4e", 7) + S("M18 22H26M18 40H26M30 28H38M30 46H38M42 22H50M42 40H50", "#4f7a30", 3), es: 0.250 }),
  "Vin Blanc": () => bottle("wine", "#b9c06a", { cap: "#d9b04a", em: bunch("#b9c548"), es: 0.250 }),
  "Vin Rouge": () => bottle("wine", "#4a1f2c", { cap: "#a32c3a", em: bunch("#8e2850"), es: 0.250 }),
  "Whisky": () => glass("M9 22H55L51 56C51 59 49 61 46 61H18C15 61 13 59 13 56Z", "#c9d6d6", F("M8 36H58V56H8Z", "#d98a2c") + F("M42 36H58V56H42Z", "#b56a1c") + F("M9 36H54V39H9Z", "#efb25a")) + clip("M9 22H55L51 57H13Z", ice(24, 38, -8, 0.95) + ice(42, 41, 14, 0.8)) + S("M15 27L18 53", "#ffffff", 2),

  "Cacao en poudre": () => spice("#6b3f2a", at(47, 48, 62, 0.62, B("M0-19C10-15 13-4 11 6C9 15 4 19 0 19S-9 15-11 6C-13-4-10-15 0-19Z", "#a8562e", { dx: -4, i: S("M-5-15C-9-4-8 8-4 16M0-18V18M5-15C9-4 8 8 4 16", "#7a3819", 1.700) })), BOWL.creme),
  "Chips": () => [[22, 21, -20], [45, 24, 26], [30, 44, 8], [50, 47, -14]].map(([x, y, r], k) => at(x, y, r, k === 3 ? 0.72 : 1, B("M-16 2C-18-8-6-13 4-11C14-10 19-2 14 6C8 13-12 12-16 2Z", k % 2 ? "#f3c556" : "#f6d272", { s: "#cf952e", dx: -3, dy: -4, i: S("M-11-2C-4-8 6-6 11-1", "#fbe5a4", 2.200) + dots([[-6, 5], [2, 2], [8, 4], [-2, 7]], 0.900, "#b87c22") }))).join(""),
  "Eau": () => glass("M12 8H52L47 56C46.500 59 45 61 42 61H22C19 61 17.500 59 17 56Z", "#dfecee", F("M8 22H56V64H8Z", "#8fc9dc") + F("M43 22H56V64H43Z", "#64abc4") + E(32, 22, 19, 3.200, "#c4e5ee") + S("M19 28L22 53", "#e3f4f8", 2.600) + E(36, 38, 2.200, 2.200, "#c4e5ee") + E(31, 47, 1.500, 1.500, "#c4e5ee")),
  "Glaçon": () => ice(23, 22, -10, 1.150) + ice(44, 40, 14, 1.080),
  "Harissa": () => tube("#e0a62c", mini(34.500, 26, 0.300, chili("#c8281e"))),
  "Lait de coco": () => at(-6, -4, 0, 0.92, ball(32, 34, 27, 27, "#7a4f30", { hl: 0, i: S("M12 22L20 18M22 12L30 11M10 38L16 34M14 50L20 45M30 58L36 54", "#5a3820", 1.600) }) + E(34, 28, 22, 15, "#fdfaf2") + E(34, 30, 17.500, 11, "#ded8ca") + E(34, 31.500, 15.500, 8.800, "#ffffff")) + F("M50 38C57 46 60 50 60 54A9.500 8.500 0 0 1 41 54C41 50 44 46 50 38Z", "#ffffff") + F("M50 38C57 46 60 50 60 54A9.500 8.500 0 0 1 50 62.500C56 56 55 48 50 38Z", "#d3dad6"),
  "Tofu": () => F("M6 26L20 14H58L44 26Z", "#fffdf4") + F("M6 26H44V50H6Z", "#f3ecd8") + F("M44 26L58 14V38L44 50Z", "#d6ccb0") + S("M25 26L39 14M25 26V50M6 38H44L58 26", "#dcd2b6", 1.300) + dots(spread(9, 29, 42, 48, 9, 3), 0.700, "#d9cfb4") + at(50, 57, -70, 0.500, leaf("#6ca943", 6)) + at(48, 58, -30, 0.500, leaf("#7fb84f", 6)),
};
function peanutEm() { return at(32, 32, -30, 1.350, peanut()); }
