import { finalSigil } from "./navigation-sigils/final-sigil.js";
import { galaxyIcon } from "./navigation-sigils/galaxy-icon.js";
import { celestialNavigation } from "./navigation.js";
import { quotes } from "./quotes/index.js";

// The graphical database is composed separately from the progression data.
export const celestialPresentationData = {
  navigation: celestialNavigation,
  navSigils: { ...galaxyIcon, ...finalSigil },
  quotes
};
