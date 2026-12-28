import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "eternity-upgrades:001:description": {
    description: () => `Infinity Dimension multiplier based on unspent Eternity Points (x+${formatInt(1)})`
  },
  "eternity-upgrades:002:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-upgrades:003:description": {
    description: () => `Infinity Dimension multiplier based on Eternities
      ((x/${formatInt(200)})^log4(${formatInt(2)}x), softcap at ${format(1e5)} Eternities)`
  },
  "eternity-upgrades:004:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-upgrades:005:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-upgrades:006:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-upgrades:007:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-upgrades:008:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  }
});
