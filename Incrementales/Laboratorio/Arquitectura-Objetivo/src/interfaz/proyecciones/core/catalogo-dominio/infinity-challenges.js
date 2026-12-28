import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "infinity-challenges:001:description": {
    description: () => `${formatX(1.3, 1, 1)} on all Infinity Dimensions for each Infinity Challenge completed`
  },
  "infinity-challenges:002:formatEffect": {
    formatEffect: value => formatX(value, 1, 1)
  },
  "infinity-challenges:003:description": {
    description: () => `Dimensional Sacrifice happens automatically every ${formatInt(400)} milliseconds once you have
      an 8th Antimatter Dimension.`
  },
  "infinity-challenges:004:description": {
    description: () =>
      `Tickspeed upgrades are always ${formatX(1)}. For every Tickspeed upgrade purchase, you instead get a static
      multiplier on all Antimatter Dimensions which increases based on Antimatter Galaxies.`
  },
  "infinity-challenges:005:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-challenges:006:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-challenges:007:description": {
    description: () =>
      `only the latest bought Antimatter Dimension's production is normal. All other Antimatter Dimensions
      produce less (${formatPow(0.25, 2, 2)}).`
  },
  "infinity-challenges:008:description": {
    description: () => `All Antimatter Dimension multipliers become multiplier${formatPow(1.05, 2, 2)}`
  },
  "infinity-challenges:009:description": {
    description: () =>
        `All Galaxies are ${formatPercents(0.1)} stronger and reduce the requirements for them
        and Dimension Boosts by ${formatInt(1)}`
  },
  "infinity-challenges:010:description": {
    description: () =>
      `exponentially rising matter divides the multiplier on all of your Antimatter Dimensions
      once you have at least ${formatInt(1)} 2nd Antimatter Dimension.`
  },
  "infinity-challenges:011:formatEffect": {
    formatEffect: value => `/${format(value, 1, 2)}`
  },
  "infinity-challenges:012:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "infinity-challenges:013:description": {
    description: () => {
      // Copied from DimBoost.power; this is the base amount before any multipliers. Post-eternity this isn't
      // necessarily 2.5x by the time the player sees this challenge; it's probably most accurate to say what it
      // currently is, and this phrasing avoids 10x ➜ 10x with the old description.
      const mult = Effects.max(
        2,
        InfinityUpgrade.dimboostMult,
        InfinityChallenge(7).reward,
        TimeStudy(81)
      );
      return `you cannot buy Antimatter Galaxies. Base Dimension Boost multiplier is increased to a maximum
        of ${formatX(10)}. (Current base multiplier: ${formatX(mult, 2, 1)})`;
    }
  },
  "infinity-challenges:014:description": {
    description: () => `Dimension Boost multiplier is increased to a minimum of ${formatX(4)}`
  },
  "infinity-challenges:015:description": {
    description: () =>
      `AD production rapidly and continually drops over time. Purchasing Antimatter Dimension or Tickspeed
        upgrades sets production back to ${formatPercents(1)} before it starts dropping again.`
  },
  "infinity-challenges:016:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  }
});
