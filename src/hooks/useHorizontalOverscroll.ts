import { useEffect, useRef } from "react";

/**
 * Overscroll horizontal « stretch » : effet élastique commun sur mobile (WhatsApp,
 * Maps…). Quand une rangée scrollable horizontalement atteint son début/sa fin et
 * qu'on continue de tirer, le contenu se décale légèrement puis revient en ressort.
 * Écrit directement dans le DOM (transform sur `contentRef`), listeners natifs
 * (touchmove non passif pour `preventDefault` au bord).
 *
 * @param options - Réglages.
 * @param options.max - Décalage maximal en pixels (défaut 72).
 * @param options.disabled - Désactive l'effet.
 * @param options.stretch - `true` : étirement `scaleX` ancré au bord tiré (rubber-band
 *   « à la iOS », plus les éléments sont loin du bord plus ils s'écartent), idéal
 *   pour des rangées de pills/texte. `false` (défaut) : simple `translateX`, idéal
 *   pour des rangées d'images (pas de distorsion).
 * @returns `scrollRef` (conteneur `overflow-x`) et `contentRef` (enfant transformé,
 *   idéalement `min-width: 100%`).
 */
export function useHorizontalOverscroll<T extends HTMLElement = HTMLElement>({ max = 72, disabled = false, stretch = false }: { max?: number; disabled?: boolean; stretch?: boolean } = {}) {
  const scrollRef = useRef<T | null>(null);
  const contentRef = useRef<T | null>(null);

  useEffect(() => {
    const el = scrollRef.current, inner = contentRef.current;
    if (!el || !inner || disabled) return;
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Calque GPU gardé EN PERMANENCE, pas seulement pendant le geste : retiré au
    // relâcher, il ferait redessiner la rangée à l'échelle 1, d'où un saut des icônes et du texte.
    inner.style.willChange = "transform";

    const damp = (d: number, m: number): number => m * (1 - Math.exp(-d / m)); // résistance croissante
    // Pas d'effet si la rangée tient sans déborder (rien à « sur-défiler »).
    const scrollable = (): boolean => el.scrollWidth > el.clientWidth + 1;
    const atStart = (): boolean => el.scrollLeft <= 0;
    const atEnd = (): boolean => el.scrollLeft >= el.scrollWidth - el.clientWidth - 1;

    let dragging = false, x0 = 0, y0 = 0, axis: "x" | "y" | null = null, edge: "start" | "end" | "scroll" | null = null, pull = 0;
    const apply = (spring: boolean): void => {
      inner.style.transition = spring ? "transform 0.44s cubic-bezier(0.22,1,0.36,1)" : "none";
      if (stretch) {
        // Étirement horizontal : origine au bord ANCRÉ (opposé au sens du tirage).
        // Au repos, on revient à scaleX(1) en GARDANT l'origine → le ressort part de
        // l'échelle courante sans re-ancrage instantané (plus de flicker au relâcher).
        if (!pull) { inner.style.transform = inner.style.transform ? "scaleX(1)" : ""; return; }
        const w = inner.scrollWidth || el.clientWidth || 1;
        // Étirement DOUX et BORNÉ : plafonné à 5 % quelle que soit la largeur.
        const scale = 1 + Math.min(0.05, Math.abs(pull) / (w * 2));
        inner.style.transformOrigin = pull > 0 ? "left center" : "right center";
        inner.style.transform = `scaleX(${scale.toFixed(4)})`;
      } else {
        inner.style.transform = pull ? `translateX(${pull.toFixed(2)}px)` : "";
      }
    };
    const onDown = (e: TouchEvent): void => { dragging = true; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; axis = null; edge = null; pull = 0; };
    const onMove = (e: TouchEvent): void => {
      if (!dragging) return;
      const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
      if (!axis) { if (Math.abs(dx) > 8 || Math.abs(dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
      if (axis !== "x") return;
      if (!edge) edge = scrollable() && atStart() && dx > 0 ? "start" : scrollable() && atEnd() && dx < 0 ? "end" : "scroll";
      // Le bord est verrouillé au 1er mouvement ; on n'étire QUE dans son sens.
      // Si le doigt repart dans l'autre sens, `pull` retombe à 0 (pas d'explosion :
      // `damp` n'est jamais appelé avec une valeur négative → plus de stretch sans limite).
      if (edge === "start") { pull = dx > 0 ? damp(dx, max) : 0; apply(false); if (e.cancelable) e.preventDefault(); }
      else if (edge === "end") { pull = dx < 0 ? -damp(-dx, max) : 0; apply(false); if (e.cancelable) e.preventDefault(); }
    };
    const onUp = (): void => {
      if (!dragging) return;
      dragging = false;
      if (edge === "start" || edge === "end") { pull = 0; apply(true); }
      axis = null; edge = null;
    };

    el.addEventListener("touchstart", onDown, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onUp, { passive: true });
    el.addEventListener("touchcancel", onUp, { passive: true });
    return () => {
      inner.style.willChange = "";
      el.removeEventListener("touchstart", onDown);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onUp);
      el.removeEventListener("touchcancel", onUp);
    };
  }, [max, disabled, stretch]);

  return { scrollRef, contentRef };
}
