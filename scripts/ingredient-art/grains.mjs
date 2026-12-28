/** Céréales, pâtes, pains et pâtes à tarte. */
import { F, S, B, at, ball, dk, lt, spread, dots } from "./kit.mjs";
import { bowl, BOWL } from "./families.mjs";

const P = "#efc76a", P2 = "#f7dc95";
/** Épi : tige et grains en chevrons, base à l'origine. */
const ear = (c, { beard = 0, len = 44 } = {}) => S(`M0 0V-${len - 8}`, dk(c, 0.15), 1.900) + (beard ? S([-14, -9, -4, 4, 9, 14].map(x => `M${x / 4} -${len - 12}L${x} -${len + 12}`).join(""), lt(c, 0.2), 1) : "")
  + [0, 1, 2, 3, 4].map(k => [-1, 1].map(m => at(m * 2.500, -(len - 34) - k * 6.500, m * 32, 1, F("M0 1C-4-2-4-8 0-11C4-8 4-2 0 1Z", m < 0 ? c : dk(c, 0.14)))).join("")).join("") + at(0, -(len - 2), 0, 1, F("M0 1C-4-2-4-8 0-11C4-8 4-2 0 1Z", c));
const behind = (c, o) => at(47, 48, 16, 0.92, ear(c, o));
/** Châtaigne : coque brune luisante, pointe et base claire. */
export const chestnut = B("M0-17C2-13 5-12 9-10C17-6 18 4 14 10C9 16-9 16-14 10C-18 4-17-6-9-10C-5-12-2-13 0-17Z", "#7a3f22", { dx: -5, i: F("M-18 8C-8 3 8 3 18 8V18H-18Z", "#d2ab7c") + S("M4-11C9-6 10-1 9 4", "#582a15", 1.200), hl: [-7, -4, 1.800, 4, 28] });
const rice = (c, o, b) => bowl(c, { shape: "grain", step: 5.500, ...o }, { b });

const almondShape = F("M0-17C8-12 12-2 11 6C10 14 5 17 0 17S-10 14-11 6C-12-2-8-12 0-17Z", "#b9733c");

/** Pains. */
const crust = "#c98440", crumb = "#f6e3bd";
const toast = (c, x, y, s) => at(x, y, 0, s, F("M-20-14C-26-24-12-28 0-28S26-24 20-14V22C20 25 18 26 16 26H-16C-18 26-20 25-20 22Z", dk(c, 0.1)) + F("M-17-14C-22-21-11-25 0-25S22-21 17-14V21C17 22.500 16 23 15 23H-15C-16 23-17 22.500-17 21Z", crumb) + dots(spread(-12, -18, 13, 18, 8, 3), 0.9, "#e3c794"));

export const grainArt = {
  "Boulgour": () => bowl("#c9954e", { shape: "flake", step: 4.6, w: 3.6, len: 0.8, alt: "#ddb06a" }),
  "Chapelure": () => bowl("#d9a25c", { shape: "flake", step: 3.6, w: 2.300, len: 0.9, alt: "#edc287" }, { b: BOWL.creme, front: at(50, 51, -14, 0.36, toast(crust, 0, 0, 1)) }),
  "Couscous": () => bowl("#f0cf7f", { step: 4.200, w: 2.900, alt: "#f8e2a6" }, { b: BOWL.bleu }),
  "Farine de blé": () => bowl("#fffaf0", "powder", { back: behind("#dba63f"), s: "#b99d6c" }),
  "Farine de châtaigne": () => bowl("#e6d0ae", "powder", { back: at(45, 17, 16, 0.92, chestnut) + at(20, 19, -20, 0.72, chestnut), s: "#a07c52" }),
  "Fécule de maïs": () => bowl("#ffffff", "powder", { b: BOWL.bleu, s: "#a9b4b8", back: at(49, 24, 24, 0.6, B("M0-24C-9-22-11-6-9 8C-8 16-4 20 0 20S8 16 9 8C11-6 9-22 0-24Z", "#f3c23a", { dx: -4, i: dots([[-6, -10], [0, -10], [6, -10], [-6, -3], [0, -3], [6, -3], [-6, 4], [0, 4], [6, 4], [0, -17]], 2, "#ffdc6b") })) }),
  "Flocon d'avoine": () => bowl("#ecd7ae", { shape: "oat", step: 5.8, w: 4.6, len: 1.8, alt: "#f8ead0", s: "#b98f58" }),
  "Muesli": () => bowl("#e3c48e", { shape: "oat", step: 6, w: 4.6, len: 1.8, alt: "#f3dfb8" }, { b: BOWL.bleu, front: ball(24, 23, 3.600, 3.200, "#7a4a5a") + ball(40, 21, 3.600, 3.200, "#7a4a5a") + ball(32, 30, 3.600, 3.200, "#b3202e") + at(46, 30, 40, 0.3, almondShape) + at(19, 32, -50, 0.3, almondShape) }),
  "Orge perlé": () => bowl("#eedcb4", { step: 6.500, w: 4.600, len: 1, alt: "#f8edd0" }),
  "Orzo": () => bowl(P, { step: 6.500, w: 3.200, len: 4, alt: P2 }, { b: BOWL.creme }),
  "Petit épeautre": () => bowl("#c08a4c", { shape: "grain", step: 6, w: 3.900, len: 2.600, alt: "#d6a566" }, { back: behind("#c08a4c", { beard: 1 }) }),
  "Polenta": () => bowl("#f5c43c", { sand: 1.4, alt: "#ffdc72" }, { b: BOWL.bleu }),
  "Quinoa": () => bowl("#ecd9ae", { step: 4.900, w: 3.200, alt: "#c9744c" }, { b: BOWL.vert }),
  "Riz arborio": () => rice("#f8f1de", { w: 4.400, len: 1.600, alt: "#fffdf4", s: "#c9b88f" }, BOWL.vert),
  "Riz basmati": () => rice("#fbf5e4", { w: 2.300, len: 5, alt: "#fffdf6", s: "#c4b48e" }, BOWL.prune),
  "Riz blanc": () => rice("#fdfaf0", { w: 3.200, len: 2.600, alt: "#ffffff", s: "#c9c4b0" }, BOWL.bleu),
  "Riz complet": () => rice("#c99a5f", { w: 3.200, len: 2.800, alt: "#dcb67e", s: "#8a6233" }, BOWL.bleu),
  "Seigle": () => bowl("#a9a07c", { shape: "grain", step: 5.6, w: 3.300, len: 3.400, alt: "#bfb692" }, { back: behind("#a3a06a", { beard: 1 }) }),
  "Semoule": () => bowl("#f3d88e", { sand: 1.2, alt: "#fae9b8" }, { b: BOWL.terre }),
  "Semoule de blé": () => bowl("#eccb74", { sand: 1.2, alt: "#f7e0a0" }, { back: behind("#dba63f") }),

};
export { ear };
