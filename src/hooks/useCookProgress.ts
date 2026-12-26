import { useEffect, useRef } from "react";
import { clearCookProgress, markCookProgressLeft, writeCookProgress } from "@/lib/cookSession/cookProgressStore.js";
import type { CookProgress, CookProgressSlot } from "@/lib/cookSession/cookProgress.js";

/**
 * Enregistre la progression à chaque changement, l'efface une fois la recette finie.
 * Un démontage par React est un départ voulu (croix, retour) ; une app tuée ou
 * rechargée n'en passe pas par là, et c'est ainsi que les deux se distinguent.
 *
 * @param slot - Recette principale ou préparation de base.
 * @param progress - État courant.
 * @param active - Faux une fois terminé.
 */
export function useCookProgress(slot: CookProgressSlot, progress: CookProgress, active: boolean): void {
  const latest = useRef(progress);
  useEffect(() => { latest.current = progress; });
  const key = JSON.stringify(progress);

  useEffect(() => {
    if (!active) { clearCookProgress(slot); return; }
    writeCookProgress(slot, latest.current);
  }, [slot, key, active]);

  // Une longue cuisson sans un geste reste « récente » : on redate en quittant l'écran.
  useEffect(() => {
    if (!active) return;
    const onHide = () => { if (document.visibilityState === "hidden") writeCookProgress(slot, latest.current); };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [slot, active]);

  useEffect(() => () => markCookProgressLeft(slot), [slot]);
}
