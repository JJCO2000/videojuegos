import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "common-formatters:cost-2": {
    formatCost: c => format(c, 2)
  },
  "common-formatters:cost-2-0": {
    formatCost: value => format(value, 2, 0)
  },
  "common-formatters:integer-alias": {
    formatValue: formatInt
  }
});
