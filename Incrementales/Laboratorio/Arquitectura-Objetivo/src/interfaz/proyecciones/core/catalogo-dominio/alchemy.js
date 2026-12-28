import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "alchemy:001:formatEffect": {
    formatEffect: value => `Antimatter Dimension multipliers ${formatPow(value, 4, 4)}`
  },
  "alchemy:002:formatEffect": {
    formatEffect: value => `Infinity Dimension multipliers ${formatPow(value, 4, 4)}`
  },
  "alchemy:003:formatEffect": {
    formatEffect: value => `Time Dimension multipliers ${formatPow(value, 4, 4)}`
  },
  "alchemy:004:formatEffect": {
    formatEffect: value => `Replication speed is increased by ${formatX(value, 2, 2)}`
  },
  "alchemy:005:formatEffect": {
    formatEffect: value => `Dilated Time production is increased by ${formatX(value, 2, 2)}`
  },
  "alchemy:006:formatEffect": {
    formatEffect: value => `Replicanti interval increases slower ${formatX(1.2, 1, 1)} ➜
      ${formatX(value, 4, 4)} per ${format(Number.MAX_VALUE, 2)}`
  },
  "alchemy:007:formatEffect": {
    formatEffect: value => `Eternity generation ${formatPow(value, 4, 4)}`
  },
  "alchemy:008:formatEffect": {
    formatEffect: value => `All Dimensions ${formatX(value)}`
  },
  "alchemy:009:formatEffect": {
    formatEffect: value => `All Antimatter Dimension multipliers are ${formatPow(1.05, 2, 2)}
      if they are above ${format(value)} `
  },
  "alchemy:010:formatEffect": {
    formatEffect: value => `Tachyon Galaxies are ${formatPercents(value, 2, 2)} stronger
      per ${format(DC.E1E6)} Replicanti`
  },
  "alchemy:011:formatEffect": {
    formatEffect: value => `Relic Shard gain is multiplied ${formatX(value, 2, 2)}`
  },
  "alchemy:012:formatEffect": {
    formatEffect(value) {
      return `Alchemy Reaction efficiency ${formatPercents(0.3)} ➜ ${formatPercents(value, 2, 2)}
        ${(!Achievement(175).isUnlocked && value >= 1) ? " (Capped)" : ""}`;
    }
  },
  "alchemy:013:formatEffect": {
    formatEffect: value => `All Dimensions ${formatPow(Ra.momentumValue, 4, 4)}, increasing by
      ${format(0.005 * Achievement(175).effectOrDefault(1), 3, 3)}
      per real-time hour after the resource is unlocked, up to a maximum of ${formatPow(value, 4, 4)}`
  },
  "alchemy:014:formatEffect": {
    formatEffect: value => `Refined Glyphs also give ${formatPercents(value, 2)} of their value ` +
      "to all other base resources"
  },
  "alchemy:015:formatEffect": {
    formatEffect: value => `Infinity Points multiplied by Replicanti${formatPow(value, 2, 3)}`
  },
  "alchemy:016:formatEffect": {
    formatEffect: value => `Multiply Antimatter Dimensions by Reality Machines${formatPow(value, 2, 2)}`
  },
  "alchemy:017:formatEffect": {
    formatEffect: value => `Generate ${format(value, 2, 2)} Realities and Perk Points per second`
  },
  "alchemy:018:formatEffect": {
    formatEffect: value => `Tesseracts are +${formatPercents(value, 2, 2)} stronger`
  },
  "alchemy:019:formatEffect": {
    formatEffect: value => `Each Reality simulates ${format(value, 2, 3)} additional Realities, giving all
      the same rewards as if it was amplified`
  },
  "alchemy:020:formatEffect": {
    formatEffect: value => `Any Alchemy Reaction has a ${formatPercents(value, 2, 2)}
      chance of triggering again`
  },
  "alchemy:021:formatEffect": {
    formatEffect: value => `Consume all Reality Resource to create a level ${formatInt(value)} Reality Glyph`
  }
});
