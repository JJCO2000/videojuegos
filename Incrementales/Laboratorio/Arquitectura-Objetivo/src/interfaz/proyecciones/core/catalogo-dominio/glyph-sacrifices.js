import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "glyph-sacrifices:001:description": {
    description: amount => {
      const sacCap = GlyphSacrificeHandler.maxSacrificeForEffects;
      const nextDistantGalaxy = Math.pow(10, Math.pow((amount + 1) / 750, 1 / 1.2) * Math.log10(sacCap)) - 1;
      const nextGalaxyText = amount < 750
        ? ` (next at ${format(nextDistantGalaxy, 2, 2)})`
        : "";
      return `Distant Galaxy scaling starts ${formatInt(amount)} later${nextGalaxyText}`;
    }
  },
  "glyph-sacrifices:002:description": {
    description: amount => `${formatX(amount, 2, 2)} bigger multiplier when buying 8th Infinity Dimension`
  },
  "glyph-sacrifices:003:description": {
    description: amount => `${formatX(amount, 2, 2)} bigger multiplier when buying 8th Time Dimension`
  },
  "glyph-sacrifices:004:description": {
    description: amount => {
      const sacCap = GlyphSacrificeHandler.maxSacrificeForEffects;
      const nextDistantGalaxy = Math.pow(10, Math.pow((amount + 1) / 1500, 1 / 1.2) * Math.log10(sacCap)) - 1;
      const nextGalaxyText = amount < 1500
        ? ` (next at ${format(nextDistantGalaxy, 2, 2)})`
        : "";
      return `Replicanti Galaxy scaling starts ${formatInt(amount)} later${nextGalaxyText}`;
    }
  },
  "glyph-sacrifices:005:description": {
    description: amount => `Multiply Tachyon Particle gain by ${formatX(amount, 2, 2)}`
  },
  "glyph-sacrifices:006:description": {
    description: amount => `+${formatPercents(amount / 100, 2)} additional Glyph rarity`
  },
  "glyph-sacrifices:007:description": {
    description: amount => `Multiply Memory Chunk gain by ${formatX(amount, 2, 3)}`
  }
});
