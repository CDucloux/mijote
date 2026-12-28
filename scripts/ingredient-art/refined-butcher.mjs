/** Dessins soignés, boucherie et marée : morceaux crus, rillettes et poissons blancs. */
import { canvas, clip, fill, line, n, oval, place, rng, solid, spline, tones } from "./craft.mjs";

const { cos, sin } = Math;

/** Escalope : tranche fine au bord mou, fibres en éventail, fine membrane claire sur un côté. */
const cutlet = (x, y, angle, scale, color, shade, flip = 1) => {
  const t = tones(color, shade, "#fff2ea"), d = "M-72 10C-78-12-62-34-38-38C-22-41-14-33 2-36C24-41 52-42 68-24C82-8 74 12 58 22C44 31 34 26 18 33C-2 42-30 46-50 36C-64 30-68 22-72 10Z";
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${n(scale * flip * 100) / 100} ${scale})">` + fill(d, t.dark, ` stroke="${t.line}" stroke-width="4" transform="translate(1.5 7)"`) + solid(d, t, fill("M-80 18C-40 34 30 18 84-14V60H-80Z", t.shade) + fill("M-58-8C-54-28-32-34-16-30C-28-24-42-14-46 0C-48 8-58 4-58-8Z", t.light)
    + line("M-60 8C-40-4-22-6-4-6M-52 24C-30 8-10 4 10 2M-26 34C-10 20 8 14 26 10M4 30C18 20 34 14 52 4M-2-20C14-24 34-26 52-22M14-6C30-10 46-12 62-10", t.dark, 1.9, ' opacity=".6"') + line("M-68-2C-66-22-52-34-36-35C-22-37-14-29 2-32C24-37 50-38 65-22", "#fdeae0", 3.4), 1.8) + "</g>";
};
const vealCutlets = () => cutlet(108, 66, -10, 0.98, "#f0b3ae", "#8f3344") + cutlet(92, 124, 8, 1.06, "#f4c0b8", "#9c4048", -1);
const turkeyCutlets = () => cutlet(94, 62, 14, 0.96, "#f6cdb8", "#a85a48", -1) + cutlet(106, 122, -14, 1.08, "#f9d8c4", "#b06650");

/** Lard : bloc de poitrine, couenne dorée dessus, gras et maigre en couches ondulées, deux tranches devant. */
const baconBlock = () => {
  const fat = tones("#fdf0e2", "#a8614f", "#ffffff"), rind = tones("#d99a58", "#6d3418", "#ffe6b0");
  const layers = (dy, k = 1) => [["M-10 22C40 10 80 30 200 12", 12, "#c9474a"], ["M-10 43C50 34 90 50 200 34", 8, "#d25a56"], ["M-10 62C30 56 110 70 200 52", 13, "#bf3f44"]].map(([d, w, c]) => line(d, c, n(w * k), ` transform="translate(0 ${dy})"`)).join("");
  const top = "M26 62C64 46 112 38 156 38C168 42 178 50 184 60C132 62 86 70 44 84C36 78 30 70 26 62Z", front = "M44 84C86 70 132 62 184 60C186 84 186 106 182 126C132 130 88 138 46 150C42 128 42 106 44 84Z", side = "M26 62C30 70 36 78 44 84C42 106 42 128 46 150C36 142 30 134 26 126C22 104 22 82 26 62Z";
  const slice = (x, y, a) => place(x, y, a, 1, solid("M-66-14C-40-22-14-6 14-14C34-20 52-18 66-10C68 0 66 10 62 16C42 10 24 8 6 14C-18 22-42 10-64 16C-68 6-68-6-66-14Z", fat, line("M-70-2C-40-10-14 6 14-2C36-8 52-6 70 2", "#c9474a", 7) + line("M-70 8C-40 2-16 14 8 8C30 0 48 4 68 12", "#d8686a", 3.4) + line("M-66-14C-40-22-14-6 14-14C34-20 52-18 66-10", rind.base, 5), 1.7));
  return solid(side, { ...fat, base: "#f1d8c4" }, place(26, 62, 52, 0.55, layers(-2)) + fill("M20 60L46 86V152H20Z", fat.dark, ' opacity=".35"')) + solid(front, fat, `<g transform="translate(0 74) rotate(-7 100 40)">${layers(6)}</g>` + fill("M40 140C90 128 140 122 190 118V160H40Z", "#7a2434", ' opacity=".12"') + line("M56 92C96 80 130 74 172 72", "#ffffff", 3))
    + solid(top, rind, fill("M52 60C84 50 118 44 150 44C120 50 84 58 60 68Z", rind.light) + line("M56 76C96 60 136 52 176 54M44 66C80 54 120 46 158 44", rind.dark, 1.8)) + slice(92, 158, -5) + slice(124, 178, 3);
};

/** Rillettes : terrine de grès débordant de fibres confites, tartine appuyée devant. */
const rillettes = () => {
  const pot = tones("#8e5a3c", "#33160f", "#ffd9a0"), meat = tones("#d19a72", "#6b3322", "#ffe9c8"), random = rng(9), mound = "M34 74C38 54 62 44 90 42C122 40 150 54 154 74C150 88 40 90 34 74Z";
  const strands = (count, cx, cy, rx, ry) => Array.from({ length: count }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + 0.5) / count), x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, w = random() * 3.1, l = 7 + random() * 8; return line(spline([[x - cos(w) * l, y - sin(w) * l * 0.6], [x + (random() - 0.5) * 6, y + (random() - 0.5) * 6], [x + cos(w) * l, y + sin(w) * l * 0.6]]), [meat.dark, meat.light, "#b8784f", "#f0c49a"][i % 4], 2.2 + random() * 1.6); }).join("");
  const crumb = tones("#f3d9a4", "#8a5526", "#fff6d8"), toast = "M78 142C82 122 112 114 142 118C168 120 186 132 184 148C182 166 158 178 130 178C100 178 76 164 78 142Z";
  return solid("M28 74C28 70 34 68 40 68H148C154 68 160 70 160 74C162 106 156 140 146 156C140 164 48 164 42 156C32 140 26 106 28 74Z", pot, fill("M120 60C136 100 124 144 80 170H170V60Z", pot.shade) + fill("M146 60C152 104 142 146 112 170H170V60Z", pot.dark) + line("M42 92C42 112 46 130 52 144", pot.light, 6) + line("M28 104C70 112 118 112 160 104", pot.dark, 3))
    + oval(94, 74, 62, 14, pot.line) + solid(mound, meat, fill("M120 36C140 60 110 84 40 88H170V36Z", meat.shade) + strands(46, 94, 66, 56, 20), 1.6) + line("M33 76C44 92 144 92 155 76", pot.base, 6) + line("M35 74C46 88 96 90 118 87", pot.light, 2)
    + solid(toast, { ...crumb, base: "#b9773a" }) + place(0, -5, 0, 1, solid(toast, crumb, [[96, 160], [112, 170], [160, 166], [174, 152], [140, 172], [88, 148]].map(([a, b]) => oval(a, b, 3, 1.8, crumb.dark)).join("") + line(toast, "#c98a48", 5)) + solid("M94 142C98 128 120 122 142 126C162 128 172 138 166 148C160 160 134 164 116 160C100 158 92 152 94 142Z", meat, strands(26, 131, 143, 34, 14), 1.4));
};

/** Rôti de porc ficelé : cylindre bardé, tranche rosée devant, ficelle qui creuse la chair. */
const porkRoast = () => {
  const t = tones("#eda79a", "#8a2f3e", "#ffe9dc"), fat = tones("#fbe9d8", "#a8614f", "#ffffff"), body = "M48 80C84 48 126 32 152 38C176 44 188 68 184 94C180 114 150 136 104 164C88 172 66 168 48 154C28 138 28 102 48 80Z", face = "M28 116C28 92 42 76 62 78C86 80 104 102 104 128C104 152 92 170 74 168C48 166 28 142 28 116Z";
  const string = (dx, dy) => { const d = `M${84 + dx} ${50 + dy}C${108 + dx} ${66 + dy} ${124 + dx} ${96 + dy} ${118 + dx} ${156 + dy}`; return line(d, t.line, 8) + line(d, "#f6ecd2", 4) + line(d, "#cdb88c", 1.4, ' stroke-dasharray="1 5"'); };
  return solid(body, fat, fill("M196 70C176 104 130 128 88 178H200Z", "#eec9b6") + fill("M196 92C172 124 136 142 100 176H200Z", "#dfa995") + fill("M66 72C96 50 128 40 150 44C124 52 94 68 74 86Z", "#ffffff") + line("M96 66C116 56 134 50 156 50M116 92C140 78 160 70 182 70M118 126C142 112 160 100 180 92", t.light, 3) + string(4, 0) + string(32, -14) + string(60, -26))
    + solid(face, fat, place(66, 123, 0, 0.88, place(-66, -123, 0, 1, fill(face, t.base) + clip(face, fill("M100 84C104 130 80 160 30 160V180H120V84Z", t.shade) + fill("M42 104C46 88 60 84 72 92C58 94 50 104 50 118C46 120 40 114 42 104Z", t.light)
      + line("M38 124C54 116 66 126 80 118C88 114 94 116 102 120M66 124C62 138 68 150 64 166", "#fbe3d6", 3.4) + line("M52 136C56 142 54 150 58 156M76 134C84 138 88 146 86 154M74 100C82 104 86 110 88 114", t.dark, 1.9)))) )
    + line("M60 74C66 82 70 82 78 78M84 90L92 82M66 78C62 70 56 68 52 72M68 78C72 68 80 66 84 70", "#f6ecd2", 3);
};

/** Dos de poisson blanc : lamelles en chevrons nacrés, bord de peau argenté. */
const codLoin = (x, y, angle, scale) => {
  const t = tones("#f6e3da", "#8f6a74", "#ffffff"), d = "M-78-14C-60-26-30-32 4-32C36-32 64-26 78-14C80 0 78 14 74 24C40 32-38 34-74 26C-80 14-82-2-78-14Z";
  const flakes = [-62, -48, -34, -20, -6, 8, 22, 36, 50, 64].map((f, i) => line(`M${f - 8}-34C${f + 8}-22 ${f + 12}-10 ${f + 6} 0C${f + 10} 8 ${f + 4} 20 ${f - 8} 32`, i % 3 === 1 ? "#e4b9b0" : "#e8cdc6", 2.6) + line(`M${f - 4}-34C${f + 11}-22 ${f + 15}-10 ${f + 9} 0`, "#ffffff", 2.2)).join("");
  return place(x, y, angle, scale, fill(d, "#93a0a4", ' stroke="#66727a" stroke-width="4" transform="translate(0 7)"') + solid(d, t, flakes + fill("M-84 12C-40 24 40 22 84 8V44H-84Z", t.dark, ' opacity=".35"') + line("M-80 0C-40-5 40-5 80 0", "#dfa69e", 3) + fill("M-58-20C-34-28 0-30 26-28C4-24-30-20-50-12C-60-10-66-16-58-20Z", "#ffffff", ' opacity=".8"')));
};
const cod = () => codLoin(100, 70, -13, 0.98) + codLoin(100, 128, -4, 1.06);

/** Queue de lotte : fuseau charnu sans arête latérale, membrane rosée, nageoire noire. */
const monkfishTail = (x, y, angle, scale) => {
  const t = tones("#f7e6de", "#8c5a66", "#ffffff"), d = "M-76-20C-60-40-24-42 8-30C40-20 66-8 88-4V8C66 12 40 24 8 32C-24 42-62 38-76 18C-82 6-82-8-76-20Z";
  return place(x, y, angle, scale, solid("M78-4C92-12 102-24 112-28C108-14 108 14 112 30C102 24 92 14 78 8Z", tones("#5b4f55", "#1d1520", "#d8c6c6"), line("M82 2L108-18M82 2L110 2M82 2L108 20", "#8d7f84", 2)) + solid(d, t, fill("M-90 14C-40 34 40 18 100-2V50H-90Z", t.shade) + fill("M-60-20C-40-34-10-32 14-22C-8-22-36-18-50-6C-60-2-68-12-60-20Z", "#ffffff")
    + line("M-72 0C-30-6 30 0 88 2", "#e3a9a4", 3.6) + line("M-56 2C-50 14-48 24-50 34M-28 0C-20 12-18 24-20 36M2 0C10 10 12 20 10 30M32 1C38 8 40 14 38 20M-44-4C-36-14-34-24-36-34M-14-3C-6-12-4-22-6-32M18-1C24-8 26-14 24-22M46 0C50-5 52-9 50-14", "#e2bdb6", 2.2) + oval(-76, 0, 6, 9, "#fdf6ec") + oval(-76, 0, 3, 4.5, "#d98f8c")));
};
const monkfish = () => monkfishTail(92, 72, -14, 0.92) + monkfishTail(90, 128, 6, 1);

/** Merlan : corps élancé et argenté, trois nageoires dorsales, dos vert-de-gris. */
const whiting = () => {
  const t = tones("#dfe4e2", "#3f5560", "#ffffff"), fin = tones("#a9b4ab", "#3d5058", "#f6f8e8"), d = "M-92 4C-84-10-64-20-36-22C2-24 44-14 80-4C84-2 84 4 80 6C44 16 6 26-34 24C-62 22-82 16-92 4Z";
  const ray = (shape, rays) => solid(shape, fin, line(rays, fin.dark, 1.5), 1.4);
  return place(98, 100, -22, 1.02, ray("M76-2C88-12 98-22 104-24C98-8 98 10 104 26C96 22 86 12 76 4Z", "M80 0L100-16M80 1H98M80 2L100 18") + ray("M-38-20C-32-36-20-40-14-38C-12-30-10-24-8-20Z", "M-30-22L-20-36M-22-22L-15-34") + ray("M-2-20C4-32 16-34 24-30C28-24 30-18 32-14Z", "M6-20L14-31M14-18L22-28") + ray("M38-14C42-22 52-24 58-20C62-14 64-10 66-8Z", "M46-14L52-21M54-12L58-18")
    + ray("M-26 22C-18 36 4 36 16 28C22 22 26 20 28 16Z", "M-12 24L-6 33M0 22L6 31M10 20L16 27") + ray("M34 14C40 24 52 22 58 16C60 12 62 10 62 8Z", "M42 13L48 20M50 11L55 16")
    + solid(d, t, fill("M-96 0C-70-8 20-12 90-2V-40H-96Z", "#a7b7ac") + fill("M-96-6C-60-18 0-20 60-10L90-40H-96Z", "#7f958c") + fill("M-90 12C-40 22 30 14 86 2V40H-90Z", "#f8f9f4") + line("M-56-7C-20-15 20-9 82 1", "#6d827c", 2) + line("M-50 12C-20 14 20 12 56 6", "#c6d0cc", 2.2) + Array.from({ length: 24 }, (_, i) => { const u = -44 + (i % 12) * 9.5; return line(`M${n(u)} ${n((i < 12 ? -4 : 4) + (u + 44) * 0.02)}q3 2.5 0 5`, "#b7c3bf", 1.4); }).join("")
      + fill("M-54-24C-46-8-46 12-56 26H-100V-24Z", "#c9d1c6", ' opacity=".8"') + line("M-56-18C-48-6-48 10-57 21", "#7b8c88", 2.6) + line("M-91 6C-85 9-80 9-75 7", "#4f6066", 2.2))
    + oval(-73, -4, 6.4, 6.2, "#f3e7b8") + oval(-73, -4, 3.6, 3.6, "#1c1a24") + oval(-74.2, -5.3, 1.2, 1.1, "#ffffff") + ray("M-44 6C-34 4-24 8-20 14C-28 18-38 16-44 10Z", "M-40 8L-25 13") + fill("M-49 2C-46 0-43 2-44 6C-46 8-50 6-49 2Z", "#4d5a5c"));
};

export const refinedButcher = {
  "Escalope de veau": () => canvas(vealCutlets()),
  "Escalope de dinde": () => canvas(turkeyCutlets()),
  "Lard": () => canvas(baconBlock()),
  "Rillettes": () => canvas(rillettes()),
  "Rôti de porc": () => canvas(porkRoast()),
  "Cabillaud": () => canvas(cod()),
  "Lotte": () => canvas(monkfish()),
  "Merlan": () => canvas(whiting()),
};
