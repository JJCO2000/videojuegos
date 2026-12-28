import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "eternity-challenges:001:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-challenges:002:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-challenges:003:description": {
    description: () => `Increase the multiplier for buying ${formatInt(10)} Antimatter Dimensions`
  },
  "eternity-challenges:004:formatEffect": {
    formatEffect: value => `+${format(value, 2, 2)}`
  },
  "eternity-challenges:005:formatRestriction": {
    formatRestriction: restriction => (restriction === 0
      ? "without any Infinities"
      : `in ${quantifyInt("Infinity", restriction)} or less`)
  },
  "eternity-challenges:006:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-challenges:007:description": {
    description: () => `Antimatter Galaxy cost increase scaling starts immediately (normally at ${formatInt(100)}
      Galaxies). Dimension Boost costs scaling is massively increased.`
  },
  "eternity-challenges:008:formatEffect": {
    formatEffect: value => `${formatInt(value)} AG later`
  },
  "eternity-challenges:009:formatEffect": {
    formatEffect: value => {
        const total = Math.round(Player.dimensionMultDecrease + Effects.sum(EternityChallenge(6).reward)) - value;
        return `-${format(value, 2, 1)} (${formatX(total, 2, 1)} total)`;
      }
  },
  "eternity-challenges:010:formatEffect": {
    formatEffect: value => `${format(value, 2, 1)} per second`
  },
  "eternity-challenges:011:description": {
    description: () => `you can only upgrade Infinity Dimensions ${formatInt(50)} times and Replicanti
      upgrades ${formatInt(40)} times. Infinity Dimension and Replicanti upgrade autobuyers are disabled.`
  },
  "eternity-challenges:012:formatEffect": {
    formatEffect: value => formatPercents(value, 2)
  },
  "eternity-challenges:013:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "eternity-challenges:014:formatEffect": {
    formatEffect: value => {
        // Since TS31 is already accounted for in the effect prop, we need to "undo" it to display the base value here
        const mult = formatX(value, 2, 1);
        return TimeStudy(31).canBeApplied
          ? `${formatX(value.pow(1 / TimeStudy(31).effectValue), 2, 1)} (After TS31: ${mult})`
          : mult;
      }
  },
  "eternity-challenges:015:formatEffect": {
    formatEffect: value => {
        const total = Math.round(Player.tickSpeedMultDecrease + Effects.sum(EternityChallenge(11).reward)) - value;
        return `-${format(value, 2, 2)} (${formatX(total, 2, 2)} total)`;
      }
  },
  "eternity-challenges:016:formatRestriction": {
    formatRestriction: restriction => `in ${quantify("in-game second", restriction, 0, 1)} or less.`
  },
  "eternity-challenges:017:formatEffect": {
    formatEffect: value => `x${formatPow(value, 3, 3)}`
  }
});

registerDomainPresentation({
  "eternity-challenges:manual:10-description": {
    description: (specialInfinityGlyphDisabledEffectText) => {
      let description = `Time Dimensions and Infinity Dimensions are disabled. You gain an immense boost from
        Infinities to Antimatter Dimensions (Infinities${formatPow(950)}). ${specialInfinityGlyphDisabledEffectText()}`;
      EternityChallenge(10).applyEffect(v => description += ` Currently: ${formatX(v, 2, 1)}`);
      return description;
    }
  },
  "eternity-challenges:manual:12-description": {
    description: (specialInfinityGlyphDisabledEffectText) => (PlayerProgress.realityUnlocked()
      ? `the game runs ×${formatInt(1000)} slower; all other game speed effects are disabled. The goal must be reached
        within a certain amount of time or you will fail the Challenge. ${specialInfinityGlyphDisabledEffectText()}`
      : `the game runs ×${formatInt(1000)} slower. The goal must be reached
        within a certain amount of time or you will fail the Challenge.`)
  }
});
