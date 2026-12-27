// ─── ARCHIVE DES PERTES ───────────────────────────────────────────────────────
// Quand une écriture fait disparaître du contenu, la version PRÉCÉDENTE est copiée
// dans `dataHistory`, avec l'heure et le compte à l'origine. Placé côté serveur pour
// couvrir aussi les anciennes versions de l'app encore installées. Collection sans
// règle Firestore, donc invisible des clients : consultation par la console.
import { onDocumentWrittenWithAuthContext, type Change, type DocumentSnapshot, type FirestoreAuthEvent } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions/v2";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { detectLoss } from "./lossDetection.js";

if (!getApps().length) initializeApp();
const dbAdmin = getFirestore();

const REGION = "europe-west1"; // même région que les autres fonctions
const KEEP_MS = 90 * 24 * 3600 * 1000;

type LossEvent = FirestoreAuthEvent<Change<DocumentSnapshot> | undefined, { docName: string }>;

async function archiveLoss(event: LossEvent): Promise<void> {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  const { docName } = event.params;
  // Suppression d'un compte (RGPD) : ses documents ne doivent pas survivre ici.
  if (!after && event.document.startsWith("users/") && docName !== "household") return;
  const lost = detectLoss(docName, before, after);
  if (!lost.length || !before) return;
  logger.warn("contenu disparu", { path: event.document, lost: lost.length, authId: event.authId ?? null });
  // Id de l'événement : une livraison répétée réécrit la même archive.
  await dbAdmin.collection("dataHistory").doc(event.id).set({
    path: event.document,
    at: Timestamp.fromDate(new Date(event.time)),
    authType: event.authType,
    authId: event.authId ?? null,
    lostCount: lost.length,
    before,
    expireAt: Timestamp.fromMillis(Date.now() + KEEP_MS),
  });
}

/** Archive les pertes de la base Master. */
export const archiveMasterLoss = onDocumentWrittenWithAuthContext({ document: "master/{docName}", region: REGION, retry: true }, archiveLoss);
/** Archive les pertes d'un espace perso, et tout changement de foyer. */
export const archiveUserLoss = onDocumentWrittenWithAuthContext({ document: "users/{uid}/meta/{docName}", region: REGION, retry: true }, archiveLoss);
/** Archive les pertes d'un foyer partagé. */
export const archiveHouseholdLoss = onDocumentWrittenWithAuthContext({ document: "households/{hid}/meta/{docName}", region: REGION, retry: true }, archiveLoss);
