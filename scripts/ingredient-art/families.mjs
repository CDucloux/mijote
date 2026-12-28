/** Familles : contenants et formes communes, déclinés par couleur, contenu et garniture. */
import { F, S, E, R, clip, edge, dk, lt, ball } from "./kit.mjs";

export { BOWL, bowl, dish, bottle, jar, tub } from "./vessels.mjs";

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
