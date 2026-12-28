/** Contenants : bols garnis, bouteilles, bocaux et pots, construits en rondeur (boîte de 64). */
import { F, S, E, B, box, clip, edge, dk, lt, mix, mini, rng, r1 } from "./kit.mjs";

export const BOWL = { terre: "#c9794b", vert: "#7f9c5a", bleu: "#6f8fa6", creme: "#eadbbd", ardoise: "#5d655c", prune: "#8d5a63" };
const BODY = "M4.500 34C4.500 38 17 41.500 32 41.500S59.500 38 59.500 34C59 47 50 55 41 57.500C40 60 24 60 23 57.500C14 55 5 47 4.500 34Z";
const dishBack = c => edge("M4.500 34C4.500 30 17 26.500 32 26.500S59.500 30 59.500 34S47 41.500 32 41.500S4.500 38 4.500 34Z", c) + E(32, 34, 27.5, 7.5, lt(c, 0.38)) + E(32, 34.300, 25.4, 6.2, dk(c, 0.34));
/** Face avant du bol : panse, pied, lèvre émaillée, reflet et mouchetures de grès. */
const dishFront = c => {
  const flecks = Array.from({ length: 17 }, (_, i) => `M${r1(10 + (i * 27.2) % 44)} ${r1(43 + (i * 8.67) % 11.5)}h.1`).join("");
  return edge(BODY, c) + clip(BODY, F("M0 30H64V62H0Z", c) + F("M64 30V62H24C44 57 54 48 55 34Z", dk(c, 0.18)) + F("M64 34V62H38C52 56 59 47 60 34Z", dk(c, 0.32)) + F("M14 53.500C24 58 42 58 51 53.500V62H14Z", dk(c, 0.3)) + S(flecks, dk(c, 0.28), 0.9) + S("M9.500 42C11.500 48 16 52.500 21 54.500", lt(c, 0.55), 2.2) + S("M8.600 38.600C8.700 39 8.800 39.500 9 40", lt(c, 0.55), 2) + S("M5 36.500C8 41 20 43.500 32 43.500S56 41 59 36.500", dk(c, 0.2), 0.8))
    + S("M4.700 34.500C5.500 38.300 17.500 41.500 32 41.500S58.500 38.300 59.300 34.500", lt(c, 0.45), 1.7);
};
/** Bol vu seul, à garnir par-dessus. */
export const dish = c => dishBack(c) + dishFront(c);
/** Bol rempli d'un liquide ou d'une crème : `content` se dessine entre le fond et la face avant. */
export const filledDish = (c, content) => dishBack(c) + content + dishFront(c);
/** Hauteur du tas à l'abscisse `x`. */
const crest = x => 36 - 21 * Math.max(0, 1 - Math.abs((x - 31) / 25.5) ** 2.1);

/** Grains rangée par rangée : chaque grain porte son ombre, sa couleur et son point de lumière. */
const pile = (c, { step = 5, len = 0, w = 3, alt = c, s = dk(c, 0.42), seed = 3 }) => {
  const random = rng(seed), rows = [], gap = step * 0.62;
  for (let y = 15.5, k = 0; y < 41; y += gap, k++) {
    const cells = [];
    for (let x = 6 + (k % 2) * step / 2; x < 59; x += step * 0.92) {
      const px = x + (random() - 0.5) * step * 0.42, py = y + (random() - 0.5) * step * 0.45, angle = random() * Math.PI, lx = Math.cos(angle) * len, ly = Math.sin(angle) * len * 0.7;
      if (py < crest(px) + w * 0.42 || Math.abs(px - 32) > 25.5 || py > 33.500 + 6.5 * Math.sqrt(Math.max(0, 1 - ((px - 32) / 26) ** 2))) continue;
      cells.push({ px: px - lx / 2, py: py - ly / 2, lx, ly, tone: px + (py - 20) * 0.5 > 45 ? 2 : random() < 0.34 ? 1 : 0 });
    }
    const draw = (list, color, width, dx = 0, dy = 0, k2 = 1) => list.length ? S(list.map(g => `M${r1(g.px + dx + g.lx * (1 - k2) / 2)} ${r1(g.py + dy + g.ly * (1 - k2) / 2)}l${r1(g.lx * k2) || 0.1} ${r1(g.ly * k2)}`).join(""), color, r1(width)) : "";
    rows.push(draw(cells, mix(c, s, 0.72), w + 0.8, 0.1, 0.3) + draw(cells.filter(g => g.tone === 0), c, w - 0.1) + draw(cells.filter(g => g.tone === 1), alt, w - 0.1) + draw(cells.filter(g => g.tone === 2), mix(c, s, 0.26), w - 0.1) + draw(cells.filter(g => g.tone < 2), lt(alt, 0.62), w * 0.27, -w * 0.13, -w * 0.2, 0.5));
  }
  return F(HEART, mix(c, s, 0.62)) + rows.join("");
};
const HEART = "M8 35.500C13 30 15 25 20 21C24 17.500 39 17 43 21C48 26 51 31 56 35.500C52 39 44 40.500 32 40.500S12 39 8 35.500Z";
const DUNE = "M6.500 35C10 31 13.500 27 18 22.500C20.500 20 22 18.500 25 16.500C28 14 33 13 36 15.500C39 17 41 19.500 44 23C48 27.500 53 31 57.500 35C54 39 44 41 32 41S10 39 6.500 35Z";
/** Poudre : dune à deux versants, coulées et petits amas, sans texture mécanique. */
const powder = (c, s = dk(c, 0.5)) => {
  const random = rng(5), specks = Array.from({ length: 34 }, () => { const x = 10 + random() * 44; return `M${r1(x)} ${r1(crest(x) + 2.5 + random() * 15)}h.1`; });
  return edge(DUNE, mix(c, s, 0.25)) + clip(DUNE, F(DUNE, c) + F("M33 12C38 18 36 23 41 28C45 32 44 37 40 43H62V12Z", mix(c, s, 0.2)) + F("M41 18C45 24 47 28 51 32C53 35 52 39 49 42H62V18Z", mix(c, s, 0.34)) + F("M26 15C20 21 15 27 10 33C15 31 18 28 21 27C24 23 27 21 29 16Z", lt(c, 0.42)) + S("M29 19C27 24 24 28 22 34M34 24C33 29 30 33 30 38M19 31C17 34 15 35 14 37", mix(c, s, 0.17), 1.3)
    + S(specks.filter((_, i) => i % 2).join(""), mix(c, s, 0.4), 0.9) + S(specks.filter((_, i) => !(i % 2)).join(""), lt(c, 0.6), 0.9) + E(24, 31, 2, 1.3, lt(c, 0.35)) + E(38, 35, 2.2, 1.4, mix(c, s, 0.08)) + E(33, 20, 1.5, 1, lt(c, 0.3)));
};
/** Bol garni. `tex` : "powder" ou options de grains (`step`, `len`, `w`, `alt`, `s`). */
export const bowl = (c, tex, { b = BOWL.terre, back = "", front = "", s } = {}) => back + dishBack(b) + (tex === "powder" ? powder(c, s) : pile(c, tex)) + dishFront(b) + front;

const SHAPES = {
  oil: "M26.500 11H37.500V18C37.500 25 48 25 48 35V55.500C48 59 46 61 42.500 61H21.500C18 61 16 59 16 55.500V35C16 25 26.500 25 26.500 18Z",
  slim: "M28 10H36V22C36 27 43.500 29 43.500 37V56C43.500 59.500 41.500 61 38.500 61H25.500C22.500 61 20.500 59.500 20.500 56V37C20.500 29 28 27 28 22Z",
  wine: "M27.800 9H36.200V21C36.200 26 44 26.500 44 34V56.500C44 59.500 42 61 39 61H25C22 61 20 59.500 20 56.500V34C20 26.500 27.800 26 27.800 21Z",
  flute: "M28 8H36V20C36 30 43.500 36 43.500 45V56.500C43.500 59.500 41.500 61 38.500 61H25.500C22.500 61 20.500 59.500 20.500 56.500V45C20.500 36 28 30 28 20Z",
  square: "M26 11H38V18C39 19.500 43 19 46 20C49 21 50 23 50 26V56C50 59.500 48 61 45 61H19C16 61 14 59.500 14 56V26C14 23 15 21 18 20C21 19 25 19.500 26 18Z",
  milk: "M24.500 11H39.500V18C39.500 24 47.500 27 47.500 36V56C47.500 59.500 45 61 42 61H22C19 61 16.500 59.500 16.500 56V36C16.500 27 24.500 24 24.500 18Z",
  carafe: "M21 7C28 9 36 9 44 6.500C43 11 41 15 41 20C41 26 50.500 31 50.500 43V53C50.500 58.500 46.500 61 41 61H23C17.500 61 13.500 58.500 13.500 53V43C13.500 31 23 26 23 20C23 15 22 11 21 7Z",
};
/** Étiquette enroulée : bords courbes, filet, emblème et deux lignes de texte suggérées. */
const wrap = (label, ink, y, height, x0, x1) => {
  const dip = 2.200, d = `M${x0} ${y}Q32 ${y + dip * 2} ${x1} ${y}V${y + height}Q32 ${y + height + dip * 2} ${x0} ${y + height}Z`, bow = v => `M${x0} ${v}Q32 ${v + dip * 2} ${x1} ${v}`;
  return F(d, label) + clip(d, F(`M${x1 - (x1 - x0) * 0.24} 0H64V64H${x1 - (x1 - x0) * 0.16}Z`, dk(label, 0.13)) + F(`M0 0H${x0 + 3}V64H0Z`, lt(label, 0.7))) + S(bow(y + 1.500) + bow(y + height - 1.500), dk(label, 0.36), 0.6) + S(bow(y) + bow(y + height), ink, 0.9);
};
/** Bouteille : verre épais, niveau du liquide, étiquette enroulée, capsule striée. */
export const bottle = (shape, c, { cap = "#3f5128", label = "#fbf4df", em = "", es = 0.24, air, neck = "", ly = 37, lh = 16 } = {}) => {
  const d = SHAPES[shape], tall = ["slim", "wine", "flute"].includes(shape), side = tall ? 20 : shape === "carafe" || shape === "square" ? 14 : 16.5, right = 64 - side, level = air ? air[0] : shape === "square" ? 25 : tall ? 24 : 22;
  const deep = dk(c, 0.24), glass = air ? air[1] : mix(c, "#eef2e6", 0.5), half = air ? 11 : tall ? 5 : 8;
  const inside = F("M0 0H64V64H0Z", c) + F(`M${right - (tall ? 6 : 9)} 0H64V64H20C${right - 12} 62 ${right - (tall ? 5 : 8)} 58 ${right - (tall ? 6 : 9)} 40Z`, deep) + (shape === "flute" && !air ? "" : F(`M0 0H64V${level}Q32 ${level + 2.4} 0 ${level}Z`, glass) + F(`M36 0H64V${level}H36Z`, dk(glass, 0.12)) + E(32, level, half, 1.500, lt(c, 0.35)))
    + S(`M${side + 4} 57.500Q32 61 ${right - 4} 57.500`, lt(c, 0.45), 1.4) + neck + (label ? wrap(label, dk(c, 0.42), ly, lh, side - 1, right + 1) : "")
    + S(`M${side + 3} ${shape === "flute" ? 47 : shape === "square" ? 27 : 36}V${label ? ly - 1 : 53}${label && ly + lh < 55 ? `M${side + 3} ${ly + lh + 2.500}V56` : ""}`, lt(c, 0.72), 2.1) + S(`M${side + 2.600} ${shape === "flute" ? 42 : shape === "square" ? 23.500 : 33}C${side + 3} 30 ${side + 5} 28 ${tall ? 26.500 : 24} 26.500`, lt(c, 0.55), 1.2) + S(label ? `M${right - 2} ${ly + lh + 3}V56` : `M${right - 2} 38V55`, lt(c, 0.3), 0.9);
  const [cx, cw, ch] = shape === "milk" ? [22.500, 19, 9] : tall ? [26.400, 11.200, 11] : [25, 14, 10], ribs = Array.from({ length: Math.floor(cw / 2.300) }, (_, i) => `M${r1(cx + 1.500 + i * 2.300)} 5.500V${ch + 0.500}`).join("");
  const lid = shape === "carafe" ? S("M21.500 7C28 9 36 9 43.500 6.700", lt(glass, 0.6), 1.500) : B(box(cx, 3, cw, ch, 2.200), cap, { dx: -4, dy: 0, i: S(ribs, dk(cap, 0.24), 0.7) + S(`M${cx + 2.400} 5V${ch}`, lt(cap, 0.55), 1.500) + F(`M${cx} ${ch}H${cx + cw}V${ch + 4}H${cx}Z`, dk(cap, 0.18)) }) + S(`M${cx + 0.500} ${ch + 3.800}H${cx + cw - 0.500}`, dk(c, 0.45), 1.100);
  return edge(d, c) + clip(d, inside) + lid + (em ? mini(32, ly + lh / 2 + (lh > 14 ? 0.400 : 1.500), es * 0.98, em) + (lh > 14 ? S(`M${tall ? 28 : 26.500} ${ly + lh - 1}Q32 ${ly + lh - 0.300} ${tall ? 36 : 37.500} ${ly + lh - 1}`, dk(label || c, 0.5), 0.8) : "") : "");
};

/** Bocal en verre : couvercle vissé vu d'en haut, col, contenu et étiquette enroulée. */
export const jar = (c, { lid = "#c8a24a", em = "", es = 0.26, label = "#fbf4df", i = "" } = {}) => {
  const d = "M16 17.500H48C50.500 20.500 52.500 23 52.500 28V54C52.500 59 49 61.500 45 61.500H19C15 61.500 11.500 59 11.500 54V28C11.500 23 13.500 20.500 16 17.500Z", cover = "M13.500 8.500C13.500 5.500 21.500 3.500 32 3.500S50.500 5.500 50.500 8.500V16C50.500 19 42.500 20.500 32 20.500S13.500 19 13.500 16Z";
  return edge(d, c) + clip(d, F(d, c) + i + F("M43 0H64V64H26C39 61 44 54 43 40Z", dk(c, 0.4), 'opacity=".3"') + F("M49 0H64V64H42C48 58 49 50 49 40Z", dk(c, 0.5), 'opacity=".25"') + F("M8 14H56V23.500Q32 27 8 23.500Z", lt(c, 0.6)) + S("M10 23.500Q32 27 54 23.500", dk(c, 0.25), 0.8) + S("M16 57.500Q32 61 48 57.500", lt(c, 0.5), 1.500)
    + (em ? wrap(label, dk(c, 0.42), 31, 19, 10, 54) : "") + S(em ? "M15.500 26V30M15.500 53.500V56" : "M15.500 27V54", lt(c, 0.75), 2.400) + S(em ? "M50 27V30.500M50 53V55" : "M50 27V54", lt(c, 0.35), 0.9))
    + edge(cover, lid) + clip(cover, F("M0 0H64V24H0Z", lid) + F("M42 0H64V24H40Z", dk(lid, 0.2)) + S(Array.from({ length: 13 }, (_, k) => { const a = (k + 0.5) / 13 * Math.PI, x = r1(32 - 18.500 * Math.cos(a)); return `M${x} ${r1(9.500 + 4.500 * Math.sin(a))}V${r1(14.500 + 5 * Math.sin(a))}`; }).join(""), dk(lid, 0.26), 0.9) + S("M13 16.500C15 19.500 24 21 32 21S49 19.500 51 16.500", dk(lid, 0.34), 1.500)) + E(32, 8.500, 18.500, 5, lt(lid, 0.26)) + E(32, 8.700, 15.500, 3.700, mix(lid, lt(lid), 0.4)) + S("M18.500 8C20 6 25 5.200 30 5", lt(lid, 0.7), 1.200) + (em ? mini(32, 42.300, es, em) : "");
};

/** Pot évasé ouvert : crème en volutes, bord roulé, bande enroulée. */
export const tub = (c, cream, { band = "", top = "", em = "" } = {}) => {
  const d = "M9.500 25C10 28 20 31.500 32 31.500S54 28 54.500 25L50 56.500C49.500 60 47 61.500 43 61.500H21C17 61.500 14.500 60 14 56.500Z", puff = "M11.500 25C11 19 17 19.500 19 16C21 11 27 13 29.500 8.500C31 5 36 4.500 36.500 8C37 11 41 10.500 43 14C44 17 53 18 52.500 25C49 29.500 40 30.500 32 30.500S15 29.500 11.500 25Z";
  return edge("M8.500 24.500C8.500 20 19 17 32 17S55.500 20 55.500 24.500S45 32 32 32S8.500 29 8.500 24.500Z", c) + E(32, 24.500, 23.500, 7.500, lt(c, 0.42)) + E(32, 24.700, 21, 6, dk(cream, 0.3))
    + edge(puff, cream, 1.200) + clip(puff, F(puff, cream) + F("M40 6C44 16 40 24 26 32H56V6Z", dk(cream, 0.09)) + F("M50 16C50 24 44 28 36 32H56V16Z", dk(cream, 0.17)) + S("M20 17.500C26 21.500 37 21 42 14.500M14 24C24 28.500 42 27.500 49 20", dk(cream, 0.2), 1.500) + S("M30 9.500C32 11.500 35 11 36.500 9", dk(cream, 0.2), 1.200) + S("M20.500 15.500C23 13.500 26 13.500 28.500 11.500M13.500 22C15 20.500 17 20 18.500 19", lt(cream, 0.85), 1.600)) + top
    + edge(d, c) + clip(d, F("M0 0H64V64H0Z", c) + band + F("M44 20H64V64H28C40 60 45 48 44 20Z", "#3b1626", 'opacity=".14"') + F("M50 20H64V64H40C47 58 50 46 50 20Z", "#3b1626", 'opacity=".12"') + S("M15 33L18 55", lt(c, 0.75), 2.200) + S("M10 29C16 33 24 34 32 34S48 33 54 29", dk(c, 0.22), 1.100)) + S("M8.800 25C10 29 20 32 32 32S54 29 55.200 25", lt(c, 0.5), 1.900) + em;
};
