// ─── POINT D'ENTRÉE DES CLOUD FUNCTIONS CARDAMOME ───────────────────────────────
// Fichier chargé par Firebase (cf. `main` du package.json → lib/index.js). Rôle
// UNIQUE : rassembler et ré-exporter les fonctions déployées. Aucune logique
// métier ici, chaque domaine vit dans son propre module.
//
//   • Import de recette (URL / photo) → imports/
//   • Paiement Cardamome+ (Stripe maison) → subscriptions/
//   • Quotas d'import IA → quota/ (utilisé par imports/)
//   • Foyer partagé (création réservée à Cardamome+) → households/
//   • Archivage des listes amputées → history/

export { importRecipeFromUrl, importRecipeFromImages, importRecipeFromText, importRecipeFromPdf } from "./imports/recipeImport.js";
export { createStripeCheckout, createStripePortal, stripeWebhook } from "./subscriptions/stripe.js";
export { verifyPlayPurchase, playRtdnWebhook } from "./subscriptions/play.js";
export { createHousehold } from "./households/household.js";
export { archiveMasterLoss, archiveUserLoss, archiveHouseholdLoss } from "./history/lossArchive.js";
