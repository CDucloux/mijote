/**
 * Cadre chaque dessin pour qu'il remplisse sa pastille ronde sans être coupé, et
 * écrit `fit.json`. À relancer après un changement de dessin :
 *   npm i --no-save @resvg/resvg-js && node scripts/ingredient-art/measure.mjs && node scripts/ingredient-art/build.mjs
 */
import { writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { numberClips } from "./kit.mjs";
import { slugOf } from "./slug.mjs";
import { ART } from "./index.mjs";

const PAD = 24, SCALE = 2, SIDE = 64 + 2 * PAD, fit = {};
for (const [name, draw] of Object.entries(ART)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${SIDE} ${SIDE}" width="${SIDE * SCALE}" height="${SIDE * SCALE}">${numberClips(draw())}</svg>`;
  const { pixels, width } = new Resvg(svg).render(), pts = [];
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 40) { const k = (i - 3) / 4; pts.push([(k % width) / SCALE - PAD, Math.floor(k / width) / SCALE - PAD]); }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), range = v => v.reduce(([a, b], n) => [Math.min(a, n), Math.max(b, n)], [99, -99]);
  const [x0, x1] = range(xs), [y0, y1] = range(ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const reach = pts.reduce((m, [x, y]) => Math.max(m, Math.hypot(x - cx, y - cy)), 0);
  // La pastille affiche le dessin à 82 % de son diamètre : rayon utile ≈ 0,56 côté.
  const side = Math.max(52, x1 - x0 + 2, y1 - y0 + 2, reach / 0.56);
  fit[slugOf(name)] = [cx - side / 2, cy - side / 2, side, side].map(n => +n.toFixed(1)).join(" ");
}
writeFileSync(new URL("fit.json", import.meta.url), JSON.stringify(fit, null, 1) + "\n");
