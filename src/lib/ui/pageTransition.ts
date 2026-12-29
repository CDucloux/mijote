/**
 * Transitions entre deux pages d'une même scène : glissement latéral entre onglets
 * principaux sur mobile (`tab`), page de livre qu'on tourne entre deux étapes du mode
 * cuisine (`step`). Le rendu est en CSS (`.tab-*` : page-motion.css, `.step-*` : page-turn.css).
 *
 * La page quittée n'est PAS gardée montée : elle réagirait à la nouvelle URL pendant
 * sa sortie (paramètres de recherche, redirections). On récupère son DOM au moment où
 * React le détache et on l'anime comme une image inerte.
 *
 * @module ui/pageTransition
 */

/** Sens du déplacement : `forward` vers la page suivante, `backward` vers la précédente. */
export type PageDirection = "forward" | "backward";

/** Transition jouée, qui est aussi le préfixe de ses classes CSS. */
export type PageTransition = "tab" | "step";

/**
 * Sens du glissement entre deux onglets.
 *
 * @param order - Identifiants des onglets, dans l'ordre de la barre.
 * @param from - Onglet quitté (`null` au premier affichage).
 * @param to - Onglet affiché.
 * @returns Le sens, ou `null` si l'un des deux n'est pas dans la barre (profil,
 *   notifications…) : aucune position relative, donc aucun glissement.
 */
export function tabSlideDirection(order: readonly string[], from: string | null, to: string): PageDirection | null {
  const fromIndex = from === null ? -1 : order.indexOf(from);
  const toIndex = order.indexOf(to);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return null;
  return toIndex > fromIndex ? "forward" : "backward";
}

/**
 * Sens dans lequel tourner la page entre deux étapes.
 *
 * @param from - Position de l'étape quittée (`null` au premier affichage).
 * @param to - Position de l'étape affichée.
 * @returns Le sens, ou `null` s'il n'y a rien à tourner.
 */
export function stepTurnDirection(from: number | null, to: number): PageDirection | null {
  if (from === null || from === to) return null;
  return to > from ? "forward" : "backward";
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
 * @returns La page, prête pour {@link playLeavingPage}.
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
 * Une sortie encore en cours (changements de page rapprochés) est interrompue.
 *
 * @param stage - Conteneur commun aux deux pages.
 * @param page - Page détachée par React, issue de {@link captureLeavingPage}.
 * @param direction - Sens du déplacement.
 * @param transition - Transition à jouer.
 */
export function playLeavingPage(stage: HTMLElement, page: LeavingPage, direction: PageDirection, transition: PageTransition): void {
  const ghostClass = `${transition}-ghost`;
  stage.querySelectorAll(`:scope > .${ghostClass}`).forEach(ghost => ghost.remove());
  const { node, scrolls } = page;
  node.className = `${ghostClass} ${ghostClass}--${direction}`;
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
