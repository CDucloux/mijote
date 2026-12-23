import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { TABS } from "../../constants/tabs.js";
import { captureLeavingPage, settleAnimations, slideOut, tabSlideDirection, type LeavingPage, type TabSlideDirection } from "@/lib/ui/tabSlide.js";

const TAB_ORDER = TABS.map(t => t.id);
const COLUMN: CSSProperties = { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" };

interface TabPageProps {
  direction: TabSlideDirection | null;
  stageRef: RefObject<HTMLDivElement | null>;
  leavingRef: RefObject<LeavingPage | null>;
  children: ReactNode;
}

function TabPage({ direction, stageRef, leavingRef, children }: TabPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);

  // Le nettoyage d'un effet de layout passe AVANT que React ne détache le DOM de la
  // page démontée, et avant l'effet de la page entrante : c'est là qu'elle se transmet.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const leaving = leavingRef.current;
    leavingRef.current = null;
    if (direction && stageRef.current && leaving && leaving.node !== page) {
      slideOut(stageRef.current, leaving, direction);
      // Les cartes ne montent pas en cascade pendant que la page glisse de côté.
      settleAnimations(page, ".slide-up");
    }
    return () => { leavingRef.current = captureLeavingPage(page); };
  }, [direction, stageRef, leavingRef]);

  return <div ref={pageRef} className={direction ? `tab-page--${direction}` : "page-enter"} style={COLUMN}>{children}</div>;
}

interface TabStageProps {
  tab: string;
  /** Glissement latéral entre onglets de la barre (mobile) ; sinon, entrée en fondu. */
  slide: boolean;
  children: ReactNode;
}

/** Scène des onglets : joue la transition d'une page à l'autre à chaque changement. */
export function TabStage({ tab, slide, children }: TabStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef<LeavingPage | null>(null);
  const [trail, setTrail] = useState<{ tab: string; from: string | null }>({ tab, from: null });
  if (trail.tab !== tab) setTrail({ tab, from: trail.tab });

  return (
    <div ref={stageRef} className={slide ? "tab-stage" : undefined} style={COLUMN}>
      <TabPage key={tab} direction={slide ? tabSlideDirection(TAB_ORDER, trail.from, tab) : null} stageRef={stageRef} leavingRef={leavingRef}>
        {children}
      </TabPage>
    </div>
  );
}
