import { useEffect } from "react";

/**
 * Garde l'écran allumé tant que `active` (re-demandé au retour au premier plan : le
 * système relâche le verrou dès que l'app quitte l'écran). Sans effet si l'API manque.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let released = false;
    const acquire = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then(sentinel => {
        if (released) sentinel.release().catch(() => {});
        else lock = sentinel;
      }, () => {});
    };
    acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      released = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release().catch(() => {});
    };
  }, [active]);
}
