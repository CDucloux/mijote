/** Dessins soignés, végétal : salades, herbes, bulbes, légumes secs et pétales. */
import { GOLDEN, canvas, clip, fill, line, loop, mix, n, oval, place, rng, solid, tones } from "./craft.mjs";

const { PI, cos, sin, sqrt } = Math;

/** Feuille de chou chinois : côte blanche très large, limbe clair et frisé qui s'évase en haut. */
const napaLeaf = (x, y, angle, scale, color, seed) => {
  const t = tones(color, "#3f6b2c", "#fdffd2"), random = rng(seed), side = [[20, 58], [27, 30], [33, 0], [38, -26], [36, -48], [26, -66], [12, -76]];
  const frill = (sign, list) => list.flatMap(([a, b], i) => i < 2 ? [[sign * a, b]] : [[sign * (a + 3 + random() * 3), b + 6], [sign * (a - 3), b - 3 - random() * 3]]);
  const d = loop([...frill(1, side), [0, -80], ...frill(-1, side).reverse()]), rib = "M-19 66C-22 30-15 0-8-26C-5-42-3-54 0-66C3-54 5-42 8-26C15 0 22 30 19 66Z";
  const veins = [-52, -40, -27, -13, 2, 17].map((v, i) => { const w = 5 + i * 1.9; return line(`M${-w + 3} ${v + 12}C${-w - 8} ${v + 4} ${-w - 13} ${v - 6} ${-w - 20} ${v - 9}M${w - 3} ${v + 12}C${w + 8} ${v + 4} ${w + 13} ${v - 6} ${w + 20} ${v - 9}`, "#f4f8d8", 2.6); }).join("");
  return place(x, y, angle, scale, solid(d, t, fill("M8-90C24-30 26 20 14 70H60V-90Z", t.shade) + veins + fill(rib, "#f8faea") + fill("M6-40C14 0 18 40 12 70H26V0Z", "#dfe8c8") + line("M-9 60C-10 32-6 8-3-14M0 62C1 40 1 20 1 2", "#dbe5c2", 2)));
};
const napaCabbage = () => napaLeaf(66, 88, -17, 0.98, "#a9cf5c", 3) + napaLeaf(136, 88, 17, 0.98, "#9cc653", 5) + napaLeaf(100, 78, 0, 1.06, "#c3dd74", 8)
  + napaLeaf(74, 104, -9, 1.02, "#b7d868", 11) + napaLeaf(128, 105, 10, 1.02, "#abd05e", 2) + napaLeaf(101, 114, 1, 1.03, "#c9e27e", 6)
  + solid("M70 176C84 168 118 168 132 176C130 188 116 193 101 193C86 193 72 188 70 176Z", tones("#f1efd8", "#84754a"), fill("M104 166C116 176 106 190 92 196H140V166Z", "#dcd6b4"));

/** Endive : fuseau fermé, feuilles blanches qui s'enroulent, liseré jaune vers la pointe. */
const chicory = (x, y, angle, scale) => {
  const t = { ...tones("#fbfaf0", "#6f7a4e", "#ffffff"), line: "#a2a672" }, d = "M0 76C-17 74-31 46-33 16C-34-18-18-54-3-82C0-86 4-84 6-80C20-54 34-20 33 16C31 48 17 74 0 76Z";
  const wrap = (leaf, edge) => fill(leaf, "#f7f7e6") + clip(leaf, line(edge, "#f3f4c4", 17) + line(edge, "#e6ea94", 7)) + line(edge, "#b3b778", 1.8);
  const right = "M8 80C30 60 38 30 34 6C28-18 14-34-2-50C6-20 8 30 8 80Z", left = "M-6 80C-32 62-40 26-34-2C-26-22-8-30 12-34C10 6 4 46-6 80Z", front = "M-22 80C-26 50-22 26-12 8C-4-2 6-6 16-6C24 20 22 54 16 80Z";
  return place(x, y, angle, scale, solid(d, t, fill("M-40-90H40V-34C16-52-14-50-40-34Z", "#e3e67e") + line("M1-80C-2-66-3-56-3-46", "#b9bd58", 2) + wrap(right, "M-2-50C14-34 28-18 34 6") + wrap(left, "M12-34C-8-30-26-22-34-2") + wrap(front, "M-22 50C-21 26-14 10-4 1C2-4 9-6 16-6C21 8 22 26 21 44")
    + line("M-3 70C-3 46-1 26 5 8M5 70C7 48 9 30 12 14M-13 66C-13 46-10 32-4 20M-27 34C-26 14-20-4-8-18M28 34C27 14 20-6 10-20", "#d8dabc", 2.2) + fill("M14-80C32-20 26 40 2 80H44V-80Z", "#aeb585", ' opacity=".3"')))
    + place(x, y, angle, scale, solid("M-14 68C-7 74 8 74 15 68C15 80 8 85 0 85S-13 80-14 68Z", tones("#e3d5ae", "#7a6238"), "", 1.7));
};
const chicories = () => chicory(134, 88, 32, 0.98) + chicory(72, 108, -14, 1.04);

/** Plumet d'aneth ou de fenouil : fines barbes qui se redivisent. */
const frond = (x, y, angle, length, color, depth = 2) => {
  const paths = [], grow = (px, py, a, len, level) => {
    const ex = px + sin(a) * len, ey = py - cos(a) * len; paths.push(`M${n(px)} ${n(py)}L${n(ex)} ${n(ey)}`);
    if (level) for (let i = 1; i <= 5; i++) for (const s of [-1, 1]) grow(px + (ex - px) * i / 5.4, py + (ey - py) * i / 5.4, a + s * (0.75 - i * 0.05), len * (level > 1 ? 0.5 : 0.42) * (1.1 - i * 0.11), level - 1);
  };
  grow(x, y, angle * PI / 180, length, depth);
  return line(paths.join(""), color, 1.9);
};
/** Fenouil : bulbe côtelé de gaines imbriquées, tiges creuses, plumets. */
const fennel = () => {
  const t = tones("#f1f4da", "#5f7f3c", "#ffffff"), s = tones("#9cc466", "#33602c", "#f4f8bc");
  const stalk = (d, cap) => line(d, s.line, 21) + line(d, s.base, 17) + line(d, s.light, 4, ' transform="translate(-4 0)"') + line(d, s.shade, 3, ' transform="translate(5 0)"') + cap;
  const ribs = list => list.map(d => line(d, "#c6d79c", 2.4)).join("");
  const left = "M96 182C60 184 30 160 32 126C34 102 50 92 58 74L80 74C84 96 104 108 112 134C118 156 112 174 96 182Z", right = "M96 182C134 188 166 164 166 128C166 104 150 92 146 72L124 76C122 96 106 112 98 134C90 156 88 172 96 182Z", heart = "M64 150C64 118 86 104 92 70H112C116 104 138 118 136 150C132 176 70 176 64 150Z";
  return frond(108, 48, 4, 44, "#4f8a3c") + frond(142, 50, 32, 46, "#5d9a45") + frond(60, 48, -26, 44, "#5d9a45") + frond(120, 56, 18, 40, "#6dab50")
    + stalk("M102 96C102 76 102 62 103 44", oval(103, 38, 8, 3, "#dcebb0")) + stalk("M68 96C66 78 62 62 56 46", oval(54, 40, 8, 3, "#dcebb0")) + stalk("M136 96C138 78 142 64 148 50", oval(150, 44, 8, 3, "#dcebb0"))
    + solid(heart, t, ribs(["M96 76C94 104 80 120 78 158", "M102 76C102 110 100 130 100 164", "M108 76C112 104 122 122 124 158"]))
    + solid(right, t, fill("M150 66C156 104 156 150 104 190H176V66Z", t.shade) + ribs(["M130 80C130 104 112 124 108 176", "M137 78C142 104 130 136 118 180", "M143 78C154 110 150 146 130 178"]))
    + solid(left, t, fill("M50 150C66 168 88 168 112 150V190H40Z", t.shade) + ribs(["M62 78C54 104 40 116 44 146", "M68 78C66 106 56 124 66 168", "M75 78C82 108 82 134 86 178"]) + line("M44 116C40 126 40 136 43 144", "#ffffff", 5))
    + solid("M78 180C90 174 108 174 118 181C112 189 84 189 78 180Z", tones("#d8c79a", "#6e5430"), "", 1.4);
};

/** Feuille de mâche : spatule charnue et luisante, base étroite à l'origine. */
const lambLeaf = (angle, length, color) => {
  const t = tones(color, "#0f3d22", "#ecf79a"), k = length / 60;
  return place(0, 0, angle, n(k * 100) / 100, solid("M0 2C-4-8-6-14-13-24C-24-39-18-60 0-62C18-60 24-39 13-24C6-14 4-8 0 2Z", t, fill("M2 4C4-20 4-44 1-66H26V4Z", t.shade) + fill("M-13-44C-12-54-6-58-1-58C-6-52-8-44-8-36C-11-36-13-40-13-44Z", t.light) + line("M0-20C-5-26-9-32-11-40M0-20C5-26 9-32 11-40", t.dark, 1.3, ' opacity=".5"') + line("M0 0V-48", mix(color, "#f2f9c0", 0.5), 2), 1.6));
};
const rosette = (x, y, scale, turn) => { const ring = (count, start, length, colors) => Array.from({ length: count }, (_, i) => lambLeaf(turn + start + i * 360 / count + (i % 3) * 7 - 6, length + (i % 2) * 6, colors[i % colors.length])).join("");
  return place(x, y, 0, scale, ring(7, 0, 62, ["#3a8a3e", "#2f7a38"]) + ring(5, 24, 46, ["#4fa045", "#449640"]) + ring(4, 50, 28, ["#74bd52", "#66b04c"])); };
const lambLettuce = () => rosette(138, 66, 0.78, 20) + rosette(78, 112, 1.12, 0);

/** Lobe de persil plat : éventail découpé en dents arrondies. */
const PARSLEY = "M0 2C-3-8-9-13-17-17C-21-20-20-25-15-25C-22-30-22-37-15-36C-14-45-9-46-6-41C-5-50-2-54 0-54C2-54 5-50 6-41C9-46 14-45 15-36C22-37 22-30 15-25C20-25 21-20 17-17C9-13 3-8 0 2Z";
const parsleyLeaf = (x, y, angle, scale, color) => {
  const t = tones(color, "#12401f", "#e9f590"), lobe = (dx, dy, a, k) => place(dx, dy, a, k, solid(PARSLEY, t, fill("M2 6V-60H26V6Z", t.shade) + line("M0 0V-42M0-12L-10-21M0-12L10-21M0-25L-9-33M0-25L9-33", mix(color, "#eef7b0", 0.5), 1.8), 1.3));
  return place(x, y, angle, scale, lobe(-3, -3, -62, 0.86) + lobe(3, -3, 62, 0.86) + lobe(0, -8, 0, 1.08));
};
const parsley = () => {
  const stem = d => line(d, "#3f7a30", 6.5) + line(d, "#8cc457", 3.4);
  return stem("M98 190C112 150 128 122 146 82M124 130C140 126 152 124 164 122M124 130C122 118 118 108 112 98") + parsleyLeaf(148, 84, 22, 0.98, "#3f8f3a") + parsleyLeaf(158, 124, 78, 0.72, "#37833a")
    + stem("M98 190C92 150 82 120 66 88M84 136C70 134 58 134 46 136M84 136C90 126 96 118 102 112") + parsleyLeaf(66, 90, -18, 1.08, "#57a642") + parsleyLeaf(48, 136, -74, 0.8, "#4a9a3f") + parsleyLeaf(100, 114, 26, 0.84, "#64b04a");
};

/** Tas naturel : spirale en disque aplati, le premier plan recouvre l'arrière. */
const heap = (count, rx, ry, seed, one) => {
  const random = rng(seed);
  return Array.from({ length: count }, (_, i) => { const r = sqrt((i + 0.6) / count), a = i * GOLDEN; return { x: 100 + cos(a) * r * rx + (random() - 0.5) * 8, y: 104 + sin(a) * r * ry + (random() - 0.5) * 8, turn: random() * 360, size: 0.92 + random() * 0.2, i }; })
    .sort((a, b) => a.y - b.y).map(one).join("");
};
const flageolets = () => heap(19, 70, 56, 7, ({ x, y, turn, size, i }) => {
  const t = tones(["#c3d49a", "#b4ca88", "#d2dfae"][i % 3], "#4f6a34", "#fbffe0"), a = turn % 130 - 65;
  return place(x, y, a, n(size * 1.12), solid("M-25-3C-25-12-15-14-6-11C0-9 6-10 12-12C22-14 27-6 25 2C22 12 10 14 0 13C-12 13-24 8-25-3Z", t, fill("M-28 4C-10 12 10 8 28-6V20H-28Z", t.shade) + line("M-17-6C-10-9-4-7 2-6", t.shine, 3) + oval(1, -8.5, 4, 1.8, "#f3f3d6"), 1.7));
});
const buckwheat = () => heap(15, 76, 66, 5, ({ x, y, turn, size, i }) => {
  const t = tones(["#8a5a3a", "#74472f", "#a06f48"][i % 3], "#2a1512", "#ffdca6"), a = turn % 150 - 75;
  return place(x, y, a, n(size * 0.98), solid("M0-28C5-16 18-2 22 13C14 17 7 21 0 21C-7 21-14 17-22 13C-18-2-5-16 0-28Z", t, fill("M0-28C2-10 4 8 0 26H28V-28Z", t.dark) + fill("M-3-18C-8-8-15 2-17 10C-11 13-6 14-4 15C-4 4-4-8-3-18Z", t.light, ' opacity=".55"') + line("M0-23C2-8 3 8 0 21", t.shine, 2, ' opacity=".7"'), 1.7) + oval(0, 21, 4, 2, "#e2c396"));
});

/** Pétale de rose : coupe souple, bord ourlé, onglet pâle, nervures en éventail. */
const petal = (x, y, angle, scale, color) => {
  const t = tones(color, "#7a1238", "#ffe9e2"), d = "M0 46C-14 40-40 22-45-6C-48-30-30-46-10-40C-4-39 2-35 8-37C28-46 48-30 45-6C41 20 16 40 0 46Z";
  return place(x, y, angle, scale, solid(d, t, fill("M10-50C36-10 22 26-6 52H60V-50Z", t.shade) + fill("M0 50C-12 40-20 28-18 18C-8 8 10 8 18 18C20 28 12 40 0 50Z", mix(color, "#fff2dc", 0.72))
    + line("M0 40C-6 16-18-8-30-22M0 40C-2 12-6-12-10-28M0 40C4 12 10-10 14-26M0 40C8 18 22-4 32-18", t.dark, 1.5, ' opacity=".6"') + line("M-41-12C-40-30-26-40-10-35C-2-33 3-30 10-32C26-38 38-28 40-14", t.light, 5)));
};
const rosePetals = () => petal(60, 54, 128, 0.82, "#d83d6a") + petal(146, 62, -118, 0.86, "#e0557c") + petal(150, 142, -52, 0.8, "#ea7694") + petal(54, 140, 28, 0.84, "#e35a80") + petal(102, 100, 76, 0.86, "#f08ca4");

export const refinedGreens = {
  "Chou chinois": () => canvas(napaCabbage()),
  "Endive": () => canvas(chicories()),
  "Fenouil": () => canvas(fennel()),
  "Mâche": () => canvas(lambLettuce()),
  "Persil": () => canvas(parsley()),
  "Flageolet": () => canvas(flageolets()),
  "Sarrasin": () => canvas(buckwheat()),
  "Pétale de rose": () => canvas(rosePetals()),
};
