/**
 * Planche de contrôle : avant, après, et les deux à la taille des listes de l'app.
 * Usage : `node scripts/ingredient-art/review.mjs <planche.png> [--ref <commit>] <slug…>`
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const [out, ...args] = process.argv.slice(2);
const at = args.indexOf("--ref"), ref = at < 0 ? "HEAD" : args.splice(at, 2)[1];
const before = slug => { try { return execFileSync("git", ["show", `${ref}:public/ingredients/${slug}.svg`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };
const after = slug => readFileSync(new URL(`../../public/ingredients/${slug}.svg`, import.meta.url), "utf8");
const COLUMNS = Math.min(4, args.length), WIDTH = 300, HEIGHT = 660;
let uid = 0;
/** Pastille comme dans l'app : dessin à 82 % du diamètre, coupé au bord. */
const badge = (svg, x, y, r) => {
  const key = `r${uid++}_`, inner = svg.replace(/id="/g, `id="${key}`).replace(/url\(#/g, `url(#${key}`).replace("<svg ", `<svg x="${x - r * 0.82}" y="${y - r * 0.82}" width="${r * 1.64}" height="${r * 1.64}" `);
  return `<clipPath id="${key}c"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="#d9dcc8"/><g clip-path="url(#${key}c)">${inner}</g>`;
};
const cells = args.map((slug, i) => {
  const x = i % COLUMNS * WIDTH + WIDTH / 2, y = Math.floor(i / COLUMNS) * HEIGHT + 150, old = before(slug), now = after(slug);
  return badge(old, x, y, 135) + badge(now, x, y + 280, 135) + badge(old, x - 30, y + 450, 22) + badge(now, x + 30, y + 450, 22);
}).join("");
const w = COLUMNS * WIDTH, h = Math.ceil(args.length / COLUMNS) * HEIGHT;
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#1c1f18"/>${cells}</svg>`).render().asPng());
for (const slug of args) console.log(`${slug} : ${(after(slug).length / 1024).toFixed(1)} Ko`);
