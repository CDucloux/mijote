/**
 * Génère `public/ingredients/*.svg` et la liste des dessins disponibles.
 * Usage : `node scripts/ingredient-art/build.mjs`
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { numberClips } from "./kit.mjs";
import { slugOf } from "./slug.mjs";
import { ART } from "./index.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url)), dir = `${root}public/ingredients/`;
/** Cadrages mesurés par measure.mjs ; absent = boîte 64 brute. */
const fitFile = new URL("fit.json", import.meta.url);
const fit = existsSync(fitFile) && !process.argv.includes("--raw") ? JSON.parse(readFileSync(fitFile, "utf8")) : {};
mkdirSync(dir, { recursive: true });
for (const file of readdirSync(dir)) if (file.endsWith(".svg")) rmSync(dir + file);
const slugs = Object.entries(ART).map(([name, draw]) => {
  const slug = slugOf(name);
  writeFileSync(`${dir}${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fit[slug] ?? "0 0 64 64"}">${numberClips(draw()).replace(/(\d\.\d{2})\d+/g, "$1")}</svg>\n`);
  return slug;
}).sort();
writeFileSync(`${root}src/constants/ingredientIllustrations.ts`, `// Généré par scripts/ingredient-art/build.mjs : ne pas modifier à la main.\n/** Dessins disponibles dans \`public/ingredients/\`, par nom d'ingrédient normalisé. */\nexport const INGREDIENT_ILLUSTRATIONS: readonly string[] = [\n${slugs.map(s => `  "${s}",`).join("\n")}\n];\n`);
console.log(`${slugs.length} dessins`);
