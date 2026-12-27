import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { captureLeavingPage, playLeavingPage, settleAnimations, type LeavingPage, type PageDirection, type PageTransition } from "@/lib/ui/pageTransition.js";
import "../../styles/page-turn.css";

const COLUMN: CSSProperties = { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" };

interface StagedPageProps {
  transition: PageTransition;
  direction: PageDirection | null;
  restClass?: string;
  stageRef: RefObject<HTMLDivElement | null>;
  leavingRef: RefObject<LeavingPage | null>;
  children: ReactNode;
}

function StagedPage({ transition, direction, restClass, stageRef, leavingRef, children }: StagedPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);

  // Le nettoyage d'un effet de layout passe AVANT que React ne détache le DOM de la
  // page démontée, et avant l'effet de la page entrante : c'est là qu'elle se transmet.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const leaving = leavingRef.current;
    leavingRef.current = null;
    if (direction && stageRef.current && leaving && leaving.node !== page) {
      playLeavingPage(stageRef.current, leaving, direction, transition);
      // Les cartes ne montent pas en cascade pendant que la page se déplace.
      settleAnimations(page, ".slide-up");
    }
    return () => { leavingRef.current = captureLeavingPage(page); };
  }, [transition, direction, stageRef, leavingRef]);

  return <div ref={pageRef} className={direction ? `${transition}-page--${direction}` : restClass} style={COLUMN}>{children}</div>;
}

interface PageStageProps<K extends string | number> {
  /** Identité de la page affichée : la transition joue quand elle change. */
  pageKey: K;
  transition: PageTransition;
  /** Sens du passage d'une page à l'autre, `null` pour ne pas le jouer. */
  directionOf: (from: K | null, to: K) => PageDirection | null;
  stageClass?: string;
  /** Classe de la page quand aucune transition ne joue. */
  restClass?: string;
  children: ReactNode;
}

/** Scène où une page remplace l'autre : garde la page quittée le temps de sa sortie. */
export function PageStage<K extends string | number>({ pageKey, transition, directionOf, stageClass, restClass, children }: PageStageProps<K>) {
  const stageRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef<LeavingPage | null>(null);
  const [trail, setTrail] = useState<{ current: K; from: K | null }>({ current: pageKey, from: null });
  if (trail.current !== pageKey) setTrail({ current: pageKey, from: trail.current });

  return (
    <div ref={stageRef} className={stageClass} style={COLUMN}>
      <StagedPage key={pageKey} transition={transition} direction={directionOf(trail.from, pageKey)} restClass={restClass} stageRef={stageRef} leavingRef={leavingRef}>
        {children}
      </StagedPage>
    </div>
  );
}
