// Import de recette depuis une session Claude, sans appel d'API facturé.
//
// Claude joue le rôle du modèle ; tout le reste (prompt, lecture de page, mise en
// forme) est le code des Cloud Functions et de l'app, chargé tel quel.
//
//   node scripts/recipe-import.mjs prepare <dossier> --url <lien>
//   node scripts/recipe-import.mjs prepare <dossier> --text <fichier>   (texte, PDF, légende)
//   node scripts/recipe-import.mjs prepare <dossier> --photo            (photo de livre)
//   -> écrit prompt.md, source.txt et meta.json ; Claude écrit ensuite draft.json
//   node scripts/recipe-import.mjs build <dossier…>
//   -> écrit recettes-json/<nom>.json, à importer depuis « Nouvelle »
//      <dossier>/cover.jpg (photo du plat, recadrée) devient la photo de couverture
//      plusieurs dossiers : un fichier unique lot.json en plus
//
// La base de référence est lue dans data/*.yaml. Les liaisons (dbId) sont retirées du
// fichier : l'app les refait contre la vraie base au moment de l'import.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { parse as parseYaml } from "yaml";
import { createServer } from "vite";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT_DIR = path.join(ROOT, "recettes-json");
const BROWSER_USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

const readYaml = (name) => parseYaml(fs.readFileSync(path.join(ROOT, "data", `${name}.yaml`), "utf8"))[name];
const slug = (name) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fail = (message) => { throw new Error(message); };

// curl plutôt que fetch : il suit le proxy du conteneur sans réglage.
function download(url, userAgent) {
  if (!/^https?:\/\//i.test(url)) fail(`Lien invalide : ${url}`);
  try {
    return execFileSync("curl", ["-sSfL", "--max-time", "30", "-A", userAgent, "-H", "Accept-Language: fr,en;q=0.8", "--", url], { encoding: "utf8", maxBuffer: 20_000_000 });
  } catch (error) {
    return fail(`Page illisible (${String(error.stderr || error.message).trim()}). Site bloqué : colle plutôt le texte de la recette.`);
  }
}

function readPage(url, { extract, social }) {
  const platform = social.socialPlatform(url);
  const html = download(url, platform ? social.LINK_PREVIEW_USER_AGENT : BROWSER_USER_AGENT);
  const text = platform ? social.extractSocialCaption(html) : extract.htmlToText(html);
  if (text.length < (platform ? social.MIN_CAPTION_LENGTH : 200)) fail("Page sans recette lisible : colle plutôt son texte.");
  // Miniature sociale écartée : son lien signé expire en quelques jours.
  return { text, image: platform ? "" : extract.extractOgImage(html), origin: platform ? `depuis la légende d'une vidéo ${platform}` : undefined };
}

function prepare(dir, [mode, value], modules) {
  const { extract, draft, appliances } = modules;
  const utensils = readYaml("utensils");
  let source = { text: "", image: "" };
  if (mode === "--url") source = readPage(value ?? fail("Lien manquant."), modules);
  else if (mode === "--text") source = { text: fs.readFileSync(value ?? fail("Fichier manquant."), "utf8"), image: "", origin: "depuis le texte brut d'une recette collée par l'utilisateur" };
  else if (mode === "--photo") source.origin = "depuis une ou plusieurs photos (pages d'un livre ou magazine de cuisine)";
  else fail("Préciser --url <lien>, --text <fichier> ou --photo.");

  const template = (name) => fs.readFileSync(path.join(ROOT, "functions", "prompts", name), "utf8");
  const prompt = draft.renderExtractionPrompt(template("recipeExtract.md"), {
    knownUtensils: utensils.map((u) => u.name),
    appliances: extract.parseApplianceInfos(appliances.applianceImportInfos(utensils)),
    origin: source.origin,
  });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "prompt.md"), mode === "--photo" ? `${prompt}\n\n${template("recipeExtractImage.md")}` : prompt);
  fs.writeFileSync(path.join(dir, "source.txt"), source.text);
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ source: mode === "--url" ? value : "", image: source.image }, null, 2));
  console.log(`Prêt dans ${dir} : lire prompt.md et source.txt (${source.text.length} caractères), puis écrire draft.json.`);
}

/** Ingrédient hors base, suivi des noms de la base qui partagent son premier mot. */
const withSuggestions = (name, ingredientDB) => {
  const word = slug(name).split("-")[0];
  const close = ingredientDB.map((i) => i.name).filter((known) => slug(known).split("-").includes(word)).slice(0, 5);
  return close.length ? `${name} (base : ${close.join(" / ")})` : name;
};

/** Photo de couverture embarquée ; l'app l'envoie dans son stockage à l'import. */
async function embeddedCover(dir) {
  const file = path.join(dir, "cover.jpg");
  if (!fs.existsSync(file)) return "";
  const photo = await sharp(file).rotate().resize(1000, 1000, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${photo.toString("base64")}`;
}

const withoutDbId = ({ dbId: _dbId, ...item }) => ({ ...item, dbId: "" });

async function build(dir, { extract, draft, imported, recipeImport }) {
  const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");
  const meta = JSON.parse(read("meta.json"));
  const utensilDB = readYaml("utensils");
  const ingredientDB = readYaml("ingredients");
  const inter = draft.llmToIntermediate(extract.parseJsonLoose(read("draft.json")), meta.source);
  const extracted = draft.finalizeDraft(inter, utensilDB.map((u) => u.name), { cover: meta.image, page: extract.imageUrlsInText(read("source.txt")) });
  if (!extracted.name || !extracted.ingredients.length || !extracted.steps.length) fail(`${dir} : ni nom, ni ingrédients, ni étapes exploitables.`);

  const recipe = imported.finalizeImportedDraft(extracted, { ingredientDB, utensilDB });
  const { id: _id, healthScore: _score, nutriLetter: _letter, ...rest } = recipe;
  const output = { ...rest, image: await embeddedCover(dir) || rest.image, collections: [], ingredients: recipe.ingredients.map(withoutDbId), utensils: recipe.utensils.map(withoutDbId) };
  const check = recipeImport.prepareRecipeImport(JSON.stringify(output), { ingredientDB, utensilDB });
  if ("error" in check) fail(`${dir} : ${check.error}`);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, `${slug(output.name) || "recette"}.json`);
  fs.writeFileSync(file, JSON.stringify(output, null, 2));

  const linked = new Set(output.steps.flatMap((s) => s.ingredients));
  const kept = new Set(output.utensils.map((u) => u.name));
  const report = [
    ["hors base (sans valeurs nutritionnelles)", check.prepared[0].ingredients.filter((i) => !i.dbId).map((i) => withSuggestions(i.name, ingredientDB))],
    ["sans étape", output.ingredients.filter((i) => !linked.has(i.id)).map((i) => i.name)],
    ["ustensiles écartés", extracted.utensils.map((u) => u.name).filter((name) => !kept.has(name))],
  ].filter(([, names]) => names.length);
  console.log(`${path.relative(ROOT, file)} : ${output.ingredients.length} ingrédients, ${output.steps.length} étapes${output.image ? ", avec photo" : ""}`);
  for (const [label, names] of report) console.log(`  à vérifier, ${label} : ${names.join(", ")}`);
  return output;
}

async function buildAll(dirs, modules) {
  const recipes = [];
  for (const dir of dirs) recipes.push(await build(dir, modules));
  if (recipes.length > 1) fs.writeFileSync(path.join(OUT_DIR, "lot.json"), JSON.stringify(recipes));
}

const [command, ...args] = process.argv.slice(2);
const server = await createServer({
  root: ROOT, configFile: false, logLevel: "error", appType: "custom",
  server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true },
  resolve: { alias: { "@": path.join(ROOT, "src") } },
});
try {
  const load = (file) => server.ssrLoadModule(`/${file}`);
  const [extract, draft, social, appliances, imported, recipeImport] = await Promise.all([
    "functions/src/imports/recipeExtract.ts", "functions/src/imports/recipeDraft.ts", "functions/src/imports/socialCaption.ts",
    "src/lib/utensils/appliances.ts", "src/lib/recipes/importedDraft.ts", "src/lib/recipes/recipeImport.ts",
  ].map(load));
  const modules = { extract, draft, social, appliances, imported, recipeImport };
  if (command === "prepare" && args[0]) prepare(args[0], args.slice(1), modules);
  else if (command === "build" && args.length) await buildAll(args, modules);
  else fail("Usage : recipe-import.mjs prepare <dossier> (--url <lien> | --text <fichier> | --photo), puis build <dossier…>");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await server.close();
}
