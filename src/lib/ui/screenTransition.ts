/**
 * Décide si la fiche recette doit s'effacer par une SORTIE ANIMÉE (glissement vers
 * la droite, « dismiss ») avant de revenir à la liste, plutôt que de disparaître
 * d'un coup. Sur mobile, navigateur compris : la fiche y est entrée par la droite,
 * elle repart du même côté. Sur grand écran, le retour reste immédiat.
 *
 * La décision est PURE (signaux injectés), donc testable sans globals ;
 * l'orchestration (état, minuterie de sécurité, navigation) est une glue fine, cf.
 * `AppInner`.
 *
 * @module ui/screenTransition
 */

/**
 * Durée (ms) de la sortie animée de la fiche recette. Doit rester alignée sur la
 * durée de l'animation CSS `detailDismissRight` (cf. `.page-dismiss-right`) : elle
 * sert de filet de sécurité si l'évènement `animationend` ne remonte pas (ex.
 * animation neutralisée), pour que la navigation finisse toujours par se produire.
 */
export const DETAIL_DISMISS_MS = 300;

/** Signaux nécessaires à la décision, isolés pour la testabilité. */
export interface DismissSignals {
  /** Rendu en disposition desktop (large) ? */
  isDesktop: boolean;
  /** Une fiche recette est-elle actuellement affichée (sinon rien à animer) ? */
  onDetail: boolean;
  /** L'utilisateur a-t-il demandé la réduction des animations (accessibilité) ? */
  reducedMotion: boolean;
}

/**
 * Faut-il jouer la sortie animée avant de quitter la fiche recette ?
 *
 * Vrai en disposition mobile, quand une fiche est effectivement affichée et que
 * l'utilisateur n'a pas réclamé la réduction des animations. Sinon, retour immédiat.
 *
 * @param signals - Les signaux de décision.
 * @returns `true` s'il faut animer la sortie plutôt que naviguer d'emblée.
 */
export function shouldAnimateDismiss(signals: DismissSignals): boolean {
  return signals.onDetail && !signals.isDesktop && !signals.reducedMotion;
}
