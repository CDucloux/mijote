import { useEffect, useState } from "react";

interface UseCookClockArgs {
  /** Lancement d'une cuisson reprise après interruption. */
  resumedAt: number | null;
  /** Lancement commun de la session à deux. */
  sharedAt: number | null;
  running: boolean;
}

/**
 * Chrono « depuis quand la recette est lancée ». À deux il suit la session, sauf
 * reprise : la session a pu repartir de zéro pendant l'absence, le lancement le plus
 * ancien fait alors foi.
 */
export function useCookClock({ resumedAt, sharedAt, running }: UseCookClockArgs): { startedAt: number; elapsed: number } {
  const [mountedAt] = useState(() => Date.now());
  const startedAt = resumedAt === null ? sharedAt ?? mountedAt : Math.min(resumedAt, sharedAt ?? resumedAt);
  const [elapsed, setElapsed] = useState(() => Math.floor((Date.now() - startedAt) / 1000));
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [running, startedAt]);
  return { startedAt, elapsed };
}
