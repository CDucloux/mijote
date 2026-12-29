import { Icon } from "../ui/Icon.jsx";
import { BaseIcon } from "../ui/BaseIcon.jsx";
import { IngImage } from "../ui/Img.jsx";
import { capitalize } from "@/lib/format.js";
import { sectionPosition, sectionSummary, type CookSection } from "@/lib/cookSession/cookPages.js";
import { ingredientView } from "@/lib/cookSession/misEnPlace.js";
import type { CookStepViewProps } from "./CookStepView.jsx";
import "../../styles/cook-section.css";

interface CookSectionCoverProps extends Pick<CookStepViewProps, "mult" | "displayQty" | "getIngImage" | "recipesById"> {
  section: CookSection;
}

/**
 * Page d'annonce d'une partie de la recette : ce qui vient de se terminer, le nom de
 * la partie, le temps qu'elle prend et les ingrédients à sortir avant de commencer.
 */
export function CookSectionCover({ section, mult, displayQty, getIngImage, recipesById }: CookSectionCoverProps) {
  const { name, resumed, previous, finished, ingredients } = section;
  return (
    <div className="cook-section">
      {previous && <div className="cook-section__previous"><Icon name="check" size={16} color="currentColor" /> Terminé : {previous}</div>}
      <div className="cook-section__position">{sectionPosition(section)}</div>
      <h2 className="cook-section__title">{name}</h2>
      <p className="cook-section__summary">{sectionSummary(section)}</p>

      {ingredients.length > 0 && (
        <>
          <h3 className="cook-section__label">À sortir maintenant</h3>
          <ul className="cook-section__ingredients">
            {ingredients.map(ing => {
              const view = ingredientView(ing, recipesById, getIngImage);
              return (
                <li key={ing.id}>
                  {view.isBase ? <span className="cook-section__base"><BaseIcon size={26} /></span> : <IngImage src={view.image} alt="" size={52} />}
                  <span>{capitalize(view.name)}</span>
                  <span className="cook-section__qty">{displayQty(ing, Number(ing.amount) * (mult || 1))}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {ingredients.length === 0 && !resumed && finished.length > 0 && (
        <>
          <h3 className="cook-section__label">Déjà fait</h3>
          <ul className="cook-section__finished">
            {finished.map(done => <li key={done}><Icon name="check" size={18} color="currentColor" /> {done}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}
