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
import { refinedCheese } from "./refined-cheese.mjs";
import { refinedDough } from "./refined-dough.mjs";
import { refinedPasta } from "./refined-pasta.mjs";
import { refinedFish } from "./refined-fish.mjs";
import { refinedMeat } from "./refined-meat.mjs";
import { refinedField } from "./refined-field.mjs";
import { refinedOrchard } from "./refined-orchard.mjs";
import { refinedBerries } from "./refined-berries.mjs";
import { refinedRoots } from "./refined-roots.mjs";
import { refinedHarvest } from "./refined-harvest.mjs";
import { refinedNuts } from "./refined-nuts.mjs";

export const ART = { ...vegetables, ...fruits, ...plants, ...dairy, ...animals, ...grainArt, ...pantry, ...extras, ...refinedSeafood, ...refinedLand, ...refinedGarden, ...refinedLarder, ...refinedGreens, ...refinedButcher, ...refinedCheese, ...refinedDough, ...refinedPasta, ...refinedFish, ...refinedMeat, ...refinedField, ...refinedOrchard, ...refinedBerries, ...refinedRoots, ...refinedHarvest, ...refinedNuts };
