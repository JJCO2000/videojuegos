import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "automator:001:shortDescription": {
    shortDescription: () => `+${formatInt(2)} per Reality, up to ${formatInt(50)} Realities`
  },
  "automator:002:shortDescription": {
    shortDescription: () => `Unlocking gives ${formatInt(10)} AP`
  }
});
