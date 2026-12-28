/** Ingrédients ajoutés depuis les recettes : même style, tirés des familles existantes. */
import { F, S, E, R, B, at, box, el, ball, leaf, dk, lt, spread, dots, mini } from "./kit.mjs";
import { bottle, jar, bowl, dish, tub, wedge, BOWL } from "./families.mjs";
import { holes } from "./dairy.mjs";
import { minced, FAT } from "./animals.mjs";
import { ear, chestnut } from "./grains.mjs";
import { fruits, slice } from "./fruits.mjs";
import { bunch, spice, seedOne, sprig, coco, pantry } from "./pantry.mjs";
import { chili } from "./vegetables.mjs";
import { hazel, pistachio } from "./plants.mjs";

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

/** Grain de café, sillon clair. */
const coffeeBean = (x, y, r, s = 1) => at(x, y, r, s, B(el(0, 0, 7, 10), "#6b4028", { dx: -2, i: S("M0-10C4-4-4 4 0 10", "#3c2114", 1.8) }));
/** Rose épanouie, centrée sur l'origine. */
const rose = (c = "#d9718a") => [0, 72, 144, 216, 288].map((a, k) => at(0, 0, a, 1, F("M0 3C-15 1-15-17 0-20C15-17 15 1 0 3Z", k % 2 ? c : dk(c, 0.12)))).join("")
  + ball(0, 0, 11, 11, lt(c, 0.12), { hl: 0 }) + S("M-6 2C-6-7 6-8 6 0C6 6-2 6-2 1C-2-2 2-2 2 0", dk(c, 0.35), 1.8);
const petal = (x, y, r, s, c) => at(x, y, r, s, B("M0 11C-12 5-12-8-4-11C-2-9 2-9 4-11C12-8 12 5 0 11Z", c, { dx: -2, dy: -2, i: S("M0 8C-1 2-1-3 0-6", dk(c, 0.16), 1.1) }));
const pistachioEm = at(32, 32, -14, 1.7, pistachio);
const nutTrio = [[42, 53, -20, 0.62], [54, 47, 30, 0.56]].map(([x, y, r, s]) => at(x, y, r, s, pistachio)).join("");
/** Coeur d'artichaut coupé en deux : feuilles tendres emboîtées, foin pâle. */
const artichokeHeart = at(0, 0, 0, 1, F("M-5 20H5L4 29H-4Z", "#c3cf94") + B("M0-28C10-20 22-8 20 6C18 18 10 23 0 23S-18 18-20 6C-22-8-10-20 0-28Z", "#9db873", { dx: -4, dy: 0 })
  + F("M0-22C8-14 16-5 15 6C13 15 7 19 0 19S-13 15-15 6C-16-5-8-14 0-22Z", "#d6dfa6") + F("M0-14C6-8 11-1 10 7C9 13 5 15 0 15S-9 13-10 7C-11-1-6-8 0-14Z", "#eef0cd")
  + S("M-5 12C-5 6-3 1 0-4C3 1 5 6 5 12M0 13V3", "#c2b67c", 1.5) + S("M-17 3C-15-6-9-14-3-20M17 3C15-6 9-14 3-20", "#7f9c5a", 1.4));
/** Oie blanche de profil, emblème de bocal. */
const goose = F("M10 40C10 28 24 26 34 30C40 30 41 24 40 16C39 6 53 4 54 13L62 17L53 19C52 28 54 34 50 42C46 54 18 56 10 40Z", "#fffdf6") + F("M53 11L62 17L53 19Z", "#e58a2c") + S("M18 38C26 46 36 44 40 36", "#b9c3bd", 3) + S("M27 52V61M36 51V61", "#e58a2c", 3) + E(47, 12, 2, 2, "#2b2422");
/** Grain de carvi : croissant côtelé, plus arqué que le cumin. */
const carawayOne = B("M-3-10C7-6 8 6-2 10C1 4 1-4-3-10Z", "#7a5230", { dx: -1.5, i: S("M0-8C4-3 4 3 0 8", "#d9b98a", 1.1) });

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
  "Café": () => S("M46 27C60 24 60 43 45 42", "#e8dcc4", 4.4) + E(29, 54, 25, 5, "#cdbf9f") + E(29, 52.500, 25, 4.600, "#f1e8d2") + B("M8 22H50C50 38 45 51 35 51H23C13 51 8 38 8 22Z", "#f6eedb", { dx: -9, dy: 0 }) + E(29, 22, 21, 5.600, "#fffaf0") + E(29, 22.600, 18, 4.200, "#4a2a1a") + E(25, 22, 10, 1.700, "#7d4c2c") + coffeeBean(54, 55, 60, 0.7),
  "Café instantané": () => jar("#6f432a", { lid: "#b3372c", em: mini(32, 32, 1, coffeeBean(22, 30, -24, 1.7) + coffeeBean(43, 35, 18, 1.7)), es: 0.27, i: dots(spread(14, 21, 50, 58, 4.2, 5), 0.9, "#9a6540") }),
  "Thé noir": () => bowl("#5a3b2a", { step: 5, w: 2.1, len: 4.4, alt: "#8a5a38", s: "#27170f" }, { b: BOWL.vert, front: at(43, 57, 38, 0.72, leaf("#6b9a48", 8)) + at(43, 57, 82, 0.62, leaf("#7fae58", 8)) }),
  "Fromage": () => wedge("#f3c94f", "#d98f35", { h: 23, rw: 6, i: holes([[21, 40, 4], [39, 42, 5], [30, 50, 2.6]], "#efbf45"), topI: holes([[37, 20, 4, 1.9]], "#f7d978") }),
  "Fromage frais": () => tub("#8fb3c4", "#fffaf0", { band: R(8, 37, 50, 13, 0, "#fbf4df") + R(43, 37, 20, 13, 0, "#dfd5bd"), em: at(26, 49, 32, 0.42, leaf("#6b9a48", 8)) + at(33, 49, -4, 0.42, leaf("#7fae58", 8)) }),
  "Coeur d'artichaut": () => at(20, 30, -14, 0.92, artichokeHeart) + at(45, 37, 16, 0.86, artichokeHeart),
  "Margarine": () => B("M6 34H58L53 54C52.500 57 51 58 48 58H16C13 58 11.500 57 11 54Z", "#e9b93c", { dx: -10, dy: 0, i: R(8, 41, 50, 10, 0, "#fbf4df") + R(44, 41, 20, 10, 0, "#dfd5bd") }) + R(4, 31, 56, 5, 2.5, "#f3d071") + F("M9 31C10 21 20 24 26 19C33 13 45 17 47 23C53 24 55 27 55 31Z", "#fae79c") + S("M18 28C25 30 39 29 43 24C39 20 32 21 29 24", "#e0c054", 1.7) + mini(30, 46, 0.2, [0, 60, 120, 180, 240, 300].map(a => at(32, 32, a, 1, E(0, -16, 8, 13, "#e0a23e"))).join("") + E(32, 32, 9, 9, "#6b4526")),
  "Pâte de pistache": () => jar("#93ad4c", { lid: "#5a3f2b", em: pistachioEm, es: 0.3 }),
  "Pâte à tartiner pistache": () => tub("#f1e6cc", "#a9bf62", { band: R(8, 38, 50, 12, 0, "#7f9c4a") + R(43, 38, 20, 12, 0, "#66803a"), em: mini(30, 44, 0.24, pistachioEm) }) + at(47, 13, 34, 1, S("M0 4V-14", "#c9d1cf", 3)),
  "Eau de rose": () => bottle("carafe", "#f3c3cb", { label: "", air: [24, "#eef0e8"] }) + at(43, 47, 0, 0.72, rose()) + at(29, 57, -70, 0.42, leaf("#6b9a48", 9)),
  "Pétale de rose": () => petal(16, 24, -30, 1.05, "#dd7a92") + petal(47, 19, 38, 1, "#e796a8") + petal(52, 45, 100, 0.95, "#d2647f") + petal(16, 49, -110, 0.95, "#e796a8") + at(33, 37, 0, 0.95, rose("#d2647f")),
  "Mélasse de grenade": () => bottle("slim", "#6e1f2c", { cap: "#2b2422", label: "" }) + mini(45, 46, 0.52, fruits["Grenade"]()),
  "Liqueur de pistache": () => bottle("flute", "#b9c870", { cap: "#8a6a35", em: pistachioEm, es: 0.24 }),
  "Poivre blanc": () => bowl("#efe4c8", { step: 6.4, w: 5.4, len: 0, alt: "#fbf4e0", s: "#b8a67e" }, { b: BOWL.ardoise, front: ball(47, 55, 4.4, 4.4, "#f1e6ca") + ball(56, 52, 4, 4, "#e4d6b2") + ball(53, 59, 3.6, 3.6, "#f7eed8") }),
  "Graisse d'oie": () => jar("#fbf3d6", { lid: "#5f7f93", label: "#a9c1cc", em: goose, es: 0.27 }),
  "Sirop de datte": () => bottle("carafe", "#5a2a18", { label: "", neck: S("M20 34C17 40 17 48 20 54", "#a8623c", 2.2) }) + B(box(21, 2, 23, 8, 2.5), "#d9a441", { dx: -5, dy: 0 }) + mini(45, 48, 0.5, fruits["Datte"]()),
  "Graines de carvi": () => [[14, 19, -20], [31, 13, 40], [49, 19, -60], [22, 33, 70], [40, 32, 5], [55, 36, 150], [13, 48, 24], [31, 49, -40], [47, 51, 84]].map(([x, y, r]) => at(x, y, r, 1.12, carawayOne)).join(""),
  "Mirin": () => bottle("slim", "#e3b85a", { cap: "#3f6b57", em: at(32, 60, -16, 1, ear("#d9b45a")) + at(32, 60, 18, 0.95, ear("#c79a3e")), es: 0.25 }),
  "Crème de coco": () => at(3, -4, 0, 0.86, at(12, 14, 0, 0.8, coco())) + tub("#6f9c7a", "#fffdf6", { band: R(8, 38, 50, 11, 0, "#fbf4df") + R(43, 38, 20, 11, 0, "#dfd5bd"), em: mini(30, 43.5, 0.15, coco()) }),
  "Châtaigne": () => at(22, 25, -20, 1, chestnut) + at(45, 32, 22, 0.96, chestnut) + at(27, 47, 6, 0.86, chestnut),
  "Vin de Shaoxing": () => B("M22 14H42V19C54 23 58 32 56 42C54 54 47 61 32 61S10 54 8 42C6 32 10 23 22 19Z", "#8a3f26", { dx: -9, dy: 0, i: S("M14 32C12 40 14 48 18 53", "#c07a55", 2.4) }) + F("M19 15C19 5 25 4 32 4S45 5 45 15C40 18 24 18 19 15Z", "#d8453a") + S("M21 16C28 19 36 19 43 16", "#e8c25a", 2.6) + F("M32 25L46 39L32 53L18 39Z", "#d8453a") + S("M32 31V47M26 35H38V41H26Z", "#f4d57a", 2.4),
  "Labneh": () => dish("#6f8fa6") + E(32, 35, 27, 8.4, "#d9d3c3") + F("M7 35C9 25 18 24 26 21C38 17 53 24 57 35C50 43.5 14 43.5 7 35Z", "#fffdf6") + S("M17 34C20 26 40 24 47 31C50 37 32 40 26 35C25 31 35 29 39 32", "#ddd7c8", 2) + S("M20 33.5C24 28 38 27 44 31.500C45 35 34 37 29 34.500", "#c9b13c", 2.4) + dots([[24, 29], [36, 26], [42, 36], [31, 38], [16, 36], [49, 33]], 0.9, "#7d8a3a") + at(49, 27, 34, 0.5, leaf("#6b9a48", 9)) + at(49, 27, -10, 0.46, leaf("#7fae58", 9)),
};
