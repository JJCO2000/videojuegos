import { domainPresentation } from "@/motor/comandos/core/data-presentation.js";

import { DC } from "../../../../../generales/core/constants.js";
import { TextPresentation } from "@/motor/comandos/core/presentation-ports.js";

export const pelleStrikes = {
  infinity: {
    id: 1,
    requirementDescription: "Reach Infinity",
    penaltyDescription: () => domainPresentation("strikes:001:penaltyDescription")(),
    rewardDescription: () => `Unlock ${TextPresentation.wordCycle(PelleRifts.vacuum.name)}
      and get a permanent Infinity Autobuyer`,
    rift: () => PelleRifts.vacuum
  },
  powerGalaxies: {
    id: 2,
    requirementDescription: "Power-up Galaxies",
    penaltyDescription: () => domainPresentation("strikes:002:penaltyDescription")(),
    rewardDescription: () => `Unlock ${TextPresentation.wordCycle(PelleRifts.decay.name)}`,
    rift: () => PelleRifts.decay
  },
  eternity: {
    id: 3,
    requirementDescription: "Reach Eternity",
    penaltyDescription: () => domainPresentation("strikes:003:penaltyDescription")(),
    rewardDescription: () => `Unlock ${TextPresentation.wordCycle(PelleRifts.chaos.name)}`,
    rift: () => PelleRifts.chaos
  },
  ECs: {
    id: 4,
    requirementDescription: () => domainPresentation("strikes:004:requirementDescription")(),
    penaltyDescription: () => domainPresentation("strikes:005:penaltyDescription")(),
    rewardDescription: () => `Unlock ${TextPresentation.wordCycle(PelleRifts.recursion.name)}`,
    rift: () => PelleRifts.recursion
  },
  dilation: {
    id: 5,
    requirementDescription: "Dilate Time",
    penaltyDescription: "Time Dilation is permanently active",
    rewardDescription: () => `Keep the Time Dilation study across Armageddon, boost Remnant gain, and unlock
      ${TextPresentation.wordCycle(PelleRifts.paradox.name)}`,
    rift: () => PelleRifts.paradox
  }
};
