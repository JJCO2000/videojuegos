import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "perks:001:description": {
    get description() {
      return `Remove the achievement requirement from the Reality Study
      and allow you to choose from ${formatInt(4)} different Glyphs on Reality.`;
    }
  },
  "perks:002:description": {
    get description() {
      return `Start every reset with ${format(5e130)} antimatter.`;
    }
  },
  "perks:003:description": {
    get description() {
      return `Start every Eternity and Reality with ${format(5e15)} Infinity Points.`;
    }
  },
  "perks:004:description": {
    get description() {
      return `Start every Eternity and Reality with ${format(5e130)} Infinity Points.`;
    }
  },
  "perks:005:description": {
    get description() {
      return `Start every Reality with ${formatInt(10)} Eternity Points.`;
    }
  },
  "perks:006:shortDescription": {
    shortDescription: () => `Start with ${formatInt(10)} EP`
  },
  "perks:007:description": {
    get description() {
      return `Start every Reality with ${format(5000)} Eternity Points.`;
    }
  },
  "perks:008:description": {
    get description() {
      return `Start every Reality with ${format(5e9)} Eternity Points.`;
    }
  },
  "perks:009:shortDescription": {
    shortDescription: () => `Start with ${format(5e9)} EP`
  },
  "perks:010:description": {
    get description() {
      return `After unlocking Dilation, gain ${formatInt(10)} Tachyon Particles.`;
    }
  },
  "perks:011:shortDescription": {
    shortDescription: () => `Start with ${formatInt(10)} TP`
  },
  "perks:012:description": {
    get description() {
      return `Improve Time Study 122 to ${formatX(50)} Eternity Points and
        Time Study 142 to ${formatX(DC.E50)} Infinity Points.
        ${Pelle.isDoomed ? "" : `In addition, Time Study 132 also makes Replicanti ${format(3)} times faster.`}`;
    }
  },
  "perks:013:description": {
    get description() {
      return `The second row of Eternity Upgrades is automatically purchased
        at ${formatX(1e10)} times less than their original price.`;
    }
  },
  "perks:014:description": {
    get description() {
      return `Auto-unlocks Reality once you have ${format(DC.E4000)} Eternity Points
        and have unlocked Time Dimension 8.`;
    }
  },
  "perks:015:description": {
    get description() {
      return `Auto-complete one Eternity Challenge every ${formatInt(60)} minutes (real-time).
              ECs will be completed sequentially, requiring all previous
              ECs to be fully completed before progressing to the next EC.`;
    }
  },
  "perks:016:shortDescription": {
    shortDescription: () => `Auto-complete ECs every ${formatInt(60)} minutes`
  },
  "perks:017:description": {
    get description() {
      return `Auto-complete one Eternity Challenge every ${formatInt(40)} minutes (real-time).
        (${formatInt(20)} minute decrease)`;
    }
  },
  "perks:018:description": {
    get description() {
      return `Auto-complete one Eternity Challenge every ${formatInt(20)} minutes (real-time).
        (${formatInt(20)} minute decrease)`;
    }
  },
  "perks:019:shortDescription": {
    shortDescription: () => `Auto-complete ECs every ${formatInt(20)} minutes`
  },
  "perks:020:description": {
    get description() {
      return `Idle path multipliers start as if you have spent ${formatInt(15)} minutes in this Infinity/Eternity.`;
    }
  },
  "perks:021:description": {
    get description() {
      return `When buying the 3rd rebuyable Dilation Upgrade,
        multiply your current Tachyon Particle amount by ${formatFloat(1.5, 1)}.`;
    }
  },
  "perks:022:description": {
    get description() {
      return `When buying the 3rd rebuyable Dilation Upgrade,
        multiply your current Tachyon Particle amount by ${formatInt(2)}.`;
    }
  },
  "perks:023:description": {
    get description() {
      return `When buying the 3rd rebuyable Dilation Upgrade,
        multiply your current Tachyon Particle amount by ${formatFloat(2.5, 1)}.`;
    }
  },
  "perks:024:description": {
    get description() {
      return `When buying the 3rd rebuyable Dilation Upgrade,
        multiply your current Tachyon Particle amount by ${formatInt(3)}.`;
    }
  },
  "perks:025:shortDescription": {
    shortDescription: () => `${formatX(3)} TP upgrade applies retroactively`
  },
  "perks:026:description": {
    get description() {
      return `Infinity Dimension autobuyers work ${formatX(3)} faster.`;
    }
  },
  "perks:027:description": {
    get description() {
      return `Replicanti autobuyers work ${formatX(3)} faster.`;
    }
  },
  "perks:028:description": {
    get description() {
      return `Dilation Upgrade autobuyers work ${formatX(3)} faster.`;
    }
  },
  "perks:029:description": {
    get description() {
      return `Reduce the Achievement timer to ${formatInt(20)} minutes per
        Achievement (${formatInt(10)} minute decrease).`;
    }
  },
  "perks:030:shortDescription": {
    shortDescription: () => `Faster Achievements: every ${formatInt(20)} minutes`
  },
  "perks:031:description": {
    get description() {
      return `Reduce the Achievement timer to ${formatInt(12)} minutes per
        Achievement (${formatInt(8)} minute decrease).`;
    }
  },
  "perks:032:description": {
    get description() {
      return `Reduce the Achievement timer to ${formatInt(6)} minutes per
        Achievement (${formatInt(6)} minute decrease).`;
    }
  },
  "perks:033:description": {
    get description() {
      return `Reduce the Achievement timer to ${formatInt(2)} minutes per
        Achievement (${formatInt(4)} minute decrease).`;
    }
  },
  "perks:034:description": {
    get description() {
      return `Immediately unlock the first ${formatInt(13)} rows of Achievements
        and Reality no longer resets them.`;
    }
  }
});
