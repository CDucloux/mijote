import { useEffect } from "react";
import { rememberLoadedImage, wasImageLoaded } from "@/lib/ui/imageLoad.js";

/**
 * Charge et décode des images avant qu'elles ne soient à l'écran, pour qu'une page
 * suivante les montre d'emblée, sans anneau ni fondu pendant la transition.
 *
 * @param sources - Sources à préparer (vides ignorées).
 */
export function usePreloadedImages(sources: readonly (string | undefined)[]): void {
  const key = [...new Set(sources)].filter(Boolean).join("\n");
  useEffect(() => {
    for (const src of key.split("\n")) {
      if (!src || wasImageLoaded(src)) continue;
      const image = new Image();
      image.referrerPolicy = "no-referrer";
      image.src = src;
      image.decode().then(() => rememberLoadedImage(src), () => { });
    }
  }, [key]);
}
