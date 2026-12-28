/** Dessins soignés, terre (suite) : noix, girolles, artichaut et gnocchi. */
import { canvas, clip, fill, line, loop, n, oval, place, rng, solid, spline, tones } from "./craft.mjs";

const { PI, cos, sin } = Math;

/** Gnocco : coussin de pâte, stries de fourchette qui suivent le bombé. */
const gnocco = (x, y, angle, scale, seed) => {
  const t = tones("#f3d592", "#96602a", "#fffbe0"), random = rng(seed);
  const d = loop([[-27, -4], [-24, -17], [-9, -21], [8, -20], [23, -18], [28, -3], [25, 15], [10, 20], [-8, 21], [-24, 16]].map(([a, b]) => [a + (random() - 0.5) * 4, b + (random() - 0.5) * 4]));
  const grooves = [-15, -5, 5, 15].map((g, i) => { const bow = g * 0.35, c = `M${g} -17Q${n(g + bow + 2)} 0 ${g} 17`; return line(c, t.dark, 3.4) + line(c, t.light, 2.6, ` transform="translate(${i < 3 ? 3.4 : 3} 0)"`); }).join("");
  return place(x, y, angle, scale, solid(d, t, grooves + `<g transform="rotate(${n(-angle)})">${fill("M-40 9C-14 21 16 18 40-8V44H-40Z", t.dark, ' opacity=".55"')}</g>` + oval(-13, -13, 5, 2.1, "#fff6d0", ' transform="rotate(-18 -13 -13)"'), 1.3));
};
const gnocchi = () => [[56, 58, -24, 0.94], [116, 46, 12, 0.9], [160, 82, 58, 0.92], [36, 108, 66, 0.95], [150, 136, -30, 1], [62, 156, 18, 0.96], [112, 166, -8, 0.96], [84, 98, -12, 1.06], [118, 112, 30, 1.08]].map(([x, y, a, s], i) => gnocco(x, y, a, s, i + 3)).join("");

const SHELL = tones("#b98650", "#4a2714", "#ffe3ae");
/** Coque entière : pointe marquée, suture saillante, rides qui filent d'un pôle à l'autre. */
const wholeWalnut = (x, y, angle, scale) => {
  const t = SHELL, random = rng(5), d = "M0-62C8-54 24-52 36-38C50-20 50 14 36 34C26 48 12 52 0 56C-12 52-26 48-36 34C-50 14-50-20-36-38C-24-52-8-54 0-62Z";
  const wrinkles = [-0.86, -0.64, -0.42, -0.2, 0.24, 0.46, 0.68, 0.88].flatMap((k, i) => [0, 1].map(half => {
    const from = half ? 2 : -46, points = Array.from({ length: 5 }, (_, j) => { const v = from + j * 11; return [k * 48 * Math.sqrt(Math.max(0, 1 - (v / 60) ** 2)) + (random() - 0.5) * 9, v + (random() - 0.5) * 3]; });
    return line(spline(points), i > 3 ? t.line : t.dark, 2 + random() * 1.8) + line(spline(points), t.light, 1.4, ' transform="translate(-2.6 -.6)"');
  })).join("");
  return place(x, y, angle, scale, solid(d, t, fill("M12-64C34-30 32 22-16 58H70V-64Z", t.shade) + fill("M34-50C44-14 34 28-4 60H70V-50Z", t.dark) + wrinkles + oval(-24, -22, 6, 13, t.shine, ' opacity=".55" transform="rotate(18 -24 -22)"')
    + line("M0-60C7-30 7 20 0 56", t.line, 7) + line("M-1-58C5-30 5 20-1 54", t.light, 3)));
};
/** Un hémisphère de cerneau : une seule masse bosselée, creusée de sillons sinueux. */
const kernelHalf = (x, y, angle, flip) => {
  const k = tones("#dba862", "#6b3514", "#fff0bd"), d = "M2 24C-8 30-20 26-25 18C-36 16-39 4-34-4C-40-14-32-25-22-25C-17-36-4-36 2-29C12-34 24-28 23-18C32-12 32 0 26 6C27 18 14 28 2 24Z";
  const folds = ["M-33-4C-24-9-20 0-27 6", "M-22-25C-22-15-10-18-12-8C-14 0-4 2-6 10", "M2-29C-3-20 8-18 5-9C3-2 12 0 10 8C9 14 2 14 2 24", "M23-18C15-19 13-11 19-7", "M26 6C20 3 16 8 19 14", "M-25 18C-22 10-14 12-15 20", "M-22-8C-18-4-20 2-16 5"];
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${flip} 1)">${solid(d, k, fill("M30-40C22 6 0 22-40 20V40H44V-40Z", flip > 0 ? k.shade : k.base) + folds.map(f => line(f, k.dark, 5) + line(f, k.line, 2.2) + line(f, k.light, 2.4, ' transform="translate(-3.4 -1.6)"')).join("") + oval(-24, -14, 4, 2.4, k.shine, ' opacity=".7"'), 1.4)}</g>`;
};
/** Demi-coque ouverte, vue de dessus : bord épais, creux sombre, cerneau qui en déborde un peu. */
const openWalnut = (x, y, angle, scale) => {
  const t = SHELL, d = "M-62 2C-64-24-38-44-4-46C32-46 60-28 62-2C64 28 36 50 2 50C-32 50-60 32-62 2Z";
  return place(x, y, angle, scale, solid(d, t, fill("M-70 6C-40 40 30 44 70-10V60H-70Z", t.dark) + line("M-50 28C-40 38-30 42-18 45M-26 38C-10 44 8 46 24 42M34 36C46 30 54 20 58 8", t.line, 2.4) + line("M-52 24C-42 35-32 39-20 42M8 45C20 44 34 38 42 32", t.light, 1.6))
    + place(0, -4, 0, 1, fill("M-57 0C-58-22-34-39-4-40C30-40 54-24 56-3C57 18 34 34 2 34C-30 34-56 20-57 0Z", "#ecca93") + fill("M-51 0C-51-19-30-34-4-35C27-35 48-21 50-3C50 14 30 28 2 28C-27 28-50 17-51 0Z", "#4d2a17")) + kernelHalf(-22, -7, -6, 1) + kernelHalf(23, -6, 8, -1) + line("M0-28C3-16-2-4 1 14", "#7a4420", 4));
};
const walnuts = () => wholeWalnut(132, 72, 24, 1.04) + openWalnut(78, 132, -8, 1.06);

/** Girolle : chapeau ondulé en entonnoir, plis fourchus qui descendent sur le pied. */
const chanterelle = (x, y, angle, scale, seed) => {
  const t = tones("#f3a72c", "#a34a12", "#ffeaa0"), random = rng(seed);
  const rim = Array.from({ length: 9 }, (_, i) => [-50 + i * 12.5, (i % 2 ? 5 : -3) + (random() - 0.5) * 7 - 5 * sin(i / 8 * PI)]);
  const body = `${spline(rim)}C44 18 20 28 14 50C11 66 13 80 9 92C4 98-8 98-11 91C-13 78-10 64-14 50C-20 28-44 18-50 ${n(rim[0][1])}Z`;
  const cap = `${spline(rim)}C56-16 34-30 8-28C-18-34-58-22-50 ${n(rim[0][1])}Z`;
  const folds = [-44, -34, -24, -14, -4, 6, 16, 26, 36, 44].map((a, i) => { const end = a * 0.2, low = 60 + (i % 3) * 9; return line(`M${a} 0C${n(a * 0.62)} 20 ${n(end)} 34 ${n(end)} ${low}`, i % 2 ? t.line : t.dark, 2.6) + (Math.abs(a) > 8 ? line(`M${n(a * 0.55)} 22L${n(a * 0.74 - 6)} 2`, t.dark, 1.8) : ""); }).join("");
  return place(x, y, angle, scale, solid(body, t, fill("M4-10C6 30 2 70 0 100H60V-10Z", t.shade) + folds + line("M-6 62V88", t.light, 3)) + solid(cap, t, fill("M-54-4C-20-12 20-8 56-2V20H-54Z", t.shade) + fill("M-42-10C-34-24-10-28 8-22C-6-20-24-16-34-6Z", t.light) + oval(8, -20, 15, 4, t.dark, ' opacity=".5"')));
};
const chanterelles = () => chanterelle(136, 66, 20, 0.86, 9) + chanterelle(56, 92, -34, 0.88, 4) + chanterelle(118, 116, 10, 0.84, 6);

/** Cœur d'artichaut paré : bractées tendres en écailles sur un fond charnu. */
const trimmedHeart = (x, y, angle, scale) => {
  const t = tones("#a9c26a", "#2f5a34", "#fbf7b8"), bract = (a, b, r, k, c) => { const s = tones(c, "#3c6334", "#fff9c4"); return place(a, b, r, k, solid("M0 24C-18 20-23 2-14-14C-10-22-4-26 0-29C4-26 10-22 14-14C23 2 18 20 0 24Z", s, fill("M3-34C8-10 6 10-2 30H30V-34Z", s.shade) + line("M-8 10C-13 0-11-10-6-17", s.light, 3.4), 1.4)); };
  const row = (count, radius, height, k, c) => Array.from({ length: count }, (_, i) => { const u = count === 1 ? 0 : i / (count - 1) * 2 - 1; return [Math.abs(u), bract(u * radius, height - (1 - u * u) * -5, u * 30, k, c)]; }).sort((a, b) => b[0] - a[0]).map(([, g]) => g).join("");
  return place(x, y, angle, scale, line("M0 44V80", t.line, 27) + line("M0 44V79", t.base, 22) + line("M6 46V79", t.shade, 9) + oval(0, 86, 12, 4.5, "#e6ebb4")
    + row(3, 17, -42, 0.95, "#dbe08e") + row(4, 34, -24, 1.05, "#c9d57f") + row(5, 42, -2, 1.1, "#b2c86e") + row(4, 33, 22, 1.1, "#9dba62"));
};
/** Le même, tranché : feuilles emboîtées, foin au centre, fond épais. */
const halvedHeart = (x, y, angle, scale) => {
  const t = tones("#b9cd74", "#3c6334", "#fff9c4"), d = "M0 50C-32 50-52 32-52 4C-52-20-40-40-26-56C-20-48-16-50-10-62C-4-54 4-54 10-62C16-50 20-48 26-56C40-40 52-20 52 4C52 32 32 50 0 50Z";
  const layers = [[1, "#cfdc8e"], [0.85, "#eef0bd"], [0.72, "#c3d486"], [0.6, "#f3f3c8"], [0.48, "#d3cf9f"], [0.38, "#f6f1cf"]].map(([k, c], i) => place(0, 12 - i * 1.6, 0, k, fill(d, c) + `<path d="${d}" fill="none" stroke="#7d9b4c" stroke-width="${n(1.5 / k)}"/>`)).join("");
  const choke = Array.from({ length: 17 }, (_, i) => { const a = -PI * (0.12 + 0.76 * i / 16); return line(`M${n(cos(a) * 9)} ${n(24 + sin(a) * 5)}L${n(cos(a) * 21)} ${n(24 + sin(a) * 25)}`, i % 2 ? "#b79a63" : "#dcc68e", 1.8); }).join("");
  return place(x, y, angle, scale, line("M0 48V78", t.line, 27) + line("M0 48V77", "#dfe6a4", 22) + line("M0 50V77", "#f4f3cd", 11) + `<path d="${d}" fill="none" stroke="${t.line}" stroke-width="4.8"/>` + clip(d, place(0, -12, 0, 1.02, layers) + fill("M-60 20C-36 26-18 22 0 22S36 26 60 20V60H-60Z", "#f1f1c4") + line("M-46 24C-30 40-14 46 0 46S30 40 46 24", "#c9d68c", 4) + choke + fill("M34-50C48-10 40 34 6 54H70V-50Z", t.dark, ' opacity=".22"')));
};
const artichokeHearts = () => trimmedHeart(66, 86, -16, 0.94) + halvedHeart(130, 112, 12, 0.98);

export const refinedGarden = {
  "Gnocchi": () => canvas(gnocchi()),
  "Noix": () => canvas(walnuts()),
  "Girolle": () => canvas(chanterelles()),
  "Coeur d'artichaut": () => canvas(artichokeHearts()),
};
