import { useCallback, useEffect, useRef, type Dispatch, type RefObject, type SetStateAction } from "react";
import type { User } from "firebase/auth";
import type { DocumentData } from "firebase/firestore";
import type { PersonalDB } from "@/lib/firebase/masterDb.js";
import { subscribePersonalData, writePersonalDbChange, writePreferencesChange } from "@/lib/firebase/personalData.js";
import { personalDbChange, preferencesChange } from "@/lib/sync/personalChanges.js";
import { sameData } from "@/lib/household/importMerge.js";
import { normalizePreferences, type Preferences } from "@/constants/preferences.js";
import { reportError } from "@/lib/observability/observability.js";
import type { SyncStatus } from "../context/AppShellContext.jsx";

const EMPTY_DB: PersonalDB = { ingredients: [], utensils: [] };

interface PersonalSyncDeps {
  user: User | null;
  /** Passe à `true` quand le client a le droit d'écrire (démarrage fini, version acceptée). */
  cloudLoaded: RefObject<boolean>;
  /** Démarrage fini : l'écoute ne doit pas être devancée par une lecture plus ancienne. */
  bootstrapped: boolean;
  preferences: Preferences;
  setPreferences: Dispatch<SetStateAction<Preferences>>;
  userDB: PersonalDB;
  setUserDB: Dispatch<SetStateAction<PersonalDB>>;
  setSyncStatus: (status: SyncStatus) => void;
}

/** Données personnelles lues au démarrage (`null` = jamais enregistrées). */
interface LoadedPersonalData {
  userDB?: PersonalDB | null;
  preferences?: DocumentData | null;
}

/**
 * Synchronise les préférences et les ajouts perso : réception en temps réel, envoi des
 * seuls changements. Un appareil ouvert sur une vieille copie n'écrase plus les autres.
 *
 * @returns `applyLoaded`, qui applique la lecture de démarrage et sert de point de comparaison.
 */
export function usePersonalSync({ user, cloudLoaded, bootstrapped, preferences, setPreferences, userDB, setUserDB, setSyncStatus }: PersonalSyncDeps) {
  // Dernières valeurs reçues ou écrites : la base de comparaison des envois.
  const knownPreferences = useRef<Preferences>(normalizePreferences(null));
  const knownDb = useRef<PersonalDB>(EMPTY_DB);
  const localPreferences = useRef(preferences); localPreferences.current = preferences;

  const send = useCallback((write: Promise<void>, name: string): void => {
    setSyncStatus("syncing");
    write.then(() => setSyncStatus("synced"))
      .catch(error => { setSyncStatus("error"); reportError(error, { where: "personalSync:write", name }); });
  }, [setSyncStatus]);

  const applyLoaded = useCallback((uid: string, loaded: LoadedPersonalData): void => {
    const stored = normalizePreferences(loaded.preferences);
    knownPreferences.current = stored;
    knownDb.current = loaded.userDB ?? EMPTY_DB;
    setUserDB(knownDb.current);
    // Pseudo saisi ici mais absent du serveur : on le garde et on l'envoie.
    const local = normalizePreferences(localPreferences.current);
    const localName = local.displayName.trim();
    if (!stored.displayName && localName) {
      knownPreferences.current = { ...stored, displayName: localName };
      setPreferences({ ...(loaded.preferences ? stored : local), displayName: localName });
      writePreferencesChange(uid, { displayName: localName })
        .catch(error => reportError(error, { where: "personalSync:displayName" }));
    } else if (loaded.preferences) setPreferences(stored);
  }, [setPreferences, setUserDB]);

  useEffect(() => {
    if (!user || !cloudLoaded.current) return;
    const next = normalizePreferences(preferences);
    const change = preferencesChange(knownPreferences.current, next);
    if (!change) return;
    knownPreferences.current = next;
    send(writePreferencesChange(user.uid, change), "preferences");
  }, [preferences]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user || !cloudLoaded.current) return;
    const change = personalDbChange(knownDb.current, userDB);
    if (!change) return;
    knownDb.current = userDB;
    send(writePersonalDbChange(user.uid, change), "userDB");
  }, [userDB]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user || !bootstrapped) return;
    return subscribePersonalData(user.uid, {
      onPreferences: remote => {
        if (sameData(remote, knownPreferences.current)) return;
        knownPreferences.current = remote;
        setPreferences(remote);
      },
      onPersonalDb: remote => {
        if (sameData(remote, knownDb.current)) return;
        knownDb.current = remote;
        setUserDB(remote);
      },
      onError: error => reportError(error, { where: "personalSync:listen" }),
    });
  }, [user, bootstrapped, setPreferences, setUserDB]);

  return { applyLoaded };
}
