import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "pelle-upgrades:001:formatEffect": {
    formatEffect: x => formatX(x, 2, 2)
  },
  "pelle-upgrades:002:formatEffect": {
    formatEffect: x => formatX(x, 2, 2)
  },
  "pelle-upgrades:003:formatEffect": {
    formatEffect: x => formatInt(x)
  },
  "pelle-upgrades:004:formatEffect": {
    formatEffect: x => `+${format(x, 2, 2)}`
  },
  "pelle-upgrades:005:formatEffect": {
    formatEffect: x => formatX(x, 2, 2)
  }
});
