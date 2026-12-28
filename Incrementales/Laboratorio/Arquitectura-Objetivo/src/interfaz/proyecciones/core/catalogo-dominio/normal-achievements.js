import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import Decimal from "break_infinity.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "normal-achievements:001:reward": {
    get reward() { return `Start with ${formatInt(100)} antimatter.`; }
  },
  "normal-achievements:002:description": {
    get description() { return `Encounter ${formatInt(50)} different news messages.`; }
  },
  "normal-achievements:003:description": {
    get description() { return `Have exactly ${formatInt(99)} 8th Antimatter Dimensions.`; }
  },
  "normal-achievements:004:reward": {
    get reward() { return `8th Antimatter Dimensions are ${formatPercents(0.1)} stronger.`; }
  },
  "normal-achievements:005:description": {
    get description() { return `Get over ${format(DC.E80)} antimatter.`; }
  },
  "normal-achievements:006:description": {
    get description() { return `Buy ${formatInt(10)} Dimension Boosts.`; }
  },
  "normal-achievements:007:description": {
    get description() { return `Buy ${formatInt(2)} Antimatter Galaxies.`; }
  },
  "normal-achievements:008:description": {
    get description() {
      return `Buy a single 1st Antimatter Dimension when you have over ${format(DC.E150)} of them.`;
    }
  },
  "normal-achievements:009:reward": {
    get reward() { return `1st Antimatter Dimensions are ${formatPercents(0.1)} stronger.`; }
  },
  "normal-achievements:010:description": {
    get description() { return `Get any Antimatter Dimension multiplier over ${formatX(DC.E31)}.`; }
  },
  "normal-achievements:011:reward": {
    get reward() { return `1st Antimatter Dimensions are ${formatPercents(0.05)} stronger.`; }
  },
  "normal-achievements:012:description": {
    get description() { return `Get over ${formatX(600)} from Dimensional Sacrifice outside of Challenge 8.`; }
  },
  "normal-achievements:013:description": {
    get description() { return `Reach Infinity ${formatInt(10)} times.`; }
  },
  "normal-achievements:014:reward": {
    get reward() { return `Dimensions 1-7 are ${formatPercents(0.02)} stronger.`; }
  },
  "normal-achievements:015:description": {
    get description() {
      return PlayerProgress.realityUnlocked()
        ? `Be offline for a period of over ${formatInt(6)} hours (real time).`
        : `Be offline for a period of over ${formatInt(6)} hours.`;
    }
  },
  "normal-achievements:016:description": {
    get description() {
      return `Infinity with just ${formatInt(1)} Antimatter Galaxy. (Your Antimatter Galaxies are reset on Infinity.)`;
    }
  },
  "normal-achievements:017:reward": {
    get reward() { return `Multiply starting tick speed by ${format(1.02, 2, 2)}.`; }
  },
  "normal-achievements:018:description": {
    get description() { return `Infinity in under ${formatInt(2)} hours.`; }
  },
  "normal-achievements:019:reward": {
    get reward() { return `Start with ${formatInt(5000)} antimatter.`; }
  },
  "normal-achievements:020:description": {
    get description() { return `Buy ${formatInt(16)} Infinity Upgrades.`; }
  },
  "normal-achievements:021:reward": {
    get reward() {
      return `Unlock two new Infinity Upgrades- ${formatX(2)} IP multiplier and offline IP generation.`;
    }
  },
  "normal-achievements:022:description": {
    get description() {
      return `Have antimatter per second exceed your current antimatter above ${format(DC.E63)}.`;
    }
  },
  "normal-achievements:023:reward": {
    get reward() {
      return `Each Antimatter Dimension gains a boost proportional to tier
      (8th gets ${formatPercents(0.08)}, 7th gets ${formatPercents(0.07)}, etc.)`;
    }
  },
  "normal-achievements:024:description": {
    get description() {
      return `Have antimatter per second exceed your current antimatter
      for ${formatInt(30)} consecutive seconds.`;
    }
  },
  "normal-achievements:025:description": {
    get description() { return `Get more than ${format(DC.E29)} ticks per second.`; }
  },
  "normal-achievements:026:reward": {
    get reward() { return `Multiply starting tickspeed by ${formatX(1.02, 0, 2)}.`; }
  },
  "normal-achievements:027:description": {
    get description() { return `Reach ${format(DC.E12)} of all Antimatter Dimensions except the 8th.`; }
  },
  "normal-achievements:028:description": {
    get description() { return `Complete ${formatInt(3)} Normal Challenges.`; }
  },
  "normal-achievements:029:description": {
    get description() { return `Complete all ${formatInt(12)} Normal Challenges.`; }
  },
  "normal-achievements:030:reward": {
    get reward() { return `All Dimensions are ${formatPercents(0.1)} stronger.`; }
  },
  "normal-achievements:031:description": {
    get description() { return `Infinity in ${formatInt(10)} minutes or less.`; }
  },
  "normal-achievements:032:reward": {
    get reward() { return `Start with ${format(5e5)} antimatter.`; }
  },
  "normal-achievements:033:description": {
    get description() { return `Infinity in ${formatInt(1)} minute or less.`; }
  },
  "normal-achievements:034:reward": {
    get reward() { return `Start with ${format(5e10)} antimatter.`; }
  },
  "normal-achievements:035:description": {
    get description() {
      return `Complete the 2nd Antimatter Dimension Autobuyer Challenge in ${formatInt(3)} minutes or less.`;
    }
  },
  "normal-achievements:036:reward": {
    get reward() {
      return `All Antimatter Dimensions are stronger in the first ${formatInt(3)} minutes of Infinities.`;
    }
  },
  "normal-achievements:037:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:038:description": {
    get description() {
      return `Complete the 8th Antimatter Dimension Autobuyer Challenge in ${formatInt(3)} minutes or less.`;
    }
  },
  "normal-achievements:039:description": {
    get description() { return `Complete the Tickspeed Autobuyer Challenge in ${formatInt(3)} minutes or less.`; }
  },
  "normal-achievements:040:reward": {
    get reward() {
      return `Increase the multiplier for buying ${formatInt(10)} Antimatter Dimensions by +${formatPercents(0.01)}.`;
    }
  },
  "normal-achievements:041:description": {
    get description() {
      return `Get all of your Antimatter Dimension Autobuyer bulk amounts to
        ${formatInt(Autobuyer.antimatterDimension.bulkCap)}.`;
    }
  },
  "normal-achievements:042:description": {
    get description() { return `Reach ${format(DC.E8)} Infinity Points per minute.`; }
  },
  "normal-achievements:043:reward": {
    get reward() { return `Antimatter Dimensions 1-4 are ${formatPercents(0.25)} stronger.`; }
  },
  "normal-achievements:044:description": {
    get description() { return `Get the sum of all of your Normal Challenge times under ${formatInt(3)} minutes.`; }
  },
  "normal-achievements:045:reward": {
    get reward() {
      return `All Antimatter Dimensions are stronger in the first ${formatInt(3)} minutes of Infinities,
      but only in Challenges.`;
    }
  },
  "normal-achievements:046:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:047:description": {
    get description() { return `Get more than ${format(DC.E58)} ticks per second.`; }
  },
  "normal-achievements:048:reward": {
    get reward() { return `Multiply starting tickspeed by ${formatX(1.02, 0, 2)}.`; }
  },
  "normal-achievements:049:description": {
    get description() {
      return `Complete the 3rd Antimatter Dimension Autobuyer Challenge in ${formatInt(10)} seconds or less.`;
    }
  },
  "normal-achievements:050:reward": {
    get reward() { return `1st Antimatter Dimensions are ${formatPercents(0.5)} stronger.`; }
  },
  "normal-achievements:051:reward": {
    get reward() { return `1st Antimatter Dimensions are ${formatInt(3)} times stronger.`; }
  },
  "normal-achievements:052:description": {
    get description() {
      return `Get all Antimatter Dimension multipliers over ${formatX(Decimal.NUMBER_MAX_VALUE, 1)}.`;
    }
  },
  "normal-achievements:053:reward": {
    get reward() { return `All Antimatter Dimensions are ${formatPercents(0.1)} stronger.`; }
  },
  "normal-achievements:054:description": {
    get description() { return `Get ${formatPostBreak(DC.D9_9999E9999, 4)} antimatter.`; }
  },
  "normal-achievements:055:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:056:description": {
    get description() { return `Get the sum of all best Normal Challenge times under ${formatInt(5)} seconds.`; }
  },
  "normal-achievements:057:reward": {
    get reward() { return `All Antimatter Dimensions are ${formatPercents(0.4)} stronger, but only in challenges.`; }
  },
  "normal-achievements:058:description": {
    get description() { return `Play for ${formatInt(8)} days.`; }
  },
  "normal-achievements:059:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:060:description": {
    get description() { return `Reach ${format(1e6)} Infinity Power.`; }
  },
  "normal-achievements:061:description": {
    get description() { return `Infinity in under ${formatInt(250)}ms.`; }
  },
  "normal-achievements:062:reward": {
    get reward() {
      return `Start with ${format(5e25)} antimatter.`;
    }
  },
  "normal-achievements:063:description": {
    get description() { return `Beat Infinity Challenge 5 in ${formatInt(15)} seconds or less.`; }
  },
  "normal-achievements:064:description": {
    get description() { return `Complete all ${formatInt(8)} Infinity Challenges.`; }
  },
  "normal-achievements:065:description": {
    get description() { return `Get ${formatInt(50)} Antimatter Galaxies.`; }
  },
  "normal-achievements:066:reward": {
    get reward() { return `Tickspeed is just over ${formatPercents(0.05)} faster per Antimatter Galaxy.`; }
  },
  "normal-achievements:067:formatEffect": {
    formatEffect: value => `${formatX(value.recip(), 2, 2)}`
  },
  "normal-achievements:068:description": {
    get description() { return `Reach ${formatPostBreak("1e35000")} antimatter.`; }
  },
  "normal-achievements:069:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:070:description": {
    get description() { return `Big Crunch for ${format(DC.E150)} Infinity Points.`; }
  },
  "normal-achievements:071:reward": {
    get reward() { return `Additional ${formatX(4)} multiplier to Infinity Points.`; }
  },
  "normal-achievements:072:description": {
    get description() { return `Reach ${formatX(1000)} faster per Tickspeed upgrade.`; }
  },
  "normal-achievements:073:reward": {
    get reward() { return `All Galaxies are ${formatPercents(0.01)} stronger.`; }
  },
  "normal-achievements:074:description": {
    get description() { return `Infinity ${format(DC.D2E6)} times.`; }
  },
  "normal-achievements:075:reward": {
    get reward() {
      return `Infinities more than ${formatInt(5)} seconds long
      give ${formatX(250)} more Infinities.`;
    }
  },
  "normal-achievements:076:description": {
    get description() {
      return `Get a ${formatX(Decimal.NUMBER_MAX_VALUE, 1, 0)} multiplier in a single Dimensional Sacrifice.`;
    }
  },
  "normal-achievements:077:description": {
    get description() {
      return `Big Crunch for ${format(DC.E200)} Infinity Points in ${formatInt(2)} seconds or less.`;
    }
  },
  "normal-achievements:078:reward": {
    get reward() {
      return `All Antimatter Dimensions are significantly stronger in the
      first ${formatInt(5)} seconds of Infinities.`;
    }
  },
  "normal-achievements:079:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:080:description": {
    get description() {
      return `Big Crunch for ${format(DC.E250)} Infinity Points in ${formatInt(20)} seconds or less.`;
    }
  },
  "normal-achievements:081:reward": {
    get reward() {
      return `All Antimatter Dimensions are significantly stronger in the
      first ${formatInt(60)} seconds of Infinities.`;
    }
  },
  "normal-achievements:082:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:083:description": {
    get description() { return `Big Crunch for ${format(DC.E300)} Infinity Points.`; }
  },
  "normal-achievements:084:reward": {
    get reward() { return `Additional ${formatX(4)} multiplier to Infinity Points.`; }
  },
  "normal-achievements:085:description": {
    get description() { return `Reach ${format(DC.E260)} Infinity Power.`; }
  },
  "normal-achievements:086:description": {
    get description() { return `Gain ${format(Decimal.NUMBER_MAX_VALUE, 1, 0)} Replicanti in ${formatInt(1)} hour.`; }
  },
  "normal-achievements:087:reward": {
    get reward() { return `You keep your Replicanti and ${formatInt(1)} Replicanti Galaxy on Infinity.`; }
  },
  "normal-achievements:088:description": {
    get description() { return `Get the sum of Infinity Challenge times under ${format(6.66, 2, 2)} seconds.`; }
  },
  "normal-achievements:089:description": {
    get description() { return `Reach ${formatPostBreak(DC.D9_99999E999, 5, 0)} Infinity Points.`; }
  },
  "normal-achievements:090:reward": {
    get reward() {
      return `Make the Infinity Point formula better. log(x)/${formatInt(308)} ➜ log(x)/${formatFloat(307.8, 1)}`;
    }
  },
  "normal-achievements:091:description": {
    get description() { return `Eternity in under ${formatInt(30)} seconds.`; }
  },
  "normal-achievements:092:reward": {
    get reward() { return `Start Eternities with ${format(5e25)} Infinity Points.`; }
  },
  "normal-achievements:093:description": {
    get description() { return `Have ${formatInt(308)} Tickspeed upgrades from Time Dimensions.`; }
  },
  "normal-achievements:094:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:095:description": {
    get description() { return `Get ${formatInt(10)} Replicanti Galaxies in ${formatInt(15)} seconds.`; }
  },
  "normal-achievements:096:description": {
    get description() { return `Eternity with less than ${formatInt(10)} Infinities.`; }
  },
  "normal-achievements:097:description": {
    get description() { return `Eternity with exactly ${formatInt(9)} Replicanti.`; }
  },
  "normal-achievements:098:description": {
    get description() {
      return `Have all your Infinities in your past ${formatInt(10)} Infinities be at least
      ${format(Decimal.NUMBER_MAX_VALUE, 1, 0)} times higher Infinity Points than the previous one.`;
    }
  },
  "normal-achievements:099:description": {
    get description() { return `Get the sum of Infinity Challenge times below ${formatInt(750)}ms.`; }
  },
  "normal-achievements:100:description": {
    get description() { return `Eternity in under ${formatInt(250)}ms.`; }
  },
  "normal-achievements:101:reward": {
    get reward() { return `Gain ${formatX(2)} more Eternities.`; }
  },
  "normal-achievements:102:description": {
    get description() { return `Eternity with only ${formatInt(1)} Infinity.`; }
  },
  "normal-achievements:103:formatEffect": {
    formatEffect: value => {
      // Since TS31 is already accounted for in the effect prop, we need to "undo" it to display the base value here
      const mult = formatX(value, 2, 2);
      return TimeStudy(31).canBeApplied
        ? `${formatX(value.pow(1 / TimeStudy(31).effectValue), 2, 1)} (After TS31: ${mult})`
        : mult;
    }
  },
  "normal-achievements:104:description": {
    get description() { return `Bulk buy ${formatInt(750)} Dimension Boosts at once.`; }
  },
  "normal-achievements:105:reward": {
    get reward() {
      return `The multiplier from Dimension Boosts to Antimatter Dimensions is ${formatPercents(0.01)} higher.`;
    }
  },
  "normal-achievements:106:description": {
    get description() { return `Get a total Dimensional Sacrifice multiplier of ${formatPostBreak(DC.E9000)}.`; }
  },
  "normal-achievements:107:description": {
    get description() { return `Reach ${formatPostBreak("1e30008")} Infinity Points.`; }
  },
  "normal-achievements:108:description": {
    get description() { return `Complete ${formatInt(50)} unique Eternity Challenge tiers.`; }
  },
  "normal-achievements:109:description": {
    get description() {
      return `Have your Infinity Power per second exceed your Infinity Power
      for ${formatInt(60)} consecutive seconds during a single Infinity.`;
    }
  },
  "normal-achievements:110:description": {
    get description() {
      return `Reach ${format(DC.E90)} Infinity Points without having any Infinities
      or any 1st Antimatter Dimensions in your current Eternity.`;
    }
  },
  "normal-achievements:111:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:112:description": {
    get description() { return `Have ${formatInt(180)} times more Replicanti Galaxies than Antimatter Galaxies.`; }
  },
  "normal-achievements:113:reward": {
    get reward() {
      return `Replicanti Galaxies divide your Replicanti by ${format(Decimal.NUMBER_MAX_VALUE, 1, 0)}
      instead of resetting them to ${formatInt(1)}.`;
    }
  },
  "normal-achievements:114:description": {
    get description() { return `Reach ${format(Decimal.NUMBER_MAX_VALUE, 1, 0)} Eternity Points.`; }
  },
  "normal-achievements:115:description": {
    get description() { return `Reach ${formatPostBreak("1e22000")} Infinity Points without any Time Studies.`; }
  },
  "normal-achievements:116:formatEffect": {
    formatEffect: value => `${formatX(value)}`
  },
  "normal-achievements:117:description": {
    get description() { return `Get ${format(DC.D2E9)} Banked Infinities.`; }
  },
  "normal-achievements:118:reward": {
    get reward() {
      return `You gain ${formatX(2)} times more Infinities and
      after Eternity you permanently keep ${formatPercents(0.05)} of your Infinities as Banked Infinities.`;
    }
  },
  "normal-achievements:119:description": {
    get description() {
      return `Have ${formatInt(569)} Antimatter Galaxies without gaining any
        Replicanti Galaxies in your current Eternity.`;
    }
  },
  "normal-achievements:120:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:121:description": {
    get description() {
      return `Reach ${formatPostBreak(DC.E200000)} Infinity Points without
      buying any Infinity Dimensions or the ${formatX(2)} Infinity Point multiplier.`;
    }
  },
  "normal-achievements:122:description": {
    get description() { return `Reach ${formatPostBreak(DC.E18000)} Replicanti.`; }
  },
  "normal-achievements:123:reward": {
    get reward() {
      return `You gain Replicanti ${formatInt(2)} times faster under ${format(replicantiCap(), 1)} Replicanti.`;
    }
  },
  "normal-achievements:124:description": {
    get description() { return `Get more than ${formatPostBreak("1e8296262")} ticks per second.`; }
  },
  "normal-achievements:125:description": {
    get description() {
      return `Get ${formatPostBreak("1e260000")} antimatter
      in ${formatInt(1)} minute or less while Dilated.`;
    }
  },
  "normal-achievements:126:reward": {
    get reward() { return `Gain ${formatX(2)} Dilated Time and Time Theorems while Dilated.`; }
  },
  "normal-achievements:127:description": {
    get description() {
      return `Reach ${formatPostBreak("1e26000")} Infinity Points without any Time Studies while Dilated.`;
    }
  },
  "normal-achievements:128:reward": {
    get reward() {
      return `${formatX(4)} Infinity Point gain, and increase the multiplier for buying ${formatInt(10)}
      Antimatter Dimensions by +${format(0.1, 0, 1)}.`;
    }
  },
  "normal-achievements:129:reward": {
    get reward() { return `Dimension Boosts are ${formatPercents(0.5)} stronger.`; }
  },
  "normal-achievements:130:description": {
    get description() {
      return `Have all your Eternities in your past ${formatInt(10)} Eternities be at least
      ${format(Decimal.NUMBER_MAX_VALUE, 1, 0)} times higher Eternity Points than the previous one.`;
    }
  },
  "normal-achievements:131:reward": {
    get reward() { return `Black Hole intervals are ${formatPercents(0.1)} shorter.`; }
  },
  "normal-achievements:132:reward": {
    get reward() { return `+${formatPercents(0.01)} Glyph rarity.`; }
  },
  "normal-achievements:133:formatEffect": {
    formatEffect: value => `+${formatInt(value)}`
  },
  "normal-achievements:134:description": {
    get description() {
      return `Get ${formatInt(800)} Antimatter Galaxies without
      buying 8th Antimatter Dimensions in your current Infinity.`;
    }
  },
  "normal-achievements:135:description": {
    get description() { return `Have ${formatInt(100)} Glyphs in your inventory.`; }
  },
  "normal-achievements:136:description": {
    get description() { return `Reality in under ${formatInt(5)} seconds (game time).`; }
  },
  "normal-achievements:137:reward": {
    get reward() { return `${formatPercents(0.1)} chance each Reality of ${formatX(2)} Realities and Perk Points.`; }
  },
  "normal-achievements:138:description": {
    get description() { return `Play for ${formatFloat(13.7, 1)} billion years.`; }
  },
  "normal-achievements:139:reward": {
    get reward() { return `Black Hole durations are ${formatPercents(0.1)} longer.`; }
  },
  "normal-achievements:140:reward": {
    get reward() { return `Gain ${formatX(2.5, 0, 1)} generated Time Theorems, and a free coupon to McDonalds™️.`; }
  },
  "normal-achievements:141:description": {
    get description() { return `Get a Glyph with ${formatInt(4)} effects.`; }
  },
  "normal-achievements:142:reward": {
    get reward() { return `Black Hole power increased by ${formatPercents(0.1)}.`; }
  },
  "normal-achievements:143:description": {
    get description() { return `Get ${formatPostBreak(DC.E1E8)} antimatter while Dilated.`; }
  },
  "normal-achievements:144:description": {
    get description() {
      return `Complete all the Eternity Challenges ${formatInt(5)} times with less than ${formatInt(1)}
      second (game time) in your current Reality.`;
    }
  },
  "normal-achievements:145:description": {
    get description() { return `Get ${format(Decimal.NUMBER_MAX_VALUE, 1)} Infinities.`; }
  },
  "normal-achievements:146:reward": {
    get reward() { return `Gain ×${formatInt(1024)} more Infinities.`; }
  },
  "normal-achievements:147:description": {
    get description() { return `Get a level ${formatInt(5000)} Glyph with all Glyph level factors equally weighted.`; }
  },
  "normal-achievements:148:description": {
    get description() { return `Get a Glyph with level exactly ${formatInt(6969)}.`; }
  },
  "normal-achievements:149:reward": {
    get reward() { return `+${formatInt(69)} to Glyph level.`; }
  },
  "normal-achievements:150:description": {
    get description() { return `Reach ${format(Decimal.NUMBER_MAX_VALUE, 1, 0)} Reality Machines.`; }
  },
  "normal-achievements:151:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 2)}`
  },
  "normal-achievements:152:description": {
    get description() { return `Get ${formatInt(50)} total Ra Celestial Memory levels.`; }
  },
  "normal-achievements:153:reward": {
    get reward() { return `Get ${formatPercents(0.1)} more memories.`; }
  },
  "normal-achievements:154:reward": {
    get reward() { return `Glyph sacrifice is ${formatX(2)} stronger.`; }
  },
  "normal-achievements:155:description": {
    get description() {
      return `Reality for ${format(Decimal.NUMBER_MAX_VALUE, 1)} Reality Machines without having
      any Charged Infinity Upgrades, having any equipped Glyphs, or buying any Triad Studies.`;
    }
  },
  "normal-achievements:156:description": {
    get description() { return `Reach ${formatPostBreak(DC.D9_99999E999, 5, 0)} Reality Machines.`; }
  },
  "normal-achievements:157:description": {
    get description() { return `Get ${formatInt(Ra.alchemyResourceCap)} of all Alchemy Resources.`; }
  },
  "normal-achievements:158:reward": {
    get reward() {
      return `Synergism can go above ${formatPercents(1)} and Momentum increases ${formatX(10)} faster.`;
    }
  },
  "normal-achievements:159:description": {
    get description() { return `Get ${formatInt(100000)} Antimatter Galaxies.`; }
  },
  "normal-achievements:160:reward": {
    get reward() { return `All Galaxies are ${formatPercents(0.01)} stronger.`; }
  },
  "normal-achievements:161:reward": {
    get reward() { return `All Antimatter Dimensions are raised to ${formatPow(1.0812403840463596, 0, 3)}`; }
  },
  "normal-achievements:162:reward": {
    get reward() {
      return `Increase the multiplier per repeatable Dilated Time
      multiplier upgrade by ${formatX(1.35, 0, 2)}.`;
    }
  }
});
