import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "reality-upgrades:001:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:002:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:003:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:004:requirement": {
    requirement: () => `Eternity for ${format("1e4000")} Eternity Points using
      only a single Glyph which must be level ${formatInt(3)}+.`
  },
  "reality-upgrades:005:requirement": {
    requirement: () => `Complete your first manual Eternity with at least ${formatPostBreak(DC.E400)} Infinity Points`
  },
  "reality-upgrades:006:description": {
    description: () => `Start every Reality with ${formatInt(100)} Eternities (also applies to current Reality)`
  },
  "reality-upgrades:007:shortDescription": {
    shortDescription: () => `Start with ${formatInt(100)} Eternities`
  },
  "reality-upgrades:008:requirement": {
    requirement: () => `${format(Currency.infinitiesBanked.value, 2)}/${format(DC.E12)} Banked Infinities`
  },
  "reality-upgrades:009:formatEffect": {
    formatEffect: value => `${format(value)} per second`
  },
  "reality-upgrades:010:requirement": {
    requirement: () => `Eternity for ${format(DC.E70)} Eternity Points without completing Eternity Challenge 1`
  },
  "reality-upgrades:011:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:012:requirement": {
    requirement: () => `Eternity for ${format(DC.E4000)} Eternity Points without Time Dim. 5-8`
  },
  "reality-upgrades:013:description": {
    description: () => `Improve Eternity Autobuyer and unlock autobuyers for Time Dimensions and ${formatX(5)} EP`
  },
  "reality-upgrades:014:shortDescription": {
    shortDescription: () => `TD and ${formatX(5)} EP Autobuyers, improved Eternity Autobuyer`
  },
  "reality-upgrades:015:requirement": {
    requirement: () => `${format(Currency.eternities.value, 2)}/${format(1e7)} Eternities`
  },
  "reality-upgrades:016:formatEffect": {
    formatEffect: value => `${format(value)} per second`
  },
  "reality-upgrades:017:requirement": {
    requirement: () => `Have ${format(DC.E10)} Eternity Points without purchasing
      the ${formatX(5)} Eternity Point upgrade`
  },
  "reality-upgrades:018:lockEvent": {
    lockEvent: () => `purchase a ${formatX(5)} EP upgrade`
  },
  "reality-upgrades:019:description": {
    description: () => `Boost Tachyon Particle gain based on ${formatX(5)} Eternity Point multiplier`
  },
  "reality-upgrades:020:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:021:requirement": {
    requirement: () => `Reality with ${formatInt(4)} Glyphs equipped of uncommon or better rarity
      (${formatInt(Glyphs.activeWithoutCompanion.countWhere(g => g && g.strength >= 1.5))} equipped)`
  },
  "reality-upgrades:022:formatCost": {
    formatCost: value => format(value, 1, 0)
  },
  "reality-upgrades:023:requirement": {
    requirement: () => `Reality with ${formatInt(4)} Glyphs equipped, each having at least ${formatInt(2)} effects
      (${formatInt(Glyphs.activeWithoutCompanion.countWhere(g => g && countValuesFromBitmask(g.effects) >= 2))}
      equipped)`
  },
  "reality-upgrades:024:description": {
    description: () => `${formatPercents(0.5)} chance to get an additional effect on Glyphs`
  },
  "reality-upgrades:025:formatCost": {
    formatCost: value => format(value, 1, 0)
  },
  "reality-upgrades:026:requirement": {
    requirement: () => `Reality with ${formatInt(4)} Glyphs equipped, each at level ${formatInt(10)} or higher
      (${formatInt(Glyphs.activeWithoutCompanion.countWhere(g => g && g.level >= 10))} equipped)`
  },
  "reality-upgrades:027:formatCost": {
    formatCost: value => format(value, 1, 0)
  },
  "reality-upgrades:028:requirement": {
    requirement: () => `Have a total of ${formatInt(30)} or more Glyphs at once
      (You have ${formatInt(Glyphs.allGlyphs.countWhere(g => g.type !== "companion"))})`
  },
  "reality-upgrades:029:formatCost": {
    formatCost: value => format(value, 1, 0)
  },
  "reality-upgrades:030:requirement": {
    requirement: () => `${formatInt(100)} days total play time after unlocking the Black Hole
      (Currently: ${Time.timeSinceBlackHole.toStringShort(false)})`
  },
  "reality-upgrades:031:formatCost": {
    formatCost: value => format(value, 1, 0)
  },
  "reality-upgrades:032:requirement": {
    requirement: () => `${formatInt(Replicanti.galaxies.total + player.galaxies +
      player.dilation.totalTachyonGalaxies)}/${formatInt(2800)} total Galaxies from all types`
  },
  "reality-upgrades:033:description": {
    description: () => `Remote Antimatter Galaxy scaling is moved to ${formatInt(1e5)} galaxies`
  },
  "reality-upgrades:034:requirement": {
    requirement: () => `${format(Currency.timeShards.value, 1)}/${format(DC.E28000)} Time Shards`
  },
  "reality-upgrades:035:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:036:requirement": {
    requirement: () => `Reality in under ${formatInt(15)} minutes of game time
      (Fastest: ${Time.bestReality.toStringShort()})`
  },
  "reality-upgrades:037:formatEffect": {
    formatEffect: value => formatX(value, 2, 2)
  },
  "reality-upgrades:038:requirement": {
    requirement: () => `Reality for ${formatInt(5000)} Reality Machines without equipped Glyphs`
  },
  "reality-upgrades:039:requirement": {
    requirement: () => `Reach ${format(DC.E11111)} EP (Best: ${format(player.records.bestReality.bestEP, 2)} EP)`
  }
});

registerDomainPresentation({
  "reality-upgrades:manual:description": {
    description: (props, effect) => props.textTemplate.replace("{value}",
    ImaginaryUpgrade(props.id).effectValue === 0
      ? formatInt(effect)
      : format(effect + ImaginaryUpgrade(props.id).effectValue, 2, 2))
  },
  "reality-upgrades:manual:default-effect": {
    formatEffect: value => formatX(value, 2, 0)
  }
});
