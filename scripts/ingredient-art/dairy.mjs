/** Produits laitiers et œufs : chaque fromage a sa coupe, sa pâte et sa croûte. */
import { F, S, E, R, at, ball, dk, dots } from "./kit.mjs";
import { bottle, tub } from "./families.mjs";

/** Persillage : taches bleues irrégulières. */
const milk = cap => bottle("milk", "#f7f4ea", { cap, label: "", air: [22, "#dfe8e4"] }) + F("M17 40H47V50H17Z", cap) + F("M41 40H47V50H41Z", dk(cap, 0.2)) + S("M22 45H36", "#fdf8ea", 2.200);
const pot = (c, o) => tub(c, "#fbf6ea", o);

export const dairy = {
  "Crème fraîche": () => pot("#6f8fa6", { band: R(8, 38, 50, 12, 0, "#f6f1e2") + R(43, 38, 20, 12, 0, "#dcd4c0"), top: at(43, 14, 38, 1, F("M-2 6V-14H2V6Z", "#aeb8b6") + E(0, 9, 5, 7, "#c9d1cf") + E(0, 9, 3.500, 5.400, "#fbf6ea")) }),
  "Lait demi-écrémé": () => milk("#4f7fb0"),
  "Lait entier": () => milk("#c8433a"),
  "Mascarpone": () => pot("#c8433a", { band: R(8, 38, 50, 12, 0, "#f6f1e2") + R(43, 38, 20, 12, 0, "#dcd4c0") + F("M20 44C24 39 30 39 36 44C30 48 24 48 20 44Z", "#e0a23e"), top: dots([[24, 18], [31, 15], [38, 20], [29, 22], [36, 25]], 1, "#7a4a2c") }),
  "Skyr": () => tub("#4a5563", "#fdfaf2", { band: R(8, 38, 50, 11, 0, "#8fb3c9") + F("M20 49L26 40L31 46L35 41L42 49Z", "#f6f5ee"), top: ball(26, 15, 4.500, 4.500, "#4d62a0") + ball(36, 14, 4.500, 4.500, "#4d62a0") + ball(32, 20, 4.500, 4.500, "#5a70b0") }),
  "Yaourt à la Grecque": () => tub("#f3efe3", "#fffdf6", { band: S("M8 41H16V46H24V41H32V46H40V41H48V46H56", "#3f73a8", 2.600) + S("M8 33H56M10 53H56", "#3f73a8", 1.700), top: at(39, 13, 30, 0.560, leafSprig("#8aa055")) }),
};
function leafSprig(c = "#6f8f45") { return S("M0 0V-34", dk(c, 0.2), 2.200) + [[-8, -58], [-8, 58], [-17, -52], [-17, 52], [-26, -40], [-26, 40], [-33, 0]].map(([y, r]) => at(0, y, r, 0.42, F("M0 0C-8-4-9-20 0-29C9-20 8-4 0 0Z", c))).join(""); }
