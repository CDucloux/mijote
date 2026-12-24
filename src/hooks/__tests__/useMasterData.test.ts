// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useMasterData } from "../useMasterData.js";

const PHOTO = "https://img.test/tomate.png";

describe("useMasterData : dessins d'ingrédients", () => {
  it("montre le dessin mais n'enregistre que la photo après une édition admin", () => {
    const { result } = renderHook(() => useMasterData(true));
    act(() => result.current.setMasterDB(prev => ({ ...prev, ingredients: [{ id: "a", name: "Tomate", image: PHOTO }] })));
    const shown = result.current.ingredientDB[0];
    expect(shown.image).toBe("/ingredients/tomate.svg");

    act(() => result.current.setIngredientDB(prev => prev.map(() => ({ ...shown, description: "Mûre à point" }))));
    expect(result.current.masterDB.ingredients).toEqual([{ id: "a", name: "Tomate", image: PHOTO, description: "Mûre à point" }]);
  });
});
