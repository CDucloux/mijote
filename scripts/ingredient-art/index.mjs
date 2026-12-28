/** Catalogue complet : nom de l'ingrédient dans la base, fonction de dessin. */
import { vegetables } from "./vegetables.mjs";
import { fruits } from "./fruits.mjs";
import { plants } from "./plants.mjs";
import { dairy } from "./dairy.mjs";
import { animals } from "./animals.mjs";
import { grainArt } from "./grains.mjs";
import { pantry } from "./pantry.mjs";
import { extras } from "./extras.mjs";
import { refinedSeafood } from "./refined-seafood.mjs";
import { refinedLand } from "./refined-land.mjs";
import { refinedGarden } from "./refined-garden.mjs";
import { refinedLarder } from "./refined-larder.mjs";
import { refinedGreens } from "./refined-greens.mjs";
import { refinedButcher } from "./refined-butcher.mjs";

export const ART = { ...vegetables, ...fruits, ...plants, ...dairy, ...animals, ...grainArt, ...pantry, ...extras, ...refinedSeafood, ...refinedLand, ...refinedGarden, ...refinedLarder, ...refinedGreens, ...refinedButcher };
