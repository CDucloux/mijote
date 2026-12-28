/** Dessins soignés, crèmerie : bleus, meules affinées, pâtes fraîches et beurre. */
import { canvas, chip, chips, clip, fill, line, mix, n, oval, place, rng, solid, tones } from "./craft.mjs";

const { PI, cos, sin } = Math;

/** Persillage : filets cassés et mouchetures serrées autour, comme les trous de piquage du bleu. */
const veins = (random, [left, top, right, bottom], columns, [pale, blue, deep]) => {
  const spots = [[], [], []], fleck = (k, x, y, r) => spots[k].push(chip(x, y, r, random));
  for (let c = 0; c < columns; c++) {
    let x = left + (right - left) * (c + 0.2 + random() * 0.6) / columns;
    const reach = top + (bottom - top) * (0.55 + random() * 0.5);
    for (let y = top + random() * 10; y < reach; y += 3.8) {
      x += (random() - 0.5) * 6;
      fleck(1, x, y, 1.5 + random() * 1.7);
      if (random() > 0.55) fleck(2, x, y, 1.2 + random() * 1.3);
      if (random() > 0.35) fleck(0, x + (random() - 0.5) * 22, y + (random() - 0.5) * 8, 1.3 + random() * 2.4);
      if (random() > 0.72) fleck(1, x + (random() - 0.5) * 24, y, 1 + random() * 1.7);
    }
  }
  return fill(spots[0].join(""), pale) + fill(spots[1].join(""), blue) + fill(spots[2].join(""), deep);
};
const TOP = "M14 96C54 78 96 60 134 46C160 52 180 66 188 86C130 88 70 92 14 96Z", FACE = "M14 96C70 92 130 88 188 86C190 106 189 128 186 146C128 152 74 156 24 158C16 140 13 116 14 96Z";
/** Pointe de fromage : face coupée, dessus, croûte à droite. */
export const wedge = ({ paste, rind, band = 14, face = "", top = "", front = "" }) => {
  const t = tones(paste, "#8a6440", "#fffdf0"), r = tones(rind, "#4a2a1c", "#fff0cc");
  return solid(FACE, t, fill("M10 140C70 142 140 134 196 124V170H10Z", t.shade) + face + fill(`M${188 - band} 80H196V152H${188 - band}C${194 - band} 130 ${194 - band} 104 ${188 - band} 80Z`, r.shade) + line(`M${188 - band} 80C${194 - band} 104 ${194 - band} 130 ${188 - band} 152`, r.dark, 1.8))
    + solid(TOP, { ...t, base: mix(paste, "#ffffff", 0.45) }, top + line("M130 45C162 50 182 64 189 90", r.base, band * 1.7)) + line("M16 98C72 94 130 90 172 89", "#fffdf0", 1.8) + front;
};
const TOP_PLANE = "matrix(1 0 -.6 .5 58 24)";
const blueWedge = (paste, rind, seed, columns, colors, front = "", band) => { const random = rng(seed); return wedge({ paste, rind, band, face: veins(random, [28, 100, 172, 152], columns, colors), top: `<g transform="${TOP_PLANE}">${veins(random, [62, 50, 186, 132], columns - 2, colors)}</g>`, front }); };
const drip = c => fill("M22 158C14 154 10 162 16 166C24 172 44 168 58 166C68 164 66 156 56 156Z", mix(c, "#ffffff", 0.5), ` stroke="${mix(c, "#8a6440", 0.5)}" stroke-width="2"`);
export const crumbs = (list, c) => { const t = tones(c, "#8a6440", "#ffffff"), random = rng(4); return list.map(([x, y, r]) => solid(chip(x, y, r, random), t, fill(`M${x} ${y - r * 2}h${r * 2}v${r * 4}h${-r * 2}Z`, t.shade), 1.2)).join(""); };

const gorgonzola = () => blueWedge("#f8edcc", "#e2c08a", 14, 9, ["#a9bfb8", "#5f8890", "#2c515d"], drip("#f8edcc"));
const roquefort = () => blueWedge("#fbf6e8", "#e9e4d0", 23, 7, ["#b9cdbb", "#5c8f86", "#1f4d52"], crumbs([[28, 168, 8], [48, 172, 6], [12, 160, 5]], "#fbf6e8"), 5);
const bleuAuvergne = () => blueWedge("#f6e6b8", "#a8906c", 31, 12, ["#b2bda0", "#54748c", "#263f63"], crumbs([[166, 164, 6], [182, 160, 4.5]], "#f6e6b8"), 12);
const brie = () => wedge({ paste: "#fae7a8", rind: "#f4efe2", band: 9, face: fill("M10 86C70 90 130 84 192 80V96C130 97 72 101 10 105Z", "#fdfaf0") + fill("M10 146C70 148 130 142 192 136V170H10Z", "#f7f2e4") + [[60, 124, 5, 3], [98, 116, 3.5, 2.4], [128, 128, 6, 3.4], [152, 112, 3, 2], [84, 136, 3, 2]].map(([x, y, a, b]) => oval(x, y, a, b, "#e6c878") + oval(x + 0.6, y + 0.9, a * 0.6, b * 0.5, "#fdf3c8")).join(""),
  top: line("M44 90C80 72 112 62 146 56M74 88C100 76 130 68 164 64M108 88C130 80 150 76 176 76", "#dfd8c4", 2.4), front: solid("M34 128C24 134 16 148 20 160C26 172 52 174 74 170C90 166 92 158 80 154C64 150 52 146 48 138C46 130 40 126 34 128Z", tones("#fbe9ac", "#a87a34", "#ffffff"), fill("M20 162C40 170 70 170 92 158V180H20Z", "#efd287") + line("M36 136C30 144 28 152 34 158", "#fffbe2", 4), 1.6) });

/** Meule affinée à la croûte fleurie de moisissures, une part tirée vers soi. */
export const farmWheel = ({ rind, molds, paste, height, seed, holes = 12 }) => {
  const random = rng(seed), r = tones(rind, "#3a2a26", "#f6ead0"), p = tones(paste, "#8a5a24", "#fffbe0"), cx = 94, cy = 66, rx = 78, ry = 37;
  const at = (deg, dx = 0, dy = 0) => `${n(cx + dx + rx * cos(deg * PI / 180))} ${n(cy + dy + ry * sin(deg * PI / 180))}`, A = 14, Z = 74, c = (dx = 0, dy = 0) => `${cx + dx} ${cy + dy}`;
  const crust = box => molds.map(([color, count, size]) => chips(random, count, box, size * 0.55, color, ' opacity=".62"')).join("");
  const left = `M${at(Z)}A${rx} ${ry} 0 0 1 ${at(180)}L${at(180, 0, height)}A${rx} ${ry} 0 0 0 ${at(Z, 0, height)}Z`, right = `M${at(0)}A${rx} ${ry} 0 0 1 ${at(A)}L${at(A, 0, height)}A${rx} ${ry} 0 0 0 ${at(0, 0, height)}Z`;
  const cut = (deg, color) => { const d = `M${c()}L${at(deg)}L${at(deg, 0, height)}L${c(0, height)}Z`; return solid(d, { ...p, base: color }, Array.from({ length: holes }, () => oval(cx - 10 + random() * 90, cy + random() * (height + 24), 1.4 + random() * 2, 0.9 + random(), p.dark)).join("") + line(`M${c(0, height)}L${at(deg, 0, height)}L${at(deg)}`, r.base, 5), 1.4); };
  const top = `M${c()}L${at(Z)}A${rx} ${ry} 0 1 1 ${at(A)}Z`, D = [16, 38], sector = `M${c(...D)}L${at(A, ...D)}A${rx} ${ry} 0 0 1 ${at(Z, ...D)}Z`, flank = `M${at(A, ...D)}A${rx} ${ry} 0 0 1 ${at(Z, ...D)}L${at(Z, D[0], D[1] + height)}A${rx} ${ry} 0 0 0 ${at(A, D[0], D[1] + height)}Z`, side = `M${c(...D)}L${at(Z, ...D)}L${at(Z, D[0], D[1] + height)}L${c(D[0], D[1] + height)}Z`;
  const shadeRight = fill("M120 40H200V200H150Z", "#2a1820", ' opacity=".16"');
  return solid(left, { ...r, base: r.shade }, crust([10, 66, 130, 160]) + line("M20 80C24 100 24 110 28 122", r.light, 4, ' opacity=".5"')) + solid(right, { ...r, base: r.dark }, crust([150, 60, 180, 130])) + cut(A, p.base) + cut(Z, p.shade)
    + solid(top, { ...r, base: r.light }, crust([12, 26, 176, 106]) + fill("M30 48C54 32 96 28 130 34C96 36 60 44 40 60Z", "#fff6e0", ' opacity=".4"'))
    + solid(side, { ...p, base: p.shade }, line(`M${c(D[0], D[1] + height)}L${at(Z, D[0], D[1] + height)}L${at(Z, ...D)}`, r.base, 5)) + solid(flank, { ...r, base: r.shade }, crust([96, 100, 190, 200]) + shadeRight) + solid(sector, { ...r, base: r.light }, crust([100, 96, 190, 146]));
};
const tomme = () => farmWheel({ rind: "#a39684", molds: [["#857665", 40, 5], ["#c9bfae", 36, 5], ["#eae4d6", 26, 4], ["#b98f4e", 12, 4]], paste: "#f3dd9c", height: 50, seed: 6 });
const saintNectaire = () => farmWheel({ rind: "#b88e6c", molds: [["#93806f", 34, 5], ["#d9c3a4", 30, 5], ["#e39a4c", 22, 4], ["#f1e6d2", 16, 3.4]], paste: "#f7e6ae", height: 32, seed: 12, holes: 9 });

/** Mont d'or : boîte d'épicéa sanglée, croûte plissée, couvercle appuyé derrière. */
const montDor = () => {
  const w = tones("#dcb478", "#6b3e1c", "#fff0c8"), c = tones("#f3d9b4", "#9a5f3c", "#fffaf0"), ring = (y, rx, ry) => `M${108 - rx} ${y}A${rx} ${ry} 0 0 1 ${108 + rx} ${y}A${rx} ${ry} 0 0 1 ${108 - rx} ${y}Z`;
  const box = "M40 92A68 31 0 0 1 176 92V142A68 31 0 0 1 40 142Z", grain = dy => `M40 ${96 + dy}A68 31 0 0 0 176 ${96 + dy}`;
  const lid = place(66, 62, -21, 1, solid("M-60-6A60 21 0 0 1 60-6V8A60 21 0 0 1-60 8Z", { ...w, base: w.shade }, line("M-60 2A60 21 0 0 0 60 2", w.dark, 2)) + solid("M-60-6A60 21 0 0 1 60-6A60 21 0 0 1-60-6Z", { ...w, base: w.light }, line("M-50-10C-20-18 20-18 50-10M-56-4C-20-10 20-10 56-4M-52 4C-20-1 20-1 52 4", w.base, 1.8)));
  return lid + solid(box, w, fill("M126 80C140 110 130 150 100 180H190V80Z", w.shade) + fill("M156 90C160 120 150 146 128 172H190V90Z", w.dark) + line(grain(10) + grain(22) + grain(34) + grain(46), w.dark, 1.5, ' opacity=".6"') + fill("M58 112H74V172H58Z", w.light) + line("M58 112V166M74 116V172", w.dark, 1.8) + line("M62 128H70M62 134H70M63 148H71M63 154H71", "#6b5a4c", 2))
    + solid(ring(92, 68, 31), { ...w, base: w.dark }) + solid(ring(91, 61, 26), c, fill("M150 70C160 100 120 120 60 118V130H180V70Z", c.shade) + line("M52 88C66 78 74 92 88 84C100 76 108 90 122 82C134 76 142 86 160 80M56 102C72 94 82 106 98 98C112 92 122 104 138 96C148 92 154 96 162 94M84 72C92 78 104 70 116 74M92 112C104 106 118 114 130 108", c.dark, 3.4) + line("M54 84C66 74 76 88 88 80C100 72 110 86 122 78M58 98C74 90 84 102 98 94C112 88 122 100 138 92", "#fffaf0", 2.4), 1.8);
};

/** Pavé de fromage ou de beurre : trois faces, arêtes adoucies. */
export const slabOf = (t, [x, y, w, h, dx, dy], { top = "", front = "", side = "" } = {}) => {
  const f = `M${x} ${y}Q${x + w / 2} ${y + 2} ${x + w} ${y}V${y + h}Q${x + w / 2} ${y + h + 2} ${x} ${y + h}Z`, u = `M${x} ${y}L${x + dx} ${y - dy}H${x + w + dx}L${x + w} ${y}Q${x + w / 2} ${y + 2} ${x} ${y}Z`, s = `M${x + w} ${y}L${x + w + dx} ${y - dy}V${y + h - dy}L${x + w} ${y + h}Z`;
  return solid(s, { ...t, base: t.dark }, side) + solid(f, t, front) + solid(u, { ...t, base: t.light }, top) + line(`M${x + 3} ${y + 1.6}H${x + w - 3}`, t.shine, 2);
};
const cheddar = () => {
  const t = tones("#f0982f", "#9a3f10", "#ffe08a"), random = rng(5), cracks = line("M38 104C50 100 60 108 74 103M60 138C74 132 88 142 100 136M94 92C104 98 114 92 122 98M34 126C42 122 48 128 54 126", t.shade, 2.6) + chips(random, 16, [26, 86, 134, 150], 2.4, t.shade);
  const slice = (x, y, a) => place(x, y, a, 1, slabOf(t, [-34, -8, 62, 11, 18, 20], { front: line("M-30-2H20", t.light, 2) }));
  return slabOf(t, [24, 82, 104, 66, 40, 32], { front: cracks, top: line("M60 66C80 60 110 70 140 60", t.base, 3), side: line("M134 100L160 78M136 126L158 108", t.line, 2, ' opacity=".4"') }) + slice(132, 158, 6) + slice(124, 178, -3) + crumbs([[56, 168, 6], [72, 176, 4.5], [40, 172, 4]], "#f0982f");
};
/** Repère unique du beurre : x fuit vers la droite, y vers la gauche, z monte. Toutes les pièces y sont posées. */
const plane = (x, y, z) => [84 + x * 0.82 - y * 0.74, 82 + x * 0.26 + y * 0.36 - z * 0.92];
const face = (...points) => `M${points.map(p => plane(...p).map(n).join(" ")).join("L")}Z`;
/** Pain posé dans ce repère : dessus, long côté éclairé, tranche à l'ombre. */
const loafBox = (t, [x0, y0, z0, x1, y1, z1], { top = "", side = "", end = "" } = {}) => solid(face([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]), t, side, 2) + solid(face([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]), { ...t, base: t.shade }, end, 2) + solid(face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]), { ...t, base: t.light }, top, 2) + line(`M${plane(x0 + 3, y1, z1 - 1).map(n).join(" ")}L${plane(x1 - 1, y1, z1 - 1).map(n).join(" ")}L${plane(x1, y0 + 3, z1 - 1).map(n).join(" ")}`, t.shine, 2.200);
const butter = () => {
  const t = tones("#fbdc6c", "#a8701c", "#fffbd6"), p = (...q) => plane(...q).map(n).join(" ");
  const block = loafBox(t, [0, 0, 0, 92, 58, 56], { side: line(`M${p(8, 58, 18)}L${p(40, 58, 16)}M${p(48, 58, 34)}L${p(80, 58, 33)}`, t.shade, 2.600), end: fill(face([92, 0, 0], [92, 58, 0], [92, 58, 12], [92, 0, 12]), t.dark, ' opacity=".5"'), top: line(`M${p(16, 14, 56)}L${p(56, 12, 56)}M${p(30, 40, 56)}L${p(74, 38, 56)}`, t.base, 3) });
  const pat = loafBox(t, [18, 70, 0, 76, 118, 13], { top: line(`M${p(30, 84, 13)}L${p(60, 82, 13)}`, t.base, 3) }), second = loafBox(t, [30, 66, 13, 88, 114, 26], { top: line(`M${p(42, 80, 26)}L${p(70, 78, 26)}M${p(50, 98, 26)}L${p(78, 96, 26)}`, t.base, 3) });
  return block + pat + second;
};
const feta = () => {
  const t = tones("#fcfaf3", "#7f8c84", "#ffffff"), random = rng(8), pits = box => chips(random, 15, box, 2.6, "#d9dccd");
  const sprig = [[0, 0, -50], [10, -8, 40], [14, -12, -46], [24, -19, 44], [28, -23, -40], [38, -30, 40], [42, -34, 0]].map(([x, y, a]) => place(118 + x, 62 + y, a + 45, 0.42, solid("M0 0C-14-8-13-26 0-36C13-26 14-8 0 0Z", tones("#7fa04e", "#2c4a24", "#f0f6b0"), line("M0-4V-28", "#d9e6a0", 2.4), 2))).join("");
  return slabOf(t, [26, 88, 92, 58, 38, 32], { front: pits([28, 92, 116, 144]) + line("M30 120C50 114 74 124 114 116", "#dfe2d4", 2.6), top: `<g transform="translate(20 0)">${chips(random, 9, [30, 58, 124, 86], 2.4, "#dcded0")}</g>`, side: chips(random, 9, [120, 70, 156, 140], 2.6, "#b9bdae") }) + line("M104 74L160 28", "#5f7f3a", 3) + sprig
    + slabOf(t, [116, 136, 34, 28, 16, 14], { front: chips(random, 5, [118, 138, 148, 162], 2, "#d9dccd") }) + slabOf(t, [70, 156, 24, 20, 12, 10]) + crumbs([[48, 166, 7], [58, 178, 5], [106, 178, 5], [168, 170, 6], [32, 160, 4]], "#fcfaf3");
};
const halloumi = () => {
  const t = tones("#f7e6bb", "#8a5424", "#fffdf0"), d = "M-62-20C-40-27 40-27 60-20C68-12 68 12 60 20C40 27-40 27-62 20C-70 12-70-12-62-20Z";
  const slab = (x, y, a, k) => place(x, y, a, k, fill(d, t.dark, ` stroke="${t.line}" stroke-width="5" transform="translate(0 13)"`) + solid(d, t, line("M-62-6C-40-16 36-20 58-14", "#fffdf0", 5, ' opacity=".8"') + [-54, -32, -10, 12, 34, 56].map(v => line(`M${v - 14} 32L${v + 14}-32`, "#8a4a1e", 7.5) + line(`M${v - 15} 28L${v + 11}-32`, "#c98a48", 2)).join("") + fill("M-70 14C-30 24 40 18 70-6V40H-70Z", "#6b3416", ' opacity=".14"')));
  const mint = (x, y, a, c) => place(x, y, a, 0.62, solid("M0 2C-20-4-24-34 0-56C24-34 20-4 0 2Z", tones(c, "#12402a", "#eaf7a8"), fill("M1 4V-60H30V4Z", mix(c, "#12402a", 0.2)) + line("M0-2V-46M0-14L-12-24M0-14L12-24M0-28L-10-38M0-28L10-38", "#d3ecb0", 2.2), 1.8));
  return slab(108, 58, -12, 0.94) + slab(92, 108, 5, 1.04) + slab(112, 154, -7, 0.94) + mint(40, 172, -72, "#4f9a4a") + mint(44, 172, -20, "#62ad52");
};
const ricotta = () => {
  const t = tones("#fdfbf4", "#8a8274", "#ffffff"), random = rng(3), body = "M52 66C46 96 38 126 34 146C40 172 160 172 166 146C162 126 154 96 148 66C140 54 60 54 52 66Z";
  const ribs = Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return `M${n(100 + u * 46)} ${n(70 + (1 - u * u) * 10)}L${n(100 + u * 63)} ${n(148 + (1 - u * u) * 16)}`; }).join(""), hoops = [0, 1, 2, 3, 4].map(i => `M${52 - i * 4} ${80 + i * 16}Q100 ${n(100 + i * 17.5)} ${148 + i * 4} ${80 + i * 16}`).join("");
  return solid("M12 150C12 138 52 130 100 130S188 138 188 150C188 168 150 180 100 180S12 168 12 150Z", tones("#b9cdd6", "#4f6b7a", "#ffffff"), line("M20 156C40 172 90 176 120 174", "#ffffff", 3)) + solid(body, t, fill("M116 50C136 90 134 140 96 176H180V50Z", t.shade) + line(ribs, "#d6d0c0", 3.4) + line(ribs, "#ffffff", 1.6, ' transform="translate(-2.4 0)"') + line(hoops, "#cbc4b2", 3) + fill("M146 60C160 100 160 150 128 176H180V60Z", "#8a8274", ' opacity=".18"'))
    + solid("M52 66C54 50 74 42 100 42S146 50 148 66C146 78 124 84 100 84S54 78 52 66Z", t, chips(random, 24, [54, 44, 146, 82], 2.8, "#e2dccc") + line("M66 58C78 50 96 48 112 50", "#ffffff", 4)) + crumbs([[42, 164, 7], [54, 170, 5], [150, 166, 6]], "#fdfbf4");
};
const cream = () => {
  const t = tones("#fbf8ee", "#7a7468", "#ffffff"), b = tones("#e9a83a", "#8a4a14", "#ffe9a8");
  return solid("M58 66L78 34H142L122 66Z", { ...t, base: t.light }, line("M74 58L88 38", t.shade, 3)) + solid("M122 66L142 34L156 58V166L122 184Z", { ...t, base: t.dark }, fill("M122 112L156 98V142L122 158Z", b.shade) + line("M142 34L138 62", t.line, 1.6)) + solid("M58 66H122V184H58Z", t, fill("M56 112H124V158H56Z", b.base) + line("M56 116H124M56 154H124", b.light, 2) + line("M66 74V104", "#ffffff", 5) + fill("M90 116C98 128 104 134 104 142C104 150 98 154 90 154S76 150 76 142C76 134 82 128 90 116Z", "#fffdf6") + fill("M94 124C100 132 103 138 102 144C101 150 96 153 90 154C98 146 98 136 94 124Z", "#e6dcc4"))
    + solid("M78 22H142V36H78Z", t, line("M82 26H138M82 31H138", t.shade, 2)) + solid("M96 44A13 6 0 0 1 122 44V52A13 6 0 0 1 96 52Z", b, line("M100 48V56M106 50V57M112 50V57M118 48V56", b.dark, 1.6)) + oval(109, 44, 11, 4.4, b.light);
};
const raclette = () => {
  const t = tones("#fbdd7c", "#a8651c", "#fffbd6"), r = tones("#d58a45", "#5f2a16", "#ffe0a8"), half = "M22 62H178C178 112 146 146 100 146S22 112 22 62Z", face = "M33 62H167C166 104 140 134 100 134S34 104 33 62Z";
  const melt = "M30 50C60 44 140 44 170 50C176 60 172 72 166 74C166 90 154 92 152 80C148 72 142 76 141 90C140 116 126 116 124 96C122 80 114 82 112 92C110 104 100 102 98 90C96 78 86 78 84 96C82 134 64 134 62 104C61 86 54 80 50 88C46 96 36 92 36 78C28 74 26 60 30 50Z";
  return place(100, 100, -7, 1.02, place(-100, -92, 0, 1, solid(half, r, fill("M120 60C130 110 90 146 40 150H190V60Z", r.shade)) + clip(face, fill(face, t.base) + [[60, 120, 4], [92, 124, 5], [128, 112, 4], [146, 92, 3], [76, 112, 2.4], [112, 126, 2.4]].map(([x, y, a]) => oval(x, y, a * 1.3, a * 0.8, t.dark) + oval(x + 0.6, y + 0.9, a * 0.8, a * 0.35, t.light)).join("") + fill("M150 60C146 110 110 134 70 138H180V60Z", t.shade, ' opacity=".7"'))
    + solid(melt, { ...t, base: "#ffd95e" }, fill("M30 46C60 52 140 52 172 46V58C130 64 70 64 28 58Z", "#e08a34") + chips(rng(7), 14, [34, 46, 166, 62], 2.8, "#a8501e") + line("M44 72C48 66 56 66 62 72M72 84C71 100 72 112 73 118M132 84C132 92 132 98 132 102M92 72H108", "#fff3b0", 4.4), 1.8) + solid("M73 142C80 152 82 158 73 160C64 158 66 152 73 142Z", { ...t, base: "#ffd95e" }, "", 1.4)));
};

export const refinedCheese = {
  "Gorgonzola": () => canvas(gorgonzola()), "Roquefort": () => canvas(roquefort()), "Bleu d'Auvergne": () => canvas(bleuAuvergne()), "Brie": () => canvas(brie()),
  "Tomme de Savoie": () => canvas(tomme()), "Saint-Nectaire": () => canvas(saintNectaire()), "Mont d'Or": () => canvas(montDor()), "Cheddar": () => canvas(cheddar()),
  "Beurre doux": () => canvas(butter()), "Feta": () => canvas(feta()), "Halloumi": () => canvas(halloumi()), "Ricotta": () => canvas(ricotta()),
  "Crème fleurette": () => canvas(cream()), "Raclette": () => canvas(raclette()),
};
