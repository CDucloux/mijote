import { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Icon } from "../components/ui/Icon.jsx";
import { PlusBadge } from "../components/badges/PlusBadge.jsx";
import { useAppShell } from "../context/AppShellContext.jsx";
import { startCheckout, openBillingPortal, PLAY_SUBS_URL } from "@/lib/firebase/subscription.js";
import "../styles/plus.css";

type Billing = "monthly" | "yearly";

interface PriceOption {
  amount: string;
  per: string;
  cta: string;
  note?: string;
  /** ID de prix Stripe ; absent tant que l'env ne le fournit pas. */
  price: string | undefined;
}

// Tarifs Cardamome+. `price` = ID Stripe (extension), fourni par l'env.
const PRICES: Record<Billing, PriceOption> = {
  monthly: { amount: "4,99 €", per: "/ mois", cta: "4,99 €/mois", price: import.meta.env.VITE_STRIPE_PRICE_MONTHLY },
  yearly: { amount: "49,99 €", per: "/ an", cta: "49,99 €/an", note: "soit 4,17 €/mois · économise 10 €/an", price: import.meta.env.VITE_STRIPE_PRICE_YEARLY },
};

// ─── FORMULE (route /plan) ──────────────────────────────────────────────────────
// Page de présentation / achat de l'offre Cardamome+ : tableau comparatif Gratuit vs
// Cardamome+. Desktop en split asymétrique (rail de vente + comparatif), mobile en
// colonne unique avec CTA collé en bas. La logique de paiement (Stripe) est intacte.

// Comparatif Gratuit vs Cardamome+. Une valeur booléenne rend une coche / un tiret ;
// une chaîne rend un libellé (ex. quota de recettes).
const FEATURES = [
  { label: "Nombre de recettes", free: "50", plus: "Illimité" },
  { label: "Import intelligent depuis un lien", free: false, plus: true },
  { label: "Import intelligent depuis une photo", free: false, plus: true },
  { label: "Import intelligent depuis un texte", free: false, plus: true },
  { label: "Import de recettes en fichier JSON", free: false, plus: true },
  { label: "Crédits d'import intelligent", free: "0", plus: "100 / mois" },
  { label: "Foyer partagé", free: false, plus: true },
  { label: "Génération de planning", free: false, plus: true },
  { label: "Batch cooking", free: false, plus: true },
  { label: "Journal d'itérations", free: false, plus: true },
  { label: "Planning repas & liste de courses", free: true, plus: true },
  { label: "Nutri-Score & saisonnalité", free: true, plus: true },
  { label: "Mode hors-ligne", free: true, plus: true },
];

function Cell({ value, accent }: { value: string | boolean; accent?: boolean }) {
  if (typeof value === "string") {
    return <span style={{ fontSize: 12.5, fontWeight: 600, color: accent ? "var(--accent)" : "var(--text2)" }}>{value}</span>;
  }
  return value
    ? <Icon name="check" size={17} color="var(--ok)" />
    : <Icon name="close" size={14} color="var(--red)" />;
}

export function PlanPage() {
  const navigate = useNavigate();
  const { isPlus, isAdmin, notify, user, subscription } = useAppShell();
  const location = useLocation();
  const [billing, setBilling] = useState<Billing>("monthly"); // mensuel mis en avant : 4,99 € accroche mieux que 49,99 €
  const [busy, setBusy] = useState(false);
  const price = PRICES[billing];
  // Le paiement est prêt dès que les deux tarifs Stripe sont fournis par l'env.
  const paymentReady = !!(PRICES.monthly.price && PRICES.yearly.price);

  // Retour de Stripe Checkout (success_url) : petit message, puis on nettoie la query.
  useEffect(() => {
    if (new URLSearchParams(location.search).get("checkout") === "success") {
      notify?.("Bienvenue dans Cardamome+ ! 🎉");
      navigate("/plan", { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Lance le paiement Stripe (extension Firebase) puis redirige. Si les tarifs ne
  // sont pas encore configurés (env absente), on informe simplement.
  const onSubscribe = async () => {
    if (!user?.uid || !price.price) { notify?.("L'abonnement Cardamome+ arrive bientôt !"); return; }
    setBusy(true);
    await startCheckout(user.uid, price.price, msg => { setBusy(false); notify?.(msg, "error"); });
  };
  const onManage = async () => {
    // Un abonnement souscrit via Google Play ne se gère pas dans le portail Stripe :
    // on renvoie vers les abonnements Play (l'appel Stripe échouerait sinon).
    if (subscription.channel === "play") { window.location.assign(PLAY_SUBS_URL); return; }
    setBusy(true);
    await openBillingPortal(msg => { setBusy(false); notify?.(msg, "error"); });
  };

  // ─── Bascule mensuel / annuel : curseur glissant ──────────────────────────
  // On mesure le bouton actif et on positionne le `.plus-thumb` par-dessus. La
  // glisse ne doit répondre qu'à l'action de l'utilisateur : au montage, au
  // resize et après le chargement des polices, on repositionne SANS transition.
  const toggleRef = useRef<HTMLDivElement>(null);
  const monthlyRef = useRef<HTMLButtonElement>(null);
  const yearlyRef = useRef<HTMLButtonElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  const placeThumb = useCallback((animate: boolean) => {
    const active = billing === "monthly" ? monthlyRef.current : yearlyRef.current;
    const thumb = thumbRef.current;
    if (!active || !thumb) return;
    if (!animate) thumb.style.transition = "none";
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.height = `${active.offsetHeight}px`;
    thumb.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    if (!animate) requestAnimationFrame(() => { thumb.style.transition = ""; });
  }, [billing]);

  // Positionne au changement d'onglet : la première passe (montage) ne glisse pas.
  useLayoutEffect(() => {
    if (isPlus) return; // toggle absent en état abonné
    placeThumb(animatedRef.current);
    animatedRef.current = true;
  }, [billing, isPlus, placeThumb]);

  // Recalage sans glisse au resize et après chargement des polices (largeur des
  // boutons dépendante de la fonte).
  useEffect(() => {
    if (isPlus) return;
    const replace = () => placeThumb(false);
    window.addEventListener("resize", replace);
    if (document.fonts?.ready) document.fonts.ready.then(replace);
    return () => window.removeEventListener("resize", replace);
  }, [isPlus, placeThumb]);

  // Accès premium SANS abonnement Stripe (propriétaire de l'app) : variante dédiée,
  // pas de bouton « Gérer » (le portail Stripe planterait, aucun client rattaché).
  const adminAccess = isAdmin && !subscription.active;

  // Un seul bouton par action, rendu à deux emplacements (rail desktop + barre
  // collée mobile) pour éviter toute divergence de logique.
  const renderCta = () => (
    <button className="btn btn-primary btn-pill" style={{ width: "100%" }} disabled={busy} onClick={onSubscribe}>
      <Icon name="sparkle" size={15} /> {busy ? "Redirection…" : `Passer à Cardamome+ · ${price.cta}`}
    </button>
  );
  const renderManage = () => (
    <button className="btn btn-manage" disabled={busy} onClick={onManage}>
      <Icon name="settings" size={15} /> {busy ? "Redirection…" : "Gérer mon abonnement"}
    </button>
  );

  // Récap de l'abonnement : chaque ligne n'apparaît que si sa donnée est présente
  // (dégradation propre sur le booléen seul, tant que la Phase 2 data n'a rien écrit).
  const fmtDay = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const fmtMonth = (d: Date) => d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const planLabel = subscription.plan === "yearly" ? "Annuel" : subscription.plan === "monthly" ? "Mensuel" : null;
  const planPrice = subscription.plan ? PRICES[subscription.plan] : null;

  return (
    <div className="plus-root">
      {/* En-tête */}
      <header className="plus-appbar">
        <button onClick={() => navigate(-1)} aria-label="Retour" className="import-back" style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--surface2)", display: "grid", placeItems: "center", flexShrink: 0, border: "none", cursor: "pointer" }}>
          <Icon name="back" size={17} />
        </button>
        <h1>Formule</h1>
      </header>

      <main className="plus-stage" data-elastic-scroll>
        <div className="plus-layout plus-layout--split">
          {isPlus ? (
            <>
              {/* Rail gauche : récap de l'abonnement (desktop) */}
              <section className="plus-account">
                <span className="plus-badge-wrap"><PlusBadge size="lg" /></span>
                <span className="plus-account-eyebrow">
                  <Icon name="check" size={16} color="var(--ok)" /> Abonnement actif
                </span>
                <h2 className="plus-account-title">Merci d'être là.</h2>
                {!adminAccess && (
                  <p className="plus-account-lede">
                    Ton abonnement <strong>Cardamome+</strong> est actif. Tu profites de tout, sans limite de recettes ni d'imports.
                  </p>
                )}

                {adminAccess ? (
                  <div className="plus-account-admin">
                    <span className="plus-account-admin-chip"><Icon name="shield" size={20} color="var(--admin)" /></span>
                    <div className="plus-account-admin-body">
                      <div className="plus-account-admin-t">
                        Accès complet
                        <span className="plus-account-admin-tag">Compte admin</span>
                      </div>
                      <p>Tu as accès à toutes les fonctionnalités de Cardamome+ via ton compte administrateur. Aucun abonnement Stripe n'est rattaché à ce compte.</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {subscription.active && (
                      <div className="plus-summary">
                        <div className="plus-summary-row">
                          <span className="plus-summary-k">Formule</span>
                          <span className="plus-summary-v">Cardamome+{planLabel ? ` · ${planLabel}` : ""}</span>
                        </div>
                        {planPrice && (
                          <div className="plus-summary-row">
                            <span className="plus-summary-k">Prix</span>
                            <span className="plus-summary-v">
                              {planPrice.amount}
                              <small>{subscription.plan === "yearly" ? "par an · 4,17 €/mois" : "par mois"}</small>
                            </span>
                          </div>
                        )}
                        {subscription.currentPeriodEnd && (
                          <div className="plus-summary-row">
                            <span className="plus-summary-k">{subscription.cancelAtPeriodEnd ? "Fin de l'abonnement" : "Renouvellement"}</span>
                            <span className="plus-summary-v">{fmtDay(subscription.currentPeriodEnd)}</span>
                          </div>
                        )}
                        {subscription.since && (
                          <div className="plus-summary-row">
                            <span className="plus-summary-k">Membre depuis</span>
                            <span className="plus-summary-v">{fmtMonth(subscription.since)}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {subscription.cancelAtPeriodEnd && subscription.currentPeriodEnd && (
                      <div className="plus-account-endnote">
                        Ton abonnement se termine le <strong>{fmtDay(subscription.currentPeriodEnd)}</strong>. Tu gardes l'accès complet jusque là.
                        <button type="button" onClick={onManage}>Réactiver</button>
                      </div>
                    )}

                    <div className="plus-cta-rail">{renderManage()}</div>
                    <p className="plus-reassure">
                      <Icon name="lock" size={13} />
                      {subscription.channel === "play"
                        ? "Abonnement géré via Google Play. Résiliable à tout moment."
                        : "Facturation gérée par Stripe. Résiliable à tout moment."}
                    </p>
                  </>
                )}
              </section>

              {/* Zone droite : ce que tu débloques (comparatif recyclé en une colonne) */}
              <section className="plus-unlocked" aria-label="Fonctionnalités incluses">
                <div className="plus-highlight" aria-hidden="true" />
                <div className="plus-thead">
                  <span className="plus-col">Fonctionnalité</span>
                  <span className="plus-col plus-col--plus plus-col--center">
                    <span className="plus-col-name">Cardamome+</span>
                    <span className="plus-col-tag">Inclus</span>
                  </span>
                </div>
                {FEATURES.map((f) => (
                  <div key={f.label} className={`plus-row${f.free !== true ? " plus-row--diff" : ""}`}>
                    <span className="plus-feat">{f.label}</span>
                    <span className="plus-cell"><Cell value={f.plus} accent /></span>
                  </div>
                ))}
              </section>
            </>
          ) : (
            <>
              {/* Rail de vente : pitch + tarif + CTA (desktop) */}
              <section className="plus-pitch">
                <span className="plus-badge-wrap"><PlusBadge size="lg" /></span>
                <h2 className="plus-title">Passe à la vitesse supérieure</h2>
                <p className="plus-lede">
                  Débloque l'<strong>import intelligent de recettes</strong> (depuis un lien, une photo de livre ou un texte collé) et gagne un temps fou à saisir tes recettes.
                </p>

                <div className="plus-pricing">
                  <div className="plus-toggle" ref={toggleRef} role="tablist" aria-label="Périodicité">
                    <span className="plus-thumb" ref={thumbRef} aria-hidden="true" />
                    <button ref={monthlyRef} role="tab" aria-selected={billing === "monthly"} onClick={() => setBilling("monthly")} className={`plus-toggle-btn${billing === "monthly" ? " is-on" : ""}`}>
                      Mensuel
                    </button>
                    <button ref={yearlyRef} role="tab" aria-selected={billing === "yearly"} onClick={() => setBilling("yearly")} className={`plus-toggle-btn${billing === "yearly" ? " is-on" : ""}`}>
                      Annuel <span className="plus-save">-17%</span>
                    </button>
                  </div>
                  <div className="plus-price">
                    <span className="plus-price-amount">{price.amount}</span>
                    <span className="plus-price-per">{price.per}</span>
                  </div>
                  {price.note && <div className="plus-price-note">{price.note}</div>}
                </div>

                <div className="plus-cta-rail">{renderCta()}</div>

                <p className="plus-reassure">
                  <Icon name="lock" size={13} />
                  {paymentReady
                    ? <span>Paiement sécurisé via Stripe · résiliable à tout moment · <a href="/legal/sales" onClick={e => { e.preventDefault(); navigate("/legal/sales"); }} className="plus-reassure-link">CGV</a></span>
                    : "L'abonnement Cardamome+ arrive bientôt. Les imports intelligents restent en accès limité en attendant."}
                </p>
              </section>

              {/* Comparatif : tableau + bande d'accent (desktop) */}
              <section className="plus-compare" aria-label="Comparatif des plans">
                <div className="plus-highlight" aria-hidden="true" />
                <div className="plus-thead">
                  <span className="plus-col">Fonctionnalité</span>
                  <span className="plus-col plus-col--center">Plan gratuit</span>
                  <span className="plus-col plus-col--plus plus-col--center">
                    <span className="plus-col-name">Cardamome+</span>
                    <span className="plus-col-tag">Recommandé</span>
                  </span>
                </div>
                {FEATURES.map((f) => (
                  <div key={f.label} className={`plus-row${!f.free ? " plus-row--diff" : ""}`}>
                    <span className="plus-feat">{f.label}</span>
                    <span className="plus-cell"><Cell value={f.free} /></span>
                    <span className="plus-cell"><Cell value={f.plus} accent /></span>
                  </div>
                ))}
              </section>
            </>
          )}
        </div>
      </main>

      {/* CTA collé en bas, mobile uniquement (doublé dans les deux états depuis que
          l'abonné a aussi un CTA dans le rail). Rien à rendre en accès admin. */}
      {!adminAccess && (
        <div className="plus-cta-bar plus-cta-bar--doubled">
          {isPlus ? renderManage() : renderCta()}
        </div>
      )}
    </div>
  );
}
