// @vitest-environment jsdom
import { beforeAll, describe, expect, it, vi } from "vitest";
import { doc, writeBatch, type Firestore } from "firebase/firestore";

// Seule l'authentification est simulée (elle exige un navigateur) : Firestore est le vrai SDK.
vi.mock("firebase/auth", () => ({
  initializeAuth: () => ({}), indexedDBLocalPersistence: {}, browserLocalPersistence: {}, browserPopupRedirectResolver: {},
  GoogleAuthProvider: class { setCustomParameters(): void { /* sans effet */ } },
}));

describe("écritures Firestore", () => {
  let db: Firestore;
  beforeAll(async () => {
    for (const name of ["API_KEY", "AUTH_DOMAIN", "PROJECT_ID", "STORAGE_BUCKET", "MESSAGING_SENDER_ID", "APP_ID"]) vi.stubEnv(`VITE_FIREBASE_${name}`, "test");
    vi.stubEnv("VITE_FIREBASE_RECAPTCHA_SITE_KEY", "");
    ({ db } = await import("@/lib/firebase/firebase.js"));
  });

  it("un champ facultatif absent ne fait pas rejeter tout le document", () => {
    const lists = { items: [{ id: "l1", items: [{ id: "i1", name: "Oeuf", unit: undefined }] }] };
    expect(() => writeBatch(db).set(doc(db, "users/u/meta/shoppingLists"), lists)).not.toThrow();
  });
});
