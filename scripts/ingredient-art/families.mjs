/** Familles : contenants et formes communes, déclinés par couleur, contenu et garniture. */
import { F, S, E, R, B, box, clip, edge, dk, lt, mini, spread, grains, dots, ball } from "./kit.mjs";

export const BOWL = { terre: "#c9794b", vert: "#7f9c5a", bleu: "#6f8fa6", creme: "#eadbbd", ardoise: "#5d655c", prune: "#8d5a63" };
const MOUND = "M9 36C13 25 22 17 32 16S51 25 55 36Z";
const DISH = "M5 35H59C59 48 49 58 32 58S5 48 5 35Z";
export const dish = c => B(DISH, c, { dx: -10, dy: -3, i: R(5, 35, 54, 3.2, 0, lt(c, 0.3)) + S("M12 43C15 50 20 54 26 55", lt(c, 0.35), 1.8) + S("M8 41.5C24 44 42 44 57 41.5", dk(c, 0.16), 1.1) });
/** Bol garni. `tex` : "powder" ou options de grains (`step`, `len`, `w`, `alt`). */
export const bowl = (c, tex, { b = BOWL.terre, back = "", front = "", s } = {}) => {
  const fill = tex === "powder"
    ? F(MOUND, c) + S("M20 31C24 27 27 26 31 27M35 23C38 22 40 23 42 25", dk(c, 0.14), 1.4) + dots([[27, 21], [38, 29], [24, 35], [45, 32]], 0.6, dk(c, 0.2))
    : F(MOUND, dk(c, (tex.step || 5) < 5 ? 0.24 : 0.45)) + grains(spread(9, 18, 56, 37, tex.step || 5, tex.seed || 3), { c, ...tex });
  return back + edge(MOUND, c) + clip(MOUND, fill + F("M58 14V40H26C43 34 46 26 40 14Z", s || dk(c, 0.5), 'opacity=".2"')) + dish(b) + front;
};

const SHAPES = {
  oil: "M26 12H38V18C38 25 48 25 48 34V55C48 58 46 60 43 60H21C18 60 16 58 16 55V34C16 25 26 25 26 18Z",
  slim: "M28 10H36V22C36 27 43 29 43 36V56C43 59 41 61 38 61H26C23 61 21 59 21 56V36C21 29 28 27 28 22Z",
  wine: "M27.500 8H36.500V20C36.500 26 44 26 44 34V56C44 59 42 61 39 61H25C22 61 20 59 20 56V34C20 26 27.500 26 27.500 20Z",
  flute: "M28 8H36V20C36 30 43 36 43 45V56C43 59 41 61 38 61H26C23 61 21 59 21 56V45C21 36 28 30 28 20Z",
  square: "M26 10H38V18H44C48 18 50 20 50 24V56C50 59 48 61 45 61H19C16 61 14 59 14 56V24C14 20 16 18 20 18H26Z",
  milk: "M24 10H40V18C40 24 47 27 47 35V56C47 59 45 61 42 61H22C19 61 17 59 17 56V35C17 27 24 24 24 18Z",
  carafe: "M22 7H43L41 20C41 26 50 31 50 42V53C50 58 46 61 41 61H23C18 61 14 58 14 53V42C14 31 23 26 23 20Z",
};
/** Bouteille : verre teinté, bouchon, étiquette et emblème réduit. */
export const bottle = (shape, c, { cap = "#3f5128", label = "#fbf4df", em = "", es = 0.24, air, neck = "", ly = 38, lh = 16 } = {}) => {
  const d = SHAPES[shape], wide = shape === "milk" || shape === "oil", tall = shape === "slim" || shape === "wine" || shape === "flute";
  const capR = shape === "carafe" ? "" : B(wide && shape === "milk" ? box(22, 4, 20, 8, 2) : box(tall ? 26.5 : 25, 3, tall ? 11 : 14, tall ? 9 : 10, 2), cap, { dx: -4, dy: 0 });
  return B(d, c, { dx: -9, dy: 0, i: (air ? R(8, 0, 50, air[0], 0, air[1]) : "") + neck + S(shape === "wine" || shape === "slim" || shape === "flute" ? "M30.5 12V22" : "M29 14V20", lt(c, 0.5), 1.6) + S(shape === "square" ? "M18.500 26V54" : tall ? "M25 38V55" : "M21 35V55", lt(c, 0.45), 2.2)
    + (label ? R(8, ly, 50, lh, 0, label) + R(tall ? 38 : 42, ly, 20, lh, 0, dk(label, 0.12)) + S(`M8 ${ly + 1.6}H58M8 ${ly + lh - 1.6}H58`, dk(label, 0.32), 0.6) + S(`M8 ${ly}H58M8 ${ly + lh}H58`, dk(c, 0.42), 0.8) : "") }) + capR + (em ? mini(31.5, ly + lh / 2, es, em) : "");
};

/** Bocal : contenu visible, couvercle, étiquette facultative. */
export const jar = (c, { lid = "#c8a24a", em = "", es = 0.26, label = "#fbf4df", i = "" } = {}) =>
  B("M17 16H47C50 19 52 22 52 27V54C52 58 49 61 45 61H19C15 61 12 58 12 54V27C12 22 14 19 17 16Z", c, { dx: -9, dy: 0, i: i + S("M17 27V52", lt(c, 0.5), 2.4) + (em ? R(8, 32, 50, 18, 0, label) + R(43, 32, 20, 18, 0, dk(label, 0.12)) + S("M8 33.6H58M8 48.4H58", dk(label, 0.32), 0.6) + S("M8 32H58M8 50H58", dk(c, 0.42), 0.8) : "") + F("M10 16H54V20.5H10Z", lt(c, 0.55)) + S("M10 20.5H54", dk(c, 0.2), 0.8) })
  + B(box(14, 6, 36, 11, 3), lid, { dx: -10, dy: 0, i: S([19, 23, 27, 31, 35, 39, 43, 47].map(x => `M${x} 9.5V15`).join(""), dk(lid, 0.2), 0.9) }) + (em ? mini(31.5, 41, es, em) : "");

/** Pot évasé ouvert, garni d'une crème et d'une garniture. */
export const tub = (c, cream, { band = "", top = "", em = "" } = {}) =>
  B("M10 24H54L49 56C48.500 59 47 61 43 61H21C17 61 15.500 59 15 56Z", c, { dx: -10, dy: 0, i: band })
  + edge("M9.5 24A22.5 7 0 0 1 54.5 24A22.5 7 0 0 1 9.5 24Z", c) + E(32, 24, 22.5, 7, lt(c, 0.35)) + E(32, 24, 19.5, 5.2, dk(cream, 0.14)) + clip("M10 0H54V24A19.500 5.200 0 0 1 12 24Z", F("M12.500 25C14 17 22 18 26 14C30 10 36 11 38 15C43 16 50 18 51.500 25C44 31 20 31 12.500 25Z", cream) + S("M20 23C26 26 38 25 42 20C40 17 33 17 30 20", dk(cream, 0.16), 1.500)) + top + em;

/** Tranche triangulaire de meule : pâte, croûte, motif découpé dans la tranche. */
export const wedge = (paste, rind, { i = "", topI = "", h = 19, side = dk(paste, 0.1), rw = 5.5, front = "", bottom = 0 } = {}) => {
  const t = 33 - (h - 19) * 0.6, tip = t, back = t - 5, pf = `M4 ${tip}L60 ${back}V${back + h}L4 ${tip + h - 2}Z`, pt = `M4 ${tip}L43 ${t - 21}C52 ${t - 18} 58 ${t - 12} 60 ${back}Z`;
  return edge(pf + pt, rind) + clip(pf, F(pf, side) + i + (bottom ? S(`M4 ${tip + h - 2}L60 ${back + h}`, dk(rind, 0.12), bottom * 2) : "") + R(60 - rw, 0, 10, 64, 0, dk(rind, 0.22)))
    + clip(pt, F(pt, lt(paste, 0.35)) + topI + S(`M42 ${t - 21.500}C52 ${t - 18} 58 ${t - 12} 60.500 ${back}`, rind, rw * 2)) + front;
};

/** Petite meule entamée : on voit la croûte et la pâte dans l'entaille. */
export const wheel = (rind, paste, { h = 15, y = 25, topI = "", cutI = "", side = dk(rind, 0.12), sideI = "", front = "" } = {}) => {
  const top = `M32 ${y}L45.500 ${y + 11.300}A27 13 0 1 0 16.500 ${y + 10.600}Z`;
  const flankL = `M5 ${y}V${y + h}A27 13 0 0 0 16.500 ${y + 10.600 + h}V${y + 10.600}Z`, flankR = `M59 ${y}V${y + h}A27 13 0 0 1 45.500 ${y + 11.300 + h}V${y + 11.300}Z`;
  const cl = `M32 ${y}L16.500 ${y + 10.600}V${y + 10.600 + h}L32 ${y + h}Z`, cr = `M32 ${y}L45.500 ${y + 11.300}V${y + 11.300 + h}L32 ${y + h}Z`;
  return edge(flankL + flankR + top + cl + cr, rind) + clip(flankL + flankR, F(flankL, side) + F(flankR, dk(side, 0.18)) + sideI) + clip(cl + cr, F(cl, dk(paste, 0.13)) + F(cr, paste) + cutI)
    + S(`M16.500 ${y + 10.600 + h}L32 ${y + h}L45.500 ${y + 11.300 + h}`, dk(rind, 0.15), 1.6) + clip(top, F(top, rind) + topI) + front;
};

/** Boule de fromage frais ou pain rond. */
export const lump = (c, o) => ball(32, 36, 25, 21, c, o);

/** Poisson entier, tête à gauche. `sy` étire la hauteur du corps. */
export const fish = (back, belly, { sy = 1, i = "", fin = dk(back, 0.15), eye = "#23281d", dorsal = "", line = 30 } = {}) => {
  const d = "M3 34C10 23 24 18 37 22C44 24 49 28 53 31L61 22C59.500 30 59.500 37 61 45L53 37C46 43 37 48 26 47C15 46 8 41 3 34Z";
  return `<g transform="translate(0 ${34 - 34 * sy}) scale(1 ${sy})">` + (dorsal || F("M20 21C26 14 36 14 42 25Z", fin)) + F("M26 46L34 54L38 44Z", fin)
    + edge(d, back) + clip(d, F(d, belly) + F(`M0 0H64V${line + 4}C54 ${line + 1} 32 ${line + 6} 0 ${line + 3}Z`, back) + i + F("M52 20H64V48H52Z", dk(back, 0.12)) + F("M3 48C20 45 40 46 54 36V50H3Z", dk(belly, 0.35), 'opacity=".28"') + S("M17 25C21 31 21 38 17 44", dk(back, 0.3), 1.4))
    + F("M22 36C27 34 31 36 32 40C28 41 24 40 22 36Z", fin) + "</g>" + E(11.5, 32, 2.3, 2.3, "#fdf8ea") + E(11.2, 32, 1.300, 1.300, eye);
};
