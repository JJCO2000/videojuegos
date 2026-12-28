import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "infinity-upgrades:001:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-upgrades:002:formatEffect": {
    formatEffect: value => formatPow(value, 4, 4)
  },
  "infinity-upgrades:003:formatEffect": {
    formatEffect: value => formatX(value, 1, 1)
  },
  "infinity-upgrades:004:formatEffect": {
    formatEffect: value => formatPow(value, 4, 4)
  },
  "infinity-upgrades:005:formatEffect": {
    formatEffect: value => formatX(value, 1, 1)
  },
  "infinity-upgrades:006:formatEffect": {
    formatEffect: value => formatPow(value, 4, 4)
  },
  "infinity-upgrades:007:formatEffect": {
    formatEffect: value => formatX(value, 1, 1)
  },
  "infinity-upgrades:008:formatEffect": {
    formatEffect: value => formatPow(value, 4, 4)
  },
  "infinity-upgrades:009:formatEffect": {
    formatEffect: value => formatX(value, 1, 1)
  },
  "infinity-upgrades:010:formatEffect": {
    formatEffect: value => formatPow(value, 4, 4)
  },
  "infinity-upgrades:011:description": {
    description: () =>
      `Decrease the number of Dimensions needed for Dimension Boosts and Antimatter Galaxies by ${formatInt(9)}`
  },
  "infinity-upgrades:012:formatEffect": {
    formatEffect: value => `${formatX(value, 4, 4)}`
  },
  "infinity-upgrades:013:description": {
    description: () => `Increase the multiplier for buying ${formatInt(10)} Antimatter Dimensions`
  },
  "infinity-upgrades:014:formatEffect": {
    formatEffect: () => `${formatX(2, 0, 1)} ➜ ${formatX(2.2, 0, 1)}`
  },
  "infinity-upgrades:015:description": {
    description: () => `The multiplier for buying ${formatInt(10)} Antimatter Dimensions gains ` +
        "a power effect based on Teresa level"
  },
  "infinity-upgrades:016:formatEffect": {
    formatEffect: value => formatPow(value, 3, 3)
  },
  "infinity-upgrades:017:formatEffect": {
    formatEffect: value => `+${formatPercents(value - 1)}`
  },
  "infinity-upgrades:018:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-upgrades:019:formatEffect": {
    formatEffect: value => formatPow(value, 4, 4)
  },
  "infinity-upgrades:020:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-upgrades:021:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-upgrades:022:formatEffect": {
    formatEffect: () => `${formatX(2, 0, 1)} ➜ ${formatX(2.5, 0, 1)}`
  },
  "infinity-upgrades:023:formatEffect": {
    formatEffect: value => formatPow(value, 3, 3)
  },
  "infinity-upgrades:024:description": {
    description: () => `Passively generate Infinity Points ${formatInt(10)} times slower than your fastest Infinity`
  },
  "infinity-upgrades:025:formatEffect": {
    formatEffect: value => {
      if (Teresa.isRunning || V.isRunning) return "Disabled in this reality";
      if (Pelle.isDoomed) return "Disabled";
      if (player.records.bestInfinity.time >= 999999999999) return "Too slow to generate";
      return `${format(value, 2)} every ${Time.bestInfinity.times(10).toStringShort()}`;
    }
  },
  "infinity-upgrades:026:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "infinity-upgrades:027:description": {
    description: () =>
      `Start every reset with ${formatInt(1)} Dimension Boost, automatically unlocking the 5th Antimatter Dimension`
  },
  "infinity-upgrades:028:description": {
    description: () =>
      `Start every reset with ${formatInt(2)} Dimension Boosts, automatically unlocking the 6th Antimatter Dimension`
  },
  "infinity-upgrades:029:description": {
    description: () =>
      `Start every reset with ${formatInt(3)} Dimension Boosts, automatically unlocking the 7th Antimatter Dimension`
  },
  "infinity-upgrades:030:description": {
    description: () =>
      `Start every reset with ${formatInt(4)} Dimension Boosts, automatically unlocking the 8th Antimatter Dimension;
      and an Antimatter Galaxy`
  },
  "infinity-upgrades:031:description": {
    description: () => (player.options.offlineProgress
      ? `Only while offline, gain ${formatPercents(0.5)} of your best IP/min without using Max All`
      : "This upgrade would give offline Infinity Point generation, but offline progress is currently disabled")
  },
  "infinity-upgrades:032:formatEffect": {
    formatEffect: value => `${format(value, 2, 2)} IP/min`
  },
  "infinity-upgrades:033:description": {
    description: () => `Multiply Infinity Points from all sources by ${formatX(2)}`
  },
  "infinity-upgrades:034:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  }
});
