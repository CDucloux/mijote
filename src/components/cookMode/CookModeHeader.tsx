import { Icon } from "../ui/Icon.jsx";
import { BaseIcon } from "../ui/BaseIcon.jsx";
import { fmtElapsed } from "@/lib/format.js";
import { companionText, type CookParticipant } from "@/lib/cookSession/together.js";
import { segmentFills } from "@/lib/cookSession/cookPages.js";
import { ParticipantAvatar } from "./ParticipantAvatar.jsx";
import type { VoiceStatus } from "../../hooks/useVoiceControl.js";


/** Autre membre du foyer en cuisine : où il en est dans le pas à pas. */
export interface CookCompanion {
  participant: CookParticipant;
  /** Progression de sa page (0-100), comme la barre de l'utilisateur. */
  progress: number;
  /** Libellé de sa page (« Étape 4 »). */
  label: string;
}

interface CookModeHeaderProps {
  recipeName: string | undefined;
  /** Pas à pas d'une préparation de base, ouvert depuis la recette principale. */
  isNested: boolean;
  /** Libellé de la page courante (« Mise en place », « Étape 2 / 5 »…). */
  pageLabel: string;
  /** Secondes écoulées depuis le lancement (chrono masqué en imbriqué, ou absent hors pas à pas). */
  elapsed?: number;
  progress: number;
  /** Nombre d'étapes de chaque partie : la barre se découpe en autant de morceaux. */
  segments?: readonly number[];
  /** Cuisiner à deux : l'autre membre, posé sur la barre de progression. */
  companions?: CookCompanion[];
  /** Cuisiner à deux, hors ligne : l'autre membre ne voit plus notre position. */
  offline?: boolean;
  onClose: () => void;
  /** Mode mains libres : bouton micro (sans support, il explique au clic). */
  /** `status` anime le micro (il s'agite quand il entend une voix), sans texte à l'écran. */
  voice?: { supported: boolean; active: boolean; status: VoiceStatus | null; toggle: () => void };
  /** Ouvre l'aide des commandes vocales (bouton affiché tant que le mode est actif). */
  onVoiceHelp?: () => void;
}

/** En-tête du pas à pas : fermeture, titre, page courante, chrono global et progression. */
export function CookModeHeader({ recipeName, isNested, pageLabel, elapsed, progress, segments = [1], companions = [], offline = false, onClose, voice, onVoiceHelp }: CookModeHeaderProps) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "calc(16px + max(env(safe-area-inset-top) - 8px, 0px)) 20px 16px", background: "var(--surface)", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <button className="cook-close-btn ripple" onClick={onClose} style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--surface2)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name={isNested ? "back" : "close"} size={18} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {isNested && <span style={{ display: "inline-flex", alignItems: "center", marginRight: 6 }}><BaseIcon size={14} /></span>}
            {recipeName}
          </div>
          <div style={{ fontSize: 12, color: "var(--text3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {pageLabel}
            {offline
              ? <span style={{ color: "var(--text2)" }}> · Hors ligne : ton binôme ne te voit plus</span>
              : companions.map(c => <span key={c.participant.uid} style={{ color: "var(--text2)" }}> · {companionText(c.participant, c.label)}</span>)}
          </div>
        </div>
        {voice?.active && onVoiceHelp && (
          <button className="cook-voice-btn ripple" onClick={onVoiceHelp} title="Commandes vocales" aria-label="Voir les commandes vocales">
            <Icon name="help" size={18} />
          </button>
        )}
        {voice && (
          <button className={`cook-voice-btn ripple${voice.active ? " on ripple-light" : ""}${voice.status === "hearing" ? " hearing" : ""}`} onClick={voice.toggle} aria-pressed={voice.active}
            title={voice.active ? "Couper le mode mains libres" : "Mains libres : « suivant », « répète », « minuteur », « pause », « stop »"}
            aria-label={voice.active ? "Couper le mode mains libres" : "Activer le mode mains libres"}>
            <Icon name="mic" size={18} weight={voice.active ? "fill" : "regular"} />
          </button>
        )}
        {/* Chrono global : temps écoulé depuis le lancement de la recette. */}
        {!isNested && elapsed != null && (
          <div title="Temps écoulé depuis le lancement" style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, padding: "6px 11px", borderRadius: 999, background: "var(--surface2)", fontVariantNumeric: "tabular-nums" }}>
            <Icon name="clock" size={14} color="var(--accent)" />
            <span style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "0.02em", color: "var(--text)" }}>{fmtElapsed(elapsed)}</span>
          </div>
        )}
      </div>

      <div style={{ position: "relative", height: segments.length > 1 ? 5 : 3, display: "flex", gap: 3, flexShrink: 0, zIndex: 1 }}>
        {segmentFills(segments, progress).map((fill, i) => (
          <div key={i} style={{ flex: `${segments[i]} 1 0`, background: "var(--surface2)" }}>
            <div style={{ height: "100%", background: "var(--accent)", width: `${fill}%`, transition: "width 0.4s ease" }} />
          </div>
        ))}
        {/* L'autre membre glisse sur la barre au fil de ses étapes. */}
        {companions.map(c => (
          <span key={c.participant.uid} style={{ position: "absolute", top: "50%", left: `${c.progress}%`, transform: "translate(-100%, -50%)", transition: "left 0.5s cubic-bezier(0.34, 1.3, 0.5, 1)", display: "inline-flex" }}>
            <ParticipantAvatar participant={c.participant} size={18} />
          </span>
        ))}
      </div>
    </>
  );
}
