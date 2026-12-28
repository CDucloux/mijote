/**
 * Télécharge les photos de référence des fiches (champ `image` de la base), à regarder
 * avant de dessiner. Usage : `node scripts/ingredient-art/reference.mjs <dossier> <nom…>`
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import { slugOf } from "./slug.mjs";

const [dir, ...names] = process.argv.slice(2);
const { ingredients } = parse(readFileSync(new URL("../../data/ingredients.yaml", import.meta.url), "utf8"));
const bySlug = new Map(ingredients.map(item => [slugOf(item.name), item]));
mkdirSync(dir, { recursive: true });
await Promise.all(names.map(async name => {
  const slug = slugOf(name), item = bySlug.get(slug);
  if (!item?.image) return console.log(`${name} : ${item ? "pas de photo dans la base" : "fiche introuvable"}`);
  const response = await fetch(item.image);
  if (!response.ok) return console.log(`${name} : photo refusée (${response.status})`);
  const type = response.headers.get("content-type") ?? "";
  const file = `${dir}/${slug}.${type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg"}`;
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  console.log(file);
}));
