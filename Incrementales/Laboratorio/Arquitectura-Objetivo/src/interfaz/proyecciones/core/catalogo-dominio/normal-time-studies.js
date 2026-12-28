import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import Decimal from "break_infinity.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "normal-time-studies:001:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:002:description": {
    description: () => `Improve Replicanti multiplier formula to
      (log2(x)${formatPow(2)})+x${formatPow(0.032, 3, 3)}`
  },
  "normal-time-studies:003:formatEffect": {
    formatEffect: value => {
      const oldVal = Decimal.pow(Decimal.log2(Replicanti.amount.clampMin(1)), 2);
      const newVal = oldVal.plus(value);
      return formatX(newVal.div(oldVal).clampMin(1), 2, 2);
    }
  },
  "normal-time-studies:004:description": {
    description: () => `Base Replicanti interval limit ${formatInt(50)}ms ➜ ${formatInt(1)}ms`
  },
  "normal-time-studies:005:description": {
    description: () => `Powers up multipliers that are based on your Infinities (Bonuses${formatPow(4)})`
  },
  "normal-time-studies:006:formatEffect": {
    formatEffect: value => formatX(value, 2)
  },
  "normal-time-studies:007:description": {
    description: () => `All Galaxies give a ${formatX(DC.D1_2, 1, 1)} multiplier to Infinity Points gained`
  },
  "normal-time-studies:008:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:009:description": {
    description: () => `Antimatter Galaxy requirement increases by ${formatInt(52)}
      8th Dimensions instead of ${formatInt(60)}`
  },
  "normal-time-studies:010:description": {
    description: () => `You gain ${formatX(1e15)} more Infinity Points`
  },
  "normal-time-studies:011:description": {
    description: () => `You gain ${formatX(15)} more Eternity Points`
  },
  "normal-time-studies:012:description": {
    description: () => `You gain Replicanti ${formatInt(3)} times faster`
  },
  "normal-time-studies:013:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:014:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:015:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:016:description": {
    description: () => `Base Dimension Boost power becomes ${formatX(10)}`
  },
  "normal-time-studies:017:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:018:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:019:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:020:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:021:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:022:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:023:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:024:formatEffect": {
    formatEffect: value => formatX(value, 2, 0)
  },
  "normal-time-studies:025:description": {
    description: () => (Achievement(103).canBeApplied
      ? `Make the Infinity Point formula better log(x)/${formatFloat(307.8, 1)} ➜ log(x)/${formatInt(285)}`
      : `Make the Infinity Point formula better log(x)/${formatInt(308)} ➜ log(x)/${formatInt(285)}`)
  },
  "normal-time-studies:026:description": {
    description: () => (Perk.studyActiveEP.isBought
      ? `You gain ${formatX(50)} more Eternity Points`
      : `You gain more EP based on how fast your last ten Eternities
      were${PlayerProgress.realityUnlocked() ? " (real time)" : ""}`)
  },
  "normal-time-studies:027:formatEffect": {
    formatEffect: value => (Perk.studyActiveEP.isBought ? undefined : formatX(value, 1, 1))
  },
  "normal-time-studies:028:description": {
    description: () => (Perk.studyPassive.isBought
      ? `You gain ${formatX(50)} more Eternity Points`
      : `You gain ${formatX(35)} more Eternity Points`)
  },
  "normal-time-studies:029:formatEffect": {
    formatEffect: value => formatX(value, 1, 1)
  },
  "normal-time-studies:030:description": {
    description: () => (Achievement(138).isUnlocked
      ? `You can get ${formatPercents(0.5)} more Replicanti Galaxies`
      : `Automatic Replicanti Galaxies are disabled, but you can get ${formatPercents(0.5)} more`)
  },
  "normal-time-studies:031:description": {
    description: () => (Pelle.isDoomed
      ? `Replicanti Galaxies are ${formatPercents(0.4)} stronger`
      : `Replicanti Galaxies are ${formatPercents(0.4)} stronger and Replicanti are 
        ${Perk.studyPassive.isBought ? formatX(3) : formatX(1.5, 1, 1)} faster`)
  },
  "normal-time-studies:032:description": {
    description: () => (Achievement(138).isUnlocked
      ? `Replicanti Galaxies are ${formatPercents(0.5)} stronger`
      : `Replicanti are ${formatX(10)} slower until ${format(Number.MAX_VALUE, 2)}` +
    `, but Replicanti Galaxies are ${formatPercents(0.5)} stronger`)
  },
  "normal-time-studies:033:description": {
    description: () => (Perk.studyActiveEP.isBought
      ? `You gain ${formatX(DC.E45)} more Infinity Points`
      : "Multiplier to Infinity Points, which decays over this Infinity")
  },
  "normal-time-studies:034:formatEffect": {
    formatEffect: value => (Perk.studyActiveEP.isBought ? undefined : formatX(value, 2, 1))
  },
  "normal-time-studies:035:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:036:description": {
    description: () => `${formatX(1e4)} multiplier on all Time Dimensions`
  },
  "normal-time-studies:037:description": {
    description: () => `${formatX(DC.E616)} multiplier on all Antimatter Dimensions`
  },
  "normal-time-studies:038:description": {
    description: () => `${formatX(1e11)} multiplier on all Infinity Dimensions`
  },
  "normal-time-studies:039:description": {
    description: () => `Time Shard requirement for the next Tickspeed upgrade goes up slower
      ${formatX(1.33, 0, 2)} ➜ ${formatX(1.25, 0, 2)}`
  },
  "normal-time-studies:040:description": {
    description: () => `You gain ${formatPercents(0.01)} of your Infinity Points gained on crunch each second`
  },
  "normal-time-studies:041:description": {
    description: () => `After Eternity you permanently keep ${formatPercents(0.05)}
    of your Infinities as Banked Infinities`
  },
  "normal-time-studies:042:description": {
    description: () => (Enslaved.isRunning
      ? "There is not enough space in this Reality"
      : `Replicanti can go beyond ${format(replicantiCap(), 2, 1)}, but growth slows down at higher amounts`)
  },
  "normal-time-studies:043:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:044:description": {
    description: () => `Dimension Boost requirement scaling is reduced by ${formatInt(5)}`
  },
  "normal-time-studies:045:formatEffect": {
    formatEffect: value => `+${formatPercents(value - 1, 3)}`
  },
  "normal-time-studies:046:description": {
    description: () => `You gain Replicanti ${formatInt(20)} times faster`
  },
  "normal-time-studies:047:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:048:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:049:description": {
    description: () => `Dimension Boost costs scale by another ${formatInt(2)} less`
  },
  "normal-time-studies:050:description": {
    description: () => `Distant Galaxy cost scaling starts ${formatInt(7)} Galaxies later`
  },
  "normal-time-studies:051:description": {
    description() {
      const effect = TimeStudy(224).effectValue;
      return `Distant Galaxy cost scaling starts ${quantifyInt("Galaxy", effect)} later
        (${formatInt(1)} per ${formatInt(2000)} Dim Boosts)`;
    }
  },
  "normal-time-studies:052:formatEffect": {
    formatEffect: value => `+${formatInt(value)} RG`
  },
  "normal-time-studies:053:formatEffect": {
    formatEffect: value => `+${formatInt(value)} RG`
  },
  "normal-time-studies:054:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "normal-time-studies:055:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "normal-time-studies:056:formatEffect": {
    formatEffect: value => `+${formatPercents(value - 1, 3)}`
  },
  "normal-time-studies:057:formatEffect": {
    formatEffect: value => `/ ${format(value, 1, 2)}`
  },
  "normal-time-studies:058:formatEffect": {
    formatEffect: value => formatX(value, 2, 1)
  },
  "normal-time-studies:059:description": {
    description: () => `Distant Galaxy scaling threshold starts another ${formatInt(3000)} Antimatter Galaxies later`
  },
  "normal-time-studies:060:description": {
    description: () => `Gain ${formatPercents(0.5)} more extra Replicanti Galaxies from Time Studies 225 and 226,
      and from Effarig's Infinity`
  }
});

registerDomainPresentation({
  "normal-time-studies:manual:142-description": {
    description: (passiveIPMult) => `You gain ${formatX(passiveIPMult())} more Infinity Points`
  }
});
