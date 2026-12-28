/** Dessins soignés, poissons entiers : un même squelette, des silhouettes et robes propres à l'espèce. */
import { canvas, chips, fill, line, mix, n, oval, place, rng, solid, tones } from "./craft.mjs";

/**
 * Poisson nageant vers la gauche, longueur 200 autour de l'origine. `h` est la demi-hauteur
 * du corps, `back` le dos, `belly` le ventre, `marks` le motif découpé dans le corps.
 */
const swimmer = ({ h = 26, back, belly = "#f3f4ee", finColor = back, marks = "", dorsal = "long", eye = 6, iris = "#f3e2a0", stripe = "", chin = "", tail = 1, line: lateral = true, over = "" }) => {
  const b = tones(back, "#1f2438", "#eaf6ee"), v = tones(belly, "#5c6a78", "#ffffff"), f = tones(finColor, "#2a2030", "#fff6e0");
  const d = `M-92 3C-82 ${n(-h * 0.5)}-58 ${-h}-24 ${n(-h * 1.04)}C16 ${n(-h * 1.02)} 48 ${n(-h * 0.42)} 78-5C80-3 80 5 78 7C48 ${n(h * 0.55)} 14 ${n(h * 1.06)}-26 ${h}C-58 ${n(h * 0.96)}-80 ${n(h * 0.6)}-92 3Z`;
  const fin = (shape, rays) => solid(shape, f, line(rays, f.dark, 1.5), 1.4), y = -h * 0.92;
  const top = dorsal === "spiny" ? fin(`M-34 ${n(y)}L-32 ${n(y - 16)}L-24 ${n(y - 10)}L-20 ${n(y - 20)}L-12 ${n(y - 11)}L-6 ${n(y - 18)}L0 ${n(y - 8)}L8 ${n(y - 12)}L12 ${n(y + 6)}Z`, `M-30 ${n(y)}V${n(y - 10)}M-19 ${n(y)}V${n(y - 15)}M-6 ${n(y + 1)}V${n(y - 12)}`) + fin(`M20 ${n(-h * 0.74)}C24 ${n(-h * 0.74 - 14)} 36 ${n(-h * 0.74 - 12)} 44 ${n(-h * 0.5 - 4)}L48 ${n(-h * 0.4)}Z`, `M28 ${n(-h * 0.74 - 2)}L32 ${n(-h * 0.74 - 10)}M36 ${n(-h * 0.7)}L41 ${n(-h * 0.6 - 7)}`)
    : dorsal === "short" ? fin(`M-14 ${n(y - 1)}C-8 ${n(y - 18)} 6 ${n(y - 18)} 14 ${n(y - 10)}C14 ${n(y - 2)} 18 ${n(y + 4)} 24 ${n(y + 10)}Z`, `M-6 ${n(y)}L2 ${n(y - 12)}M4 ${n(y + 2)}L10 ${n(y - 9)}`)
      : fin(`M-42 ${n(y + 2)}C-36 ${n(y - 18)}-14 ${n(y - 20)} 6 ${n(y - 12)}C22 ${n(y - 6)} 34 ${n(y + 2)} 48 ${n(-h * 0.34)}Z`, `M-34 ${n(y)}L-28 ${n(y - 12)}M-20 ${n(y)}L-14 ${n(y - 15)}M-6 ${n(y)}L0 ${n(y - 12)}M10 ${n(y + 4)}L15 ${n(y - 6)}M24 ${n(-h * 0.6)}L28 ${n(y - 1)}`);
  const scales = Array.from({ length: 30 }, (_, i) => { const x = -42 + (i % 10) * 10.5 + (i % 20 > 9 ? 5 : 0), k = 1 - (x + 42) / 190; return `M${n(x)} ${n((-6 + Math.floor(i / 10) * 8) * k * h / 24)}q3.4 2.4 0 5`; }).join("");
  return solid(`M72-5C86 ${n(-13 * tail)} 98 ${n(-26 * tail)} 108 ${n(-31 * tail)}C101 ${n(-12 * tail)} 101 ${n(12 * tail)} 108 ${n(32 * tail)}C96 ${n(27 * tail)} 85 ${n(15 * tail)} 72 7Z`, f, line(`M76-2L103 ${n(-24 * tail)}M78 0L100 ${n(-9 * tail)}M78 2L100 ${n(10 * tail)}M76 4L103 ${n(25 * tail)}`, f.dark, 1.6), 1.5) + top
    + fin(`M-30 ${n(h * 0.9)}C-26 ${n(h + 14)}-14 ${n(h + 16)}-6 ${n(h + 12)}C-8 ${n(h + 4)}-8 ${n(h * 0.95)}-6 ${n(h * 0.86)}Z`, `M-22 ${h}L-16 ${n(h + 10)}`) + fin(`M24 ${n(h * 0.7)}C28 ${n(h * 0.7 + 14)} 40 ${n(h * 0.7 + 12)} 46 ${n(h * 0.5 + 7)}L50 ${n(h * 0.42)}Z`, `M32 ${n(h * 0.7)}L36 ${n(h * 0.7 + 9)}`)
    + solid(d, v, fill(`M-100-2C-60 ${n(-h * 0.1)} 20 ${n(-h * 0.1)} 90 0V-70H-100Z`, b.light) + fill(`M-100 ${n(-h * 0.14)}C-60 ${n(-h * 0.4)} 20 ${n(-h * 0.4)} 90-3V-70H-100Z`, b.base) + fill(`M-100 ${n(-h * 0.5)}C-50 ${n(-h * 0.82)} 20 ${n(-h * 0.74)} 90-6V-70H-100Z`, b.dark) + stripe + marks + fill(`M-96 ${n(h * 0.42)}C-40 ${n(h * 0.9)} 30 ${n(h * 0.66)} 90 6V60H-96Z`, v.dark, ' opacity=".55"')
      + line(scales, b.dark, 1.3, ' opacity=".5"') + (lateral ? line(`M-52 ${n(-h * 0.28)}C-16 ${n(-h * 0.36)} 26 ${n(-h * 0.14)} 78 1`, b.dark, 1.8) : "") + line(`M-60 ${n(-h * 0.72)}C-30 ${n(-h * 0.92)} 0 ${n(-h * 0.88)} 26 ${n(-h * 0.66)}`, "#ffffff", 2.6, ' opacity=".5"')
      + fill(`M-52 ${-h - 4}C-42 ${n(-h * 0.4)}-42 ${n(h * 0.5)}-54 ${h + 4}H-100V${-h - 4}Z`, mix(back, belly, 0.6), ' opacity=".5"') + line(`M-53 ${n(-h * 0.82)}C-43 ${n(-h * 0.3)}-43 ${n(h * 0.4)}-55 ${n(h * 0.86)}`, b.line, 2.4) + line("M-91 5C-85 9-79 9-73 6", b.line, 2.4))
    + chin + oval(-73, -4, eye + 1, eye + 0.8, b.line) + oval(-73, -4, eye, eye - 0.2, iris) + oval(-73, -4, eye * 0.56, eye * 0.56, "#16151f") + oval(-74.4, -5.6, eye * 0.2, eye * 0.18, "#ffffff")
    + fin(`M-42 ${n(h * 0.12)}C-32 ${n(h * 0.02)}-18 ${n(h * 0.2)}-14 ${n(h * 0.46)}C-22 ${n(h * 0.66)}-34 ${n(h * 0.56)}-42 ${n(h * 0.34)}Z`, `M-38 ${n(h * 0.22)}L-20 ${n(h * 0.4)}`) + over;
};
const single = options => canvas(place(99, 101, -20, 0.98, swimmer(options)));
const trio = options => canvas([[104, 48, -10, 0.8], [90, 100, -6, 0.84], [106, 152, -12, 0.8]].map(([x, y, a, k]) => place(x, y, a, k, swimmer(options))).join(""));

const tiger = () => line([-46, -34, -22, -10, 2, 14, 26, 38, 50].map((x, i) => `M${x}-34C${x + 7}-24 ${x - 5}-17 ${x + 3}-${i % 2 ? 5 : 8}`).join(""), "#16303f", 4.4);
const speckles = (count, box, size, color, seed = 3) => chips(rng(seed), count, box, size, color);

/** Sole : poisson plat ovale, ceinture de nageoires, deux yeux du même côté. */
const sole = () => {
  const t = tones("#a88a62", "#38241c", "#f8e6b8"), f = tones("#c2a57a", "#4a3022", "#fff0cc"), d = "M-84 6C-80-22-40-40 2-37C40-34 66-18 80-5C82 0 82 5 80 9C64 24 38 38-2 39C-44 40-82 30-84 6Z";
  const rays = Array.from({ length: 24 }, (_, i) => { const x = -66 + i * 6, y = 37 * Math.sqrt(Math.max(0, 1 - (x / 86) ** 2)); return `M${x} ${n(-y)}L${x + 5} ${n(-y - 12)}M${x} ${n(y)}L${x + 5} ${n(y + 12)}`; }).join("");
  return canvas(place(98, 100, -18, 1, solid("M74-6C86-12 98-18 106-19C102-6 102 8 106 21C96 20 84 14 74 8Z", f, line("M80-3L102-13M80 1H102M80 5L102 15", f.dark, 1.6), 1.5) + solid("M-84 4C-86-30-40-54 4-51C46-48 72-26 82-6V10C68 32 40 52-2 53C-46 54-84 38-84 4Z", f, line(rays, f.dark, 1.5), 1.6)
    + solid(d, t, fill("M-90 14C-30 32 40 24 90 0V50H-90Z", t.shade) + speckles(46, [-60, -34, 74, 34], 3.6, t.dark) + speckles(24, [-60, -34, 74, 34], 2.6, t.light, 8) + line("M-56 0C-20-5 30-3 80 2", t.line, 2) + line("M-54-30C-46-14-46 14-56 32", t.line, 2.2)) + [[-70, -8], [-62, 8]].map(([x, y]) => oval(x, y, 6, 5.6, t.line) + oval(x, y, 4.6, 4.3, "#f0dda0") + oval(x, y, 2.5, 2.5, "#16151f") + oval(x - 1, y - 1.2, 0.9, 0.8, "#fff")).join("") + line("M-83 10C-80 15-76 17-72 16", t.line, 2.4)));
};

export const refinedFish = {
  "Bar": () => single({ h: 27, back: "#6f8794", dorsal: "spiny" }),
  "Dorade": () => single({ h: 38, back: "#8fa0a6", iris: "#f6d667", over: fill("M-74-20C-66-28-56-26-52-20C-58-12-68-10-74-20Z", "#eebc3c"), stripe: line("M-44-22H70M-44-12H76M-44 0H80M-44 10H70", "#b9a878", 1.8, ' opacity=".6"') }),
  "Hareng": () => single({ h: 22, back: "#3f6a94", dorsal: "short", lateral: false, iris: "#e8ecf0" }),
  "Lieu noir": () => single({ h: 25, back: "#4d5d56", belly: "#e3e6dc" }),
  "Maquereau": () => single({ h: 22, back: "#2f8a93", dorsal: "short", marks: tiger(), line: false, tail: 0.9 }),
  "Rouget": () => single({ h: 26, back: "#e05a48", belly: "#fbd9c6", finColor: "#ee8a5e", dorsal: "spiny", stripe: line("M-46 2C-10-4 30-2 78 2", "#f3b43c", 4), chin: line("M-80 9C-82 20-76 28-80 38M-75 10C-74 22-68 28-70 38", "#c9463a", 3) }),
  "Truite": () => single({ h: 26, back: "#8a9a4e", belly: "#f8eed2", finColor: "#c99a58", dorsal: "short", stripe: line("M-50 1C-10-6 30-4 80 1", "#e88a8c", 11, ' opacity=".8"'), marks: speckles(40, [-60, -26, 74, 4], 2.4, "#2c3324") }),
  "Sardine": () => trio({ h: 20, back: "#3f74a4", dorsal: "short", marks: line([-40, -26, -12, 2, 16, 30].map(x => `M${x}-4h.1`).join(""), "#1c3450", 5) }),
  "Anchois": () => trio({ h: 14, back: "#33597a", dorsal: "short", line: false, eye: 5, stripe: line("M-50-1C0-5 40-3 80 1", "#dfe9ee", 5), tail: 0.8 }),
  "Sole": sole,
};
