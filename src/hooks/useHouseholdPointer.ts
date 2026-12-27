import { useEffect, useState } from "react";
import { subscribeHouseholdPointer } from "@/lib/firebase/households.js";
import { readCachedHid } from "@/lib/household/activeHousehold.js";

/** Foyer actif de l'utilisateur, tel que pointé par `users/{uid}/meta/household`. */
export interface HouseholdPointer {
  id: string;
  migrated: boolean;
}

const pointerOf = (data: Record<string, unknown> | null): HouseholdPointer | null =>
  data && typeof data.id === "string" && data.id ? { id: data.id, migrated: data.migrated === true } : null;

/**
 * Pointeur du foyer actif (`null` en solo, `undefined` tant qu'on ne sait pas), suivi en temps réel. Amorcé de façon
 * optimiste depuis le cache local : hors ligne, l'écoute peut tarder à confirmer, et
 * sans cette amorce l'app basculerait le temps d'un instant sur l'espace solo.
 *
 * @param uid - Utilisateur connecté, ou null.
 */
export function useHouseholdPointer(uid: string | null): HouseholdPointer | null | undefined {
  const [pointer, setPointer] = useState<HouseholdPointer | null | undefined>(undefined);
  useEffect(() => {
    if (!uid) { setPointer(null); return; }
    const cachedHid = readCachedHid(uid);
    setPointer(cachedHid ? { id: cachedHid, migrated: true } : undefined);
    return subscribeHouseholdPointer(uid, data => setPointer(pointerOf(data)));
  }, [uid]);
  return pointer;
}
