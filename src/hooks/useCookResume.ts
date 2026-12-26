import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { readCookProgress } from "@/lib/cookSession/cookProgressStore.js";

/**
 * Rouvre le pas à pas interrompu malgré l'utilisateur (app tuée en veille) : un
 * démarrage à froid ramène à l'accueil, on repart de là vers la recette. Un lien de
 * lancement, ou tout autre écran demandé, a priorité.
 *
 * @param uid - Utilisateur connecté.
 * @param recipes - Recettes connues : on attend que la recette soit chargée.
 */
export function useCookResume(uid: string, recipes: readonly { id: string }[]): void {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [pendingId, setPendingId] = useState<string | null>(() => {
    const progress = pathname === "/home" ? readCookProgress("main") : null;
    return progress && !progress.left && progress.uid === uid ? progress.recipeId : null;
  });
  const known = pendingId !== null && recipes.some(r => r.id === pendingId);

  useEffect(() => {
    if (pendingId === null) return;
    if (pathname !== "/home") { setPendingId(null); return; }
    if (known) navigate(`/recipes/${pendingId}/cookmode`, { state: { originPath: "/home" } });
  }, [pendingId, known, pathname, navigate]);
}
