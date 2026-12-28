import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "galaxy-generator:001:formatEffect": {
    formatEffect: x => `${format(x, 2, 2)}/s`
  },
  "galaxy-generator:002:formatEffect": {
    formatEffect: x => formatX(x, 2, 1)
  },
  "galaxy-generator:003:formatEffect": {
    formatEffect: x => formatX(x, 2)
  },
  "galaxy-generator:004:formatEffect": {
    formatEffect: x => formatX(x, 2)
  },
  "galaxy-generator:005:formatEffect": {
    formatEffect: x => formatX(x, 2)
  }
});
