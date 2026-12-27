import type { ReactNode } from "react";
import { TABS } from "../../constants/tabs.js";
import { PageStage } from "../ui/PageStage.jsx";
import { tabSlideDirection } from "@/lib/ui/pageTransition.js";

const TAB_ORDER = TABS.map(t => t.id);

interface TabStageProps {
  tab: string;
  /** Glissement latéral entre onglets de la barre (mobile) ; sinon, entrée en fondu. */
  slide: boolean;
  children: ReactNode;
}

/** Scène des onglets : joue la transition d'une page à l'autre à chaque changement. */
export function TabStage({ tab, slide, children }: TabStageProps) {
  return (
    <PageStage pageKey={tab} transition="tab" stageClass={slide ? "tab-stage" : undefined} restClass="page-enter"
      directionOf={(from, to) => (slide ? tabSlideDirection(TAB_ORDER, from, to) : null)}>
      {children}
    </PageStage>
  );
}
