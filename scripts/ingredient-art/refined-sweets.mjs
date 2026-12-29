/** Dessins soignés, douceurs de fruits : confitures, glace et fruits rouges givrés. */
import { berry, blob, canvas, chips, fill, line, loop, n, oval, place, rng, solid, tones, toothedLeaf } from "./craft.mjs";
import { globe, strawberry } from "./refined-berries.mjs";
import { fig } from "./refined-orchard.mjs";

const { PI, cos, sin } = Math;
const RASPBERRY = { ink: "#6e0a26", deep: "#b01a40", bright: "#f0607e", shine: "#ffe0e4" };
const raspberry = (x, y, angle, seed, k = 1) => place(x, y, 0, k, berry({ x: 0, y: 0, rx: 27, ry: 29, angle, seed, grain: 11, count: 32, ...RASPBERRY }));

const JAR = "M38 58H150C162 70 168 84 167 104C166 142 166 160 160 176C156 186 146 190 134 190H54C42 190 32 186 28 176C22 160 22 142 21 104C20 84 26 70 38 58Z";
/** Coiffe de tissu vichy froncée par une ficelle : bords ondulés, carreaux qui suivent la retombée. */
const cloth = color => {
  const t = tones("#fbf6ea", "#7a5a50", "#ffffff"), c = tones(color, "#2a0814", "#ffd8c8"), folds = [20, 38, 58, 80, 104, 126, 146, 166];
  const skirt = `M34 44C24 54 14 62 8 74${folds.map((x, i) => `Q${x - 9} ${i % 2 ? 72 : 90} ${x} ${i % 2 ? 80 : 78}`).join("")}Q176 88 180 72C174 60 164 52 154 44Z`;
  const top = "M34 46C30 26 58 10 94 10S158 26 154 46C140 56 48 56 34 46Z";
  const rays = [-3, -2, -1, 0, 1, 2, 3], check = rays.map(i => `M${94 + i * 17} 48Q${94 + i * 22} 62 ${94 + i * 27} 92`).join(""), arcs = "M28 56Q94 72 160 56M12 72Q94 90 178 70", over = rays.map(i => `M${94 + i * 17} 50Q${94 + i * 19} 28 ${94 + i * 8} 8`).join(""), hoops = "M34 38Q94 52 154 38M44 24Q94 36 144 24";
  return solid(skirt, t, line(check, c.base, 11, ' opacity=".55"') + line(arcs, c.base, 8, ' opacity=".55"') + line(folds.map(x => `M${n(94 + (x - 94) * 0.66)} 50Q${n(94 + (x - 94) * 0.85)} 62 ${x} 80`).join(""), t.dark, 2.6, ' opacity=".5"') + fill("M120 40H190V96H140Z", t.dark, ' opacity=".3"'))
    + solid(top, t, line(over, c.base, 11, ' opacity=".55"') + line(hoops, c.base, 8, ' opacity=".55"') + fill("M112 6C136 22 140 40 128 58H170V6Z", t.dark, ' opacity=".28"') + line("M46 34C52 24 64 18 78 16", "#ffffff", 4))
    + line("M34 47C52 57 136 57 154 47", "#6b4426", 7) + line("M34 46C52 56 136 56 154 46", "#d8ad6c", 4)
    + line("M112 53C124 62 122 76 116 82M112 53C104 64 106 74 100 80", "#6b4426", 5) + line("M112 53C124 62 122 76 116 82M112 53C104 64 106 74 100 80", "#d8ad6c", 2.6);
};
/** Pot de confiture : verre bombé, fruits pris dans la gelée, coiffe de tissu et fruit frais devant. */
const jam = ({ color, deep, glow, bits, cap, front }) => {
  const t = tones(color, deep, glow);
  return solid(JAR, t, fill("M136 50C146 100 140 160 104 196H196V50Z", t.shade) + fill("M154 60C160 104 154 160 126 196H196V60Z", t.dark) + bits(t) + line("M34 98C32 122 34 146 42 166", t.shine, 7, ' opacity=".75"') + line("M46 178Q94 188 140 178", t.light, 4, ' opacity=".6"')) + cloth(cap) + front;
};
const lumps = (list, t) => list.map(([x, y, r], i) => { const d = blob(x, y, r, r * 0.8, rng(i + 3), 0.24, 7); return fill(d, t.dark, ' opacity=".75"') + fill(d, t.light, ` transform="translate(${n(x * 0.3 - 2)} ${n(y * 0.3 - 2)}) scale(.7)" opacity=".55"`); }).join("");
const pips = (seed, count, color, size = 1.7) => chips(rng(seed), count, [28, 88, 160, 184], size, color);

const raspberryJam = () => jam({ color: "#c01c46", deep: "#3c0418", glow: "#ff9ab0", cap: "#c8284c", bits: t => lumps([[62, 112, 12], [98, 104, 10], [84, 140, 13], [50, 156, 10], [130, 118, 11]], t) + pips(4, 54, "#f8b0a4") + pips(9, 34, "#6e0a26"), front: toothedLeaf(150, 128, 40, 0.72, "#5f9a46") + raspberry(118, 160, -16, 9) + raspberry(166, 156, 18, 4, 1.04) });
const strawberryJam = () => jam({ color: "#dc2c2a", deep: "#560810", glow: "#ffb088", cap: "#e04a3c", bits: t => lumps([[66, 116, 19], [112, 108, 16], [58, 158, 17], [100, 146, 15]], t) + pips(6, 30, "#fbdc82", 2.1), front: place(86, 86, 12, 0.54, strawberry()) });
const figJam = () => jam({ color: "#8a3440", deep: "#1e0618", glow: "#f0b080", cap: "#7a4a86", bits: t => lumps([[62, 114, 16], [108, 110, 14], [56, 156, 14], [94, 150, 12]], t) + pips(5, 80, "#f2cf86", 1.3), front: place(82, 88, 0, 0.57, fig()) });

/** Boule de glace : dôme strié par la cuillère, jupe déchiquetée, points de vanille. */
const scoop = (x, y, r, seed) => {
  const random = rng(seed), t = tones("#fae9b4", "#9a6a34", "#fffdf0");
  const dome = Array.from({ length: 13 }, (_, i) => { const a = PI + i / 12 * PI; return [r * cos(a) * (0.98 + random() * 0.04), r * sin(a) * (0.98 + random() * 0.04)]; });
  const skirt = Array.from({ length: 11 }, (_, i) => { const u = 1 - i / 10 * 2; return [u * r * 1.16, r * (0.2 + 0.2 * Math.sqrt(1 - u * u * 0.98)) + (i % 2 ? -1 : 1) * r * (0.04 + random() * 0.05)]; });
  const d = loop([...dome, ...skirt]), ridge = k => `M${n(-r * 0.8)} ${n(-r * k + 6)}Q${n(-r * 0.1)} ${n(-r * (k + 0.34))} ${n(r * 0.82)} ${n(-r * k + 2)}`;
  return place(x, y, 0, 1, solid(d, t, fill(`M${n(r * 0.3)} ${-r}C${n(r * 0.7)} ${n(-r * 0.3)} ${n(r * 0.4)} ${n(r * 0.3)} ${n(-r * 0.2)} ${n(r * 0.6)}H${r * 1.4}V${-r}Z`, t.shade) + fill(`M${n(r * 0.7)} ${-r}C${n(r * 0.98)} ${n(-r * 0.2)} ${n(r * 0.8)} ${n(r * 0.2)} ${n(r * 0.4)} ${n(r * 0.6)}H${r * 1.4}V${-r}Z`, t.dark, ' opacity=".7"')
    + line(ridge(0.1) + ridge(0.42), t.dark, 2.4, ' opacity=".6"') + line(`M${n(-r * 1.02)} ${n(r * 0.08)}Q0 ${n(r * 0.34)} ${n(r * 1.04)} ${n(r * 0.06)}`, t.dark, 3) + line(Array.from({ length: 34 }, () => `M${n((random() * 2 - 1) * r)} ${n(-r + random() * r * 1.35)}l${n(random() * 1.4)} ${n(random())}`).join(""), "#4a2c18", 1.7) + line(`M${n(-r * 0.7)} ${n(-r * 0.36)}Q${n(-r * 0.5)} ${n(-r * 0.76)} ${n(-r * 0.12)} ${n(-r * 0.84)}`, "#ffffff", 6), 2.4));
};
const vanillaIce = () => {
  const g = tones("#bcd6da", "#33566a", "#ffffff"), cup = "M22 106C24 148 58 164 86 166V178C70 180 58 184 56 192H144C142 184 130 180 114 178V166C142 164 176 148 178 106C150 118 50 118 22 106Z", w = tones("#d99a4e", "#5a2a12", "#ffe6a8");
  const wafer = place(148, 60, 26, 1, solid("M-13-52C-13-57 13-57 13-52V40H-13Z", w, line("M-13-40L13-26M-13-24L13-10M-13-8L13 6M13-44L-13-30M13-28L-13-14M13-12L-13 2", w.dark, 2.4) + fill("M5-60H16V44H5Z", w.shade, ' opacity=".6"'), 2));
  return solid("M22 106C22 94 56 88 100 88S178 94 178 106S144 122 100 122S22 118 22 106Z", g) + wafer + scoop(100, 56, 38, 5) + scoop(66, 92, 38, 8) + scoop(134, 92, 38, 3)
    + solid(cup, g, fill("M22 100H178V120C150 134 50 134 22 120Z", "#f3e4b8", ' opacity=".8"') + fill("M140 96C140 140 120 164 96 196H190V96Z", g.shade, ' opacity=".8"') + line("M60 118C66 138 74 150 84 160M100 120V162M140 118C134 138 126 150 116 160", g.dark, 2.6, ' opacity=".55"') + line("M34 118C38 136 48 146 60 152", "#ffffff", 6) + line("M66 188H104", "#ffffff", 3))
    + line("M22 106C50 119 150 119 178 106", "#ffffff", 3.4, ' opacity=".9"');
};

/** Givre : plaques irrégulières posées sur le haut du fruit, bord déchiqueté et fine poussière de glace. */
const frost = (x, y, r, seed) => {
  const random = rng(seed), from = PI * 1.02, span = PI * 0.72, steps = 11;
  const outer = Array.from({ length: steps }, (_, i) => { const a = from + span * i / (steps - 1); return [x + cos(a) * r, y + sin(a) * r]; });
  const inner = Array.from({ length: steps }, (_, i) => { const a = from + span * (1 - i / (steps - 1)), k = r * ((i % 2 ? 0.5 : 0.7) + random() * 0.18); return [x + cos(a) * k, y + sin(a) * k]; });
  const at = ([u, v]) => `${n(u)} ${n(v)}`, d = `M${[...outer, ...inner].map(at).join("L")}Z`;
  const specks = Array.from({ length: 16 }, () => { const a = from + (random() * 1.4 - 0.2) * span, k = r * (0.1 + random() * 0.6); return `M${n(x + cos(a) * k)} ${n(y + sin(a) * k)}l${n(random() * 1.8)} ${n(random() * 1.2)}`; }).join("");
  return fill(d, "#eaf5fd", ' opacity=".86"') + line(specks, "#eaf5fd", 1.6, ' opacity=".9"');
};
const shard = (x, y, a, k) => place(x, y, a, k, solid("M0-13L9-5L7 8L-3 12L-10 3Z", tones("#d6ecf8", "#4a7898", "#ffffff"), fill("M0-13L1 1L7 8L9-5Z", "#ffffff") + fill("M1 1L-10 3L-3 12L7 8Z", "#a9cfe6"), 1.4));
const frozenBerries = () => {
  const red = tones("#dd3038", "#4c0616", "#ffc4b4"), blue = tones("#4b64a8", "#141a40", "#cfe0ff"), black = { ink: "#1a0a26", deep: "#3a1c50", bright: "#7d58a0", shine: "#e8dcff" };
  const crown = (x, y) => place(x, y, 0, 1, `<g transform="scale(1 .7)">${[0, 72, 144, 216, 288].map(r => place(0, 0, r, 0.8, fill("M-7-6L0-18L7-6Z", "#1f2a5c"))).join("")}${oval(0, 0, 7, 7, "#8fa6d8")}</g>`);
  const currant = (x, y, r) => globe(x, y, r, red) + fill(`M${x - 4} ${y + r - 3}L${x} ${y + r + 7}L${x + 4} ${y + r - 3}Z`, "#6f4a2c"), blueberry = (x, y, r) => globe(x, y, r, blue) + crown(x + 3, y - 8);
  const blackberry = (x, y, a) => berry({ x, y, rx: 28, ry: 32, angle: a, seed: 7, grain: 11.8, count: 28, ...black });
  return shard(22, 164, 20, 1.1) + shard(184, 160, -30, 1) + blueberry(104, 48, 26) + frost(104, 48, 24, 5) + currant(142, 62, 19) + frost(142, 62, 17, 8)
    + place(60, 86, -14, 0.46, `<g transform="translate(-100 -100)">${strawberry()}</g>`) + frost(54, 102, 31, 12) + blackberry(150, 98, 24) + frost(150, 98, 28, 14) + raspberry(104, 100, 8, 9, 1.08) + frost(104, 100, 28, 16)
    + blueberry(44, 146, 27) + frost(44, 146, 25, 19) + raspberry(156, 150, -20, 4, 1.06) + frost(156, 150, 28, 21) + currant(92, 144, 20) + frost(92, 144, 18, 23) + currant(120, 160, 20) + frost(120, 160, 18, 26) + shard(74, 176, -14, 1.2) + shard(140, 186, 40, 0.8) + shard(100, 184, 60, 0.7);
};

export const refinedSweets = {
  "Confiture de framboise": () => canvas(raspberryJam()), "Confiture de fraise": () => canvas(strawberryJam()), "Confiture de figue": () => canvas(figJam()),
  "Glace à la vanille": () => canvas(vanillaIce()), "Fruits rouges surgelés": () => canvas(frozenBerries()),
};
