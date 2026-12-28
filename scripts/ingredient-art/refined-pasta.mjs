/** Dessins soignés, pâtes sèches et fraîches : chaque forme est construite comme on la façonne. */
import { canvas, fill, heap, line, mix, n, oval, place, rng, solid, spline, tones } from "./craft.mjs";

const WHEAT = tones("#f1c457", "#8f4f14", "#fff6c4");

/** Botte de pâtes longues : brins qui s'ouvrent aux deux bouts, lien serré au milieu. */
const bundle = ({ width, count, ribbon, hollow = false, flat = false, seed = 2 }) => {
  const random = rng(seed), t = WHEAT, strands = Array.from({ length: count }, (_, i) => {
    const u = count === 1 ? 0 : i / (count - 1) * 2 - 1, spread = u * 40 + (random() - 0.5) * 7, low = u * 32 + (random() - 0.5) * 7, up = -84 - random() * 10 + Math.abs(u) * 9, down = 82 + random() * 10 - Math.abs(u) * 9, w = width;
    return { depth: Math.abs(u) + random() * 0.6, svg: line(`M${n(spread)} ${n(up)}Q${n(u * 13)} 0 ${n(low)} ${n(down)}`, t.line, w + 2.2) + line(`M${n(spread)} ${n(up)}Q${n(u * 13)} 0 ${n(low)} ${n(down)}`, [t.shade, t.base, mix(t.base, t.light, 0.6)][i % 3], w) + line(`M${n(spread - w * 0.2)} ${n(up + 2)}Q${n(u * 13 - w * 0.2)} 0 ${n(low - w * 0.2)} ${n(down - 2)}`, t.light, n(w * (flat ? 0.45 : 0.26)))
      + (hollow ? oval(spread, up, w * 0.56, w * 0.4, t.light) + oval(spread, up, w * 0.3, w * 0.2, t.line) : "") };
  }).sort((a, b) => b.depth - a.depth).map(s => s.svg).join("");
  const r = tones(ribbon, "#2c1524", "#fff3dc");
  return place(100, 100, 40, 1, strands + solid("M-25-12C-10-7 10-7 25-12C28-4 28 6 25 13C10 18-10 18-25 13C-28 6-28-4-25-12Z", r, fill("M8-16C14 0 12 12 4 22H34V-16Z", r.shade) + line("M-22-3C-8 1 8 1 22-3M-22 5C-8 9 8 9 22 5", r.dark, 1.5) + line("M-20-8C-14-6-8-5-2-5", r.light, 2.6)));
};

/** Papillon : rectangle dentelé pincé au centre. */
const bow = ({ x, y, turn, size }) => {
  const t = WHEAT, side = "M-4-7C-14-12-24-20-34-23L-38-17L-35-12L-39-6L-36 0L-39 6L-35 12L-38 17L-34 23C-24 20-14 12-4 7Z", wing = solid(side, t, fill("M-44 4C-26 8-14 6 0 2V30H-44Z", t.shade) + line("M-8-4C-18-8-24-12-32-15M-8 0H-34M-8 4C-18 8-24 12-32 15", t.dark, 2) + line("M-10-7C-18-12-24-15-31-19", t.light, 2.4), 1.4);
  return place(x, y, turn % 110 - 55, n(size), wing + `<g transform="scale(-1 1)">${wing}</g>` + solid("M-8-9C-3-13 3-13 8-9C11-3 11 4 8 9C3 13-3 13-8 9C-11 4-11-3-8-9Z", { ...t, base: t.light }, line("M-3-10C-5-3-5 3-3 10M3-10C5-3 5 3 3 10", t.dark, 1.8) + fill("M3-14C7-4 6 6 0 14H14V-14Z", t.shade, ' opacity=".6"'), 1.4));
};
const farfalle = () => heap(8, 64, 58, 5, bow);

/** Fusilli : ruban vrillé, une spire claire sur une spire d'ombre. */
const twist = ({ x, y, turn, size }) => {
  const t = WHEAT, blades = [-30, -18, -6, 6, 18, 30];
  return place(x, y, turn % 120 - 60, n(size * 1.08), blades.map(b => solid(`M${b - 9}-10C${b - 4}-15 ${b + 3}-13 ${b + 4}-7C${b + 6} 0 ${b + 9} 6 ${b + 10} 11C${b + 4} 15 ${b - 3} 12 ${b - 4} 7C${b - 6} 0 ${b - 9}-5 ${b - 9}-10Z`, t, fill(`M${b - 3}-14C${b} 0 ${b + 1} 8 ${b + 6} 16H${b + 14}V-14Z`, t.shade) + line(`M${b - 6}-9C${b - 4}-2 ${b - 2} 4 ${b + 1} 9`, t.light, 2.6), 1.3)).join(""));
};
const fusilli = () => heap(9, 62, 58, 3, twist);

/** Penne : tube strié taillé en biseau. */
const quill = ({ x, y, turn, size }) => {
  const t = WHEAT;
  return place(x, y, turn % 100 - 50, n(size * 1.06), solid("M-40 12L-24-13H38L24 13H-38C-41 13-41 13-40 12Z", t, fill("M-46 4C-10 8 20 6 46 0V20H-46Z", t.shade) + line("M-28-8H34M-31-3H32M-34 2H30M-37 7H27", t.dark, 1.5) + line("M-22-11H34", t.light, 2.4), 1.5) + solid("M38-13C43-8 34 11 24 13C19 8 28-10 38-13Z", { ...t, base: t.light }, "", 1.2) + place(31, 0, 0, 0.62, fill("M7-13C12-8 3 11-7 13C-12 8-3-10 7-13Z", t.line)));
};
const penne = () => heap(10, 62, 58, 7, quill);

/** Crozet : petit carré plat de sarrasin, moucheté. */
const crozet = ({ x, y, turn, size, i }) => {
  const t = tones(["#b89468", "#a98258", "#c7a67c"][i % 3], "#4a2a1a", "#fff0d0"), random = rng(i + 2), specks = [0, 1, 2, 3, 4, 5].map(() => oval(-10 + random() * 22, -9 + random() * 16, 1.1, 0.9, "#5f3d28")).join("");
  return place(x, y, turn % 90, n(size * 0.98), fill("M-15-13H15V15H-15Z", t.dark, ` stroke="${t.line}" stroke-width="2.8" stroke-linejoin="round" transform="translate(2 5)"`) + solid("M-16-14C-6-16 6-15 16-13C17-4 17 5 15 14C5 16-6 16-15 15C-17 5-17-5-16-14Z", t, fill("M-20 6C-4 10 8 6 20-4V22H-20Z", t.shade) + specks + line("M-12-10H8", t.light, 2.6), 1.4));
};
const crozets = () => heap(17, 72, 62, 6, crozet);

/** Spaetzle : filaments courts et dodus, tous différents. */
const spaetzle = () => { const random = rng(31), t = tones("#f4cd68", "#94561a", "#fffbd8"); return heap(30, 72, 54, 11, ({ x, y, turn, i }) => { const l = 12 + random() * 9, b = (random() - 0.5) * 16, d = spline([[-l, (random() - 0.5) * 8], [-l * 0.3, b * 0.6], [l * 0.35, -b * 0.4], [l, (random() - 0.5) * 9]]), w = 8 + random() * 2.5; return place(x, y, turn % 180, 1, line(d, t.line, n(w + 2.6)) + line(d, [t.base, t.shade, mix(t.base, t.light, 0.5)][i % 3], n(w)) + line(d, "#fffbe0", 2.2, ' transform="translate(-1 -2)"')); }); };

/** Lasagne : feuilles larges au bord ondulé, empilées de biais. */
const lasagne = () => {
  const t = WHEAT, wave = (y, k) => Array.from({ length: 11 }, (_, i) => [-78 + i * 15.6, y + (i % 2 ? k : -k)]), sheet = (x, y, a, base) => {
    const upper = spline(wave(-24, 4)), lower = spline(wave(24, 4).reverse()).replace("M", "L"), d = `${upper}${lower}Z`;
    return place(x, y, a, 1, fill(d, t.dark, ` stroke="${t.line}" stroke-width="3.6" stroke-linejoin="round" transform="translate(2 6)"`) + solid(d, { ...t, base }, line(spline(wave(-16, 3)), t.dark, 2) + line(spline(wave(16, 3)), t.dark, 2) + line(spline(wave(-20, 4)), t.light, 3) + fill("M-90 6C-30 14 40 10 90-8V40H-90Z", t.shade, ' opacity=".5"') + line("M-60-4C-20-8 20-6 58-9", "#fff6c8", 3), 1.5));
  };
  return sheet(108, 54, -14, t.shade) + sheet(94, 92, 8, t.base) + sheet(104, 134, -8, mix(t.base, t.light, 0.5));
};

export const refinedPasta = {
  "Spaghetti": () => canvas(bundle({ width: 4, count: 23, ribbon: "#3f6fae" })),
  "Linguine": () => canvas(bundle({ width: 6.4, count: 15, ribbon: "#4f8f45", flat: true, seed: 5 })),
  "Bucatini": () => canvas(bundle({ width: 7, count: 13, ribbon: "#c8423c", hollow: true, seed: 8 })),
  "Ziti": () => canvas(bundle({ width: 12, count: 8, ribbon: "#4f7f45", hollow: true, seed: 3 })),
  "Farfalle": () => canvas(farfalle()), "Fusilli": () => canvas(fusilli()), "Penne rigate": () => canvas(penne()), "Crozets": () => canvas(crozets()), "Spaetzle": () => canvas(spaetzle()), "Lasagne": () => canvas(lasagne()),
};
