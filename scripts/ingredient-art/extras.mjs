/** Ingrédients ajoutés depuis les recettes : même style, tirés des familles existantes. */
import { F, S, E, R, B, at, box, el, ball, leaf, dk, lt, spread, dots, mini } from "./kit.mjs";
import { bottle, jar, bowl, tub, BOWL } from "./families.mjs";
import { ear } from "./grains.mjs";
import { slice } from "./fruits.mjs";
import { bunch, spice, seedOne, coco } from "./pantry.mjs";
import { chili } from "./vegetables.mjs";
import { refinedNuts } from "./refined-nuts.mjs";
import { refinedOrchard } from "./refined-orchard.mjs";
import { hazel, pistachio } from "./plants.mjs";

/** Cuisse confite : chair dorée, os court. */
const confitLeg = () => at(32, 32, -38, 1, S("M0 14V27", "#f6eedd", 6) + E(-3, 28, 4, 3.6, "#f6eedd") + E(3, 28, 4, 3.6, "#e3d7be")
  + B("M0-28C14-29 20-16 17-4C15 6 8 10 5 18H-5C-8 10-15 6-17-4C-20-16-14-29 0-28Z", "#c47a35", { dx: -5, dy: -3, i: S("M-9-16C-4-20 4-20 10-15M-11-7C-5-11 5-11 11-6M-6 3C-2 0 3 0 7 3", "#8f4f1e", 1.6) + dots([[-6, -12], [4, -9], [-2, -2], [7, -18]], 0.9, "#7a3f18"), hl: [-9, -14, 2.6, 6, 18] }));

/** Grain de café, sillon clair. */
const coffeeBean = (x, y, r, s = 1) => at(x, y, r, s, B(el(0, 0, 7, 10), "#6b4028", { dx: -2, i: S("M0-10C4-4-4 4 0 10", "#3c2114", 1.8) }));
/** Rose épanouie, centrée sur l'origine. */
const rose = (c = "#d9718a") => [0, 72, 144, 216, 288].map((a, k) => at(0, 0, a, 1, F("M0 3C-15 1-15-17 0-20C15-17 15 1 0 3Z", k % 2 ? c : dk(c, 0.12)))).join("")
  + ball(0, 0, 11, 11, lt(c, 0.12), { hl: 0 }) + S("M-6 2C-6-7 6-8 6 0C6 6-2 6-2 1C-2-2 2-2 2 0", dk(c, 0.35), 1.8);
const pistachioEm = at(32, 32, -14, 1.7, pistachio);
/** Oie blanche de profil, emblème de bocal. */
const goose = F("M10 40C10 28 24 26 34 30C40 30 41 24 40 16C39 6 53 4 54 13L62 17L53 19C52 28 54 34 50 42C46 54 18 56 10 40Z", "#fffdf6") + F("M53 11L62 17L53 19Z", "#e58a2c") + S("M18 38C26 46 36 44 40 36", "#b9c3bd", 3) + S("M27 52V61M36 51V61", "#e58a2c", 3) + E(47, 12, 2, 2, "#2b2422");

export const extras = {
  "Graisse de canard": () => jar("#f4e6b8", { lid: "#5b7d42", em: confitLeg(), es: 0.27 }),
  "Riz carnaroli": () => bowl("#faf3e0", { shape: "grain", step: 5.6, w: 3.8, len: 3.2, alt: "#fffdf4", s: "#c9b88f" }, { b: BOWL.terre, back: at(48, 48, 18, 0.92, ear("#d9b45a")) }),
  "Farine de noisette": () => bowl("#dfc49a", "powder", { b: BOWL.vert, s: "#9a7448", front: at(51, 50, 18, 0.62, hazel) + at(39, 54, -16, 0.5, hazel) }),
  "Vinaigre de xérès": () => bottle("slim", "#a85c22", { cap: "#2b2422", em: bunch("#d9c25a"), es: 0.25 }),
  "Épices pour chili": () => spice("#a8431f", at(43, 50, 0, 0.46, at(-32, -32, 0, 1, chili("#c8281e"))) + [[53, 47, 24], [56, 53, 70], [51, 56, -20]].map(([x, y, r]) => at(x, y, r, 0.62, seedOne("#c09a5c"))).join(""), BOWL.creme),
  "Quatre-épices": () => spice("#7f5434", mini(42, 51, 0.3, refinedNuts["Noix de muscade"]()) + at(53, 48, 30, 0.72, B("M-2.5-3H2.5L1.5 15H-1.5Z", "#6b3a24", { dx: -1.5, dy: 0 }) + F("M-8-8L-3-5H3L8-8L4 0H-4Z", "#7f4a2e") + ball(0, -8, 5, 5, "#94593a")) + ball(33, 55, 3, 3, "#4a3f3a") + ball(50, 57, 3, 3, "#4a3f3a")),
  "Sumac": () => bowl("#8e2a3a", { shape: "flake", step: 3.6, w: 2.4, len: 0.7, alt: "#b04050", s: "#571722" }, { b: BOWL.creme, front: S("M52 59C50 53 49 48 50 42", "#7a5a34", 1.8) + [[50, 41], [46, 44], [54, 44], [47, 49], [53, 49], [50, 46]].map(([x, y]) => ball(x, y, 3.1, 3.1, "#a52f40")).join("") }),
  "Flocons de piment": () => bowl("#c8321e", { shape: "flake", step: 4.6, w: 3, len: 2, alt: "#e2552f", s: "#6b140c" }, { b: BOWL.ardoise, front: at(48, 49, 0, 0.46, at(-32, -32, 0, 1, chili("#b3261e"))) }),
  "Coriandre en poudre": () => spice("#c7a66c", [[41, 51], [49, 47], [54, 54], [46, 56]].map(([x, y]) => ball(x, y, 4, 4, "#d6b272", { i: S(`M${x - 1.5} ${y - 3}C${x - 2.5} ${y - 1} ${x - 2.5} ${y + 1} ${x - 1.5} ${y + 3}`, "#a37d3f", 0.8) })).join("")),
  "Citron confit": () => jar("#f3e3a0", { lid: "#7f9c5a", i: [[22, 30, 10], [42, 34, 11], [25, 50, 11], [46, 54, 9]].map(([x, y, r]) => slice(x, y, r, "#e8b41e", "#f3cd45")).join("") }),
  "Noix de coco râpée": () => bowl("#fbf8ee", { shape: "leaf", step: 4.4, w: 2, len: 4.6, alt: "#ffffff", s: "#b9ad97" }, { b: BOWL.bleu, back: at(47, 17, 0, 0.56, at(-32, -32, 0, 1, coco())) }),
  "Vergeoise": () => bowl("#a5672f", { sand: 1, alt: "#bd8145", s: "#6d3f1a", sparkle: "#d9a468" }, { b: BOWL.creme, front: at(41, 25, 38, 1, S("M0-4V-22", "#c9995c", 3.6) + B(el(0, 4, 7, 9.5), "#d9ab6c", { dx: -2 }) + E(0, 3, 5, 7, "#8f5626")) }),
  "Vin jaune": () => bottle("square", "#d9a52c", { cap: "#7a2f2a", em: bunch("#c9b83e"), es: 0.26 }),
  "Café instantané": () => jar("#6f432a", { lid: "#b3372c", em: mini(32, 32, 1, coffeeBean(22, 30, -24, 1.7) + coffeeBean(43, 35, 18, 1.7)), es: 0.27, i: dots(spread(14, 21, 50, 58, 4.2, 5), 0.9, "#9a6540") }),
  "Thé noir": () => bowl("#5a3b2a", { shape: "leaf", step: 4.6, w: 1.9, len: 4.4, alt: "#8a5a38", s: "#27170f" }, { b: BOWL.vert, front: at(43, 57, 38, 0.72, leaf("#6b9a48", 8)) + at(43, 57, 82, 0.62, leaf("#7fae58", 8)) }),
  "Fromage frais": () => tub("#8fb3c4", "#fffaf0", { band: R(8, 37, 50, 13, 0, "#fbf4df") + R(43, 37, 20, 13, 0, "#dfd5bd"), em: at(26, 49, 32, 0.42, leaf("#6b9a48", 8)) + at(33, 49, -4, 0.42, leaf("#7fae58", 8)) }),
  "Pâte de pistache": () => jar("#93ad4c", { lid: "#5a3f2b", em: pistachioEm, es: 0.3 }),
  "Pâte à tartiner pistache": () => tub("#f1e6cc", "#a9bf62", { band: R(8, 38, 50, 12, 0, "#7f9c4a") + R(43, 38, 20, 12, 0, "#66803a"), em: mini(30, 44, 0.24, pistachioEm) }) + at(47, 13, 34, 1, S("M0 4V-14", "#c9d1cf", 3)),
  "Eau de rose": () => bottle("carafe", "#f3c3cb", { label: "", air: [24, "#eef0e8"] }) + at(43, 47, 0, 0.72, rose()) + at(29, 57, -70, 0.42, leaf("#6b9a48", 9)),
  "Mélasse de grenade": () => bottle("slim", "#6e1f2c", { cap: "#2b2422", label: "" }) + mini(45, 46, 0.52, refinedOrchard["Grenade"]()),
  "Liqueur de pistache": () => bottle("flute", "#b9c870", { cap: "#8a6a35", em: pistachioEm, es: 0.24 }),
  "Poivre blanc": () => bowl("#efe4c8", { step: 6.4, w: 5.4, len: 0, alt: "#fbf4e0", s: "#b8a67e" }, { b: BOWL.ardoise, front: ball(47, 55, 4.4, 4.4, "#f1e6ca") + ball(56, 52, 4, 4, "#e4d6b2") + ball(53, 59, 3.6, 3.6, "#f7eed8") }),
  "Graisse d'oie": () => jar("#fbf3d6", { lid: "#5f7f93", label: "#a9c1cc", em: goose, es: 0.27 }),
  "Sirop de datte": () => bottle("carafe", "#5a2a18", { label: "", neck: S("M20 34C17 40 17 48 20 54", "#a8623c", 2.2) }) + B(box(21, 2, 23, 8, 2.5), "#d9a441", { dx: -5, dy: 0 }) + mini(45, 48, 0.5, refinedOrchard["Datte"]()),
  "Mirin": () => bottle("slim", "#e3b85a", { cap: "#3f6b57", em: at(32, 60, -16, 1, ear("#d9b45a")) + at(32, 60, 18, 0.95, ear("#c79a3e")), es: 0.25 }),
};
