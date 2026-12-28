/** Céréales, pâtes, pains et pâtes à tarte. */
import { F, S, E, R, B, at, box, el, clip, ball, dk, lt, spread, dots } from "./kit.mjs";
import { bowl, BOWL } from "./families.mjs";

const P = "#efc76a", P2 = "#f7dc95", PD = "#cf9f42";
/** Épi : tige et grains en chevrons, base à l'origine. */
const ear = (c, { beard = 0, len = 44 } = {}) => S(`M0 0V-${len - 8}`, dk(c, 0.15), 1.900) + (beard ? S([-14, -9, -4, 4, 9, 14].map(x => `M${x / 4} -${len - 12}L${x} -${len + 12}`).join(""), lt(c, 0.2), 1) : "")
  + [0, 1, 2, 3, 4].map(k => [-1, 1].map(m => at(m * 2.500, -(len - 34) - k * 6.500, m * 32, 1, F("M0 1C-4-2-4-8 0-11C4-8 4-2 0 1Z", m < 0 ? c : dk(c, 0.14)))).join("")).join("") + at(0, -(len - 2), 0, 1, F("M0 1C-4-2-4-8 0-11C4-8 4-2 0 1Z", c));
const behind = (c, o) => at(47, 48, 16, 0.92, ear(c, o));
/** Châtaigne : coque brune luisante, pointe et base claire. */
export const chestnut = B("M0-17C2-13 5-12 9-10C17-6 18 4 14 10C9 16-9 16-14 10C-18 4-17-6-9-10C-5-12-2-13 0-17Z", "#7a3f22", { dx: -5, i: F("M-18 8C-8 3 8 3 18 8V18H-18Z", "#d2ab7c") + S("M4-11C9-6 10-1 9 4", "#582a15", 1.200), hl: [-7, -4, 1.800, 4, 28] });
const rice = (c, o, b) => bowl(c, { step: 5.500, ...o }, { b });
/** Nid de pâtes longues : boucles concentriques. */
const nest = (w, c = P) => { const loops = "M8 36C8 22 20 14 33 14S57 22 57 34S46 54 32 54S8 48 8 36M16 37C15 27 23 21 33 21S49 27 49 35S42 47 32 47S17 45 16 37M24 36C24 30 28 28 33 28S41 31 41 35S37 40 32 40S24 40 24 36M12 46C6 50 8 56 16 57M50 48C56 50 58 56 50 58"; return E(33, 37, 26, 21, dk(c, 0.42)) + S(loops, dk(c, 0.25), w + 1.800, 'transform="translate(.8 1.200)"') + S(loops, c, w) + S("M14 28C18 20 26 16 34 16M20 33C22 27 27 24 33 24", lt(c, 0.5), w * 0.3); };
/** Botte de pâtes longues, liée au milieu. */
const bundle = (c, w, n, tie = "#c8433a") => at(32, 32, 42, 1, Array.from({ length: n }, (_, k) => { const x = (k - (n - 1) / 2), s = x * (16 / n); return S(`M${(s * 1.500).toFixed(1)} -29L${(s * 0.8).toFixed(1)} 0L${(s * 1.500).toFixed(1)} 29`, k % 2 ? c : dk(c, 0.16), w); }).join("") + R(-8.500, -4, 17, 8, 2.500, tie) + R(3, -4, 5.500, 8, 2, dk(tie, 0.2)));
/** Lot de pâtes courtes. */
const pile = (one, pts, s = 1) => pts.map(([x, y, r]) => at(x, y, r, s, one)).join("");
const P5 = [[18, 20, -24], [45, 17, 28], [32, 33, -6], [17, 48, 32], [47, 47, -30]], P7 = [[15, 19, -30], [35, 14, 20], [52, 27, 62], [27, 33, -12], [45, 43, 26], [14, 46, 50], [31, 54, -14]];
const tube = (L, r, cut, ribs = 1) => { const d = `M${-L} ${-r}L${L + cut} ${-r}L${L - cut} ${r}L${-L - cut} ${r}Z`.replace(`M${-L}`, `M${-L + cut}`); return B(d, P, { dx: 0, dy: -4, i: ribs ? S(`M${-L} ${-r * 0.45}H${L}M${-L} ${r * 0.1}H${L}M${-L} ${r * 0.6}H${L}`, PD, 1.100) : "" }) + E(L, 0, cut * 0.4 + 2.600, r * 1.040, lt(P, 0.35), cut ? 24 : 0) + E(L + 0.4, 0, cut * 0.35 + 1.500, r * 0.72, dk(P, 0.45), cut ? 24 : 0); };
const farfalle = F("M-17-10L-13-8L-10-11L-7-8L-3-10L0-4L3-10L7-8L10-11L13-8L17-10V10L13 8L10 11L7 8L3 10L0 4L-3 10L-7 8L-10 11L-13 8L-17 10Z", P) + F("M0-4L3-10L7-8L10-11L13-8L17-10V10L13 8L10 11L7 8L3 10L0 4Z", dk(P, 0.14)) + S("M-12-5L-3-1M-12 5L-3 1M12-5L3-1M12 5L3 1", PD, 1.300) + F("M-3-5H3V5H-3Z", P2);
const fusillo = [-14, -8.500, -3, 2.500, 8, 13.500].map((x, k) => at(x, 0, 24, 1, B(el(0, 0, 3.700, 9.500), k % 2 ? P : P2, { s: PD, dx: -2, dy: -2 }))).join("");
const conch = B("M-14 4C-16-8-6-15 4-13C14-11 18-2 14 6C10 14-10 14-14 4Z", P, { dx: -3, dy: -3, i: S("M-10-6C-8 0-8 4-9 9M-4-11C-3-4-3 6-4 12M3-13C4-5 4 5 3 12M9-10C10-4 10 4 8 10", PD, 1.200) }) + F("M-13 3C-6-3 8-4 15 1C10 8-8 9-13 3Z", dk(P, 0.4)) + S("M-13 3C-6-3 8-4 15 1", P2, 2.200);
const ear2 = B(el(0, 0, 11, 10), P, { dx: -3, dy: -3 }) + E(1, 1, 7.500, 6.500, dk(P, 0.24)) + E(2, 2, 5.500, 4.500, dk(P, 0.1)) + S("M-2-2L4 1M-2 3L3 5", PD, 1.100);
const gnocco = B("M-13 0C-13-9-6-10 0-10S13-9 13 0S6 10 0 10S-13 9-13 0Z", "#f3ddaa", { dx: -3, dy: -4, i: S("M-8-8C-5-3-5 3-8 8M-2-10C1-4 1 4-2 10M4-9C7-3 7 3 4 9", "#d3ac66", 1.500) });
const spaetz = B("M-12 2C-14-4-6-6 0-4C6-8 14-4 12 1C10 6 4 3 0 5C-5 8-11 7-12 2Z", "#f3d27c", { dx: -2, dy: -3 });
const trofia = B("M-19 2C-10-2-8-7 0-5C8-3 10-1 19-3C12 3 8 6 0 5C-8 4-12 5-19 2Z", "#f0d492", { dx: 0, dy: -3, i: S("M-8-5L-4 5M-1-5L3 5M6-4L10 3", PD, 1.300) });

const almondShape = F("M0-17C8-12 12-2 11 6C10 14 5 17 0 17S-10 14-11 6C-12-2-8-12 0-17Z", "#b9733c");

/** Pains. */
const crust = "#c98440", crumb = "#f6e3bd";
const loaf = (d, c, slashes, o = {}) => B(d, c, { dx: -7, dy: -5, i: S(slashes, crumb, 3) + S(slashes, dk(c, 0.3), 1, 'transform="translate(1 1.900)"'), ...o });
const toast = (c, x, y, s) => at(x, y, 0, s, F("M-20-14C-26-24-12-28 0-28S26-24 20-14V22C20 25 18 26 16 26H-16C-18 26-20 25-20 22Z", dk(c, 0.1)) + F("M-17-14C-22-21-11-25 0-25S22-21 17-14V21C17 22.500 16 23 15 23H-15C-16 23-17 22.500-17 21Z", crumb) + dots(spread(-12, -18, 13, 18, 8, 3), 0.9, "#e3c794"));
/** Abaisse ronde et son rouleau. */
const rolled = (c, i) => E(33, 37, 27, 22, dk(c, 0.24)) + clip(el(32.500, 35, 27, 21.500), F("M0 0H64V64H0Z", c) + i)
  + at(34, 24, -24, 1, S("M-29 0H29", "#8a5a34", 4.500) + B(box(-20, -6.500, 40, 13, 5), "#c98a52", { dx: 0, dy: -4 }));
/** Fond de tarte cannelé. */
const tart = (c, i) => { const rim = Array.from({ length: 22 }, (_, k) => { const a = k * Math.PI / 11; return [32 + Math.cos(a) * 26, 33 + Math.sin(a) * 19]; }); return rim.map(([x, y]) => E(x, y + 5, 4.600, 4.600, dk(c, 0.3))).join("") + E(32, 37, 27, 20, dk(c, 0.3)) + rim.map(([x, y]) => E(x, y, 4.600, 4.300, lt(c, 0.15))).join("") + E(32, 33, 25, 18, c) + clip(el(32, 33.500, 22, 15), F("M0 0H64V64H0Z", dk(c, 0.2)) + E(33, 37, 22, 15, dk(c, 0.06)) + i); };

export const grainArt = {
  "Baguette": () => at(32, 32, -38, 1, loaf("M-31 2C-31-7-22-9 0-9S31-7 31 2S22 9 0 9S-31 9-31 2Z", crust, "M-21-1L-13-6M-10-1L-2-6M1-1L9-6M12-1L20-6", { dx: -2 })),
  "Boulgour": () => bowl("#c9954e", { step: 5.500, w: 3.600, len: 0.8, alt: "#ddb06a" }),
  "Chapelure": () => bowl("#d9a25c", { step: 4, w: 2.300, len: 0.9, alt: "#edc287" }, { b: BOWL.creme, front: at(50, 51, -14, 0.36, toast(crust, 0, 0, 1)) }),
  "Conchiglie": () => pile(conch, P5, 0.92),
  "Couscous": () => bowl("#f0cf7f", { step: 4.200, w: 2.900, alt: "#f8e2a6" }, { b: BOWL.bleu }),
  "Crouton de pain": () => [[20, 22, -14], [44, 24, 18], [31, 44, 4]].map(([x, y, r]) => at(x, y, r, 1, F("M-12-6L-4-13L13-9L12 7L3 13L-12 8Z", crumb) + F("M3-3L13-9L12 7L3 13Z", "#d39a55") + F("M-12-6L-4-13L13-9L3-3Z", "#e6b772") + dots([[-7, 1], [-2, 6], [-8, 6], [-1, 0]], 1, "#dcbb84"))).join(""),
  "Crozets": () => pile(F("M-7-4L3-7L9-1L-1 3Z", "#c9a576") + F("M-7-4L-1 3V8L-7 1Z", "#a88356") + F("M-1 3L9-1V4L-1 8Z", "#8f6c42") + dots([[0, -3], [3, -2], [-3, -4]], 0.700, "#7d5c36"), [[16, 18, 0], [34, 13, 20], [52, 22, -12], [24, 32, 24], [43, 34, 0], [14, 45, -16], [33, 50, 8], [51, 48, 24]], 1.050),
  "Farfalle": () => pile(farfalle, [[21, 18, -18], [43, 32, 22], [21, 48, -8]], 1.050),
  "Farine de blé": () => bowl("#fffaf0", "powder", { back: behind("#dba63f"), s: "#b99d6c" }),
  "Farine de châtaigne": () => bowl("#e6d0ae", "powder", { back: at(45, 17, 16, 0.92, chestnut) + at(20, 19, -20, 0.72, chestnut), s: "#a07c52" }),
  "Fécule de maïs": () => bowl("#ffffff", "powder", { b: BOWL.bleu, s: "#a9b4b8", back: at(49, 24, 24, 0.6, B("M0-24C-9-22-11-6-9 8C-8 16-4 20 0 20S8 16 9 8C11-6 9-22 0-24Z", "#f3c23a", { dx: -4, i: dots([[-6, -10], [0, -10], [6, -10], [-6, -3], [0, -3], [6, -3], [-6, 4], [0, 4], [6, 4], [0, -17]], 2, "#ffdc6b") })) }),
  "Flocon d'avoine": () => bowl("#ecd7ae", { step: 7, w: 4.700, len: 2.600, alt: "#f8ead0", s: "#b98f58" }),
  "Fusilli": () => pile(fusillo, [[24, 16, -20], [41, 33, 18], [22, 49, -10]], 1.080),
  "Gnocchi": () => pile(gnocco, [[19, 20, -16], [45, 20, 18], [32, 34, -4], [18, 48, 22], [46, 48, -18]], 0.95),
  "Linguine": () => bundle(P, 2.900, 7, "#4f8a30"),
  "Muesli": () => bowl("#e3c48e", { step: 7.500, w: 4.600, len: 2.400, alt: "#f3dfb8" }, { b: BOWL.bleu, front: ball(24, 23, 3.600, 3.200, "#7a4a5a") + ball(40, 21, 3.600, 3.200, "#7a4a5a") + ball(32, 30, 3.600, 3.200, "#b3202e") + at(46, 30, 40, 0.3, almondShape) + at(19, 32, -50, 0.3, almondShape) }),
  "Orecchiette": () => pile(ear2, [[17, 20, 0], [40, 16, 30], [53, 35, -20], [30, 35, 14], [14, 45, -30], [40, 52, 10]], 1.050),
  "Orge perlé": () => bowl("#eedcb4", { step: 6.500, w: 4.600, len: 1, alt: "#f8edd0" }),
  "Orzo": () => bowl(P, { step: 6.500, w: 3.200, len: 4, alt: P2 }, { b: BOWL.creme }),
  "Pain": () => loaf("M4 38C4 22 16 16 32 16S60 22 60 38C60 50 52 52 32 52S4 50 4 38Z", crust, "M16 30L24 21M27 29L35 20M38 29L46 21"),
  "Pain au levain": () => B("M4 36C4 20 18 13 32 13S60 20 60 36C60 50 50 55 32 55S4 50 4 36Z", "#a8683a", { dx: -8, dy: -5, i: S("M14 38C22 22 42 20 52 28", crumb, 3.600) + S("M26 26L22 19M34 24L33 17M42 25L44 18M22 38L18 46M32 35L31 44M42 35L45 43", "#ecd2a4", 1.600) + dots(spread(8, 18, 56, 50, 8, 6), 0.900, "#f3e3c4") }),
  "Pain de mie": () => at(6, -2, 0, 1, toast("#b9743a", 34, 32, 0.92)) + toast(crust, 25, 36, 0.92),
  "Pain pita": () => E(38, 27, 23, 17, "#cf9f5f") + E(37, 25.500, 23, 16.500, "#ecc88a") + B(el(28, 40, 24, 16), "#f0d09a", { s: "#d3a566", dx: -4, dy: -4, i: dots([[16, 36], [28, 32], [40, 38], [22, 46], [34, 47], [30, 40]], 2.300, "#cf9a56") }),
  "Pappardelle": () => [[16, -10, 0.92], [48, 12, 0.92], [32, 0, 1]].map(([x, r, k], j) => at(x, 32, r, k, F("M-9-27C-15-18-2-10-8 0S-15 18-9 27H9C3 18 14 10 8 0S15-18 9-27Z", j === 2 ? P2 : P) + F("M-9-27C-15-18-2-10-8 0H8C2-10 15-18 9-27Z", j === 2 ? P : PD, 'opacity=".55"') + S("M9-27C15-18 2-10 8 0S15 18 9 27M-9-27C-15-18-2-10-8 0S-15 18-9 27", dk(P, 0.28), 1.500))).join(""),
  "Penne rigate": () => pile(tube(13, 6.500, 4), [[23, 16, -18], [42, 32, 16], [21, 48, -14]], 1.050),
  "Petit épeautre": () => bowl("#c08a4c", { step: 6.200, w: 3.900, len: 2.600, alt: "#d6a566" }, { back: behind("#c08a4c", { beard: 1 }) }),
  "Polenta": () => bowl("#f5c43c", { step: 3.900, w: 2.300, alt: "#ffdc72" }, { b: BOWL.bleu }),
  "Quinoa": () => bowl("#ecd9ae", { step: 4.900, w: 3.200, alt: "#c9744c" }, { b: BOWL.vert }),
  "Rigatoni": () => pile(tube(11, 8.500, 0), [[21, 17, -14], [43, 32, 20], [20, 47, -8]], 1.100),
  "Riz arborio": () => rice("#f8f1de", { w: 4.400, len: 1.600, alt: "#fffdf4", s: "#c9b88f" }, BOWL.vert),
  "Riz basmati": () => rice("#fbf5e4", { w: 2.300, len: 5, alt: "#fffdf6", s: "#c4b48e" }, BOWL.prune),
  "Riz blanc": () => rice("#fdfaf0", { w: 3.200, len: 2.600, alt: "#ffffff", s: "#c9c4b0" }, BOWL.bleu),
  "Riz complet": () => rice("#c99a5f", { w: 3.200, len: 2.800, alt: "#dcb67e", s: "#8a6233" }, BOWL.bleu),
  "Sarrasin": () => pile(F("M0-9L9 6C4 9-4 9-9 6Z", "#8a5f42") + F("M0-9L9 6C6 8 3 8.500 1 8Z", "#5f3f2a") + S("M0-9L1 8", "#b98a66", 1.200), P7, 1.020),
  "Seigle": () => bowl("#a9a07c", { step: 6, w: 3.300, len: 3.400, alt: "#bfb692" }, { back: behind("#a3a06a", { beard: 1 }) }),
  "Semoule": () => bowl("#f3d88e", { step: 3.700, w: 2, alt: "#fae9b8" }, { b: BOWL.terre }),
  "Semoule de blé": () => bowl("#eccb74", { step: 3.700, w: 2, alt: "#f7e0a0" }, { back: behind("#dba63f") }),
  "Spaetzle": () => pile(spaetz, [[16, 18, -20], [37, 14, 16], [52, 28, 50], [28, 31, 8], [45, 43, -18], [15, 43, 34], [30, 53, 0]], 1),
  "Spaghetti": () => bundle(P, 1.700, 11, "#3f73a8"),
  "Tagliatelle": () => nest(4.600),
  "Trofie": () => pile(trofia, [[20, 15, -20], [44, 19, 16], [28, 31, -6], [48, 40, -26], [18, 45, 20], [37, 54, 0]], 0.95),
  "Udon": () => nest(5.800, "#f3ead6"),

  "Pâte brisée": () => rolled("#efd3a0", dots(spread(14, 18, 54, 50, 8, 6), 0.900, "#d3ab6c")),
  "Pâte sablée": () => tart("#e3b468", dots(spread(13, 16, 54, 50, 5.500, 2), 1.100, "#c08a3f") + dots(spread(15, 18, 54, 50, 9, 5), 1, "#f6d79a")),
  "Pâte feuilletée": () => F("M4 40L20 26H60L46 40Z", "#f8e6be") + F("M4 40H46V54H4Z", "#eccb8c") + S("M5 43.500H46M5 47H46M5 50.500H46", "#fbedcb", 1.700) + F("M46 40L60 26V40L46 54Z", "#cf9f5a") + S("M47 43.500L60 30M47 47L60 33.500M47 50.500L60 37", "#e6c48a", 1.500) + B("M14 22C16 14 26 9 36 10C46 11 52 16 52 22C44 26 22 27 14 22Z", "#e0a14e", { dx: -4, dy: -3, i: S("M22 12C20 16 20 20 22 25M30 10C28 15 28 20 30 26M38 10C37 15 37 20 38 25M45 13C45 17 45 20 46 24", "#b87630", 1.600) }),
  "Pâte phyllo": () => [0, 1, 2, 3, 4].map(k => F(`M${6 + k * 2} ${46 - k * 6}C${20 + k} ${40 - k * 6} ${34 + k} ${50 - k * 6} ${50 + k * 2} ${43 - k * 6}L${56 + k} ${51 - k * 6}C${40} ${58 - k * 6} ${24} ${49 - k * 6} ${10 + k * 2} ${55 - k * 6}Z`, k % 2 ? "#fbf0d6" : "#ecd9b0")).join("") + S("M20 24C30 20 40 28 50 22", "#ffffff", 1.500),
  "Pâte à pizza": () => E(32, 50, 28, 7, "#d8dccb") + B("M8 40C6 24 18 14 33 14S58 24 56 40C55 50 46 52 32 52S9 50 8 40Z", "#f3dfb6", { s: "#d9bd88", dx: -8, i: S("M22 27C28 22 38 23 43 29M26 38C31 35 37 36 40 39", "#dcc18c", 1.700), hl: [18, 30, 3, 6, 30] }) + dots([[8, 54], [16, 57], [50, 56], [57, 53], [40, 58]], 1.200, "#fffdf6"),
  "Feuille de brick": () => ball(37, 28, 24, 21, "#f0dcae", { hl: 0 }) + B(el(27, 36, 24, 21), "#faefd2", { s: "#e0c994", dx: -4, i: dots([[16, 28], [26, 22], [38, 30], [18, 42], [30, 38], [40, 44], [28, 50]], 1.900, "#e0b878") }) + F("M27 57C38 57 48 48 51 38C42 38 30 46 27 57Z", "#e6d09c"),
};
export { ear };
