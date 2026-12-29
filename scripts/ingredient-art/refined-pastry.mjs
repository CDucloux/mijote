/** Dessins soignés, aides de pâtisserie : sirop de glucose, coulis, pectine et gélatine. */
import { arc, berry, canvas, chips, clip, fill, line, n, oval, place, rng, solid, spline, tones, toothedLeaf } from "./craft.mjs";
import { citrusSlice } from "./refined-orchard.mjs";

const { sin, PI } = Math;
const wood = tones("#c98d52", "#4a2010", "#ffe6b4");
const grainLines = (d, width = 2) => line(d, wood.dark, width, ' opacity=".6"');

/** Sirop de glucose : pâte incolore si épaisse que le ruban s'empile en plis sous la cuillère ; le verre laisse voir le fond. */
const glucose = () => {
  const g = tones("#e4f1f3", "#3f6274", "#ffffff"), s = tones("#c3dfe4", "#2f5f78", "#ffffff");
  const pot = "M28 104C28 98 172 98 172 104L166 170C164 186 154 192 138 192H62C46 192 36 186 34 170Z", syrup = "M28 118H172V196H28Z";
  const ribbon = "M76 44C79 60 88 66 91 80C93 90 90 96 87 103C92 110 107 110 113 103C109 96 107 90 109 80C111 64 123 60 128 42Z";
  const clear = (d, inner) => fill(d, s.base, ' opacity=".62"') + clip(d, inner) + line(d, s.line, 3.4);
  const coil = [[99, 128, 40, 11], [101, 117, 31, 9], [98, 107, 22, 7]].map(([x, y, rx, ry]) => oval(x, y, rx, ry, s.light, ` stroke="${s.line}" stroke-width="3"`) + line(spline(arc(x, y + 0.6, rx * 0.8, ry * 0.62, 0, PI * 0.1, PI * 0.6)), s.dark, 2.6, ' opacity=".6"') + line(spline(arc(x, y - 0.6, rx * 0.76, ry * 0.5, 0, PI * 1.02, PI * 1.5)), "#ffffff", 4)).join("");
  const spoon = place(104, 34, 0, 1, solid("M44-12C64-20 84-28 96-32C102-33 104-24 98-21C82-14 64-4 46 4Z", wood, grainLines("M52-8L92-24") + fill("M44 4L102-20V6Z", wood.shade, ' opacity=".7"'))
    + solid("M-48-4C-46-22-18-30 12-26C36-24 52-16 50-4C47 12 22 20-6 18C-32 16-50 10-48-4Z", wood, fill("M-48 2C-30 20 30 20 52-6V24H-48Z", wood.shade) + grainLines("M-36 11C-16 17 14 17 36 9"))
    + solid("M-39-6C-36-19-14-24 10-21C30-19 42-13 40-5C37 6 18 10-4 9C-24 8-40 4-39-6Z", s, fill("M-10 14C16 12 34 4 44-8V16Z", s.dark, ' opacity=".6"') + line("M-29-8C-23-15-10-18 4-17", "#ffffff", 6) + line("M8 4C18 3 26 0 31-3", "#ffffff", 3), 1.8));
  const depth = fill("M28 118C60 132 140 132 172 118V196H28Z", s.base, ' opacity=".55"') + fill("M146 122C146 156 128 180 98 196H180V116Z", s.dark, ' opacity=".34"') + fill("M162 118C162 152 154 176 134 196H180V116Z", s.dark, ' opacity=".4"') + fill("M58 118C56 146 60 172 72 194H92C80 170 78 142 80 118Z", "#ffffff", ' opacity=".55"')
    + line("M60 184Q100 190 138 184", "#ffffff", 5) + [[104, 158, 4.4], [118, 172, 3], [132, 152, 3.4], [96, 176, 2.4]].map(([x, y, r]) => oval(x, y, r, r, "none", ' stroke="#ffffff" stroke-width="2.2"')).join("");
  return oval(100, 104, 72, 14, g.line) + oval(100, 104, 69, 11.6, "#f4fafa") + fill(pot, "#eef7f7", ' opacity=".55"') + clip(pot, clip(syrup, depth)) + line(pot, g.line, 4.2) + coil
    + clear(ribbon, fill("M114 40C112 60 101 66 102 82C103 92 105 98 108 112H134V40Z", s.dark, ' opacity=".5"') + line("M87 50C89 60 97 70 98 82C98 90 96 96 95 102", "#ffffff", 6.4))
    + line("M45 126C46 146 47 160 51 172", "#ffffff", 7) + line("M30 104C42 116 158 116 170 104", "#ffffff", 3.6) + spoon;
};

const RASPBERRY = { ink: "#6e0a26", deep: "#b01a40", bright: "#f0607e", shine: "#ffe0e4" };
const raspberry = (x, y, angle, seed, k) => place(x, y, 0, k, berry({ x: 0, y: 0, rx: 27, ry: 29, angle, seed, grain: 11, count: 32, ...RASPBERRY }));
/** Coulis de framboise : pichet de faïence penché, filet lisse qui s'étale en nappe brillante. */
const coulis = () => {
  const c = tones("#fbf5e8", "#6f5a5a", "#ffffff"), r = tones("#c9143f", "#3c0418", "#ff93a8");
  const body = "M-46-34C-54-6-58 20-44 42C-36 54 34 54 44 42C58 20 52-8 44-34Z", mouth = "M-46-34C-62-44-66-48-70-52C-48-50-30-50 0-50C34-50 46-42 44-34C40-24-30-22-46-34Z";
  const handle = "M44-24C78-34 88 6 48 26";
  const jug = place(116, 66, -27, 1, line(handle, c.line, 17) + line(handle, c.base, 11.6) + line("M50-24C74-28 78 0 56 16", "#ffffff", 3) + solid(body, c, fill("M14-40C30 0 24 36-10 60H64V-40Z", c.shade) + fill("M32-40C46 0 40 34 14 60H64V-40Z", c.dark, ' opacity=".75"') + line("M-34-12C-39 8-39 22-32 34", "#ffffff", 7) + line("M-50 14C-20 24 26 24 54 12", "#d9738a", 4))
    + solid(mouth, c, fill("M-62-48C-40-45-24-46 0-46C28-46 40-41 38-35C32-28-26-27-44-36C-52-41-58-44-62-48Z", r.shade) + line("M-34-40C-14-43 8-43 24-40", r.light, 3), 2));
  const puddle = "M16 158C14 142 38 136 58 138C76 132 108 134 128 140C158 138 186 148 184 164C182 182 146 190 108 188C76 194 20 186 16 158Z";
  const stream = "M29 54C38 62 46 78 46 104C46 122 42 134 36 146C46 154 64 154 72 146C64 132 60 118 59 102C58 78 52 60 40 50Z";
  return solid(puddle, r, fill("M60 196C120 188 164 176 184 150V198Z", r.shade) + line("M40 176C76 186 142 182 170 166", r.dark, 3.4, ' opacity=".7"') + line("M92 146C116 143 144 146 160 152", r.shine, 5, ' opacity=".85"') + line("M84 156C94 153 106 153 114 154", r.light, 4))
    + jug + solid(stream, r, fill("M52 50C54 80 54 120 58 156H80V46Z", r.shade) + line("M38 60C46 76 48 96 47 116C46 128 44 136 41 143", r.shine, 4.4, ' opacity=".9"')) + line(spline(arc(54, 149, 26, 6.6, 0, PI * 0.08, PI * 0.96)), r.light, 3, ' opacity=".8"')
    + toothedLeaf(136, 150, 12, 0.62, "#5f9a46") + raspberry(118, 164, -14, 9, 0.8) + raspberry(156, 160, 20, 4, 0.86);
};

/** Pectine : poudre crème très fine dans une pelle en bois, avec la pomme et l'agrume dont on l'extrait. */
const pectin = () => {
  const p = tones("#f3e6c4", "#7a5a34", "#fffdf0"), a = tones("#d8403a", "#4c0a18", "#ffc07a"), f = tones("#fbf3d2", "#a08040", "#ffffff"), random = rng(8);
  const apple = place(66, 62, -8, 1, solid("M0-38C18-52 50-42 50-6C50 28 24 50 0 44C-24 50-50 28-50-6C-50-42-18-52 0-38Z", a) + solid("M0-31C16-43 42-35 42-6C42 22 20 41 0 36C-20 41-42 22-42-6C-42-35-16-43 0-31Z", f, fill("M16-44C28-10 18 24-10 46H50V-44Z", f.shade, ' opacity=".7"'), 1)
    + line("M0-28C-18-18-20 14 0 26C20 14 18-18 0-28Z", "#d8c386", 2.4) + [[-7, 0, 14], [7, 0, -14]].map(([x, y, r]) => place(x, y, r, 1, solid("M0-11C7-3 6 8 0 10C-6 8-7-3 0-11Z", tones("#6b3a20", "#1e0a08", "#e0a070"), fill("M-1-6C-4 0-3 4-1 6Z", "#c08a5c"), 1.2))).join("") + line("M0-36C-1-46 3-54 9-58", "#4a2a16", 7) + line("M0-36C-1-46 3-54 9-58", "#8a6238", 3.6));
  const rind = place(146, 62, 14, 1, citrusSlice(0, 0, 36, "#f0932a", "#ffc258"));
  const mound = "M30 139C40 134 46 122 56 114C64 102 76 97 88 99C102 100 110 112 118 122C124 130 130 134 134 139C128 147 106 151 82 151S36 147 30 139Z";
  const specks = (count, color, size) => chips(random, count, [28, 100, 136, 150], size, color);
  const body = "M14 134A68 20 0 0 0 150 134C152 166 126 192 82 192S12 166 14 134Z", grip = "M140 140C158 138 172 132 186 124C196 120 200 132 192 138C176 148 160 158 142 162Z";
  return apple + rind + solid(grip, wood, grainLines("M152 150L188 130") + fill("M140 166L200 132V170Z", wood.shade)) + solid(body, wood, fill("M98 140C114 160 98 182 64 198H156V130Z", wood.shade) + fill("M130 138C134 162 118 180 92 198H156V130Z", wood.dark, ' opacity=".7"') + grainLines("M24 164C54 176 106 176 138 160M36 177C62 185 98 185 122 176") + line("M22 156C28 170 36 178 48 183", wood.light, 4))
    + oval(82, 134, 68, 20, wood.light, ` stroke="${wood.line}" stroke-width="4"`) + oval(82, 135, 60, 15.6, wood.line) + oval(82, 137, 58, 13.4, wood.dark)
    + solid(mound, p, fill("M92 92C98 112 106 126 118 138C122 144 114 150 104 156H156V92Z", p.shade) + fill("M110 104C114 120 124 130 130 142L122 156H156V104Z", p.dark, ' opacity=".55"') + fill("M64 108C54 118 48 128 38 138C50 134 60 128 68 123C74 115 80 109 82 103Z", p.light) + specks(44, p.dark, 1.1) + specks(40, "#fffdf4", 1.3), 1.6)
    + line("M20 143C36 156 128 156 144 143", wood.shine, 2.6);
};

/** Feuille de gélatine : lame fine comme du verre, gaufrée de longs losanges par la grille où elle a séché. */
const sheet = (x, y, angle, bend) => {
  const t = tones("#f3d98c", "#9a6a1c", "#fffef0"), w = 39, h = 80, warp = (u, v) => [u * w + bend * v * v, v * h + 4 * sin(u * 1.8 + 0.6)];
  const steps = Array.from({ length: 9 }, (_, i) => i / 4 - 1), path = pts => pts.map(([a, b], i) => `${i ? "L" : "M"}${n(a)} ${n(b)}`).join("");
  const d = `${path([...steps.map(u => warp(u, -1)), ...steps.map(v => warp(1, v)), ...steps.map(u => warp(-u, 1)), ...steps.map(v => warp(-1, -v))])}Z`;
  const lattice = [1, -1].flatMap(dir => Array.from({ length: 9 }, (_, k) => path(steps.map(v => warp(dir * (k * 0.62 - 2.48 + v * 1.5), v))))).join("");
  const glare = (from, to, opacity) => fill(`${path([warp(from, -1.1), warp(to, -1.1), warp(to - 0.5, 1.1), warp(from - 0.5, 1.1)])}Z`, "#ffffff", ` opacity="${opacity}"`);
  return place(x, y, angle, 1, fill(d, t.base, ' opacity=".5"') + clip(d, line(lattice, t.line, 2.2, ' opacity=".62"') + `<g transform="translate(-1.2 -1.2)">${line(lattice, "#ffffff", 1.4, ' opacity=".9"')}</g>` + glare(-0.3, 0.12, 0.34) + glare(0.3, 0.42, 0.4) + fill(`${path([warp(0.8, -1.1), warp(1.1, -1.1), warp(1.1, 1.1), warp(0.7, 1.1)])}Z`, t.dark, ' opacity=".4"'))
    + `<path d="${d}" fill="none" stroke="${t.line}" stroke-width="3.2" stroke-linejoin="round"/>` + line(path(steps.map(v => warp(-0.92, v * 0.93))), "#ffffff", 2.4));
};
const gelatin = () => sheet(66, 100, -17, -5) + sheet(134, 100, 17, 6) + sheet(100, 100, 1, 8);

export const refinedPastry = {
  "Sirop de glucose": () => canvas(glucose()), "Coulis de framboise": () => canvas(coulis()), "Pectine NH": () => canvas(pectin()), "Gélatine": () => canvas(gelatin()),
};
