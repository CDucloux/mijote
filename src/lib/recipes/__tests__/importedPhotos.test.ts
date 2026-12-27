import { describe, it, expect, vi } from "vitest";
import { embeddedImageBlob, hostEmbeddedPhotos, isEmbeddedImage, mergeImportedRecipes } from "../importedPhotos.js";
import type { SavedRecipe } from "@/lib/types.js";

const PHOTO = `data:image/jpeg;base64,${btoa("photo")}`;
const recipe = (id: string, name: string, image = ""): SavedRecipe => ({ id, name, image } as SavedRecipe);

describe("embeddedImageBlob", () => {
  it("décode une photo, refuse le reste", () => {
    expect(embeddedImageBlob(PHOTO)).toMatchObject({ size: 5, type: "image/jpeg" });
    for (const bad of ["data:image/svg+xml;base64,PHN2Zz4=", "data:text/html;base64,YQ==", "data:image/jpeg;base64,", "data:image/jpeg;base64,***"]) expect(embeddedImageBlob(bad)).toBeNull();
    expect(isEmbeddedImage("https://x.fr/a.jpg")).toBe(false);
    expect(isEmbeddedImage(undefined)).toBe(false);
  });
});

describe("mergeImportedRecipes", () => {
  it("ajoute les nouvelles, complète la photo manquante, sans toucher au reste", () => {
    const existing = [{ ...recipe("a", "Polenta"), notes: "à moi" } as SavedRecipe, recipe("b", "Torta", "https://x/b.jpg")];
    const merge = mergeImportedRecipes(existing, [recipe("n1", " polenta ", "u1"), recipe("n2", "Torta", "u2"), recipe("n3", "Caprese")]);
    expect(merge.recipes.map(r => [r.id, r.image])).toEqual([["n3", ""], ["a", "u1"], ["b", "https://x/b.jpg"]]);
    expect(merge.recipes[1]).toHaveProperty("notes", "à moi");
    expect([merge.added.length, merge.completed.length, merge.duplicates]).toEqual([1, 1, 1]);
  });
  it("rien de neuf : même référence", () => {
    const existing = [recipe("a", "Polenta")];
    expect(mergeImportedRecipes(existing, [recipe("n", "Polenta")]).recipes).toBe(existing);
  });
});

describe("hostEmbeddedPhotos", () => {
  it("n'envoie que les photos utiles et ne laisse aucune image embarquée", async () => {
    const upload = vi.fn().mockResolvedValueOnce("https://stock/1.jpg").mockRejectedValueOnce(new Error("réseau"));
    const { recipes, failed } = await hostEmbeddedPhotos(
      [recipe("1", "A", PHOTO), recipe("2", "B", PHOTO), recipe("3", "Inutile", PHOTO), recipe("4", "Lien", "https://x/4.jpg"), recipe("5", "C", "data:image/jpeg;base64,***")],
      r => r.name !== "Inutile", upload,
    );
    expect(recipes.map(r => r.image)).toEqual(["https://stock/1.jpg", "", "", "https://x/4.jpg", ""]);
    expect(upload).toHaveBeenCalledTimes(2);
    expect(failed).toBe(2);
  });
});
