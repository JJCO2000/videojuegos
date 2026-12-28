import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import Decimal from "break_infinity.js";

registerDomainPresentation({
  "v:001:format": {
    format: x => formatInt(x)
  },
  "v:002:format": {
    format: x => format(x, 2)
  },
  "v:003:format": {
    format: x => format(x, 2)
  },
  "v:004:format": {
    format: x => format(x, 2)
  },
  "v:005:format": {
    format: x => format(x, 2)
  },
  "v:006:format": {
    format: x => format(x, 2)
  },
  "v:007:description": {
    description: value => `Unlock Reality with at most ${quantifyInt("Glyph", -value)} equipped.`
  },
  "v:008:formatRecord": {
    formatRecord: x => (x >= -5 ? formatInt(-x) : "Not reached")
  },
  "v:009:description": {
    description: value => `Have ${formatInt(value)} total Galaxies from all types.`
  },
  "v:010:formatRecord": {
    formatRecord: x => formatInt(x)
  },
  "v:011:description": {
    description: value => `Get ${format(Decimal.pow10(value))} Infinity Points in Eternity Challenge 7.`
  },
  "v:012:formatRecord": {
    formatRecord: x => format(Decimal.pow10(x), 2)
  },
  "v:013:description": {
    description: value => `Get ${format(Decimal.pow10(value))} Antimatter in Eternity Challenge 12 without
        unlocking Time Dilation.`
  },
  "v:014:formatRecord": {
    formatRecord: x => format(Decimal.pow10(x))
  },
  "v:015:description": {
    description: value => `Get ${format(Decimal.pow10(value))} Eternity Points.`
  },
  "v:016:formatRecord": {
    formatRecord: x => format(Decimal.pow10(x), 2)
  },
  "v:017:description": {
    description: value => `Get ${formatInt(value)} Dimension Boosts while Dilated and inside Eternity Challenge 5.`
  },
  "v:018:formatRecord": {
    formatRecord: x => formatInt(x)
  },
  "v:019:description": {
    description: value => `Unlock Reality with at most ${formatInt(-value)} Glyphs equipped for the entire Reality.`
  },
  "v:020:formatRecord": {
    formatRecord: x => formatInt(-x)
  },
  "v:021:description": {
    description: value => `Get ${formatInt(400000)} Time Theorems with a /${format(Decimal.pow10(value), 2, 2)}
        Black Hole or slower, without discharging or entering EC12.`
  },
  "v:022:formatRecord": {
    formatRecord: x => `${formatInt(1)} / ${format(Math.pow(10, x))}`
  },
  "v:023:description": {
    description: value => `Reach a Glyph of level ${formatInt(value)}.`
  },
  "v:024:formatRecord": {
    formatRecord: x => formatInt(x)
  },
  "v:025:description": {
    description: () => `Have ${formatInt(2)} V-Achievements`
  },
  "v:026:description": {
    description: () => `Have ${formatInt(5)} V-Achievements`
  },
  "v:027:format": {
    format: x => formatPow(x, 3, 3)
  },
  "v:028:description": {
    description: () => `Have ${formatInt(10)} V-Achievements`
  },
  "v:029:description": {
    description: () => `Have ${formatInt(16)} V-Achievements`
  },
  "v:030:description": {
    description: () => `Have ${formatInt(30)} V-Achievements`
  },
  "v:031:format": {
    format: x => formatX(x, 2, 0)
  },
  "v:032:reward": {
    reward() {
        return `Reduce the Space Theorem cost of Time Studies by ${formatInt(2)}.
                Unlock Ra, Celestial of the Forgotten.`;
      }
  },
  "v:033:description": {
    description: () => `Have ${formatInt(36)} V-Achievements`
  }
});
