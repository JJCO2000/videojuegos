import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "rifts:001:baseEffect": {
    baseEffect: x => `IP gain ${formatX(x, 2, 2)}`
  },
  "rifts:002:description": {
    description: () => `Uncap Replicanti and make its unlock and upgrades ${formatX(1e130)} cheaper`
  },
  "rifts:003:formatEffect": {
    formatEffect: x => `EP gain ${formatX(x, 2, 2)}`
  },
  "rifts:004:baseEffect": {
    baseEffect: x => `Replicanti speed ${formatX(x, 2, 2)}`
  },
  "rifts:005:formatEffect": {
    formatEffect: x => `1st Infinity Dimension ${formatX(x, 2, 2)}`
  },
  "rifts:006:description": {
    description: () => `When Replicanti exceeds ${format(DC.E1300)},
          all Galaxies are ${formatPercents(0.1)} more effective`
  },
  "rifts:007:formatEffect": {
    formatEffect: x => `Max RG count +${formatInt(x)}`
  },
  "rifts:008:baseEffect": {
    baseEffect: x => `Time Dimensions ${formatX(x, 2, 2)}`
  },
  "rifts:009:description": {
    description: () => `You gain ${formatPercents(0.01)} of your EP gained on Eternity per second`
  },
  "rifts:010:baseEffect": {
    baseEffect: x => `EP formula: log(x)/${formatInt(308)} ➜ log(x)/${formatFloat(308 - x.toNumber(), 2)}`
  },
  "rifts:011:formatEffect": {
    formatEffect: x => `Dimension Boost power ${formatX(x, 2, 2)}`
  },
  "rifts:012:formatEffect": {
    formatEffect: x => `Infinity Dimensions ${formatX(x)}`
  },
  "rifts:013:baseEffect": {
    baseEffect: x => `All Dimensions ${formatPow(x, 2, 3)}`
  },
  "rifts:014:description": {
    description: () => `Dilated Time gain becomes Tachyon Particles ${formatPow(1.4, 1, 1)}`
  },
  "rifts:015:formatEffect": {
    formatEffect: x => `Infinity Power Conversion ${formatX(x, 2, 2)}`
  }
});
