import { useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import type { User } from "firebase/auth";
import { subscribeMasterDB, writeMasterSlices, type MasterDB } from "@/lib/firebase/masterDb.js";
import { hasMasterData, masterSignatures, planMasterWrite, rescueEmptied, type MasterStatus } from "@/lib/data/masterSync.js";
import { writeMasterCache } from "@/lib/data/masterCache.js";
import { reportError } from "@/lib/observability/observability.js";
import type { SyncStatus } from "../context/AppShellContext.jsx";

/** Au-delà, une base toujours vide est annoncée injoignable (les tentatives continuent). */
const UNAVAILABLE_AFTER_MS = 12_000;

interface MasterSyncDeps {
  user: User | null;
  isAdmin: boolean;
  /** Passe à `true` quand le client a le droit d'écrire (démarrage fini, version acceptée). */
  cloudLoaded: RefObject<boolean>;
  masterDB: MasterDB;
  setMasterDB: Dispatch<SetStateAction<MasterDB>>;
  setSyncStatus: (status: SyncStatus) => void;
}

/**
 * Synchronise la base Master : réception en temps réel pour tous, écriture des seuls
 * documents modifiés pour l'admin, copie locale pour l'ouverture suivante.
 *
 * @returns L'état de la base, pour ne pas présenter un chargement raté comme une base vide.
 */
export function useMasterSync({ user, isAdmin, cloudLoaded, masterDB, setMasterDB, setSyncStatus }: MasterSyncDeps): MasterStatus {
  const [initialSignatures] = useState(() => masterSignatures(masterDB));
  const knownRef = useRef(initialSignatures); // dernière base reçue ou écrite (anti-écho)
  const confirmedRef = useRef(false);         // le serveur a livré la base pendant cette session
  // Bases venues d'ailleurs (copie locale, serveur) : jamais à réécrire, même si une
  // réception plus récente a déjà changé `knownRef` avant que cet effet ne passe.
  const [received] = useState(() => new WeakSet<MasterDB>([masterDB]));
  const masterRef = useRef(masterDB); masterRef.current = masterDB;
  const [answered, setAnswered] = useState(false);
  const [overdue, setOverdue] = useState(false);

  // Avant l'abonnement : l'écriture compare à la dernière base connue.
  useEffect(() => {
    if (!user || !cloudLoaded.current || !isAdmin || received.has(masterDB)) return;
    const next = masterSignatures(masterDB);
    const { write, refused } = planMasterWrite(knownRef.current, next, confirmedRef.current);
    if (refused.length) {
      setSyncStatus("error");
      reportError(new Error("écriture Master refusée"), { where: "masterSync:write", refused, confirmed: confirmedRef.current });
    }
    if (!write.length) return;
    const previous = knownRef.current;
    knownRef.current = { ...previous, ...Object.fromEntries(write.map(slice => [slice, next[slice]])) };
    setSyncStatus("syncing");
    writeMasterSlices(masterDB, write)
      .then(() => { if (!refused.length) setSyncStatus("synced"); })
      .catch(error => { setSyncStatus("error"); reportError(error, { where: "masterSync:write", write }); });
  }, [masterDB, user, isAdmin, cloudLoaded, setSyncStatus, received]);

  useEffect(() => { writeMasterCache(masterDB); }, [masterDB]);

  useEffect(() => {
    if (!user) return;
    confirmedRef.current = false;
    let reported = false;
    const overdueTimer = setTimeout(() => setOverdue(true), UNAVAILABLE_AFTER_MS);
    const unsubscribe = subscribeMasterDB({
      onData: (fresh, fromServer) => {
        if (fromServer) { confirmedRef.current = true; setAnswered(true); }
        const signatures = masterSignatures(fresh);
        if (JSON.stringify(signatures) === JSON.stringify(knownRef.current)) return;
        knownRef.current = signatures;
        const { master, rescued } = rescueEmptied(masterRef.current, fresh);
        if (rescued.length && fromServer) reportError(new Error("base Master vidée sur le serveur"), { where: "masterSync:rescue", rescued });
        received.add(master);
        setMasterDB(master);
      },
      onError: error => {
        setOverdue(true);
        if (!reported) reportError(error, { where: "masterSync:subscribe" });
        reported = true;
      },
    });
    return () => { clearTimeout(overdueTimer); unsubscribe(); };
  }, [user, setMasterDB, received]);

  if (answered || hasMasterData(masterDB)) return "ready";
  return overdue ? "unavailable" : "loading";
}
