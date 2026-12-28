/** Ingrédients ajoutés depuis les recettes : même style, tirés des familles existantes. */
import { F, S, E, R, B, at, box, el, clip, ball, leaf, dk, lt, spread, dots, mini } from "./kit.mjs";
import { bottle, jar, bowl, BOWL } from "./families.mjs";
import { animals, minced, slab, FAT } from "./animals.mjs";
import { ear } from "./grains.mjs";
import { slice } from "./fruits.mjs";
import { bunch, spice, seedOne, sprig, coco, pantry } from "./pantry.mjs";
import { chili } from "./vegetables.mjs";
import { hazel } from "./plants.mjs";

const PASTA = "#efc76a";
/** Pâtes longues creuses en botte : le trou se voit au bout de chaque brin. */
const hollowBundle = (width, count, tie) => at(32, 32, 42, 1, Array.from({ length: count }, (_, k) => {
  const x = (k - (count - 1) / 2) * (24 / count), c = k % 2 ? PASTA : dk(PASTA, 0.14);
  return S(`M${(x * 1.15).toFixed(1)} -27L${(x * 0.7).toFixed(1)} 0L${(x * 1.15).toFixed(1)} 27`, c, width) + E(x * 1.15, -27.5, width * 0.5, width * 0.42, lt(PASTA, 0.4)) + E(x * 1.15, -27.5, width * 0.27, width * 0.22, dk(PASTA, 0.6));
}).join("") + R(-10, -4, 20, 8, 2.5, tie) + R(4, -4, 6, 8, 2, dk(tie, 0.2)));
/** Cuisse confite : chair dorée, os court. */
const confitLeg = () => at(32, 32, -38, 1, S("M0 14V27", "#f6eedd", 6) + E(-3, 28, 4, 3.6, "#f6eedd") + E(3, 28, 4, 3.6, "#e3d7be")
  + B("M0-28C14-29 20-16 17-4C15 6 8 10 5 18H-5C-8 10-15 6-17-4C-20-16-14-29 0-28Z", "#c47a35", { dx: -5, dy: -3, i: S("M-9-16C-4-20 4-20 10-15M-11-7C-5-11 5-11 11-6M-6 3C-2 0 3 0 7 3", "#8f4f1e", 1.6) + dots([[-6, -12], [4, -9], [-2, -2], [7, -18]], 0.9, "#7a3f18"), hl: [-9, -14, 2.6, 6, 18] }));
/** Feuille de lasagne : bords ondulés, vue de biais. */
const lasagnaSheet = (y, c) => F(`M8 ${y + 14}Q5 ${y + 9} 11 ${y + 7}Q12 ${y + 2} 18 ${y + 2}Q20 ${y - 3} 26 ${y - 3}Q29 ${y - 8} 35 ${y - 7}L59 ${y + 3}Q61 ${y + 8} 55 ${y + 9}Q53 ${y + 14} 47 ${y + 14}Q45 ${y + 19} 38 ${y + 19}Q36 ${y + 24} 30 ${y + 23}Z`, c);
const fingerBiscuit = B(box(-8, -27, 16, 54, 8), "#ecbf79", { dx: -3, dy: -2, i: dots(spread(-6, -22, 7, 22, 5, 4), 1.1, "#fffaf0") + S("M-3-22C-5-8-5 8-3 22", "#f8dca8", 1.8) });
const cocoaBean = (x, y, r, s = 1) => at(x, y, r, s, B(el(0, 0, 7, 10), "#7a4228", { dx: -2, i: S("M-2-9C-4-3-4 3-2 9M3-8C4-3 4 3 3 8", "#542a17", 1.1) }));
const braisingCube = (x, y, s = 1) => at(x, y, 0, s, F("M-13-6L-1-12L13-7L1 0Z", "#cf5a50") + F("M-13-6L1 0V14L-13 7Z", "#b03a36") + F("M13-7L1 0V14L13 6Z", "#7d2426") + S("M-9-1C-5 1-4 4 0 5M-7-7C-2-8 2-5 7-7", FAT, 1.7));

export const extras = {
  "Boeuf à braiser": () => braisingCube(22, 21, 1.15) + braisingCube(45, 27, 1.05) + braisingCube(29, 45, 1.15),
  "Porc haché": () => minced("#dd8f86", "#f6d6ca"),
  "Cuisse de canard confit": confitLeg,
  "Graisse de canard": () => jar("#f4e6b8", { lid: "#5b7d42", em: confitLeg(), es: 0.27 }),
  "Lasagne": () => [[25, "#cf9f42"], [19, "#f3d27e"], [13, "#d9ab50"], [8, "#f7dc95"]].map(([y, c]) => lasagnaSheet(y + 5, c)).join("") + S("M24 17L45 26M18 22L39 31", "#dcb35a", 1.4),
  "Bucatini": () => hollowBundle(3.6, 7, "#c8433a"),
  "Ziti": () => hollowBundle(5.6, 4, "#5b7d42"),
  "Riz carnaroli": () => bowl("#faf3e0", { step: 5.6, w: 3.8, len: 3.2, alt: "#fffdf4", s: "#c9b88f" }, { b: BOWL.terre, back: at(48, 48, 18, 0.92, ear("#d9b45a")) }),
  "Farine de noisette": () => bowl("#dfc49a", "powder", { b: BOWL.vert, s: "#9a7448", front: at(51, 50, 18, 0.62, hazel) + at(39, 54, -16, 0.5, hazel) }),
  "Vinaigre de xérès": () => bottle("slim", "#a85c22", { cap: "#2b2422", em: bunch("#d9c25a"), es: 0.25 }),
  "Jus de pamplemousse": () => B("M14 16H46L43 58C43 60 41 61 39 61H21C19 61 17 60 17 58Z", "#ee7f72", { dx: -8, dy: 0, i: R(10, 10, 40, 13, 0, "#e8eee6") + E(30, 23, 16, 3, "#f8aca0") + S("M20 28L22 54", "#f9bcb2", 2.6) }) + S("M34 20L42 3L50 4", "#c8433a", 2.8) + slice(48, 20, 12, "#efb04a", "#ec6a62"),
  "Bouquet garni": () => at(6, 2, -10, 0.92, sprig("#8a6a4a", "#6f8f5a", 8, 0.23, 9)) + at(20, 0, 14, 0.92, sprig("#8a6a4a", "#7f9c66", 8, 0.23, 9))
    + [[25, 42, -26, 1.12, "#5b7d42"], [40, 42, 24, 1.12, "#6b8f4e"], [32, 44, 0, 1.2, "#5f8a45"]].map(([x, y, r, s, c]) => at(x, y, r, s, leaf(c, 6.5))).join("")
    + S("M26 50L23 61M32 50V62M38 50L42 61", "#7a5a34", 2.4) + R(23, 42, 18, 8, 3, "#f1e4c4") + S("M23.5 45H40.5M23.5 48H40.5", "#cdb98c", 1.2) + S("M41 46C48 42 52 46 47 49C44 50 42 48 41 46C46 52 50 54 53 58", "#e6d5ac", 1.8),
  "Épices pour chili": () => spice("#a8431f", at(43, 50, 0, 0.46, at(-32, -32, 0, 1, chili("#c8281e"))) + [[53, 47, 24], [56, 53, 70], [51, 56, -20]].map(([x, y, r]) => at(x, y, r, 0.62, seedOne("#c09a5c"))).join(""), BOWL.creme),
  "Quatre-épices": () => spice("#7f5434", mini(42, 51, 0.3, pantry["Noix de muscade"]()) + at(53, 48, 30, 0.72, B("M-2.5-3H2.5L1.5 15H-1.5Z", "#6b3a24", { dx: -1.5, dy: 0 }) + F("M-8-8L-3-5H3L8-8L4 0H-4Z", "#7f4a2e") + ball(0, -8, 5, 5, "#94593a")) + ball(33, 55, 3, 3, "#4a3f3a") + ball(50, 57, 3, 3, "#4a3f3a")),
  "Sumac": () => bowl("#8e2a3a", { step: 4.4, w: 2.8, len: 0.8, alt: "#b04050", s: "#571722" }, { b: BOWL.creme, front: S("M52 59C50 53 49 48 50 42", "#7a5a34", 1.8) + [[50, 41], [46, 44], [54, 44], [47, 49], [53, 49], [50, 46]].map(([x, y]) => ball(x, y, 3.1, 3.1, "#a52f40")).join("") }),
  "Flocons de piment": () => bowl("#c8321e", { step: 5.4, w: 3.4, len: 2.4, alt: "#f0b750", s: "#7d1c10" }, { b: BOWL.ardoise, front: at(48, 49, 0, 0.46, at(-32, -32, 0, 1, chili("#b3261e"))) }),
  "Coriandre en poudre": () => spice("#c7a66c", [[41, 51], [49, 47], [54, 54], [46, 56]].map(([x, y]) => ball(x, y, 4, 4, "#d6b272", { i: S(`M${x - 1.5} ${y - 3}C${x - 2.5} ${y - 1} ${x - 2.5} ${y + 1} ${x - 1.5} ${y + 3}`, "#a37d3f", 0.8) })).join("")),
  "Citron confit": () => jar("#f3e3a0", { lid: "#7f9c5a", i: [[22, 30, 10], [42, 34, 11], [25, 50, 11], [46, 54, 9]].map(([x, y, r]) => slice(x, y, r, "#e8b41e", "#f3cd45")).join("") }),
  "Noix de coco râpée": () => bowl("#fbf8ee", { step: 5, w: 2.2, len: 4.6, alt: "#ffffff", s: "#b9ad97" }, { b: BOWL.bleu, back: at(47, 17, 0, 0.56, at(-32, -32, 0, 1, coco())) }),
  "Beurre de cacao": () => F("M7 28L25 17L51 23L34 35Z", "#fbf0c4") + F("M7 28L34 35V52L7 44Z", "#f1dd98") + F("M51 23L34 35V52L51 39Z", "#d3b768") + S("M16 22.500L43 29M20 31.500V48", "#dcc480", 1.4) + cocoaBean(47, 50, 48) + cocoaBean(56, 41, 14, 0.9),
  "Biscuit à la cuillère": () => at(17, 31, -12, 0.96, fingerBiscuit) + at(47, 33, 12, 0.96, fingerBiscuit) + at(32, 33, 0, 1, fingerBiscuit),
  "Vergeoise": () => bowl("#a5672f", { step: 4.2, w: 2.9, len: 0.6, alt: "#bd8145", s: "#6d3f1a" }, { b: BOWL.creme, front: at(41, 25, 38, 1, S("M0-4V-22", "#c9995c", 3.6) + B(el(0, 4, 7, 9.5), "#d9ab6c", { dx: -2 }) + E(0, 3, 5, 7, "#8f5626")) }),
  "Cognac": () => S("M32 44V56", "#c9d6d6", 3.6) + E(32, 58, 14, 3.4, "#aebcbc") + E(31, 57, 13, 2.8, "#dfe8e6") + B("M20 8H44C52 20 54 32 46 41C40 47 24 47 18 41C10 32 12 20 20 8Z", "#dbe5e3", { dx: -7, dy: 0, i: F("M0 25H64V60H0Z", "#c8741f") + F("M42 25H64V60H36C44 48 46 36 42 25Z", "#9c4f12") + E(32, 25, 20, 3.2, "#eba552") + S("M19 15C15 24 16 32 20 38", "#ffffff", 2.2) }) + E(32, 8, 12, 2.4, "#eef4f2"),
  "Vin jaune": () => bottle("square", "#d9a52c", { cap: "#7a2f2a", em: bunch("#c9b83e"), es: 0.26 }),
};
