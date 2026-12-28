import { finalSigil } from "../../../../../../interfaz/proyecciones/core/secret-formula/celestials/navigation-sigils/final-sigil.js";
import { galaxyIcon } from "../../../../../../interfaz/proyecciones/core/secret-formula/celestials/navigation-sigils/galaxy-icon.js";
import { alchemyResources } from "../../../../produccion/core/secret-formula/celestials/alchemy.js";
import { effarigUnlocks } from "./effarig";
import { enslaved } from "./enslaved";
import { pelleGalaxyGeneratorUpgrades } from "./galaxy-generator";
import { celestialNavigation } from "../../../../../../interfaz/proyecciones/core/secret-formula/celestials/navigation.js";
import { pelleUpgrades } from "./pelle-upgrades";
import { perkShop } from "./perk-shop";
import { ra } from "./ra";
import { pelleRifts } from "./rifts";
import { singularityMilestones } from "./singularity-milestones";
import { pelleStrikes } from "./strikes";
import { teresa } from "./teresa";
import { quotes } from "../../../../../../interfaz/proyecciones/core/secret-formula/celestials/quotes/index.js";
import { v } from "./v";

export const celestials = {
  effarig: {
    unlocks: effarigUnlocks
  },
  alchemy: {
    resources: alchemyResources
  },
  pelle: {
    galaxyGeneratorUpgrades: pelleGalaxyGeneratorUpgrades,
    strikes: pelleStrikes,
    upgrades: pelleUpgrades,
    rifts: pelleRifts
  },
  descriptions: {},
  enslaved,
  navigation: celestialNavigation,
  navSigils: {
    ...galaxyIcon,
    ...finalSigil
  },
  perkShop,
  ra,
  singularityMilestones,
  teresa,
  quotes,
  v
};
