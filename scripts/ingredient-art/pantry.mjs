/** Épicerie : huiles, vinaigres, sauces, épices, sucres, alcools et divers. */
import { F, S, E, R, B, at, box, ball, leaf, dk, lt, spread, dots, mini } from "./kit.mjs";
import { bottle, jar, bowl, tub, BOWL } from "./families.mjs";
import { tomato, garlic, chili, oliveOne } from "./vegetables.mjs";
import { grapes, apple, BUNCH, slice } from "./fruits.mjs";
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
export const seedOne = c => B("M0-9C5-6 5 6 0 9C-5 6-5-6 0-9Z", c, { dx: -2, i: S("M0-8V8", dk(c, 0.3), 1.100) });
const driedHerb = (c, alt, front, b = BOWL.creme) => bowl(c, { shape: "leaf", step: 4.4, w: 2.4, len: 2.4, alt }, { b, front });
export const sprig = (c, leafC, n = 6, s = 0.200, w = 9) => S("M32 61C30 44 33 26 32 8", c, 2.200) + Array.from({ length: n }, (_, k) => [-1, 1].map(m => at(32, 54 - k * (44 / n), m * 56, s * 1.500 * (1 - k * 0.05), leaf(k % 2 ? leafC : lt(leafC, 0.12), w))).join("")).join("") + at(32, 12, 0, s * 1.500, leaf(leafC, w));
const cubes = (c) => at(47, 50, 0, 0.8, F("M-9-5L0-9L9-5L0-1Z", lt(c, 0.5)) + F("M-9-5V5L0 9V-1Z", c) + F("M9-5V5L0 9V-1Z", dk(c, 0.18)));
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

  "Miso": () => tub("#a8683a", "#b9783e", { band: R(8, 38, 50, 12, 0, "#f6f1e2") + R(43, 38, 20, 12, 0, "#dcd4c0"), em: mini(30, 44, 0.200, soy) }),
  "Moutarde": () => jar("#dcae34", { lid: "#c8433a", em: `${dots(spread(16, 16, 50, 50, 11, 3), 4, "#b98a24")}`, i: dots(spread(14, 20, 50, 60, 7, 2), 0.900, "#a87c1e") }),
  "Pesto": () => jar("#6f9c3a", { lid: "#c8a24a", i: dots(spread(14, 20, 50, 60, 6, 2), 1.400, "#4c7a2a") + dots(spread(16, 22, 50, 60, 11, 5), 1.100, "#d9dc94"), em: at(32, 56, 0, 1.600, leaf("#6ca943", 10)) }),
  "Purée de tomate": () => bottle("milk", "#d0402c", { cap: "#f6f1e2", em: tomato(), es: 0.240, lh: 17 }),
  "Sauce Soja": () => bottle("flute", "#2f1c18", { cap: "#c8332a", em: soy, es: 0.230, ly: 43, lh: 13 }),

  "Cannelle en poudre": () => spice("#b06a34", cinnamon),
  "Cardamome en poudre": () => spice("#b7a77c", [[43, 49, -20], [53, 47, 24]].map(([x, y, r]) => at(x, y, r, 1, B("M0-9C6-5 6 5 0 9C-6 5-6-5 0-9Z", "#a9bf6c", { dx: -2, i: S("M0-8V8M-3-5V5M3-5V5", "#7f964a", 1) }))).join("")),
  "Cumin en poudre": () => spice("#a5793f", [[42, 50, 60], [50, 46, 20], [53, 53, 80]].map(([x, y, r]) => at(x, y, r, 0.8, seedOne("#c09a5c"))).join("")),
  "Curcuma en poudre": () => spice("#eda61f", roots("#b9793a", "#f08a1c")),
  "Curry en poudre": () => spice("#cf9a26", at(50, 55, -20, 0.560, leaf("#5b7d42", 7)) + at(50, 55, 36, 0.560, leaf("#6b8f4e", 7)) + at(50, 55, -74, 0.500, leaf("#6b8f4e", 7))),
  "Fleur de sel": () => bowl("#e9f0f2", { shape: "cube", step: 3.9, w: 2.9, alt: "#f8fbfb", s: "#7f97a4" }, { b: BOWL.ardoise }),
  "Herbes de provence": () => driedHerb("#7f8f4e", "#a59a5a", at(48, 47, 0, 0.420, at(-32, -32, 24, 1, sprig("#8a6a3f", "#7f9c5a", 6, 0.260, 6)))),
  "Origan": () => driedHerb("#5f7a3a", "#86a052", at(48, 58, 18, 0.560, S("M0 0V-26", "#6b5a34", 2.200) + [[-6, -60], [-6, 60], [-14, -56], [-14, 56], [-21, -46], [-21, 46], [-25, 0]].map(([y, r]) => at(0, y, r, 0.420, leaf("#6ca943", 13))).join(""))),
  "Paprika doux": () => spice("#c8432a", at(48, 49, 14, 0.330, at(-32, -32, 0, 1, B("M31 18C24 12 9 14 7 28C6 42 14 58 23 59C27 60 29 57 32 57S37 60 41 59C50 58 58 42 57 28C55 14 40 12 33 18Z", "#d63c2c", {}) + F("M22 18C26 14 38 14 42 18C38 22 26 22 22 18Z", "#4f8a30") + S("M32 17V6", "#4f8a30", 5)))),
  "Piment de Cayenne": () => spice("#d4502a", at(48, 49, 0, 0.480, at(-32, -32, 0, 1, chili("#c8281e")))),
  "Zaatar": () => driedHerb("#7a8a42", "#a63f3a", [[20, 27, 20], [30, 20, -40], [40, 25, 65], [26, 32, 110], [36, 31, 10], [46, 32, -30], [16, 33, 50], [33, 26, 150], [25, 25, -15], [41, 34, 95]].map(([x, y, r]) => at(x, y, r, 0.8, S("M-2.6 0C-1-1 1-1.7 2-1C3-.4 3 .4 2 1C1 1.7-1 1-2.6 0Z", "#4f5528", 0.9) + F("M-2.6 0C-1-1 1-1.7 2-1C3-.4 3 .4 2 1C1 1.7-1 1-2.6 0Z", "#f8ebc6"))).join("") + F("M23 21l2 .3-.6 1.700-1.700-.4ZM35 23l1.800-.6.5 1.800-1.700.5ZM43 28l1.900.5-.8 1.700-1.700-.5ZM18 30l1.700-.8.7 1.800-1.900.5ZM30 28l1.800.3-.5 1.700-1.800-.4ZM38 35l1.800-.6.3 1.700-1.700.4Z", "#b23a45"), BOWL.terre),
  "Ail en poudre": () => spice("#efe3c2", mini(49, 48, 0.380, garlic("#f7ecd6"))),
  "Extrait de vanille": () => bottle("slim", "#5a3320", { cap: "#2b2422", em: at(32, 32, 0, 1, vanilla), es: 0.260 }),

  "Cassonade": () => bowl("#c98a45", { sand: 1.25, alt: "#e3b273", sparkle: "#ffe9bd" }, { b: BOWL.bleu, front: cubes("#c98a45") }),
  "Muscovado": () => bowl("#6b3f26", { sand: 1.15, alt: "#8a5636", sparkle: "#b98558" }, { b: BOWL.bleu, front: cubes("#6b3f26") }),
  "Sucre Blanc": () => bowl("#f4f6f6", { sand: 0.9, alt: "#ffffff", s: "#93a6b0" }, { b: BOWL.bleu, front: cubes("#f1f1ec") }),
  "Sucre glace": () => bowl("#ffffff", "powder", { b: BOWL.prune, s: "#b9a9b4" }) + dots([[10, 28], [16, 20], [48, 18], [55, 27], [32, 11], [22, 13], [42, 12]], 1.100, "#cfd3cf"),
  "Sirop d'agave": () => bottle("slim", "#e0a83a", { cap: "#5f8f36", em: [-60, -30, 0, 30, 60].map(a => at(32, 52, a, 1.300, leaf("#6f9c6a", 5))).join(""), es: 0.260 }),
  "Sirop d'érable": () => bottle("carafe", "#a8541e", { label: "", neck: S("M20 34C17 40 17 48 20 54", "#e0935a", 2.200) }) + S("M43 12C54 10 56 24 47 27", "#a8541e", 4) + B(box(21, 2, 23, 8, 2.500), "#5a3320", { dx: -5, dy: 0 }) + mini(32, 44, 0.360, F("M32 4L38 14L46 10L44 24L56 20L53 28L60 33L44 44L45 50L34 48V60H30V48L19 50L20 44L4 33L11 28L8 20L20 24L18 10L26 14Z", "#e2502c")),

  "Amaretto": () => bottle("square", "#b8662a", { cap: "#2b2422", em: almondEm, es: 0.270 }),
  "Bière": () => bottle("wine", "#8a5222", { cap: "#d9b04a", em: at(32, 60, 0, 1.150, ear("#dba63f")), es: 0.250, neck: R(24, 16, 20, 7, 0, "#fbf4df") }),
  "Cidre": () => bottle("wine", "#7f9148", { cap: cork, em: apple(), es: 0.250, neck: S("M27 14H37M27 18H37", "#e0c26a", 2) }),
  "Kirsch": () => bottle("flute", "#e3ebe6", { cap: "#b3202e", ly: 43, lh: 14, em: S("M22 40C24 24 32 14 44 8M44 42C46 26 45 16 44 8", "#5f8f36", 4) + ball(20, 44, 12, 12, "#b3202e") + ball(45, 46, 12, 12, "#c92a35"), es: 0.210 }),
  "Rhum": () => bottle("square", "#d08a3a", { cap: cork, em: S("M22 60V8M34 60V12M46 60V8", "#7fae4e", 7) + S("M18 22H26M18 40H26M30 28H38M30 46H38M42 22H50M42 40H50", "#4f7a30", 3), es: 0.250 }),
  "Vin Blanc": () => bottle("wine", "#b9c06a", { cap: "#d9b04a", em: bunch("#b9c548"), es: 0.250 }),
  "Vin Rouge": () => bottle("wine", "#4a1f2c", { cap: "#a32c3a", em: bunch("#8e2850"), es: 0.250 }),

  "Cacao en poudre": () => spice("#6b3f2a", at(47, 48, 62, 0.62, B("M0-19C10-15 13-4 11 6C9 15 4 19 0 19S-9 15-11 6C-13-4-10-15 0-19Z", "#a8562e", { dx: -4, i: S("M-5-15C-9-4-8 8-4 16M0-18V18M5-15C9-4 8 8 4 16", "#7a3819", 1.700) })), BOWL.creme),
};
function peanutEm() { return at(32, 32, -30, 1.350, peanut()); }
