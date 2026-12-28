/**
 * Géométrie de l'indicateur « tirer pour actualiser » : un arc qui se dessine au
 * fil du geste, plutôt qu'une icône figée qu'on ferait tourner. Pas de pointe de
 * flèche : à cette taille elle alourdit le trait sans rien apprendre. La progression
 * du doigt EST le tracé : on lit d'un coup d'œil combien il reste à tirer, et l'anneau
 * ne se ferme qu'au seuil, quand relâcher actualise (état armé).
 *
 * @module ui/pullIndicator
 */

/** Rayon de l'arc dans un repère 24 × 24 centré en (12, 12). */
export const PULL_ARC_RADIUS = 8;
/** Circonférence de l'arc complet, pour `stroke-dasharray`. */
export const PULL_ARC_CIRCUMFERENCE = 2 * Math.PI * PULL_ARC_RADIUS;

/** Tout ce qu'il faut pour dessiner l'indicateur à un instant du geste. */
export interface PullIndicatorFrame {
  /** Part du cercle tracée (0 au repos, 1 au seuil : l'anneau se ferme). */
  arc: number;
  /** Longueur tracée, en unités du repère (premier terme de `stroke-dasharray`). */
  dash: number;
  /** Rotation de l'ensemble (deg) : l'arc avance en tournant légèrement, comme entraîné par le doigt. */
  rotation: number;
  /** Vrai dès que le seuil est atteint : relâcher déclenchera l'actualisation. */
  armed: boolean;
}

const clamp01 = (value: number): number => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

/**
 * Calcule l'état de l'indicateur pour une progression du geste.
 *
 * @param progress - Distance tirée rapportée au seuil (0 au repos, 1 au seuil ;
 *   au-delà, NaN ou négatif sont ramenés dans [0, 1]).
 * @returns Le tracé de l'arc, sa rotation et l'état armé.
 */
export function pullIndicatorFrame(progress: number): PullIndicatorFrame {
  // Tracé linéaire : amorti, l'anneau semblerait plein (ou bloqué) avant le seuil.
  const arc = clamp01(progress);
  return {
    arc,
    dash: arc * PULL_ARC_CIRCUMFERENCE,
    rotation: arc * 120,
    armed: arc >= 1,
  };
}
