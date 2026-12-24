/**
 * Dessins d'ingrédients dans le PDF natif.
 *
 * @module recipes/pdfIllustrations
 */
const ILLUSTRATION_SRC = /src="(\/ingredients\/[a-z0-9-]+\.svg)"/g;

/**
 * Intègre les dessins au document : la WebView d'impression native n'a pas l'origine
 * de l'app, un chemin relatif n'y mène nulle part. Un dessin illisible garde son
 * chemin (vignette vide) plutôt que de bloquer l'export.
 * @param html - Document produit par `buildRecipePdfHtml`.
 * @param loadSvg - Lit le source SVG d'un chemin de l'app.
 */
export async function inlineIllustrations(html: string, loadSvg: (path: string) => Promise<string>): Promise<string> {
  const paths = [...new Set([...html.matchAll(ILLUSTRATION_SRC)].map(match => match[1]))];
  const sources = new Map<string, string>();
  await Promise.all(paths.map(async path => {
    try {
      sources.set(path, `data:image/svg+xml,${encodeURIComponent(await loadSvg(path))}`);
    } catch { /* dessin indisponible : vignette vide */ }
  }));
  return html.replace(ILLUSTRATION_SRC, (match, path: string) => (sources.has(path) ? `src="${sources.get(path)}"` : match));
}
