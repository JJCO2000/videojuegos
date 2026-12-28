import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "imaginary-upgrades:001:description": {
    description: () => `Increase Temporal Amplifier multiplier by +${format(0.15, 2, 2)}`
  },
  "imaginary-upgrades:002:description": {
    description: () => `Increase Replicative Amplifier multiplier by +${format(0.15, 2, 2)}`
  },
  "imaginary-upgrades:003:description": {
    description: () => `Increase Eternal Amplifier multiplier by +${format(0.4, 2, 2)}`
  },
  "imaginary-upgrades:004:description": {
    description: () => `Increase Superluminal Amplifier multiplier by +${format(0.15, 2, 2)}`
  },
  "imaginary-upgrades:005:description": {
    description: () => `Increase Boundless Amplifier multiplier by +${format(0.6, 2, 2)}`
  },
  "imaginary-upgrades:006:description": {
    description: () => `Increase the Reality Machine cap by ${formatX(1e100)}`
  },
  "imaginary-upgrades:007:formatEffect": {
    formatEffect: value => `${formatX(value)}`
  },
  "imaginary-upgrades:008:description": {
    description: () => `Delay Glyph Instability starting level by ${formatInt(200)}`
  },
  "imaginary-upgrades:009:formatEffect": {
    formatEffect: value => `+${formatInt(value)} levels`
  },
  "imaginary-upgrades:010:description": {
    description: () => `Multiply Infinity Dimensions by ${format("1e100000")}`
  },
  "imaginary-upgrades:011:formatEffect": {
    formatEffect: value => `${formatX(value)}`
  },
  "imaginary-upgrades:012:formatEffect": {
    formatEffect: value => `+${formatPercents(value)}`
  },
  "imaginary-upgrades:013:formatEffect": {
    formatEffect: value => `${formatX(1 + value, 2)}`
  },
  "imaginary-upgrades:014:requirement": {
    requirement: () => `${format(1e90)} total Relic Shards
      (You have ${format(player.celestials.effarig.relicShards, 2)})`
  },
  "imaginary-upgrades:015:formatEffect": {
    formatEffect: value => `${formatPow(value, 0, 4)}`
  },
  "imaginary-upgrades:016:requirement": {
    requirement: () => `Make a level ${formatInt(9000)} Glyph with a single Glyph level factor weight at
    ${formatInt(100)}`
  },
  "imaginary-upgrades:017:formatEffect": {
    formatEffect: value => `${format(value, 1)}`
  },
  "imaginary-upgrades:018:requirement": {
    requirement: () => `Reach ${format(Number.MAX_VALUE, 2)} projected Reality Machines within
      The Nameless Ones' Reality`
  },
  "imaginary-upgrades:019:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 1)}`
  },
  "imaginary-upgrades:020:formatCost": {
    formatCost: x => format(x, 1)
  },
  "imaginary-upgrades:021:requirement": {
    requirement: () => `Reach a tickspeed of ${format("1e75000000000")} / sec within Eternity Challenge 5`
  },
  "imaginary-upgrades:022:description": {
    description: () => `Raise all Dimension per-purchase multipliers to ${formatPow(1.5, 0, 1)}`
  },
  "imaginary-upgrades:023:requirement": {
    requirement: () => `Reach ${format("1e1500000000000")} antimatter without
      ever having any 1st Infinity Dimensions`
  },
  "imaginary-upgrades:024:formatCost": {
    formatCost: x => format(x, 1)
  },
  "imaginary-upgrades:025:requirement": {
    requirement: () => `Destabilize Lai'tela's Reality in under ${formatInt(30)} seconds twice`
  },
  "imaginary-upgrades:026:requirement": {
    requirement: () => `Automatically condense at least ${formatInt(20)} Singularities at once`
  },
  "imaginary-upgrades:027:formatCost": {
    formatCost: x => format(x, 1)
  },
  "imaginary-upgrades:028:requirement": {
    requirement: () => `Have ${formatInt(80000)} total Galaxies`
  },
  "imaginary-upgrades:029:formatCost": {
    formatCost: x => format(x, 1)
  },
  "imaginary-upgrades:030:requirement": {
    requirement: () => `Reach ${formatInt(3.85e6)} Tickspeed Continuum without ever having more than
      ${formatInt(8)} Time Studies in this Reality`
  },
  "imaginary-upgrades:031:lockEvent": {
    lockEvent: () => `purchase more than ${formatInt(8)} Time Studies`
  },
  "imaginary-upgrades:032:requirement": {
    requirement: () => `Have a Continuum increase of at least ${formatPercents(1)}`
  },
  "imaginary-upgrades:033:description": {
    description: () => `Unlock Autobuyers for repeatable Imaginary Upgrades and generate Imaginary Machines
      ${formatInt(10)} times faster`
  },
  "imaginary-upgrades:034:requirement": {
    requirement: () => `Reach ${format("1e7400000000000")} antimatter with Continuum disabled for the entire Reality`
  },
  "imaginary-upgrades:035:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 1)}`
  },
  "imaginary-upgrades:036:formatCost": {
    formatCost: x => format(x, 1)
  },
  "imaginary-upgrades:037:requirement": {
    requirement: () => `Reach ${format("1e150000000000")} antimatter in Effarig's Reality with
      at least ${formatInt(4)} Cursed Glyphs equipped`
  },
  "imaginary-upgrades:038:description": {
    description: () => `All Glyph Sacrifice totals are increased to ${format(1e100)}`
  },
  "imaginary-upgrades:039:requirement": {
    requirement: () => `Reach Glyph level ${formatInt(20000)} in Ra's Reality with
      at most ${formatInt(0)} Glyphs equipped`
  },
  "imaginary-upgrades:040:formatEffect": {
    formatEffect: value => `${formatX(value)}`
  },
  "imaginary-upgrades:041:requirement": {
    requirement: () => `Have ${formatInt(13000)} Antimatter Galaxies in Ra's Reality
      with a fully inverted Black Hole`
  },
  "imaginary-upgrades:042:formatEffect": {
    formatEffect: value => `${formatX(value, 2, 1)}`
  },
  "imaginary-upgrades:043:formatCost": {
    formatCost: x => format(x, 1)
  },
  "imaginary-upgrades:044:requirement": {
    requirement: () => `Reach Reality in Lai'tela's Reality with all Dimensions disabled and
      at least ${formatInt(4)} empty Glyph slots`
  }
});

registerDomainPresentation({
  "imaginary-upgrades:manual:default-effect": {
    formatEffect: value => `+${format(value, 2, 2)}`
  }
});
