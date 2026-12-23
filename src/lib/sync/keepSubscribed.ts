/**
 * Abonnement qui survit aux erreurs. Firestore ferme définitivement une écoute en
 * erreur (jeton pas encore prêt, refus passager) : sans relance, l'app reste sur ce
 * qu'elle avait, souvent rien, jusqu'au rechargement. Logique pure, sans I/O.
 *
 * @module sync/keepSubscribed
 */

/** Délais (ms) avant de rouvrir une écoute fermée ; le dernier se répète. */
export const RETRY_DELAYS_MS = [2_000, 5_000, 15_000, 60_000];

/**
 * Ouvre une écoute et la rouvre après chaque erreur, en espaçant les tentatives.
 *
 * @param open - Ouvre l'écoute. Doit appeler `alive` à chaque livraison (remet les
 *   délais à zéro) et `failed` quand l'écoute se ferme en erreur.
 * @param onError - Prévenu de chaque erreur ; la relance est déjà programmée.
 * @returns La fonction de désabonnement, qui annule aussi une relance en attente.
 */
export function keepSubscribed(open: (alive: () => void, failed: (error: unknown) => void) => () => void, onError: (error: unknown) => void = () => {}): () => void {
  let failures = 0;
  let closed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let unsubscribe: () => void = () => {};
  const start = (): void => {
    unsubscribe = open(() => { failures = 0; }, error => {
      if (closed) return;
      const delay = RETRY_DELAYS_MS[Math.min(failures, RETRY_DELAYS_MS.length - 1)];
      failures += 1;
      timer = setTimeout(start, delay);
      onError(error);
    });
  };
  start();
  return () => { closed = true; clearTimeout(timer); unsubscribe(); };
}
