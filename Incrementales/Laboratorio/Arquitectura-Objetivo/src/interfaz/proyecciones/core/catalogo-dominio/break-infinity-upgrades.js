import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "break-infinity-upgrades:001:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "break-infinity-upgrades:002:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "break-infinity-upgrades:003:description": {
    description: () => `All Galaxies are ${formatPercents(0.5)} stronger`
  },
  "break-infinity-upgrades:004:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "break-infinity-upgrades:005:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "break-infinity-upgrades:006:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "break-infinity-upgrades:007:formatEffect": {
    formatEffect: value => {
      if (value === Number.MAX_VALUE && !Pelle.isDoomed) return "No Infinity generation";
      let infinities = DC.D1;
      infinities = infinities.timesEffectsOf(
        RealityUpgrade(5),
        RealityUpgrade(7),
        Ra.unlocks.continuousTTBoost.effects.infinity
      );
      infinities = infinities.times(getAdjustedGlyphEffect("infinityinfmult"));
      const timeStr = Time.bestInfinity.totalMilliseconds <= 50
        ? `${TimeSpan.fromMilliseconds(100).toStringShort()} (capped)`
        : `${Time.bestInfinity.times(2).toStringShort()}`;
      return `${quantify("Infinity", infinities)} every ${timeStr}`;
    }
  },
  "break-infinity-upgrades:008:afterEC": {
    afterEC: () => (EternityChallenge(11).completions > 0
      ? `After EC11: ${formatX(Player.tickSpeedMultDecrease, 2, 2)}`
      : ""
    )
  },
  "break-infinity-upgrades:009:afterEC": {
    afterEC: () => (EternityChallenge(6).completions > 0
      ? `After EC6: ${formatX(Player.dimensionMultDecrease, 2, 2)}`
      : ""
    )
  },
  "break-infinity-upgrades:010:description": {
    description: () => {
      let generation = `Generate ${formatInt(5 * player.infinityRebuyables[2])}%`;
      if (!BreakInfinityUpgrade.ipGen.isCapped) {
        generation += ` ➜ ${formatInt(5 * (1 + player.infinityRebuyables[2]))}%`;
      }
      return `${generation} of your best IP/min from your last 10 Infinities`;
    }
  },
  "break-infinity-upgrades:011:formatEffect": {
    formatEffect: value => `${format(value, 2, 1)} IP/min`
  }
});

registerDomainPresentation({
  "break-infinity-upgrades:manual:default-effect": {
    formatEffect: (value, config) => {
        const afterECText = config.afterEC ? config.afterEC() : "";
        return value === config.maxUpgrades
          ? `Currently: ${formatX(10 - value)} ${afterECText}`
          : `Currently: ${formatX(10 - value)} | Next: ${formatX(10 - value - 1)}`;
      }
  }
});
