/**
 * Glissement latéral entre onglets principaux sur mobile : la page quittée sort d'un
 * côté pendant que la nouvelle entre de l'autre, dans l'ordre de la barre d'onglets.
 *
 * La page quittée n'est PAS gardée montée : elle réagirait à la nouvelle URL pendant
 * sa sortie (paramètres de recherche, redirections). On récupère son DOM au moment où
 * React le détache et on l'anime comme une image inerte.
 *
 * @module ui/tabSlide
 */

/** Sens du déplacement : `forward` vers un onglet situé à droite, `backward` à gauche. */
export type TabSlideDirection = "forward" | "backward";

/**
 * Sens du glissement entre deux onglets.
 *
 * @param order - Identifiants des onglets, dans l'ordre de la barre.
 * @param from - Onglet quitté (`null` au premier affichage).
 * @param to - Onglet affiché.
 * @returns Le sens, ou `null` si l'un des deux n'est pas dans la barre (profil,
 *   notifications…) : aucune position relative, donc aucun glissement.
 */
export function tabSlideDirection(order: readonly string[], from: string | null, to: string): TabSlideDirection | null {
  const fromIndex = from === null ? -1 : order.indexOf(from);
  const toIndex = order.indexOf(to);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return null;
  return toIndex > fromIndex ? "forward" : "backward";
}

/** Page sur le point d'être détachée, avec ses défilements (perdus au détachement). */
export interface LeavingPage {
  node: HTMLElement;
  scrolls: { element: Element; top: number; left: number }[];
}

/**
 * Mémorise une page et ses défilements. À appeler tant qu'elle est dans le document.
 *
 * @param node - Racine de la page quittée.
 * @returns La page, prête pour {@link slideOut}.
 */
export function captureLeavingPage(node: HTMLElement): LeavingPage {
  const scrolls = Array.from(node.querySelectorAll("*"))
    .filter(element => element.scrollTop !== 0 || element.scrollLeft !== 0)
    .map(element => ({ element, top: element.scrollTop, left: element.scrollLeft }));
  return { node, scrolls };
}

/** Filet de sécurité (ms) si `animationend` ne remonte pas ; au-delà de la durée CSS. */
const GHOST_MAX_MS = 1000;

/**
 * Amène à leur terme les animations finies déjà en cours sous un noeud : remises dans
 * le document, celles de la page quittée rejoueraient leur entrée.
 *
 * @param node - Racine à parcourir (sa propre animation est laissée intacte).
 * @param selector - Limite aux éléments correspondants (tous par défaut).
 */
export function settleAnimations(node: HTMLElement, selector = "*"): void {
  if (typeof node.getAnimations !== "function") return;
  for (const animation of node.getAnimations({ subtree: true })) {
    const effect = animation.effect;
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    if (!effect || !target || target === node || !target.matches(selector)) continue;
    if (effect.getComputedTiming().endTime !== Infinity) animation.finish();
  }
}

/**
 * Remet la page quittée dans la scène, inerte, le temps de sa sortie, puis la retire.
 * Une sortie encore en cours (changements d'onglet rapprochés) est interrompue.
 *
 * @param stage - Conteneur commun aux deux pages.
 * @param page - Page détachée par React, issue de {@link captureLeavingPage}.
 * @param direction - Sens du glissement.
 */
export function slideOut(stage: HTMLElement, page: LeavingPage, direction: TabSlideDirection): void {
  stage.querySelectorAll(":scope > .tab-ghost").forEach(ghost => ghost.remove());
  const { node, scrolls } = page;
  node.className = `tab-ghost tab-ghost--${direction}`;
  node.inert = true;
  node.setAttribute("aria-hidden", "true");
  stage.appendChild(node);
  for (const { element, top, left } of scrolls) {
    element.scrollTop = top;
    element.scrollLeft = left;
  }
  settleAnimations(node);
  const remove = (): void => { window.clearTimeout(timer); node.remove(); };
  const timer = window.setTimeout(remove, GHOST_MAX_MS);
  node.addEventListener("animationend", event => { if (event.target === node) remove(); });
}
