/** Dessins soignés, pot-au-feu et sels en cristaux : os à moelle, plat de côtes, queue de bœuf, gros sel, sel rose. */
import { blob, canvas, chips, fill, line, loop, mix, n, oval, place, rng, solid, tones } from "./craft.mjs";

const { PI, cos, max, sin } = Math;
const BONE = tones("#f4e6c8", "#8a6440", "#ffffff"), FAT = tones("#fdeedd", "#a5604e", "#ffffff"), BEEF = tones("#b5303a", "#3d0a1c", "#ff9a88");

/** Tronçon d'os debout : anneau épais et poreux, moelle nacrée qui affleure, lambeaux de viande restés accrochés à la paroi. */
const marrowBone = (x, y, rx, height, seed, tilt) => {
  const random = rng(seed), ry = rx * 0.5, m = tones("#f6d3bd", "#a04a48", "#fffaf0"), ring = blob(0, 0, rx, ry, random, 0.09, 9);
  const wall = `M${-rx} 0C${n(-rx * 0.78)} ${n(height * 0.3)} ${n(-rx * 0.78)} ${n(height * 0.62)} ${n(-rx * 1.06)} ${height}C${n(-rx * 0.7)} ${n(height + ry * 1.2)} ${n(rx * 0.7)} ${n(height + ry * 1.2)} ${n(rx * 1.06)} ${height}C${n(rx * 0.78)} ${n(height * 0.62)} ${n(rx * 0.78)} ${n(height * 0.3)} ${rx} 0Z`;
  const shred = (u, v, a, b) => { const d = blob(u * rx, v * height, a * rx, b * height, random, 0.5, 9); return fill(d, BEEF.base, ` stroke="${BEEF.line}" stroke-width="1.6"`) + line(`M${n((u - a * 0.5) * rx)} ${n((v - b * 0.2) * height)}q${n(a * rx * 0.5)} ${n(b * height * 0.3)} ${n(a * rx)} 0`, BEEF.light, 2.2); };
  const pore = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * PI + random() * 0.2, k = 0.8 + random() * 0.1; return `M${n(cos(a) * rx * k)} ${n(sin(a) * ry * k)}h.1`; }).join("");
  return place(x, y, tilt, 1, solid(wall, BONE, fill(`M${n(rx * 0.2)} 0C${n(rx * 0.3)} ${n(height * 0.5)} ${n(rx * 0.2)} ${height} ${n(-rx * 0.1)} ${height + rx}H${rx * 1.3}V0Z`, BONE.shade) + shred(-0.7, 1.04, 0.5, 0.22) + shred(0.72, 1, 0.44, 0.26) + shred(0.06, 1.24, 0.5, 0.17) + line(`M${n(-rx * 0.1)} ${n(ry + 6)}C${n(-rx * 0.16)} ${n(height * 0.6)} ${n(-rx * 0.1)} ${n(height * 0.8)} ${n(-rx * 0.16)} ${height}M${n(rx * 0.34)} ${n(ry + 4)}V${n(height * 0.5)}`, BONE.dark, 2, ' opacity=".7"') + fill(`M${n(rx * 0.62)} 0C${n(rx * 0.6)} ${n(height * 0.5)} ${n(rx * 0.6)} ${height} ${n(rx * 0.3)} ${height + rx}H${rx * 1.3}V0Z`, "#5a2028", ' opacity=".22"') + line(`M${n(-rx * 0.66)} ${n(ry + 6)}C${n(-rx * 0.58)} ${n(height * 0.4)} ${n(-rx * 0.58)} ${n(height * 0.5)} ${n(-rx * 0.62)} ${n(height * 0.64)}`, "#ffffff", 5))
    + solid(ring, { ...BONE, base: BONE.light }, line(pore, "#c08a68", 2.6), 2) + fill(blob(0, 0, rx * 0.7, ry * 0.7, random, 0.16, 9), m.base, ` stroke="#b8604e" stroke-width="3"`)
    + fill(blob(-rx * 0.12, -ry * 0.12, rx * 0.5, ry * 0.46, random, 0.3, 7), m.light) + line(`M${n(-rx * 0.4)} ${n(ry * 0.3)}q${n(rx * 0.24)} ${n(ry * 0.2)} ${n(rx * 0.46)} ${n(-ry * 0.02)}t${n(rx * 0.34)} ${n(-ry * 0.24)}M${n(rx * 0.04)} ${n(ry * 0.22)}l${n(rx * 0.06)} ${n(ry * 0.24)}`, "#d98a78", 2.2) + line(`M${n(-rx * 0.44)} ${n(-ry * 0.2)}Q${n(-rx * 0.26)} ${n(-ry * 0.46)} ${n(rx * 0.04)} ${n(-ry * 0.44)}`, "#ffffff", 4));
};
const marrowBones = () => marrowBone(130, 44, 43, 84, 5, 3) + marrowBone(56, 82, 44, 72, 3, -5) + marrowBone(136, 126, 41, 42, 9, 2);

/** Plat de côtes : pièce charnue aux coins ronds, couches de gras et de maigre, trois os plats qui dépassent de la tranche. */
const shortRibs = () => {
  const top = "M20 88C18 74 34 60 52 46C64 36 84 34 104 36C132 38 164 44 180 54C190 62 180 74 168 86C158 98 146 106 130 106C96 106 50 102 20 88Z", front = "M18 86C48 100 92 106 132 104C150 102 168 86 182 62C188 80 188 104 180 120C168 138 154 148 140 148C126 156 118 146 106 146C94 154 82 146 70 142C54 146 44 138 30 134C22 132 16 128 14 118C12 106 14 96 18 86Z";
  const rib = (x, y, k) => place(x, y, 6, k, solid("M-19-14C-8-20 10-20 19-13C23-4 23 26 18 34C8 41-10 40-18 33C-23 24-23-4-19-14Z", BONE, fill("M6-24C12 0 10 24 2 44H30V-24Z", BONE.shade) + line("M-13-4V22", "#ffffff", 4), 2)
    + solid("M-17 25C-10 17 10 17 18 26C20 35 10 41 0 41C-11 41-20 35-17 25Z", { ...BONE, base: BONE.light }, oval(0, 30, 12, 6.6, "#c4806a") + chips(rng(x), 16, [-11, 24, 11, 36], 1.8, "#7a2c30") + chips(rng(x + 3), 10, [-11, 24, 11, 36], 1.5, "#f7dcc0"), 1.6));
  return rib(48, 142, 1) + rib(92, 150, 1.04) + rib(136, 150, 1.04) + solid(front, BEEF, line("M8 106C46 122 96 128 134 125C158 122 178 104 194 78", FAT.base, 9) + line("M10 96C48 110 94 115 132 113C152 111 172 94 188 68", FAT.shade, 3.4) + line("M22 126C34 130 46 136 58 134C70 132 84 142 96 140C110 136 124 146 142 140", FAT.shade, 4) + line("M34 117C48 121 60 123 74 124M100 135C112 136 122 135 130 134", BEEF.light, 2.6, ' opacity=".7"') + fill("M134 100C156 96 172 78 190 56V160H128C140 146 142 122 134 100Z", BEEF.dark, ' opacity=".5"'))
    + solid(top, { ...BEEF, base: "#c23a42" }, fill("M126 30C144 52 134 84 100 110H196V44Z", BEEF.shade) + line("M22 86C52 98 96 103 130 102C148 100 166 84 178 64", FAT.base, 7) + line("M44 78C56 64 68 56 84 50M74 88C84 74 104 66 124 62M112 90C122 82 138 76 152 72", FAT.base, 5) + line("M66 66C70 62 74 62 78 62M58 82C62 76 66 74 70 74M94 82C98 80 104 78 110 78M98 52C108 48 118 48 128 50M136 62C142 58 148 58 154 58M88 64C92 62 96 60 100 60", FAT.light, 3) + line("M36 72C44 60 56 50 70 45", "#f29a90", 5));
};

/** Tronçon de queue : muscles serrés autour d'une vertèbre à ailettes, séparés par de fins filets de gras. */
const tailSlice = (x, y, r, seed, angle) => {
  const random = rng(seed), flat = 0.8, rim = blob(0, 0, r, r * flat, random, 0.14, 9), meat = blob(0, 0, r * 0.88, r * 0.87 * flat, random, 0.12, 9), deep = r * 0.42;
  const c = tones("#b8323c", "#3d0a1c", "#ff9a88"), at = (a, k) => `${n(cos(a) * r * k)} ${n(sin(a) * r * k * flat)}`, seams = [0.35, 1.5, 2.35, 3.6, 4.5, 5.6].map(a => a + random() * 0.24);
  const barrel = `M${-r} 0C${n(-r * 1.04)} ${n(deep * 0.6)} ${n(-r * 0.98)} ${n(deep)} ${n(-r * 0.92)} ${n(deep * 1.3)}C${n(-r * 0.6)} ${n(r * flat + deep)} ${n(r * 0.6)} ${n(r * flat + deep)} ${n(r * 0.92)} ${n(deep * 1.3)}C${n(r * 0.98)} ${n(deep)} ${n(r * 1.04)} ${n(deep * 0.6)} ${r} 0Z`;
  const fibres = seams.map((a, i) => { const mid = (a + (seams[i + 1] ?? seams[0] + 2 * PI)) / 2; return `M${at(mid - 0.2, 0.68)}Q${at(mid, 0.76)} ${at(mid + 0.2, 0.66)}M${at(mid - 0.14, 0.54)}L${at(mid + 0.12, 0.56)}`; }).join("");
  const bone = loop(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 2 * PI, k = r * (0.25 + 0.13 * max(0, cos(3 * a + 0.6)) + random() * 0.02); return [cos(a) * k, sin(a) * k * flat]; }));
  return place(x, y, angle, 1, solid(barrel, FAT, fill(barrel, FAT.shade) + line(`M${n(-r * 0.9)} ${n(r * 0.56)}C${n(-r * 0.4)} ${n(r * 1.12)} ${n(r * 0.3)} ${n(r * 1.14)} ${n(r * 0.86)} ${n(r * 0.62)}`, c.base, n(r * 0.14), ' opacity=".8"') + fill(`M${n(r * 0.3)} 0H${r * 1.1}V${r * 1.6}H0Z`, FAT.dark, ' opacity=".6"'))
    + solid(rim, FAT) + fill(meat, c.base, ` stroke="${c.dark}" stroke-width="1.6"`) + fill(`M${at(-1.2, 0.84)}Q${at(0, 1.08)} ${at(1.4, 0.84)}Q${at(0.4, 0.5)} ${at(-1.2, 0.84)}Z`, c.dark, ' opacity=".6"') + line(fibres, c.light, 2.4, ' opacity=".85"') + line(seams.map(a => `M${at(a, 0.24)}Q${at(a + 0.16, 0.6)} ${at(a, 0.92)}`).join(""), FAT.base, n(r * 0.075))
    + solid(bone, BONE, fill(`M${n(r * 0.06)} ${-r}V${r}H${r}V${-r}Z`, BONE.shade), 1.7) + oval(0, 0, r * 0.13, r * 0.1, "#b8564e", ` stroke="${BONE.line}" stroke-width="1.6"`) + line(`M${n(-r * 0.9)} ${n(-r * 0.24)}Q${n(-r * 0.68)} ${n(-r * 0.66)} ${n(-r * 0.2)} ${n(-r * 0.75)}`, "#ffffff", 4));
};
const oxtail = () => tailSlice(132, 56, 52, 4, 6) + tailSlice(56, 92, 45, 8, -8) + tailSlice(134, 138, 38, 12, 4);

/** Cristal brut : contour anguleux, facettes éclairées une à une depuis le haut à gauche. */
const crystal = (x, y, r, seed, t, width = 2) => {
  const random = rng(seed), sides = 6 + Math.floor(random() * 2), turn = random() * PI;
  const outer = Array.from({ length: sides }, (_, i) => { const a = turn + (i + random() * 0.45) / sides * 2 * PI, k = r * (0.82 + random() * 0.32); return [cos(a) * k, sin(a) * k * 0.9]; });
  const inner = outer.map(([u, v]) => [u * 0.48 - r * 0.12, v * 0.44 - r * 0.2]), at = ([u, v]) => `${n(x + u)} ${n(y + v)}`, shape = points => `M${points.map(at).join("L")}Z`;
  const facet = (p, i) => { const q = outer[(i + 1) % sides], lit = -(p[0] + q[0]) * 0.55 - (p[1] + q[1]) * 0.83, tone = lit > r * 0.8 ? t.light : lit > 0 ? t.base : lit > -r ? t.shade : t.dark; return fill(shape([p, q, inner[(i + 1) % sides], inner[i]]), tone); };
  return `<path d="${shape(outer)}" fill="${t.base}" stroke="${t.line}" stroke-width="${width * 2}" stroke-linejoin="round"/>` + outer.map(facet).join("") + fill(shape(inner), t.top);
};
const SALT = { ...tones("#e3e7e4", "#4c6270", "#ffffff"), top: "#ffffff" };
/** Gros sel : cristaux gris et irréguliers qui débordent d'un petit sac de lin au bord roulé. */
const coarseSalt = () => {
  const c = tones("#d9bf8e", "#5a3a1e", "#fff4d4"), body = "M36 96C22 126 20 162 36 184C58 196 142 196 164 184C180 162 178 126 164 96Z", random = rng(21), grains = [];
  for (let v = 0; v < 6; v++) for (let i = 0, count = 3 + v; i < count; i++) grains.push([100 + ((i + 0.5) / count - 0.5) * (44 + v * 19) + (random() - 0.5) * 7, 44 + v * 10.4 + (random() - 0.5) * 7, 10.5 + random() * 4]);
  const roll = "M30 94C36 116 164 116 170 94", weave = [116, 132, 148, 164, 180].map(y => `M18 ${y}Q100 ${y + 16} 182 ${y}`).join("") + [46, 64, 82, 100, 118, 136, 154].map(x => `M${n(100 + (x - 100) * 0.94)} 100Q${n(100 + (x - 100) * 1.16)} 146 ${x} 196`).join("");
  return solid(body, c, line(weave, c.dark, 1.4, ' opacity=".26"') + fill("M128 90C146 130 140 170 104 200H184V90Z", c.shade, ' opacity=".8"') + fill("M152 90C168 130 162 172 134 200H184V90Z", c.dark, ' opacity=".6"') + line("M54 122C50 140 52 156 58 170", c.light, 6))
    + oval(100, 92, 71, 17, c.dark, ` stroke="${c.line}" stroke-width="4"`) + grains.map(([x, y, r], i) => crystal(x, y, r, i + 2, SALT, 1.3)).join("") + line(roll, c.line, 19) + line(roll, c.base, 14.4) + line("M34 95C46 110 154 110 166 95", c.light, 4) + line("M48 106l-3 7M66 110l-2 8M84 112l-1 8M102 113v8M120 112l1 8M138 109l2 8M154 105l3 7", c.dark, 1.8)
    + crystal(24, 184, 9, 5, SALT, 1.3) + crystal(178, 186, 10, 9, SALT, 1.3) + crystal(162, 194, 6.5, 14, SALT, 1.2);
};
/** Sel rose : blocs translucides veinés de blanc et de rouille, éclats au pied. */
const pinkSalt = () => {
  const shades = ["#f2a08c", "#f7b8a2", "#ee8f80"].map(c => ({ ...tones(c, "#7a2636", "#fff0e2"), top: mix(c, "#fff4ea", 0.6) }));
  const veined = (x, y, r, seed, t) => { const random = rng(seed + 40), veins = Array.from({ length: 5 }, (_, i) => `M${n(x - r * 0.7 + random() * r * 0.4)} ${n(y - r * 0.5 + i * r * 0.27)}q${n(r * 0.35)} ${n((random() - 0.4) * r * 0.3)} ${n(r * (0.6 + random() * 0.6))} ${n((random() - 0.3) * r * 0.4)}`); return crystal(x, y, r, seed, t, 2.4) + line(veins.filter((_, i) => i % 2).join(""), "#ffffff", 2.4, ' opacity=".7"') + line(veins.filter((_, i) => !(i % 2)).join(""), "#c4574a", 1.8, ' opacity=".5"'); };
  const shards = [[26, 150, 9], [38, 174, 12], [64, 184, 9], [92, 180, 12], [118, 188, 8], [142, 180, 11], [168, 174, 10], [182, 152, 7], [80, 196, 6]];
  return veined(112, 58, 50, 3, shades[1]) + veined(56, 114, 44, 8, shades[0]) + veined(136, 126, 48, 15, shades[2]) + shards.map(([x, y, r], i) => crystal(x, y, r, i + 30, shades[i % 3], 1.4)).join("");
};

export const refinedStockpot = {
  "Os à moelle": () => canvas(marrowBones()), "Plat de côtes": () => canvas(shortRibs()), "Queue de boeuf": () => canvas(oxtail()), "Gros sel": () => canvas(coarseSalt()), "Sel rose de l'Himalaya": () => canvas(pinkSalt()),
};
