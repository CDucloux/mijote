/** Dessins soignés, potager et jardin d'herbes. */
import { canvas, clip, fill, line, loop, mix, n, oval, place, rng, solid, tones, toothedLeaf } from "./craft.mjs";
import { frilledLeaf, frond } from "./refined-greens.mjs";

const { PI, cos, sin } = Math;
const GREEN = (c, deep = "#143a24") => tones(c, deep, "#f0f7a8");

/** Artichaut entier : écailles pointues en rangs, des plus larges à la base au bourgeon. */
const artichoke = () => {
  const bract = (x, y, a, k, c) => { const t = GREEN(c, "#2f3a3a"); return place(x, y, a, k, solid("M0 30C-24 26-32 4-22-14C-16-26-7-32 0-40C7-32 16-26 22-14C32 4 24 26 0 30Z", t, fill("M3-44C10-10 8 14-4 36H40V-44Z", t.shade) + line("M-14 14C-20 2-16-12-8-22", t.light, 4) + fill("M0-42L-7-28Q0-32 7-28Z", "#8a5a72"), 1.6)); };
  const row = (count, radius, y, k, c, lean) => Array.from({ length: count }, (_, i) => { const u = count === 1 ? 0 : i / (count - 1) * 2 - 1; return [Math.abs(u), bract(100 + u * radius, y + u * u * -7, u * lean, k, c)]; }).sort((a, b) => b[0] - a[0]).map(r => r[1]).join("");
  return line("M100 140V186", "#3f5a34", 25) + line("M100 140V185", "#9cba68", 20) + line("M106 142V185", "#7d9d50", 7) + oval(100, 187, 11, 4, "#dbe6b0") + row(3, 20, 40, 0.86, "#a9bf72", 22) + row(4, 42, 60, 1, "#97b264", 34) + row(5, 58, 84, 1.06, "#86a558", 42) + row(6, 64, 110, 1.02, "#7a9a52", 50) + row(5, 48, 132, 0.96, "#6f8f4c", 46);
};
/** Céleri branche : côtes nervurées serrées à la base, feuillage dentelé. */
const celery = () => {
  const t = GREEN("#b4d273", "#3a6a2c"), stalk = (x, top, a, c) => { const s = GREEN(c, "#3a6a2c"), d = `M${x - 13} ${top}C${x - 14} ${top + 50} ${88 + (x - 100) * 0.35 - 6} 130 ${86 + (x - 100) * 0.3} 178H${114 + (x - 100) * 0.3}C${112 + (x - 100) * 0.35 + 6} 130 ${x + 14} ${top + 50} ${x + 13} ${top}Z`; return solid(d, s, [-7, 0, 7].map(k => line(`M${x + k} ${top}C${x + k} ${top + 50} ${n(100 + (x - 100) * 0.35 + k)} 130 ${n(100 + (x - 100) * 0.3 + k)} 180`, k ? s.dark : s.light, k ? 2 : 3.4)).join(""), 1.8) + oval(x, top, 12, 4, s.light); };
  return line("M52 72L42 56M50 74L30 72M76 58L73 36M100 60V30M124 58L128 36M150 72L158 56M152 74L172 72", "#5f8f3c", 7) + line("M52 72L42 56M50 74L30 72M76 58L73 36M100 60V30M124 58L128 36M150 72L158 56M152 74L172 72", "#a9cc68", 4) + [[44, 62, -34, 0.8], [30, 78, -66, 0.6], [74, 42, -14, 0.86], [100, 34, 4, 0.92], [128, 42, 18, 0.86], [156, 62, 38, 0.8], [172, 78, 68, 0.6]].map(([x, y, a, k], i) => toothedLeaf(x, y + 12, a, k, i % 2 ? "#6fa84a" : "#5a963f")).join("")
    + stalk(50, 66, 0, "#a6c866") + stalk(150, 66, 0, "#98bd5b") + stalk(76, 50, 0, "#b4d273") + stalk(124, 50, 0, "#a6c866") + stalk(100, 56, 0, "#c3dd84") + solid("M78 168C90 162 110 162 122 168C126 182 116 190 100 190S74 182 78 168Z", tones("#eef0cf", "#6f7a44"), fill("M104 160C114 172 108 186 92 194H130V160Z", "#d5dba6"), 1.8) + line("M88 172V184M96 172V187M104 172V187M112 172V184", t.shade, 1.8);
};
/** Cresson : tiges tendres, folioles rondes et luisantes. */
const cress = () => {
  const leaf = (x, y, a, k, c) => { const t = GREEN(c); return place(x, y, a, k, solid("M0 2C-8-2-22-8-22-24C-22-40-10-46 0-44C10-46 22-40 22-24C22-8 8-2 0 2Z", t, fill("M4 6C10-14 8-34 0-50H30V6Z", t.shade) + line("M0 0V-34M0-12L-11-22M0-12L11-22", mix(c, "#f2f9c0", 0.5), 2) + line("M-15-22C-16-32-10-38-4-39", t.light, 3.4), 1.6)); };
  const sprig = (x, y, a, k, c) => place(x, y, a, k, line("M0 80C2 50-2 20 0-20", "#3f7a34", 7) + line("M0 80C2 50-2 20 0-20", "#a5cf6a", 4) + leaf(0, 40, -72, 0.7, c) + leaf(0, 46, 70, 0.72, c) + leaf(0, 14, -64, 0.92, c) + leaf(0, 20, 62, 0.92, c) + leaf(0, -14, -2, 1.14, mix(c, "#b8dc6a", 0.3)));
  return sprig(58, 104, -26, 0.9, "#3f8a3c") + sprig(146, 100, 26, 0.92, "#378038") + sprig(102, 92, 0, 1.12, "#4c9a42");
};
/** Haricots verts : gousses fines légèrement bosselées, jetées en tas. */
const greenBeans = () => {
  const pods = [[20, 64, 90, 38, 178, 56], [22, 150, 84, 178, 176, 142], [30, 42, 70, 98, 172, 118], [18, 108, 96, 74, 184, 92], [40, 172, 92, 112, 168, 36], [26, 88, 100, 146, 182, 166], [16, 130, 90, 112, 176, 74], [48, 30, 88, 80, 122, 182], [24, 118, 100, 122, 186, 122]];
  return pods.map(([a, b, c, d, e, f], i) => { const t = GREEN(["#5fa344", "#6eb04e", "#4f933c"][i % 3]), p = `M${a} ${b}Q${c} ${d} ${e} ${f}`, seeds = [0.2, 0.36, 0.52, 0.68, 0.84].map(u => `M${n((1 - u) ** 2 * a + 2 * u * (1 - u) * c + u * u * e)} ${n((1 - u) ** 2 * b + 2 * u * (1 - u) * d + u * u * f)}h.1`).join(""); return line(`M${a - 5} ${b - 3}L${a} ${b}`, t.line, 4) + line(p, t.line, 14.5) + line(p, t.shade, 11) + line(seeds, t.base, 12) + line(p, t.base, 7, ' transform="translate(-.6 -1.4)"') + line(p, t.light, 2.2, ' transform="translate(-1 -3)"') + line(`M${e} ${f}l7 -4`, t.line, 2.6); }).join("");
};
/** Laitue : cœur serré et feuilles frisées qui s'ouvrent. */
const lettuce = () => [[-74, 0.92, "#7fb544", 3], [74, 0.92, "#74ab3e", 4], [-46, 1.02, "#8cc04e", 5], [46, 1.02, "#82b847", 6], [-19, 1.08, "#9acb58", 7], [20, 1.08, "#90c351", 8], [-34, 0.78, "#a8d566", 9], [33, 0.78, "#9fce5d", 10], [0, 0.86, "#bfe27c", 11]].map(([a, k, c, seed]) => place(100, 156, a, k, frilledLeaf(0, -66, 0, 1, c, seed, 0.62))).join("") + solid("M80 160C88 154 112 154 120 160C118 176 110 182 100 182S82 176 80 160Z", tones("#eef0cf", "#6f7a44"), fill("M104 152C112 164 106 176 94 186H126V152Z", "#d5dba6"), 1.8);
/** Poireau : fût blanc strié, éventail de feuilles vert bleuté, radicelles. */
const leek = () => {
  const leaf = (d, c, rib) => { const t = GREEN(c, "#0f332c"); return solid(d, t, line(rib, t.light, 2.6) + line(rib, t.dark, 1.6, ' transform="translate(6 3)"'), 1.8); }, w = tones("#f8f8ea", "#66784e", "#ffffff");
  return place(100, 100, 34, 1, line("M-9 82L-18 98M-3 84L-7 102M3 84L4 103M9 82L17 98", "#b39a68", 2.6) + leaf("M-10-14C-24-40-50-62-66-92C-48-94-26-74-6-40Z", "#3f7f55", "M-12-24C-26-48-44-68-58-88") + leaf("M10-14C24-40 52-56 68-80C48-86 22-70 4-40Z", "#37744f", "M12-24C26-46 44-60 58-76") + leaf("M-12-8C-18-46-30-76-26-108C-10-98 2-66 6-20Z", "#4f9262", "M-6-20C-10-50-20-80-22-100") + leaf("M12-8C18-44 34-74 32-104C14-96 0-66-4-20Z", "#468858", "M6-20C10-50 24-76 27-96")
    + solid("M-14-20C-6-30 6-30 14-20C17 10 15 50 17 72C17 86 8 90 0 90S-17 86-17 72C-15 50-17 10-14-20Z", w, fill("M-24-40H24V-4C8 8-8 8-24-4Z", "#a9cd86") + fill("M-24-40H24V-18C8-8-8-8-24-18Z", "#6fa966") + fill("M5-34C9 10 9 60 0 94H26V-34Z", "#7a8a5a", ' opacity=".2"') + line("M-8-20C-10 20-9 50-10 82M-1-22C-2 20-1 50-1 84M8-20C9 20 8 50 9 80", "#cbd3ae", 1.8) + line("M-11 0V60", "#ffffff", 3.4)));
};
/** Chou rouge : pomme entière derrière, moitié tranchée aux couches ondulées devant. */
const redCabbage = () => {
  const t = tones("#8a3f86", "#24103a", "#f0b8e0"), head = "M18 92C16 50 48 20 90 20C132 20 162 50 160 92C158 132 128 154 90 154S20 132 18 92Z", random = rng(5);
  const layer = k => loop(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, r = k * (0.93 + random() * 0.14); return [58 * r * cos(a), 54 * r * sin(a) - (1 - k) * 8]; }));
  const half = "M-62 0C-62-36-34-58 0-58S62-36 62 0C62 36 34 56 0 56S-62 36-62 0Z", inside = [0.94, 0.83, 0.72, 0.6, 0.48, 0.36, 0.24].map((k, i) => `<path d="${layer(k)}" fill="${i % 2 ? "#8d3d88" : "#f3dcee"}" stroke="#6b2a6e" stroke-width="1.2"/>`).join("");
  return solid(head, t, fill("M130 24C150 90 110 140 30 140V170H180V24Z", t.shade) + line("M90 158C86 110 60 70 34 48M88 130C100 90 120 60 146 50M90 154C100 118 130 104 158 98M76 104C60 96 40 96 22 104M96 100C94 70 90 46 86 24M112 76C126 78 138 74 150 74M58 74C58 60 60 44 66 32", "#d79fd0", 3.2) + line("M36 62C46 42 62 32 80 30", t.light, 5, ' opacity=".6"'))
    + place(128, 128, -10, 0.96, solid(half, t, place(0, 0, 0, 0.95, inside) + fill("M-13 58C-14 36-7 14 0 4C7 14 14 36 13 58Z", "#fbf0f6") + line("M-9 30L-30 16M9 30L30 14M-6 18L-20-4M6 18L18-6M-11 44L-40 36M11 44L40 34", "#fbf0f6", 3.4), 2.4));
};
/** Roquette : feuilles allongées à lobes arrondis, côte claire. */
const rocket = () => {
  const leaf = (x, y, a, k, c) => { const t = GREEN(c), side = [[3, 0], [4, -16], [15, -20], [19, -29], [12, -35], [6, -36], [8, -46], [21, -50], [25, -61], [16, -67], [8, -67], [11, -76], [23, -84], [24, -100], [13, -115]], d = loop([...side, [0, -121], ...side.map(([p, q]) => [-p, q + (q % 3)]).reverse()]); return place(x, y, a, k, line("M0 40V0", t.line, 6.5) + line("M0 40V0", "#b4d67c", 3.4) + solid(d, t, fill("M2 6C5-40 4-80 0-126H34V6Z", t.shade) + line("M0 2V-108", mix(c, "#f4fac6", 0.65), 3) + line("M0-22L-11-28M0-24L11-29M0-52L-15-58M0-54L15-59M0-82L-15-92M0-84L15-93", mix(c, "#f4fac6", 0.45), 1.8), 1.7)); };
  return leaf(84, 146, -54, 0.96, "#4f9340") + leaf(118, 146, 50, 0.98, "#478a3b") + leaf(92, 148, -21, 1.02, "#5fa447") + leaf(108, 150, 14, 1.08, "#6fb350");
};
/** Rhubarbe : pétioles rouges cannelés, un départ de feuille gaufrée. */
const rhubarb = () => {
  const stalk = (x, a, k, c) => { const t = tones(c, "#4a0d24", "#ffd0c0"); return place(x, 112, a, k, [[-20, -76, -48, 0.78, "#4f9340"], [20, -78, 44, 0.8, "#478a3b"], [0, -84, -3, 0.98, "#62a84a"]].map(([p, q, r, s, g]) => place(p * 0.4, q + 6, r, s, toothedLeaf(0, 0, 0, 1, g))).join("") + solid("M-13-74C-6-80 6-80 13-74C11-20 12 40 15 80C6 87-8 87-16 80C-12 40-11-20-13-74Z", t, fill("M-20-86H20V-56C6-34-6-34-20-56Z", "#a9bf62") + fill("M4-80C6-20 7 40 2 88H24V-80Z", t.dark, ' opacity=".45"') + line("M-7-66C-6-10-7 40-9 80M0-66V82M7-66C6-10 7 40 8 80", t.dark, 1.8) + line("M-10-50C-8-10-9 30-11 66", t.light, 3)) + oval(-0.5, 82, 13, 4.4, "#f4c9b4")); };
  return stalk(62, -13, 0.98, "#d2405a") + stalk(142, 14, 0.98, "#c23452") + stalk(101, 0, 1.06, "#dc5068");
};
/** Pastèque : quartier épais, chair granuleuse, pépins en gouttes. */
const watermelon = () => {
  const f = tones("#ea4b52", "#7a1226", "#ffc9b4"), r = tones("#3f8a46", "#10301f", "#d8f0a0"), arc = "M14 66C24 128 62 162 104 160C148 158 180 122 186 60";
  const seeds = [[56, 82, 14], [86, 78, 4], [118, 76, -6], [148, 74, -18], [70, 108, 14], [102, 106, 0], [134, 102, -14], [90, 132, 6], [118, 130, -8]].map(([x, y, a]) => place(x, y, a, 1, fill("M0-7C5-1 5 6 0 7C-5 6-5-1 0-7Z", "#2a1418") + line("M-1.6-1V3", "#8a6a60", 1.4))).join("");
  return solid(`${arc}L176 44L22 50Z`, { ...f, base: f.light }) + solid(`${arc}L100 74Z`.replace("L100 74Z", "C130 66 70 68 14 66Z"), r, line(arc, "#2c6a36", 10) + line("M30 112L20 118M52 142L44 150M82 158L80 166M118 158L122 166M150 140L158 148M172 108L182 112", "#a8d070", 5))
    + clip("M23 66C34 118 66 148 104 147C142 145 170 114 177 61C130 66 70 68 23 66Z", fill("M0 0H200V200H0Z", "#f3f0c8") + clip("M29 60C38 112 68 141 104 140C140 138 165 110 171 60Z", fill("M0 0H200V200H0Z", f.base) + fill("M150 56C140 112 104 134 60 126V160H190V56Z", f.shade)) + line("M40 78C44 92 50 102 58 112", f.light, 5) + seeds) + line("M16 66C70 68 130 66 184 61", f.shine, 2.6);
};
/** Banane : régime de trois, arêtes nettes, bouts bruns. */
const bananas = () => {
  const t = tones("#f6cb3c", "#8a4f0e", "#fffbc0"), one = (a, k, c) => place(66, 34, a, k, solid("M-8-6C-6-14 8-14 10-6C12 40 34 86 92 108C98 111 98 121 91 123C36 130-14 80-12 14Z", { ...t, base: c }, fill("M0-4C2 50 34 100 100 114V136H20L-20 60Z", t.shade) + fill("M-10 20C-6 74 30 112 90 118V136H0L-24 40Z", t.dark, ' opacity=".6"') + line("M1-6C4 46 34 94 92 113", t.line, 1.6, ' opacity=".6"') + line("M6 8C12 52 40 88 84 106", t.light, 4)) + solid("M88 106C98 106 102 118 92 125C88 120 86 112 88 106Z", tones("#6b4a28", "#1f1210"), "", 1.4));
  return one(24, 0.96, t.shade) + one(4, 1.04, t.base) + one(-17, 1.08, mix(t.base, t.light, 0.35)) + solid("M52 14C56 6 78 4 86 12C90 26 84 42 76 46C64 48 52 42 50 32Z", tones("#a5883a", "#3a2812", "#fff0b0"), line("M62 14C60 24 60 34 62 42M74 12C76 22 74 34 72 42", "#6f5a24", 2.4), 1.8);
};

/** Aneth : trois ombelles de plumets très fins. */
const dill = () => line("M100 190C98 150 100 110 98 74M99 150C80 130 66 118 52 98M99 140C118 122 134 112 150 92", "#3f7a34", 6) + line("M100 190C98 150 100 110 98 74M99 150C80 130 66 118 52 98M99 140C118 122 134 112 150 92", "#8cc05c", 3) + frond(52, 100, -34, 62, "#4f9444") + frond(150, 94, 32, 62, "#468a3e") + frond(98, 78, -2, 66, "#62a84e") + frond(76, 128, -78, 36, "#5a9e48") + frond(124, 126, 74, 38, "#5a9e48") + frond(98, 100, -46, 40, "#6fb458") + frond(98, 104, 44, 40, "#6fb458");
/** Coriandre : folioles en éventail aux dents rondes et peu profondes. */
const coriander = () => {
  const lobe = "M0 2C-6-6-16-10-23-16C-28-21-25-28-19-28C-24-34-18-41-11-38C-11-46-4-49 0-45C4-49 11-46 11-38C18-41 24-34 19-28C25-28 28-21 23-16C16-10 6-6 0 2Z";
  const leaf = (x, y, a, k, c) => { const t = GREEN(c), part = (p, q, r, s) => place(p, q, r, s, solid(lobe, t, fill("M2 6V-54H32V6Z", t.shade) + line("M0 0V-34M0-8L-14-20M0-8L14-20M0-18L-8-31M0-18L8-31", mix(c, "#f2f9c0", 0.5), 1.8), 1.5)); return place(x, y, a, k, part(-4, -2, -66, 0.8) + part(4, -2, 66, 0.8) + part(0, -6, 0, 1.06)); }, stem = d => line(d, "#3f7a30", 6) + line(d, "#a5cf6a", 3.2);
  return stem("M100 192C102 156 100 126 100 86M100 160C78 146 62 134 48 112M100 152C122 138 138 128 152 106M100 132C88 118 78 108 68 92") + leaf(50, 114, -40, 1, "#4f9a42") + leaf(152, 108, 38, 1.02, "#478f3d") + leaf(66, 158, -84, 0.6, "#5aa548") + leaf(134, 152, 80, 0.62, "#53a045") + leaf(100, 90, 0, 1.24, "#66b050");
};
/** Rameau à feuilles opposées : menthe, thym, romarin partagent la même ossature. */
const mint = () => line("M100 192C102 150 98 110 100 60", "#4a6a38", 7) + line("M100 192C102 150 98 110 100 60", "#8fb46a", 3.8) + [[150, 0.82, 76, "#2f8a56"], [122, 1.02, 66, "#37965c"], [94, 1.02, 52, "#42a466"], [72, 0.84, 34, "#55b374"]].map(([y, k, a, c]) => toothedLeaf(100, y, -a, n(k * 1.12), c) + toothedLeaf(100, y + 2, a, n(k * 1.12), mix(c, "#14402c", 0.12))).join("") + toothedLeaf(100, 66, -8, 0.78, "#74c68a") + toothedLeaf(101, 66, 12, 0.6, "#8ad49a");
const rosemary = () => {
  const sprig = (x, y, a, k, count, len) => place(x, y, a, k, line(`M0 ${count * 3.6}V${-count * 4.6}`, "#5f4a34", 5) + Array.from({ length: count }, (_, i) => { const v = count * 3 - i * 7.6, l = len * (0.72 + 0.34 * sin((i + 2) / count * PI)); return [-1, 1].map(s => { const d = `M0 ${n(v)}Q${n(s * l * 0.5)} ${n(v - l * 0.28)} ${n(s * l * 0.82)} ${n(v - l * 0.95)}`; return line(d, "#1f3f38", 7) + line(d, i % 2 ? "#5b8f6a" : "#4a7d5e", 4.6) + line(d, "#b4d4ae", 1.4, ` transform="translate(${s * -1} -1)"`); }).join(""); }).join("") + [-22, -8, 8, 22].map(r => place(0, -count * 4.4, r, 1, line("M0 2V-19", "#1f3f38", 7) + line("M0 2V-19", "#6a9e78", 4.6) + line("M-1 0V-17", "#c4dfbc", 1.4))).join(""));
  const flower = (x, y) => [0, 72, 144, 216, 288].map(a => oval(x + 4 * cos(a), y + 4 * sin(a), 3.4, 3, "#9aa5e0")).join("") + oval(x, y, 2, 2, "#f6f0ff");
  return sprig(76, 124, -14, 0.92, 15, 27) + sprig(124, 108, 13, 1.04, 18, 29) + flower(108, 74) + flower(142, 96) + flower(62, 106);
};
const thyme = () => {
  const sprig = (x, y, a, k, c) => place(x, y, a, k, line("M0 84C4 40-4 0 0-78", "#7a5638", 4) + Array.from({ length: 10 }, (_, i) => { const v = 52 - i * 13.5, s = 0.98 - i * 0.045, t = GREEN(i % 2 ? c : mix(c, "#c8dc90", 0.25), "#24402c"); return [-1, 1].map(m => place(0, v, m * 62, s, solid("M0 2C-9-3-9-17 0-23C9-17 9-3 0 2Z", t, fill("M1 4V-26H12V4Z", t.shade) + line("M0-3V-17", "#dbe8b4", 1.6), 1.3))).join(""); }).join("") + solid("M0-72C-7-78-6-90 0-94C6-90 7-78 0-72Z", GREEN("#a9c874", "#24402c"), "", 1.3));
  return sprig(60, 108, -22, 0.94, "#6d9058") + sprig(144, 108, 20, 0.94, "#648850") + sprig(102, 100, 0, 1.08, "#7a9f60");
};

export const refinedField = {
  "Artichaut": () => canvas(artichoke()), "Céleri branche": () => canvas(celery()), "Cresson": () => canvas(cress()), "Haricots Verts": () => canvas(greenBeans()), "Laitue": () => canvas(lettuce()), "Poireau": () => canvas(leek()), "Chou rouge": () => canvas(redCabbage()), "Roquette": () => canvas(rocket()),
  "Rhubarbe": () => canvas(rhubarb()), "Pastèque": () => canvas(watermelon()), "Banane": () => canvas(bananas()), "Aneth": () => canvas(dill()), "Coriandre": () => canvas(coriander()), "Menthe": () => canvas(mint()), "Romarin": () => canvas(rosemary()), "Thym": () => canvas(thyme()),
};
