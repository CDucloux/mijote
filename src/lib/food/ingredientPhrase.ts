import { fmtQty, fmtQtyUnit, pluralizeName } from "../format.js";

/** Voyelle ou « h » initial : appelle « d' » (« y » non : « de yaourt »). */
const ELIDES = /^[aàâäeéèêëiîïoôöuùûüœæh]/i;

/** Mots en « h » aspiré du garde-manger : « de haricots », jamais « d'haricots ». */
const ASPIRATED_H = /^(haricots?|harengs?|homards?|harissa|houmous|halloumi|haddocks?|hach\S*|hamburgers?)(?=\s|$)/i;

/**
 * Aliments qu'on compte à la pièce : pesés ou mis en botte, ils passent au pluriel
 * (« 300g d'oignons »). Liste fermée : dans le doute (courge, beurre, ail), le
 * singulier reste toujours correct.
 */
const COUNTABLE = new Set(`abricot amande artichaut asperge aubergine baie banane betterave cacahuète câpre carotte cébette cèpe cerise
  champignon châtaigne citron cornichon courgette crevette datte échalote endive épinard fève figue flageolet flocon fraise framboise
  girolle graine groseille haricot huître kiwi lardon lentille moule mûre myrtille navet nectarine noisette oignon olive orange panais
  pêche pignon pistache poire poireau poivron pomme prune pruneau radis tomate`.split(/\s+/));

/** Adjectifs placés avant le nom, à sauter pour trouver l'aliment (« petit oignon »). */
const LEADING_ADJECTIVES = /^(petits?|petites?|gros|grosses?|jeunes?)\s+/i;

/** Unités qui réunissent plusieurs pièces ; les autres (gousse, tranche, cuillère…) gardent le singulier. */
const COLLECTIVE_UNITS = new Set(["g", "kg", "mg", "botte", "poignée", "boîte", "bocal", "pot", "sachet", "paquet", "barquette", "bol", "verre", "tasse"]);

/** « de » ou « d' » devant un nom d'aliment, « h » aspiré compris. */
function withDe(name: string): string {
  return ELIDES.test(name) && !ASPIRATED_H.test(name) ? `d'${name}` : `de ${name}`;
}

/**
 * Écrit une quantité et son aliment comme on le dirait : « 1 gousse d'ail »,
 * « 800g de tomates », « 200g de beurre », « ½ poivron rouge ».
 *
 * Réservé aux endroits où les deux se lisent d'un trait. Dans une liste où la quantité
 * a sa propre colonne (« Tomate | 800g »), garder `fmtQtyUnit` : la liaison y serait fausse.
 *
 * @param amount - La quantité ; absente, le nom est rendu seul.
 * @param unit - L'unité au singulier canonique (vide = à la pièce).
 * @param name - Le nom d'ingrédient au singulier.
 * @returns La phrase prête à afficher ou à lire.
 */
export function ingredientPhrase(amount: number | string | null | undefined, unit: string | null | undefined, name: string | null | undefined): string {
  const label = (name || "").normalize("NFC").trim().replace(/^\p{Lu}/u, initial => initial.toLowerCase());
  if (!fmtQty(amount, unit)) return label;
  const quantity = fmtQtyUnit(amount, unit);
  if (!label) return quantity;
  const measure = (unit || "").trim().toLowerCase();
  if (!measure) return `${quantity} ${pluralizeName(amount, label)}`;
  const noun = label.replace(LEADING_ADJECTIVES, "").split(/\s+/)[0].toLowerCase();
  return `${quantity} ${withDe(COLLECTIVE_UNITS.has(measure) && COUNTABLE.has(noun) ? pluralizeName(2, label) : label)}`;
}
