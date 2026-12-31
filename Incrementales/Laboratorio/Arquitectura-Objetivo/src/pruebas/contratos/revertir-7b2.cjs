// Exact 7B.2 inverse for historical proof chains. No modification to the execution sources.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverse7C2}=require("./revertir-7c2.cjs");
const manifest={
  "src/motor/simulacion/game.js": {
    "sha": "3fd0dba94ef710a6f8f2157490c4e3e8baf39a2b",
    "patches": [
      {
        "before": "  TabNotification.ICUnlock.tryTrigger();",
        "after": "  TabNotificationPresentation.trigger(\"ICUnlock\");"
      },
      {
        "before": "import { EventPresentation } from \"@/motor/comandos/core/presentation-ports.js\";",
        "after": "import { EventPresentation, TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";"
      }
    ]
  },
  "src/sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js": {
    "sha": "aa1a26f30e00be220a9f1d73830a1ba69328140c",
    "patches": [
      {
        "before": "    TabNotification.newAutobuyer.clearTrigger();",
        "after": "    TabNotificationPresentation.clear(\"newAutobuyer\");"
      },
      {
        "before": "import { EventPresentation } from \"@/motor/comandos/core/presentation-ports.js\";",
        "after": "import { EventPresentation, TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";"
      }
    ]
  },
  "src/sistemas/automatizacion/ejecucion/core/autobuyers/big-crunch-autobuyer.js": {
    "sha": "cbb5f0b65365b01d6ec95ae4dbd41fff7b7ad85f",
    "patches": [
      {
        "before": "    TabNotification.breakInfinity.tryTrigger();",
        "after": "    TabNotificationPresentation.trigger(\"breakInfinity\");"
      },
      {
        "before": "",
        "after": "import { TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n"
      }
    ]
  },
  "src/sistemas/automatizacion/ejecucion/core/autobuyers/tickspeed-autobuyer.js": {
    "sha": "438b3b948c1823b77812218667616c86fca560fa",
    "patches": [
      {
        "before": "    TabNotification.newAutobuyer.clearTrigger();",
        "after": "    TabNotificationPresentation.clear(\"newAutobuyer\");"
      },
      {
        "before": "",
        "after": "import { TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n"
      }
    ]
  },
  "src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js": {
    "sha": "974fdc9d2c5be81151d60848e32113434d0d1432",
    "patches": [
      {
        "before": "    return () => format(val, 2, 2);",
        "after": "    return () => TextPresentation.format(val, 2, 2);"
      },
      {
        "before": "      return `${format(player.records.recentInfinities[0][1], 2)} IP`;",
        "after": "      return `${TextPresentation.format(player.records.recentInfinities[0][1], 2)} IP`;"
      },
      {
        "before": "      gainedEP = `${format(player.records.recentEternities[0][1], 2)} EP`;",
        "after": "      gainedEP = `${TextPresentation.format(player.records.recentEternities[0][1], 2)} EP`;"
      },
      {
        "before": "      return `${format(player.records.recentRealities[0][1], 2)} RM`;",
        "after": "      return `${TextPresentation.format(player.records.recentRealities[0][1], 2)} RM`;"
      },
      {
        "before": "          currSetting = `${format(xHighest, 2, 2)} times highest`;",
        "after": "          currSetting = `${TextPresentation.format(xHighest, 2, 2)} times highest`;"
      },
      {
        "before": "            currSetting = `${format(autobuyer.rm, 2)} RM`;",
        "after": "            currSetting = `${TextPresentation.format(autobuyer.rm, 2)} RM`;"
      },
      {
        "before": "            ${format(Number.MAX_VALUE / 1000)}`);",
        "after": "            ${TextPresentation.format(Number.MAX_VALUE / 1000)}`);"
      },
      {
        "before": "          currSetting = `${autobuyer.time > 1000 ? formatInt(autobuyer.time) : quantify(\"second\", autobuyer.time)}`;",
        "after": "          currSetting = `${autobuyer.time > 1000 ? TextPresentation.formatInt(autobuyer.time) : quantify(\"second\", autobuyer.time)}`;"
      },
      {
        "before": "          currSetting = `${autobuyer.time > 1000 ? TextPresentation.formatInt(autobuyer.time) : quantify(\"second\", autobuyer.time)}`;",
        "after": "          currSetting = `${autobuyer.time > 1000 ? TextPresentation.formatInt(autobuyer.time) : TextPresentation.quantify(\"second\", autobuyer.time)}`;"
      },
      {
        "before": "            `Reach ${quantifyInt(\"Eternity\", EternityMilestone.bigCrunchModes.config.eternities)}",
        "after": "            `Reach ${TextPresentation.quantifyInt(\"Eternity\", EternityMilestone.bigCrunchModes.config.eternities)}"
      },
      {
        "before": "            `Reach ${quantifyInt(\"Eternity\", EternityMilestone.autobuyerEternity.config.eternities)}",
        "after": "            `Reach ${TextPresentation.quantifyInt(\"Eternity\", EternityMilestone.autobuyerEternity.config.eternities)}"
      },
      {
        "before": "\n          `Reach ${quantifyInt(\"Eternity\", EternityMilestone.autobuyerEternity.config.eternities)}",
        "after": "\n          `Reach ${TextPresentation.quantifyInt(\"Eternity\", EternityMilestone.autobuyerEternity.config.eternities)}"
      },
      {
        "before": "            AutomatorData.logCommandEvent(`Purchased ${quantifyInt(\"Time Study\", purchasedStudies)} and stopped at",
        "after": "            AutomatorData.logCommandEvent(`Purchased ${TextPresentation.quantifyInt(\"Time Study\", purchasedStudies)} and stopped at"
      },
      {
        "before": "            (missing ${quantifyInt(\"study\", missingStudyCount)})`, ctx.startLine);",
        "after": "            (missing ${TextPresentation.quantifyInt(\"study\", missingStudyCount)})`, ctx.startLine);"
      },
      {
        "before": "import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";",
        "after": "import { VisualNotificationPresentation, TextPresentation } from \"@/motor/comandos/core/presentation-ports.js\";"
      }
    ]
  },
  "src/sistemas/automatizacion/ejecucion/core/automator/compiler.js": {
    "sha": "542de914ceb0a65455c83deffbe390c685afefb9",
    "patches": [
      {
        "before": "          `Eternity Challenge ${ecNumber} does not exist, use an integer between ${format(1)} and ${format(12)}`);",
        "after": "          `Eternity Challenge ${ecNumber} does not exist, use an integer between ${TextPresentation.format(1)} and ${TextPresentation.format(12)}`);"
      },
      {
        "before": "\n        `Eternity Challenge ${ecNumber} does not exist, use an integer between ${format(1)} and ${format(12)}`);",
        "after": "\n        `Eternity Challenge ${ecNumber} does not exist, use an integer between ${TextPresentation.format(1)} and ${TextPresentation.format(12)}`);"
      },
      {
        "before": "",
        "after": "import { TextPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n"
      }
    ]
  },
  "src/sistemas/automatizacion/politicas/core/automator/script-templates.js": {
    "sha": "99bb1d933830ab76b750a3da5b2d1624b8a20310",
    "patches": [
      {
        "before": "    this.lines.push(`notify \"Running Template Climb EP (to ${format(params.finalEP)})\"`);",
        "after": "    this.lines.push(`notify \"Running Template Climb EP (to ${TextPresentation.format(params.finalEP)})\"`);"
      },
      {
        "before": "    this.lines.push(`notify \"Running Template Grind Eternities (to ${format(params.eternities)})\"`);",
        "after": "    this.lines.push(`notify \"Running Template Grind Eternities (to ${TextPresentation.format(params.eternities)})\"`);"
      },
      {
        "before": "    this.lines.push(`notify \"Running Template Grind Infinities (to ${format(params.infinities)})\"`);",
        "after": "    this.lines.push(`notify \"Running Template Grind Infinities (to ${TextPresentation.format(params.infinities)})\"`);"
      },
      {
        "before": "    if (params.completions > 5) this.warnings.push(`ECs cannot be completed more than ${formatInt(5)} times`);",
        "after": "    if (params.completions > 5) this.warnings.push(`ECs cannot be completed more than ${TextPresentation.formatInt(5)} times`);"
      },
      {
        "before": "",
        "after": "import { TextPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n"
      }
    ]
  },
  "src/sistemas/progresion/desbloqueos/core/imaginary-upgrades.js": {
    "sha": "0111b4c91706fa25e05db909be3982bf52b6e03a",
    "patches": [
      {
        "before": "      TabNotification.laitelaUnlock.clearTrigger();",
        "after": "      TabNotificationPresentation.clear(\"laitelaUnlock\");"
      },
      {
        "before": "      TabNotification.laitelaUnlock.tryTrigger();",
        "after": "      TabNotificationPresentation.trigger(\"laitelaUnlock\");"
      },
      {
        "before": "      TabNotification.pelleUnlock.tryTrigger();",
        "after": "      TabNotificationPresentation.trigger(\"pelleUnlock\");"
      },
      {
        "before": "import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";",
        "after": "import { VisualNotificationPresentation, TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";"
      }
    ]
  },
  "src/sistemas/progresion/desbloqueos/core/infinity-challenges.js": {
    "sha": "4f4a6287a5cdb5ec3441bb3cf10dfd55125e2484",
    "patches": [
      {
        "before": "      TabNotification.ICUnlock.clearTrigger();",
        "after": "      TabNotificationPresentation.clear(\"ICUnlock\");"
      },
      {
        "before": "      TabNotification.ICUnlock.tryTrigger();",
        "after": "      TabNotificationPresentation.trigger(\"ICUnlock\");"
      },
      {
        "before": "import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";",
        "after": "import { VisualNotificationPresentation, TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";"
      }
    ]
  },
  "src/sistemas/progresion/desbloqueos/core/normal-challenges.js": {
    "sha": "458f1ae4f28953a367a134d4bbe481181afe0c31",
    "patches": [
      {
        "before": "    TabNotification.newAutobuyer.clearTrigger();",
        "after": "    TabNotificationPresentation.clear(\"newAutobuyer\");"
      },
      {
        "before": "",
        "after": "import { TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n"
      }
    ]
  },
  "src/sistemas/progresion/desbloqueos/core/time-studies/dilation-time-study.js": {
    "sha": "2a1406f871abf8f836facb238f2b4d82d11f1356",
    "patches": [
      {
        "before": "      TabNotification.dilationAfterUnlock.tryTrigger();",
        "after": "      TabNotificationPresentation.trigger(\"dilationAfterUnlock\");"
      },
      {
        "before": "",
        "after": "import { TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n"
      }
    ]
  },
  "src/sistemas/progresion/prestigio/core/big-crunch.js": {
    "sha": "b55c8b0e447e689a401d9f11dff552dd921704e9",
    "patches": [
      {
        "before": "  if (inIC && !InfinityChallenge.current.isCompleted) TabNotification.ICUnlock.clearTrigger();",
        "after": "  if (inIC && !InfinityChallenge.current.isCompleted) TabNotificationPresentation.clear(\"ICUnlock\");"
      },
      {
        "before": "import { PrestigePresentation } from \"@/motor/comandos/core/presentation-ports.js\";",
        "after": "import { PrestigePresentation, TabNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";"
      }
    ]
  },
  "src/motor/comandos/core/presentation-ports.js": {
    "sha": "e49b58d0a4ee1a7b7673c90625b87589a2284ec9",
    "patches": [
      {
        "before": "const text = createPort(\"TextPresentation\", [\"wordCycle\", \"randomCrossWords\", \"distort\"]);\nconst quotes = createPort(\"QuotePresentation\", [\"createLine\", \"present\"]);\nconst transitions = createPort(\"PrestigePresentation\", [\"isDisplaying\", \"play\"]);",
        "after": "const text = createPort(\"TextPresentation\", [\"wordCycle\", \"randomCrossWords\", \"distort\", \"format\", \"formatInt\", \"quantify\", \"quantifyInt\"]);\nconst quotes = createPort(\"QuotePresentation\", [\"createLine\", \"present\"]);\nconst transitions = createPort(\"PrestigePresentation\", [\"isDisplaying\", \"play\"]);"
      },
      {
        "before": "export const TextPresentation = {\n  register: implementation => text.register(implementation),\n  wordCycle: (...args) => text.call(\"wordCycle\", ...args),\n  randomCrossWords: (...args) => text.call(\"randomCrossWords\", ...args),\n  distort: (...args) => text.call(\"distort\", ...args)\n};",
        "after": "export const TextPresentation = {\n  register: implementation => text.register(implementation),\n  wordCycle: (...args) => text.call(\"wordCycle\", ...args),\n  randomCrossWords: (...args) => text.call(\"randomCrossWords\", ...args),\n  distort: (...args) => text.call(\"distort\", ...args),\n  format: (...args) => text.call(\"format\", ...args),\n  formatInt: (...args) => text.call(\"formatInt\", ...args),\n  quantify: (...args) => text.call(\"quantify\", ...args),\n  quantifyInt: (...args) => text.call(\"quantifyInt\", ...args)\n};"
      },
      {
        "before": "// Synchronous notification boundary: it owns neither the trigger nor the economic state.\nconst autobuyerNotification = createPort(\"AutobuyerNotificationPresentation\", [\"refresh\"]);\nexport const AutobuyerNotificationPresentation = Object.freeze({\n  register: implementation => autobuyerNotification.register(implementation),\n  refresh: () => autobuyerNotification.call(\"refresh\")\n});",
        "after": "// Synchronous notification boundary: it owns neither the trigger nor the economic state.\nconst autobuyerNotification = createPort(\"AutobuyerNotificationPresentation\", [\"refresh\", \"trigger\", \"clear\"]);\nexport const AutobuyerNotificationPresentation = Object.freeze({\n  register: implementation => autobuyerNotification.register(implementation),\n  refresh: () => autobuyerNotification.call(\"refresh\"),\n  trigger: key => autobuyerNotification.call(\"trigger\", key),\n  clear: key => autobuyerNotification.call(\"clear\", key)\n});\n// General name for the same registered boundary; preserve the historical currency consumer.\nexport const TabNotificationPresentation = AutobuyerNotificationPresentation;"
      }
    ]
  },
  "src/interfaz/proyecciones/core/presentation-adapters.js": {
    "sha": "f6e934c94450e09d52bf9c7fc7d106beccdc1548",
    "patches": [
      {
        "before": "TextPresentation.register({\n  wordCycle: (...args) => wordShift.wordCycle(...args),\n  randomCrossWords: (...args) => wordShift.randomCrossWords(...args),\n  distort: (...args) => zalgo(...args)\n});",
        "after": "TextPresentation.register({\n  wordCycle: (...args) => wordShift.wordCycle(...args),\n  randomCrossWords: (...args) => wordShift.randomCrossWords(...args),\n  distort: (...args) => zalgo(...args),\n  format: (...args) => format(...args),\n  formatInt: (...args) => formatInt(...args),\n  quantify: (...args) => quantify(...args),\n  quantifyInt: (...args) => quantifyInt(...args)\n});"
      },
      {
        "before": "// Keep the two live authority lookups and their ordering; never defer presentation effects here.\nAutobuyerNotificationPresentation.register({\n  refresh() {\n    TabNotification.newAutobuyer.clearTrigger();\n    TabNotification.newAutobuyer.tryTrigger();\n  }\n});",
        "after": "// Keep the two live authority lookups and their ordering; never defer presentation effects here.\nAutobuyerNotificationPresentation.register({\n  refresh() {\n    this.clear(\"newAutobuyer\");\n    this.trigger(\"newAutobuyer\");\n  },\n  trigger: key => TabNotification[key].tryTrigger(),\n  clear: key => TabNotification[key].clearTrigger()\n});"
      }
    ]
  }
};
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
function reverse7B2(root,p,s=reverse7C2(root,p)){
 const e=manifest[p];if(!e)return s;
 if(blob(s)===e.sha)return s;
 for(const {before,after} of [...e.patches].reverse()){
  assert.equal(s.split(after).length-1,1,p+" exact 7B2 substitution");
  s=s.replace(after,before);
 }
 assert.equal(blob(s),e.sha,p+" exact 7B1 predecessor");
 return s;
}
module.exports={manifest,reverse7B2,blob};
