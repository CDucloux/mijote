import { describe, it, expect } from "vitest";
import { ingredientPhrase } from "@/lib/food/ingredientPhrase.js";

describe("ingredientPhrase", () => {
  it.each([
    [1, "gousse", "ail", "1 gousse d'ail"],
    [2, "gousse", "ail", "2 gousses d'ail"],
    [800, "g", "tomate", "800g de tomates"],
    [300, "g", "oignon", "300g d'oignons"],
    [300, "g", "oignon jaune", "300g d'oignons jaunes"],
    [250, "g", "petit oignon blanc", "250g de petits oignons blancs"],
    [1, "kg", "pomme de terre", "1kg de pommes de terre"],
    [500, "g", "Oignon grelot", "500g d'oignons grelots"],
    [1, "botte", "carotte", "1 botte de carottes"],
  ])("lie %s %s %s", (amount, unit, name, expected) => {
    expect(ingredientPhrase(amount, unit, name)).toBe(expected);
  });

  it("laisse au singulier ce qui ne se compte pas, et les portions d'une pièce", () => {
    expect(ingredientPhrase(200, "g", "beurre")).toBe("200g de beurre");
    expect(ingredientPhrase(500, "g", "courge butternut")).toBe("500g de courge butternut");
    expect(ingredientPhrase(20, "g", "ail")).toBe("20g d'ail");
    expect(ingredientPhrase(3, "tranche", "citron")).toBe("3 tranches de citron");
    expect(ingredientPhrase(1, "cuillère à soupe", "huile d'olive")).toBe("1 cuillère à soupe d'huile d'olive");
  });

  it("respecte le h aspiré, le y, les accents décomposés et la ligature", () => {
    expect(ingredientPhrase(200, "g", "haricot vert")).toBe("200g de haricots verts");
    expect(ingredientPhrase(10, "g", "harissa")).toBe("10g de harissa");
    expect(ingredientPhrase(1, "pot", "yaourt nature")).toBe("1 pot de yaourt nature");
    expect(ingredientPhrase(100, "g", "e\u0301chalote")).toBe("100g d'échalotes");
    expect(ingredientPhrase(50, "g", "œuf")).toBe("50g d'œuf");
  });

  it("n'ajoute aucune liaison à la pièce", () => {
    expect(ingredientPhrase(0.5, "", "poivron rouge")).toBe("½ poivron rouge");
    expect(ingredientPhrase(3, null, "poivron rouge")).toBe("3 poivrons rouges");
  });

  it("supporte les données manquantes", () => {
    expect(ingredientPhrase(null, "g", "sel")).toBe("sel");
    expect(ingredientPhrase("", "", "sel")).toBe("sel");
    expect(ingredientPhrase(2, "g", null)).toBe("2g");
  });
});
