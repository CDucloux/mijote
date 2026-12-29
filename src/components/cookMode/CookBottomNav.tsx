import { Icon } from "../ui/Icon.jsx";

interface CookBottomNavProps {
  /** Repère affiché au centre (« Aperçu », « 3 / 8 »). */
  position: string;
  /** Libellé du bouton d'avance (« Suivant » par défaut). */
  nextLabel?: string;
  first: boolean;
  last: boolean;
  /** Avance refusée (préparations de base à finir). */
  blocked: boolean;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

/** Barre du bas du pas à pas : précédent, repère, suivant ou terminer. */
export function CookBottomNav({ position, nextLabel = "Suivant", first, last, blocked, onPrev, onNext, onFinish }: CookBottomNavProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px calc(14px + max(env(safe-area-inset-bottom) - 8px, 0px))", background: "var(--surface)", borderTop: "1px solid var(--border)", flexShrink: 0 }}>
      <button className="btn btn-ghost btn-pill" style={{ flex: 1 }} onClick={onPrev} disabled={first} title="Précédent (flèche ←)">
        <Icon name="back" size={16} /> Précédent
      </button>
      <span style={{ fontSize: 12, color: "var(--text3)", minWidth: 60, textAlign: "center" }}>{position}</span>
      {last
        ? <button className="btn btn-primary btn-pill btn-flat" style={{ flex: 1, background: "var(--ok)" }} onClick={onFinish}><Icon name="check" size={16} /> Terminé !</button>
        : <button className="btn btn-primary btn-pill btn-flat" style={{ flex: 1 }} onClick={onNext} disabled={blocked} title="Suivant (flèche →)">{nextLabel} <Icon name="forward" size={16} /></button>}
    </div>
  );
}
