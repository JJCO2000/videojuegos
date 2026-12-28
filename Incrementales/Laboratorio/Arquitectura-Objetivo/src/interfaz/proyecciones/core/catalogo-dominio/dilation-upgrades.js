import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "dilation-upgrades:001:description": {
    description: () =>
      ((SingularityMilestone.dilatedTimeFromSingularities.canBeApplied || Achievement(187).canBeApplied)
        ? `${formatX(2 * Effects.product(
          SingularityMilestone.dilatedTimeFromSingularities,
          Achievement(187)
        ), 2, 2)} Dilated Time gain`
        : "Double Dilated Time gain")
  },
  "dilation-upgrades:002:formatEffect": {
    formatEffect: value => {
      const nonInteger = SingularityMilestone.dilatedTimeFromSingularities.canBeApplied ||
        Achievement(187).canBeApplied;
      return formatX(value, 2, nonInteger ? 2 : 0);
    }
  },
  "dilation-upgrades:003:formatCost": {
    formatCost: value => format(value, 2)
  },
  "dilation-upgrades:004:formatEffect": {
    formatEffect: effect => {
      if (effect === 0) return `${formatX(getTachyonGalaxyMult(effect), 4, 4)}`;
      const nextEffect = effect === Math.pow(0.8, 37) ? 0 : 0.8 * effect;
      return `${formatX(getTachyonGalaxyMult(effect), 4, 4)} ➜
        Next: ${formatX(getTachyonGalaxyMult(nextEffect), 4, 4)}`;
    }
  },
  "dilation-upgrades:005:formatCost": {
    formatCost: value => format(value, 2)
  },
  "dilation-upgrades:006:description": {
    description: () => {
      if (Pelle.isDoomed) return `Multiply the amount of Tachyon Particles gained by ${formatInt(1)}`;
      if (Enslaved.isRunning) return `Multiply the amount of Tachyon Particles gained
      by ${Math.pow(3, Enslaved.tachyonNerf).toFixed(2)}`;
      return "Triple the amount of Tachyon Particles gained";
    }
  },
  "dilation-upgrades:007:formatEffect": {
    formatEffect: value => formatX(value, 2)
  },
  "dilation-upgrades:008:formatCost": {
    formatCost: value => format(value, 2)
  },
  "dilation-upgrades:009:description": {
    description: () => `Gain twice as many Tachyon Galaxies, up to ${formatInt(500)} base Galaxies`
  },
  "dilation-upgrades:010:description": {
    description: () => {
      const rep10 = replicantiMult().pLog10();
      let multiplier = "0.1";
      if (rep10 > 9000) {
        const ratio = DilationUpgrade.tdMultReplicanti.effectValue.pLog10() / rep10;
        if (ratio < 0.095) {
          multiplier = ratio.toFixed(2);
        }
      }
      return `Time Dimensions are affected by Replicanti multiplier ${formatPow(multiplier, 1, 3)}, reduced
        effect above ${formatX(DC.E9000)}`;
    }
  },
  "dilation-upgrades:011:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "dilation-upgrades:012:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "dilation-upgrades:013:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "dilation-upgrades:014:description": {
    description: () => `Reduce the Dilation penalty (${formatPow(1.05, 2, 2)} after reduction)`
  },
  "dilation-upgrades:015:formatEffect": {
    formatEffect: value => `${format(value, 2, 1)}/sec`
  },
  "dilation-upgrades:016:description": {
    description: () => `${formatX(5)} Dilated Time gain`
  },
  "dilation-upgrades:017:formatEffect": {
    formatEffect: value => formatX(value, 2)
  },
  "dilation-upgrades:018:formatCost": {
    formatCost: value => format(value, 2)
  },
  "dilation-upgrades:019:formatEffect": {
    formatEffect: value => `${formatX(value, 2)} ➜ ${formatX(value + 1, 2)}`
  },
  "dilation-upgrades:020:formatCost": {
    formatCost: value => format(value, 2)
  },
  "dilation-upgrades:021:formatEffect": {
    formatEffect: value => `${formatPow(value, 2, 2)} ➜ ${formatPow(value + 0.03, 2, 2)}`
  },
  "dilation-upgrades:022:formatCost": {
    formatCost: value => format(value, 2)
  },
  "dilation-upgrades:023:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  }
});
