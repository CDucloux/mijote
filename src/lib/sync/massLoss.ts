/**
 * Garde-fou contre les pertes en masse. Les listes partagées sont écrites en bloc :
 * un état local mal chargé peut donc remplacer une liste pleine par presque rien.
 * L'app ne retire jamais plus d'un élément à la fois : perdre d'un coup plus de la
 * moitié d'une liste est une anomalie. Même seuil que `keepsMostItems` (firestore.rules).
 *
 * @module sync/massLoss
 */

/**
 * @param before - Taille de la dernière liste connue du serveur.
 * @param after - Taille de la liste à écrire.
 * @returns `true` si l'écriture ferait disparaître plus de la moitié de la liste
 *   (retirer le dernier élément reste permis).
 */
export function isMassLoss(before: number, after: number): boolean {
  return before > 1 && after * 2 < before;
}
