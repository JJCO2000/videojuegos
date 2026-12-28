import { cosmeticGlyphs, glyphTypes } from "../../../../produccion/core/secret-formula/reality/glyph-types.js";
import { perkConnections, perks } from "./perks";

import { automator } from "../../../../automatizacion/core/secret-formula/reality/automator.js";
import { glyphCosmeticSets } from "../../../../produccion/core/secret-formula/reality/glyph-cosmetics.js";
import { glyphEffects } from "../../../../produccion/core/secret-formula/reality/glyph-effects.js";
import { glyphSacrifice } from "../../../../produccion/core/secret-formula/reality/glyph-sacrifices.js";
import { imaginaryUpgrades } from "./imaginary-upgrades";
import { realityUpgrades } from "./reality-upgrades";

export const reality = {
  automator,
  cosmeticGlyphs,
  glyphCosmeticSets,
  glyphEffects,
  glyphSacrifice,
  glyphTypes,
  imaginaryUpgrades,
  perks,
  perkConnections,
  upgrades: realityUpgrades
};
