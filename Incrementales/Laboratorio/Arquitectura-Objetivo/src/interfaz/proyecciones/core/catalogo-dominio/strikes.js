import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";
import { TextPresentation } from "@/motor/comandos/core/presentation-ports.js";

registerDomainPresentation({
  "strikes:001:penaltyDescription": {
    penaltyDescription: () => `Antimatter Dimensions are raised to ${formatPow(0.5, 1, 1)}`
  },
  "strikes:002:penaltyDescription": {
    penaltyDescription: () => `Infinity Dimensions are raised to ${formatPow(0.5, 1, 1)}`
  },
  "strikes:003:penaltyDescription": {
    penaltyDescription: () => `Replicanti speed slows down even more above ${format(DC.E2000)}`
  },
  "strikes:004:requirementDescription": {
    requirementDescription: () => `Reach ${formatInt(115)} TT`
  },
  "strikes:005:penaltyDescription": {
    penaltyDescription: () => `In Eternity Challenges, ${TextPresentation.wordCycle(PelleRifts.vacuum.name)}
      IP multiplier is only ${formatPercents(0.3)} as strong and capped at ${formatPercents(0.15)}
      of the goal`
  }
});
