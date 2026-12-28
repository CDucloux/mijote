/** Dessins soignés, étal du boucher : côtes, saucisses, tranches et pièces entières. */
import { blob, canvas, chips, clip, fill, line, mix, n, oval, place, rng, solid, spline, tones } from "./craft.mjs";

const { cos, sin } = Math;
const FAT = tones("#fdf0e0", "#a5604e", "#ffffff"), BONE = tones("#f8ead0", "#9a7450", "#ffffff");

/** Côte avec manche : os, bord gras, noix persillée. */
export const chop = ({ color, shade }) => {
  const t = tones(color, shade, "#fff0e6"), body = "M64 118C44 96 40 62 66 42C92 22 138 24 162 52C184 80 174 124 146 144C122 162 96 154 84 140C78 132 72 126 64 118Z", eye = "M76 110C58 92 56 66 76 52C98 38 134 40 151 62C168 84 160 116 138 132C118 144 102 138 94 128C88 120 84 116 76 110Z";
  return solid("M14 176C6 170 10 160 20 160C18 150 28 146 34 152L72 108L88 126L42 162C48 170 42 178 34 176C32 186 18 186 14 176Z", BONE, fill("M18 180L88 122V190H10Z", BONE.shade) + line("M36 154L70 118", "#ffffff", 3), 2)
    + fill(body, FAT.dark, ` stroke="${FAT.line}" stroke-width="4.8" transform="translate(4 9)"`) + solid(body, FAT, line("M66 112C48 92 46 66 70 48C94 32 134 34 154 58", "#ffffff", 3)) + solid(eye, t, fill("M150 50C158 96 130 128 80 122V150H180V50Z", t.shade) + fill("M80 72C88 54 112 50 128 56C112 60 98 70 94 86C90 96 76 92 80 72Z", t.light) + line("M66 92C84 84 96 96 112 86C126 78 138 82 156 72M112 86C108 102 118 114 112 132M96 52C100 62 96 72 100 84", "#fbe3d6", 3) + line("M126 94C134 98 140 96 146 92M84 100C90 106 90 112 96 118M130 66C136 70 142 70 148 68M98 112C104 108 106 104 104 98", t.dark, 1.9), 1.5);
};

/** Saucisse posée sur une courbe : boyau tendu, reflet continu, bouts noués. */
export const link = (points, width, color, shade, { ends = true, flecks = 0, seed = 1 } = {}) => {
  const t = tones(color, shade, "#ffe6cc"), d = spline(points), random = rng(seed), first = points[0], last = points[points.length - 1], tip = ([x, y], [px, py]) => { const l = Math.hypot(x - px, y - py), u = (x - px) / l, v = (y - py) / l; return line(`M${n(x + u * width * 0.42)} ${n(y + v * width * 0.42)}l${n(u * 8)} ${n(v * 8)}`, t.line, 7) + line(`M${n(x + u * width * 0.42)} ${n(y + v * width * 0.42)}l${n(u * 8)} ${n(v * 8)}`, t.light, 3.4); };
  const spots = Array.from({ length: flecks }, () => { const [x, y] = points[Math.floor(random() * points.length)]; return `M${n(x + (random() - 0.5) * width * 0.7)} ${n(y + (random() - 0.5) * width * 0.7)}h.1`; }).join("");
  return (ends ? tip(first, points[1]) + tip(last, points[points.length - 2]) : "") + line(d, t.line, width + 4) + line(d, t.dark, width) + line(d, t.base, n(width * 0.74), ` transform="translate(${n(-width * 0.05)} ${n(-width * 0.1)})"`) + (flecks ? line(spots, mix(color, "#ffffff", 0.55), 3.4) : "") + line(d, t.light, n(width * 0.13), ` transform="translate(${n(-width * 0.12)} ${n(-width * 0.24)})"`);
};
const merguez = () => [[52, 0], [96, 6], [142, -4]].map(([y, bow], i) => link([[24, y], [62, y + 16 + bow], [104, y + 20 + bow], [146, y + 12 + bow], [178, y - 8]], 27, ["#b8402a", "#a83622", "#c44a30"][i], "#3f0f14", { flecks: 12, seed: i + 2 })).join("");
const toulouse = () => link(Array.from({ length: 46 }, (_, i) => { const a = i * 0.335, r = 9 + i * 1.5; return [100 + r * 1.04 * cos(a), 102 + r * 0.98 * sin(a)]; }), 23, "#e39a8c", "#7e2a34", { flecks: 46, ends: false });
const bloodSausage = () => {
  const t = tones("#4a2430", "#12060d", "#e6b8b0"), random = rng(4), slice = (x, y, a, k) => place(x, y, a, k, fill("M-26 0A26 21 0 0 1 26 0V8A26 21 0 0 1-26 8Z", t.line) + solid("M-26 0A26 21 0 0 1 26 0A26 21 0 0 1-26 0Z", { ...t, base: "#5c2a33" }, chips(random, 12, [-20, -15, 20, 15], 3.2, "#f3d9cc") + chips(random, 12, [-22, -16, 22, 16], 2.4, "#3a1620")));
  return link([[34, 48], [30, 92], [62, 132], [112, 128], [148, 92], [156, 46]], 42, "#4a2430", "#12060d") + slice(76, 166, -6, 1) + slice(132, 158, 10, 1.05);
};

/** Tranche de poitrine fumée : ruban qui ondule, bandes de maigre et de gras parallèles. */
const rasher = (x, k, lean) => {
  const steps = Array.from({ length: 13 }, (_, i) => { const y = 14 + i * 14.4; return [x + sin(i * 0.95 + k) * 7, y]; }), edge = (dx, grow = 0) => steps.map(([a, y], i) => [a + dx + sin(i * 0.95 + k + 1.2) * grow, y]);
  const band = (l, r, c) => fill(`${spline(edge(l, 2))}${spline(edge(r, 2).reverse()).replace("M", "L")}Z`, c), d = `${spline(edge(-21))}${spline(edge(21).reverse()).replace("M", "L")}Z`;
  const folds = steps.filter((_, i) => i % 3 === 1).map(([a, y]) => fill(`M${n(a - 32)} ${n(y)}Q${n(a)} ${n(y + 12)} ${n(a + 32)} ${n(y - 2)}V${n(y + 13)}Q${n(a)} ${n(y + 24)} ${n(a - 32)} ${n(y + 13)}Z`, "#5c1420", ' opacity=".17"')).join("");
  return solid(d, FAT, band(-22, -13, lean) + band(-7, 3, mix(lean, "#f0a090", 0.25)) + band(8, 17, lean) + band(-4, -1.5, "#f4b8a4") + folds + line(spline(edge(-10)), "#ffffff", 1.8, ' opacity=".7"'));
};
const bacon = () => rasher(48, 0, "#c23c3c") + rasher(100, 1.6, "#b23338") + rasher(152, 3.1, "#c6443f");

/** Poitrine de porc : pavé à couches franches, couenne en dessous. */
const porkBelly = () => {
  const lean = "#dd7a76", front = "M22 78C58 72 92 80 130 74C133 100 132 128 130 152C94 158 58 150 22 156C18 130 18 104 22 78Z", side = "M130 74L178 46C182 72 182 98 178 122L130 152Z", top = "M22 78C38 66 54 54 72 46C108 40 144 46 178 46L130 74C92 80 58 72 22 78Z";
  const bands = [[96, 13], [119, 9], [137, 7]].map(([y, w]) => line(`M10 ${y}C50 ${y - 7} 88 ${y + 7} 131 ${y - 2}L190 ${y - 37}`, lean, w) + line(`M10 ${y + 2}C50 ${y - 5} 88 ${y + 9} 131 ${y}L190 ${y - 35}`, "#c9605f", w * 0.3)).join("");
  return solid(side, { ...FAT, base: FAT.shade }, bands + fill("M130 70L184 40V130L130 160Z", "#7a2a34", ' opacity=".18"') + line("M130 150L180 120", "#d9a070", 9)) + solid(front, FAT, bands + line("M18 154C58 148 94 156 134 150", "#e2b080", 9)) + solid(top, { ...FAT, base: "#fffaf2" }, fill("M50 66C80 54 120 58 150 52C140 62 110 66 84 68C66 70 52 74 50 66Z", "#eda29a") + line("M70 52C100 48 130 52 160 50", "#f4c4ba", 3));
};

/** Gigot : cuisse charnue et souris, os apparent, romarin. */
const lamb = () => {
  const t = tones("#c8605a", "#5a1722", "#ffe0d0"), d = "M30 128C18 96 38 58 78 48C112 38 138 50 152 44C164 40 172 48 168 60C164 74 150 84 146 104C140 142 108 170 72 166C48 162 36 148 30 128Z";
  const bone = solid("M158 40L176 22C172 12 184 6 190 14C200 14 202 28 192 30L172 54Z", BONE, fill("M166 50L200 22V60H166Z", BONE.shade), 2), sprig = Array.from({ length: 9 }, (_, i) => { const x = 98 + i * 9, y = 172 - i * 5.6; return line(`M${x} ${n(y)}L${x - 5} ${n(y - 13)}M${x} ${n(y)}L${x + 11} ${n(y + 5)}`, i % 2 ? "#4f7a4a" : "#6c9a5c", 4); }).join("");
  return bone + solid(d, t, fill("M150 40C146 100 110 150 40 146V180H190V40Z", t.shade) + fill("M150 74C138 122 104 160 56 158V180H190V70Z", t.dark) + fill("M42 104C40 78 60 60 86 58C70 70 62 86 62 104C60 118 44 120 42 104Z", t.light) + line("M66 54C92 44 122 54 150 48M48 132C66 146 92 150 112 142", "#fbe6d6", 6) + line("M84 76C104 70 122 76 136 70M76 96C98 88 116 96 130 92M78 118C94 112 108 116 122 112", t.dark, 2.4)) + line("M92 176L176 124", "#6b4a2c", 3.4) + sprig;
};
/** Magret : peau quadrillée dorée au-dessus, chair rouge visible sur la tranche. */
const duckBreast = () => {
  const s = tones("#f2cf92", "#8f5220", "#fffbe0"), m = tones("#b5303c", "#430b18", "#ffc9bc"), d = "M20 110C14 78 40 48 82 40C126 32 172 46 180 76C186 106 152 132 112 142C70 152 28 144 20 110Z";
  const cuts = [-96, -66, -36, -6, 24, 54, 84];
  return fill(d, m.dark, ` stroke="${m.line}" stroke-width="4.8" transform="translate(4 24)"`) + fill(d, m.base, ' transform="translate(2 15)"') + line("M30 140C60 164 116 160 158 134", "#dc6a66", 3) + solid(d, s, fill("M170 40C178 100 110 140 20 130V170H200V40Z", s.shade) + fill("M36 96C36 72 60 56 88 52C70 64 58 78 56 96C54 110 38 110 36 96Z", s.light)
    + `<g transform="translate(100 92)">${cuts.map(c => line(`M${c}-70L${c + 60} 70M${c + 60}-70L${c} 70`, "#a8622a", 4.4) + line(`M${c + 1.6}-70L${c + 61.6} 70M${c + 61.6}-70L${c + 1.6} 70`, "#fff0c0", 1.6)).join("")}</g>`);
};
/** Jambon serrano : fines tranches drapées, large bord de gras nacré. */
const serrano = () => {
  const drape = (x, y, a, k, c) => { const t = tones(c, "#4a0f1a", "#ffd2c0"), d = "M-74 8C-78-20-46-42-10-40C24-46 66-34 74-8C80 14 56 26 38 22C24 36 4 28-8 36C-28 44-46 30-56 32C-68 28-74 20-74 8Z"; return place(x, y, a, k, solid(d, FAT) + clip(d, place(4, 6, 0, 0.94, fill(d, t.base) + clip(d, fill("M-50-50C-40-10-56 20-40 50H-20C-30 20-16-10-26-50ZM14-50C24-14 8 14 20 50H38C32 20 46-10 34-50Z", t.shade) + fill("M-20-50C-12-14-26 20-12 50H0C-8 20 6-12-4-50Z", t.light, ' opacity=".6"') + line("M-60-4C-30-14-4 2 26-10C44-16 58-8 70-12M-40 16C-20 6 4 18 30 8", "#f6c9ba", 2.6))))); };
  return drape(110, 62, -8, 0.98, "#b03a40") + drape(90, 104, 6, 1.04, "#c04848") + drape(110, 146, -10, 0.98, "#b53e44");
};
/** Thon : pavé rouge profond aux fibres en arcs. */
const tuna = () => {
  const t = tones("#c02f45", "#3f0a1c", "#ffb9b0"), front = "M20 92C60 84 100 82 146 86C150 110 148 134 144 156C100 152 60 154 24 162C18 138 16 114 20 92Z", side = "M146 86L182 62C186 88 184 110 178 130L144 156C148 134 150 110 146 86Z", top = "M20 92C30 74 46 58 62 48C104 40 146 46 182 62L146 86C100 82 60 84 20 92Z";
  return solid(side, { ...t, base: t.dark }, line("M156 80C160 100 158 124 152 148M168 72C172 92 170 114 164 138", t.shade, 3)) + solid(front, t, fill("M12 140C60 132 110 134 150 140V170H12Z", t.shade) + line([34, 54, 74, 94, 114, 132].map(x => `M${x} 80C${x - 12} 104 ${x + 8} 132 ${x - 6} 162`).join(""), "#e2727a", 3) + line([44, 64, 84, 104, 124].map(x => `M${x} 80C${x - 12} 104 ${x + 8} 132 ${x - 6} 162`).join(""), t.dark, 1.8))
    + solid(top, { ...t, base: "#d64a5a" }, line("M48 84C62 66 76 54 92 44M78 86C92 68 106 54 122 44M108 86C122 72 136 60 150 48M134 88C146 76 156 66 168 56", "#f08e90", 3)) + line("M23 94C62 86 102 84 143 88", "#ffc9c0", 2);
};

/** Crabe : carapace large et bosselée, pinces dressées, huit pattes articulées. */
const crab = () => {
  const t = tones("#e2603a", "#5c1418", "#ffdca8"), legs = [[52, 122, 22, 118, 8, 138], [54, 134, 26, 138, 18, 160], [62, 144, 40, 156, 38, 176], [72, 152, 60, 168, 62, 184]];
  const leg = ([a, b, c, d, e, f]) => { const p = `M${a} ${b}L${c} ${d}L${e} ${f}`; return line(p, t.line, 12) + line(p, t.base, 8) + line(p, t.light, 2.2, ' transform="translate(-1 -2)"'); };
  const claw = line("M52 104C34 100 26 86 30 70", t.line, 17) + line("M52 104C34 100 26 86 30 70", t.base, 13) + line("M48 100C36 96 29 86 32 74", t.light, 3) + solid("M30 74C12 66 8 42 22 24C28 18 34 18 34 26C34 36 36 42 42 46C44 38 48 30 54 24C62 32 62 52 52 64C46 72 38 76 30 74Z", t, fill("M44 30C50 50 40 66 24 76H70V24Z", t.shade) + line("M18 50C18 40 22 32 27 27", t.light, 4) + line("M34 34C35 42 38 48 44 52", "#fff0d4", 3));
  const half = claw + legs.map(leg).join("");
  return half + `<g transform="translate(200 0) scale(-1 1)">${half}</g>` + line("M82 88L78 70M118 88L122 70", t.line, 8) + line("M82 88L78 71M118 88L122 71", t.base, 4.4) + [[77, 66], [123, 66]].map(([x, y]) => oval(x, y, 7, 7, t.line) + oval(x, y, 5.4, 5.4, "#241a28") + oval(x - 1.8, y - 2, 1.8, 1.6, "#ffffff")).join("")
    + solid("M38 116C36 96 56 84 72 82C80 86 90 80 100 80S120 86 128 82C144 84 164 96 162 116C158 142 128 160 100 160S42 142 38 116Z", t, fill("M148 84C160 120 110 150 44 134V170H180V84Z", t.shade) + fill("M52 112C52 98 66 92 80 92C70 98 66 106 66 114C64 122 52 122 52 112Z", t.light) + line("M72 116C82 126 90 122 100 130C110 122 118 126 128 116M100 130V148", t.dark, 3) + [[84, 104], [116, 104], [100, 100], [70, 134], [130, 134], [92, 112], [108, 112], [146, 112]].map(([x, y]) => oval(x, y, 3, 2.4, t.light)).join(""));
};
/** Huître : valve feuilletée irrégulière, nacre, chair crème et bord noir froncé. */
const oyster = () => {
  const s = tones("#8d8577", "#2c2624", "#fbf3df"), p = tones("#f1efe9", "#7d8290", "#ffffff"), random = rng(8), shell = k => blob(98, 100, 84 * k, 74 * k, random, 0.16, 12), meat = "M58 98C54 72 80 54 106 58C134 60 152 84 144 110C138 134 108 144 84 136C66 130 60 114 58 98Z";
  const frill = Array.from({ length: 27 }, (_, i) => { const a = i / 26 * 4.6 - 0.9, r = i % 2 ? 1 : 0.94; return [101 + 48 * r * Math.cos(a), 99 + 44 * r * Math.sin(a)]; });
  return solid(shell(1.04), s, chips(random, 40, [14, 20, 186, 180], 5, s.dark, ' opacity=".5"') + chips(random, 26, [14, 20, 186, 180], 4, s.light)) + solid(shell(0.94), { ...s, base: "#b8b0a0" }) + solid(shell(0.85), p, fill("M150 40C170 110 120 160 40 150V190H190V40Z", "#cfd4dc") + fill("M44 70C56 48 84 38 108 40C84 50 66 64 58 86C52 96 38 88 44 70Z", "#ffffff") + oval(140, 138, 15, 9, "#8d86a0", ' transform="rotate(-34 140 138)" opacity=".6"'))
    + solid(meat, tones("#e9dcc0", "#6f6458", "#ffffff"), fill("M136 64C140 104 112 130 66 124V150H160V60Z", "#d3c3a2") + oval(92, 90, 21, 14, "#fbf3df", ' transform="rotate(-24 92 90)"') + oval(84, 84, 9, 4, "#ffffff", ' transform="rotate(-24 84 84)"') + line("M78 114C92 124 112 122 126 108", "#c0ae8c", 3)) + line(spline(frill), "#4a4446", 5) + line(spline(frill), "#8d8684", 1.8);
};

export const refinedMeat = {
  "Cote de porc": () => canvas(chop({ color: "#e88f8c", shade: "#7e1f30" })), "Cote de veau": () => canvas(`<g transform="translate(200 0) scale(-1 1)">${chop({ color: "#f4bdb2", shade: "#a04c54" })}</g>`),
  "Merguez": () => canvas(merguez()), "Saucisse de Toulouse": () => canvas(toulouse()), "Boudin noir": () => canvas(bloodSausage()), "Bacon": () => canvas(bacon()), "Poitrine de porc": () => canvas(porkBelly()),
  "Gigot d'agneau": () => canvas(lamb()), "Magret de canard": () => canvas(duckBreast()), "Jambon Serrano": () => canvas(serrano()), "Thon": () => canvas(tuna()), "Crabe": () => canvas(crab()), "Huître": () => canvas(oyster()),
};
