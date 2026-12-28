import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "ec-time-studies:001:formatValue": {
    formatValue: value => formatInt(Math.floor(value.toNumber()))
  },
  "ec-time-studies:002:formatValue": {
    formatValue: value => formatInt(Math.floor(value.toNumber()))
  },
  "ec-time-studies:003:formatValue": {
    formatValue: value => format(value)
  },
  "ec-time-studies:004:formatValue": {
    formatValue: value => format(value)
  },
  "ec-time-studies:005:formatValue": {
    formatValue: value => format(value)
  },
  "ec-time-studies:006:formatValue": {
    formatValue: value => format(value)
  }
});
