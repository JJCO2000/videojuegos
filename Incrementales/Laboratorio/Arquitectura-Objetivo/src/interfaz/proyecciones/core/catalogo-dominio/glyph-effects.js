import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";
import { DC } from "@/datos/generales/core/constants.js";

registerDomainPresentation({
  "glyph-effects:001:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:002:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:003:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:004:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:005:formatEffect": {
    formatEffect: x => format(x, 2, 3)
  },
  "glyph-effects:006:formatSecondaryEffect": {
    formatSecondaryEffect: x => format(x, 4, 4)
  },
  "glyph-effects:007:formatEffect": {
    formatEffect: x => format(x, 2, 1)
  },
  "glyph-effects:008:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:009:formatEffect": {
    formatEffect: x => format(3600 * x, 2, 2)
  },
  "glyph-effects:010:formatSecondaryEffect": {
    formatSecondaryEffect: x => format(x, 2, 2)
  },
  "glyph-effects:011:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:012:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 2, 2)
  },
  "glyph-effects:013:formatEffect": {
    formatEffect: x => format(x, 2, 1)
  },
  "glyph-effects:014:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:015:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 2, 2)
  },
  "glyph-effects:016:singleDesc": {
    singleDesc: () => (GlyphAlteration.isAdded("replication")
      ? `Multiply Dilated Time \n[and Replicanti speed] by \n+{value} per ${format(DC.E10000)} replicanti`
      : `Multiply Dilated Time gain by \n+{value} per ${format(DC.E10000)} replicanti`)
  },
  "glyph-effects:017:totalDesc": {
    totalDesc: () => (GlyphAlteration.isAdded("replication")
      ? `Multiply Dilated Time and Replication speed by +{value} per ${format(DC.E10000)} replicanti`
      : `Multiply Dilated Time gain by +{value} per ${format(DC.E10000)} replicanti`)
  },
  "glyph-effects:018:shortDesc": {
    shortDesc: () => (GlyphAlteration.isAdded("replication")
      ? `×DT and repl. by +{value} per ${format(DC.E10000)} replicanti`
      : `×DT by +{value} per ${format(DC.E10000)} replicanti`)
  },
  "glyph-effects:019:formatEffect": {
    formatEffect: x => format(10000 * x, 2, 2)
  },
  "glyph-effects:020:formatSingleEffect": {
    formatSingleEffect: x => format(10000 * x, 2, 2)
  },
  "glyph-effects:021:formatSecondaryEffect": {
    formatSecondaryEffect: x => format(x, 2, 3)
  },
  "glyph-effects:022:formatSingleSecondaryEffect": {
    formatSingleSecondaryEffect: x => format(x, 5, 5)
  },
  "glyph-effects:023:singleDesc": {
    singleDesc: () => `Replicanti factor for Glyph level:\n ^${format(0.4, 1, 1)}
      ➜ ^(${format(0.4, 1, 1)} + {value})`
  },
  "glyph-effects:024:totalDesc": {
    totalDesc: () => `Replicanti factor for Glyph level: ^${format(0.4, 1, 1)}
      ➜ ^(${format(0.4, 1, 1)} + {value})`
  },
  "glyph-effects:025:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:026:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:027:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:028:singleDesc": {
    singleDesc: () => `Infinity Power conversion rate: \n^${formatInt(7)}
      ➜ ^(${formatInt(7)} + {value})`
  },
  "glyph-effects:029:totalDesc": {
    totalDesc: () => `Infinity Power conversion rate: ^${formatInt(7)}
      ➜ ^(${formatInt(7)} + {value})`
  },
  "glyph-effects:030:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:031:formatEffect": {
    formatEffect: x => format(x, 2, 3)
  },
  "glyph-effects:032:formatSecondaryEffect": {
    formatSecondaryEffect: x => format(x, 4, 4)
  },
  "glyph-effects:033:formatEffect": {
    formatEffect: x => format(x, 2, 1)
  },
  "glyph-effects:034:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:035:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:036:formatSecondaryEffect": {
    formatSecondaryEffect: x => format(x, 3, 3)
  },
  "glyph-effects:037:formatEffect": {
    formatEffect: x => formatPostBreak(x, 2, 0)
  },
  "glyph-effects:038:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:039:singleDesc": {
    singleDesc: () => `Increase the bonus from buying ${formatInt(10)} Antimatter Dimensions by {value}`
  },
  "glyph-effects:040:totalDesc": {
    totalDesc: () => `Multiplier from "Buy ${formatInt(10)}" ×{value}`
  },
  "glyph-effects:041:genericDesc": {
    genericDesc: () => `"Buy ${formatInt(10)}" bonus increase`
  },
  "glyph-effects:042:shortDesc": {
    shortDesc: () => `AD "Buy ${formatInt(10)}" mult. ×{value}`
  },
  "glyph-effects:043:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:044:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:045:formatEffect": {
    formatEffect: x => formatInt(x)
  },
  "glyph-effects:046:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:047:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:048:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:049:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:050:singleDesc": {
    singleDesc: () => (GlyphAlteration.isAdded("effarig")
      ? `"Buy ${formatInt(10)}" multiplier ^{value} [and\nDimension Boost multiplier ^]{value2}`
      : `Bonus from buying ${formatInt(10)} Dimensions ^{value}`)
  },
  "glyph-effects:051:totalDesc": {
    totalDesc: () => (GlyphAlteration.isAdded("effarig")
      ? `Multiplier from "Buy ${formatInt(10)}" ^{value} and Dimension Boost multiplier ^{value2}`
      : `Multiplier from "Buy ${formatInt(10)}" ^{value}`)
  },
  "glyph-effects:052:genericDesc": {
    genericDesc: () => (GlyphAlteration.isAdded("effarig")
      ? `"Buy ${formatInt(10)}" and Dimension Boost multipliers ^x`
      : `"Buy ${formatInt(10)}" multiplier ^x`)
  },
  "glyph-effects:053:shortDesc": {
    shortDesc: () => (GlyphAlteration.isAdded("effarig")
      ? `Buy ${formatInt(10)} mult. ^{value}, Dimboost mult. ^{value2}`
      : `Buy ${formatInt(10)} mult. ^{value}`)
  },
  "glyph-effects:054:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:055:formatSecondaryEffect": {
    formatSecondaryEffect: x => format(x, 2, 2)
  },
  "glyph-effects:056:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:057:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:058:singleDesc": {
    singleDesc: () => `Antimatter production:\n${formatInt(10)}^x ➜ ${formatInt(10)}^(x^{value})`
  },
  "glyph-effects:059:formatEffect": {
    formatEffect: x => format(x, 4, 4)
  },
  "glyph-effects:060:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:061:formatSingleEffect": {
    formatSingleEffect: x => format(x - 1, 3, 3)
  },
  "glyph-effects:062:formatEffect": {
    formatEffect: x => formatPercents(1 - x, 2)
  },
  "glyph-effects:063:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:064:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:065:formatEffect": {
    formatEffect: x => format(x.reciprocal())
  },
  "glyph-effects:066:formatEffect": {
    formatEffect: x => formatInt(x)
  },
  "glyph-effects:067:formatEffect": {
    formatEffect: x => formatPercents(x - 1, 2)
  },
  "glyph-effects:068:formatEffect": {
    formatEffect: x => format(x, 3, 3)
  },
  "glyph-effects:069:singleDesc": {
    singleDesc: () => `Dilated Time factor for Glyph level: \n^${format(1.3, 1, 1)}
      ➜ ^(${format(1.3, 1, 1)} + {value})`
  },
  "glyph-effects:070:totalDesc": {
    totalDesc: () => `Dilated Time factor for Glyph level: ^${format(1.3, 1, 1)}
      ➜ ^(${format(1.3, 1, 1)} + {value})`
  },
  "glyph-effects:071:formatEffect": {
    formatEffect: x => format(x, 2, 2)
  },
  "glyph-effects:072:formatEffect": {
    formatEffect: x => formatPercents(x, 2, 2)
  },
  "glyph-effects:073:formatEffect": {
    formatEffect: x => formatPostBreak(x, 2)
  }
});
