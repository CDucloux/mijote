/** Dessins soignés, boulangerie : pains, pâtes à étaler, chips. */
import { blob, canvas, chips, fill, heap, line, loop, mix, n, oval, place, rng, solid, tones } from "./craft.mjs";

const CRUMB = tones("#f5dfb0", "#8a5526", "#fffbe6"), CRUST = tones("#c98544", "#5c2a14", "#ffe2a0"), DOUGH = tones("#f4deb2", "#9a6a34", "#fffbea");

/** Pita : disque gonflé, bord plus clair, taches de four. */
const pitaDisc = (x, y, angle, scale, seed) => {
  const random = rng(seed), t = tones("#f0cd96", "#8a4f24", "#fff6d8"), d = "M-68-4C-66-24-34-32 2-32C40-32 68-22 69-2C70 16 38 28 0 28C-40 28-70 16-68-4Z";
  const spots = Array.from({ length: 15 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 15), a = i * 2.4 + seed; return blob(r * 56 * Math.cos(a), -3 + r * 22 * Math.sin(a), 2.5 + random() * 6, 1.6 + random() * 2.8, random, 0.6, 6); });
  return place(x, y, angle, scale, solid("M-68-2C-68 14-66 22-56 28C-30 42 34 42 58 26C68 20 70 8 69-2Z", { ...t, base: mix(t.base, "#fff8e2", 0.5) }, line("M-62 18C-30 34 34 34 64 14", t.dark, 1.6)) + solid(d, t, fill("M-76 6C-30 22 40 18 76-8V36H-76Z", t.shade) + fill("M-54-10C-38-24-8-28 20-26C-8-20-30-14-44-4C-54 2-62-2-54-10Z", t.light) + fill(spots.join(""), "#c98a4a", ' opacity=".75"') + fill(spots.filter((_, i) => i % 3 === 0).join(""), "#93551f", ' opacity=".55"')));
};
const pita = () => pitaDisc(92, 142, 3, 1.04, 3) + pitaDisc(98, 112, -4, 1.02, 5) + pitaDisc(118, 68, 24, 0.98, 8);

const flour = (seed, count = 26) => { const random = rng(seed); return fill(Array.from({ length: count }, () => { const x = 14 + random() * 172, y = 150 + random() * 34, r = 0.8 + random() * 1.5; return `M${n(x)} ${n(y)}h${n(r)}v${n(r)}h${n(-r)}Z`; }).join(""), "#fffdf4"); };
const pin = (x, y, angle, scale) => {
  const t = tones("#c98d52", "#5a2a14", "#ffe6b4");
  const handle = s => `<g transform="scale(${s} 1)">${solid("M56-6C66-9 86-10 92-5C96-2 96 3 92 6C86 11 66 10 56 7Z", t, fill("M54 2H98V14H54Z", t.dark) + line("M64-5H86", t.light, 2.4))}</g>`;
  return place(x, y, angle, scale, handle(1) + handle(-1) + solid("M-58-17C-50-20 50-20 58-17C62-8 62 9 58 18C50 21-50 21-58 18C-62 9-62-8-58-17Z", t, fill("M-66 4C-20 9 20 9 66 4V26H-66Z", t.shade) + fill("M-66 12C-20 16 20 16 66 12V26H-66Z", t.dark) + line("M-50-11H46", t.shine, 4.4, ' opacity=".8"') + line("M-46 0C-20-3 10 3 44-1", t.dark, 1.4)));
};
/** Pâte brisée : abaisse irrégulière au bord craquelé, rouleau posé dessus. */
const shortcrust = () => {
  const random = rng(4), edge = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, k = 0.95 + random() * 0.09; return [96 + 82 * k * Math.cos(a), 118 + 56 * k * Math.sin(a)]; });
  const d = loop(edge);
  return fill(d, DOUGH.dark, ` stroke="${DOUGH.line}" stroke-width="4.4" transform="translate(0 8)"`) + solid(d, DOUGH, fill("M6 130C60 176 140 160 190 104V190H6Z", DOUGH.shade) + fill("M36 104C48 82 82 70 116 72C90 80 66 90 52 108C44 118 30 116 36 104Z", DOUGH.light) + chips(random, 34, [22, 70, 172, 168], 1.7, "#d3ab6c") + line("M160 96L150 102M30 140L42 136M92 172L94 162M140 164L134 154", DOUGH.dark, 2)) + pin(112, 82, -24, 1.02) + flour(2);
};
/** Pâte sablée : fond de tarte cannelé, vu de trois quarts. */
const tartShell = () => {
  const t = tones("#ecc079", "#874a1a", "#fff2c4"), random = rng(6), flute = (rx, ry, cy, k) => loop(Array.from({ length: 52 }, (_, i) => { const a = i / 52 * Math.PI * 2, w = i % 2 ? k : 1; return [100 + rx * w * Math.cos(a), cy + ry * w * Math.sin(a)]; }));
  const walls = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.04 + i * 0.077); return `M${n(100 + 84 * Math.cos(a))} ${n(96 + 54 * Math.sin(a))}L${n(100 + 68 * Math.cos(a))} ${n(124 + 50 * Math.sin(a))}`; }).join("");
  return solid("M16 96C18 116 28 134 32 142C52 186 148 186 168 142C172 134 182 116 184 96Z", { ...t, base: t.shade }, line(walls, t.dark, 4) + line(walls, t.light, 2, ' transform="translate(-3.6 0)"') + fill("M130 96H200V190H100Z", t.line, ' opacity=".25"')) + solid(flute(87, 57, 94, 0.95), t, line("M26 78C42 50 78 38 110 40", t.shine, 4))
    + solid("M30 96C32 66 62 52 100 52S168 66 170 96C168 124 138 138 100 138S32 124 30 96Z", { ...t, base: t.shade }, fill("M30 90C40 62 70 52 100 52S160 62 170 90V48H30Z", t.dark) + oval(100, 106, 62, 29, t.base) + oval(94, 100, 44, 16, t.light, ' opacity=".5"') + chips(random, 24, [46, 82, 154, 130], 1.8, t.dark), 1.5);
};
/** Feuilletage : pavé cru aux couches visibles, un coin levé et doré. */
const puffPastry = () => {
  const t = tones("#f8e6b8", "#8a5a28", "#fffbea"), layers = Array.from({ length: 7 }, (_, i) => `M18 ${n(112 + i * 7)}C60 ${n(118 + i * 7.4)} 90 ${n(122 + i * 7.6)} 128 ${n(130 + i * 7.6)}L186 ${n(98 + i * 7)}`);
  const c = tones("#e29f45", "#7a3512", "#fff0b0"), arcs = [-46, -30, -14, 2, 18, 34, 48];
  return solid("M18 104C60 110 90 114 128 122L186 90V142L128 182C90 172 56 164 20 156Z", t, fill("M128 120L190 86V150L128 186Z", t.shade) + line(layers.join(""), t.dark, 2.6) + line(layers.join(""), "#fffdf2", 1.8, ' transform="translate(0 -2.6)"')) + solid("M18 104L78 78L186 90L128 122C90 114 60 110 18 104Z", { ...t, base: t.light }, chips(rng(3), 14, [40, 82, 164, 116], 2, t.shade))
    + place(108, 72, -6, 1.02, solid("M-62 22C-58-14-28-36 4-36C38-36 62-14 62 20C40 32-40 34-62 22Z", c, fill("M10-40C36-16 30 18-10 36H70V-40Z", c.shade) + arcs.map(a => line(`M${a} 30C${n(a * 0.9)} 6 ${n(a * 0.6)}-16 ${n(a * 0.3)}-34`, c.dark, 3.2) + line(`M${a - 5} 28C${n(a * 0.9 - 5)} 6 ${n(a * 0.6 - 4)}-14 ${n(a * 0.3 - 2)}-32`, c.light, 2.2)).join("") + line("M-60 20C-40 28 40 28 60 18", "#fff0c0", 3)));
};
/** Pâte phyllo : pile de feuilles translucides, la première ondule et se soulève. */
const phyllo = () => {
  const t = tones("#f9edcf", "#a1763e", "#ffffff"), sheet = (dy, k) => solid(`M14 ${132 + dy}L${76 + k} ${96 + dy}L188 ${116 + dy}L${126 - k} ${160 + dy}Z`, { ...t, base: k % 2 ? t.base : t.light, line: "#c7a56c" }, "", 1);
  const top = "M14 120C34 116 42 104 60 98C66 78 52 60 70 46C84 38 98 52 112 50C132 48 140 60 156 62C160 78 172 84 190 100C172 110 166 118 150 126C140 134 136 142 126 148C104 142 92 144 74 136C54 134 36 130 14 120Z";
  return Array.from({ length: 8 }, (_, i) => sheet(26 - i * 4, i % 3)).join("") + solid(top, { ...t, line: "#b48d52" }, fill("M60 98C80 92 96 100 116 96C140 94 160 98 190 100V160H14V120Z", t.shade, ' opacity=".55"') + fill("M70 46C64 62 78 78 74 96C88 92 100 98 112 95C104 80 110 64 104 50Z", "#fffdf4") + fill("M128 52C124 68 132 82 128 95C140 93 150 96 160 96C152 84 154 72 150 60Z", "#fffdf4")
    + line("M70 46C64 62 78 78 74 96M104 50C110 64 104 80 112 95M128 52C124 68 132 82 128 95M150 60C154 72 152 84 162 96", "#d3b076", 2) + line("M34 118C60 112 80 122 104 116C130 112 140 118 164 106M58 128C80 124 96 134 122 132", "#dcbf8a", 1.8), 1.6);
};
/** Feuille de brick : crêpe dentelle, la feuille du dessus repliée. */
const brick = () => {
  const t = tones("#f3d9a0", "#8f5a26", "#fffbe4"), random = rng(15), disc = (x, y, r) => blob(x, y, r, r * 0.74, random, 0.05, 14), lace = box => chips(random, 34, box, 2.8, "#d9a862", ' opacity=".8"') + chips(random, 26, box, 1.8, "#fffaf0");
  const back = disc(112, 88, 76), mid = disc(96, 108, 78), fold = "M20 118C24 84 62 58 104 56C132 54 158 66 170 84C140 92 116 108 100 130C92 144 88 156 88 168C48 164 18 146 20 118Z";
  return solid(back, { ...t, base: t.shade }, lace([40, 34, 188, 142])) + solid(mid, t, lace([20, 52, 172, 164]) + fill("M100 130C116 108 140 92 170 84L186 90V180H88Z", t.dark, ' opacity=".35"')) + solid(fold, { ...t, base: t.light }, lace([22, 58, 160, 160]) + fill("M170 84C140 92 116 108 100 130C92 144 88 156 88 168L70 166C72 140 100 100 160 76Z", t.shade) + line("M34 108C44 84 74 70 104 66", "#ffffff", 4), 2);
};

/** Chips : lamelle voilée, bord roussi, bulles de friture. */
const crisp = ({ x, y, turn, size, i }) => {
  const t = tones(["#f6c550", "#f2b83e", "#f9d06a"][i % 3], "#9a4f12", "#fff3b4"), random = rng(i + 20), a = turn % 70 - 35, d = loop([[-36, -4], [-28, -20], [-8, -25], [14, -22], [33, -12], [36, 4], [24, 18], [4, 23], [-18, 20], [-32, 10]].map(([p, q]) => [p + (random() - 0.5) * 6, q + (random() - 0.5) * 6]));
  return place(x, y, a, n(size * 1.02), solid(d, t, fill("M-44 6C-18-14 14 22 44-10V34H-44Z", t.shade) + fill("M-28-2C-18-16 8-18 26-8C18 4 4 12-14 12C-24 10-30 6-28-2Z", t.dark, ' opacity=".45"') + fill("M-24 1C-12-10 8-13 23-6C14 3 2 9-13 9C-21 8-25 5-24 1Z", t.base) + line("M-30-10C-14-22 12-22 30-9", "#fff3b4", 3) + line(d, "#c9791f", 3.4, ' opacity=".6"') + [[-10, 10], [8, 4], [22, -2], [-22, 2], [2, -12], [14, 13]].map(([p, q]) => oval(p, q, 2.2, 1.5, t.dark) + oval(p - 0.5, q - 0.6, 1.1, 0.7, "#fff3b4")).join("")));
};
const crisps = () => heap(11, 66, 50, 9, crisp);

/** Pain de mie : tranches moelleuses à croûte fine, posées l'une devant l'autre. */
const sandwichBread = () => {
  const d = "M-48-34C-62-40-64-66-42-72C-20-80 22-80 44-72C64-66 62-40 50-34C48-8 50 30 52 58C40 66-42 66-52 58C-50 30-46-8-48-34Z";
  const slice = (x, y, a, seed) => { const random = rng(seed); return place(x, y, a, 1, fill(d, CRUST.dark, ` stroke="${CRUST.line}" stroke-width="4.4" transform="translate(9 3)"`) + solid(d, CRUST) + place(0, -1, 0, 0.9, solid(d, CRUMB, chips(random, 34, [-50, -70, 50, 60], 2, "#dcb87c") + chips(random, 18, [-50, -70, 50, 60], 1.4, "#fffdf0") + fill("M30-80C44-20 30 40-20 70H70V-80Z", CRUMB.shade, ' opacity=".6"'), 0.8))); };
  return slice(122, 96, 9, 3) + slice(84, 112, -6, 5);
};
/** Croûtons : cubes de pain dorés, mie alvéolée, arêtes grillées. */
const crouton = ({ x, y, turn, size, i }) => {
  const random = rng(i + 3), c = tones("#dc9a4a", "#6b3413", "#ffe7ae"), face = (d, base, box) => solid(d, { ...c, base }, chips(random, 7, box, 2.2, mix(base, "#6b3413", 0.3)) + chips(random, 4, box, 1.6, "#fff0c4"), 1.3);
  return place(x, y, turn % 50 - 25, n(size * 1.02), face("M-24-8L0 3V32L-24 20Z", "#d08a3c", [-24, -6, 0, 28]) + face("M0 3L24-9V18L0 32Z", "#b06c2a", [0, -6, 24, 28]) + face("M-24-8L-1-21L24-9L0 3Z", "#f0c57e", [-18, -18, 18, 0]));
};
const croutons = () => heap(11, 68, 56, 4, crouton);

export const refinedDough = {
  "Pain pita": () => canvas(pita()), "Pâte brisée": () => canvas(shortcrust()), "Pâte sablée": () => canvas(tartShell()), "Pâte feuilletée": () => canvas(puffPastry()),
  "Pâte phyllo": () => canvas(phyllo()), "Feuille de brick": () => canvas(brick()), "Chips": () => canvas(crisps()), "Pain de mie": () => canvas(sandwichBread()), "Crouton de pain": () => canvas(croutons()),
};
