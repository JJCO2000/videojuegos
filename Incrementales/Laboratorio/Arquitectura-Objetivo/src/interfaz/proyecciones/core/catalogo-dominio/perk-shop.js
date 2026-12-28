import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "perk-shop:001:description": {
    description: () => `Increase pre-instability Glyph levels by ${formatPercents(0.05)}`
  },
  "perk-shop:002:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "perk-shop:003:formatCost": {
    formatCost: value => format(value, 2)
  },
  "perk-shop:004:formatEffect": {
    formatEffect: value => formatX(value, 2)
  },
  "perk-shop:005:formatCost": {
    formatCost: value => format(value, 2)
  },
  "perk-shop:006:formatEffect": {
    formatEffect: value => formatX(value, 2)
  },
  "perk-shop:007:formatCost": {
    formatCost: value => format(value, 2)
  },
  "perk-shop:008:description": {
    description: () => `Infinity Dimension, Time Dimension, Dilation,
      and Replicanti autobuyers are ${formatX(2)} faster.`
  },
  "perk-shop:009:formatEffect": {
    formatEffect: value => formatX(value, 2)
  },
  "perk-shop:010:formatCost": {
    formatCost: value => format(value, 2)
  },
  "perk-shop:011:description": {
    description: () => `Receive a Music Glyph of a random type that is ${formatPercents(0.8)} of your highest level.
      (Try clicking it!)`
  },
  "perk-shop:012:formatCost": {
    formatCost: value => formatInt(value)
  },
  "perk-shop:013:formatCost": {
    formatCost: value => formatInt(value)
  }
});
