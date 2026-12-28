/** Catalogue complet : nom de l'ingrédient dans la base, fonction de dessin. */
import { vegetables } from "./vegetables.mjs";
import { fruits } from "./fruits.mjs";
import { plants } from "./plants.mjs";
import { dairy } from "./dairy.mjs";
import { animals } from "./animals.mjs";
import { grainArt } from "./grains.mjs";
import { pantry } from "./pantry.mjs";
import { extras } from "./extras.mjs";

export const ART = { ...vegetables, ...fruits, ...plants, ...dairy, ...animals, ...grainArt, ...pantry, ...extras };
