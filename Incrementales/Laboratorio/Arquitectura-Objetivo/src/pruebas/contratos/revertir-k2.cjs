const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact K2 inverse before the G2/HJ2 and earlier predecessor chains.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
const consumerTargets=Object.freeze({
  "src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js": {
    "blob": "4619bbac76ece2c51f876d436f7df092b2eb5080",
    "ops": [
      "automator",
      "error"
    ]
  },
  "src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js": {
    "blob": "3eb32a87df6cb254a2432cc6e18a7202d0e7d10e",
    "ops": [
      "automator"
    ]
  }
});
const baseline=Object.freeze({
  "src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js": "4619bbac76ece2c51f876d436f7df092b2eb5080",
  "src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js": "3eb32a87df6cb254a2432cc6e18a7202d0e7d10e",
  "src/motor/comandos/core/presentation-ports.js": "7bdc6e933383f57a86d1ea804dc1dd474c22f342",
  "src/interfaz/proyecciones/core/presentation-adapters.js": "5a7267be7c688c30f996a9be1bb444b9b2a804b3"
});
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseK2(root,p,s=reverse7B2(root,p)){
 if(!baseline[p])return s;
 if(consumerTargets[p]){
  assert(!/\bGameUI\b/.test(s),p);
  s=once(s,"import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n","");
  for(const op of consumerTargets[p].ops)s=once(s,"VisualNotificationPresentation."+op+"(","GameUI.notify."+op+"(");
 }
 if(p===port){s=once(s,"[\"error\", \"success\", \"reality\", \"infinity\", \"blackHole\", \"strike\", \"automator\"]","[\"error\", \"success\", \"reality\", \"infinity\", \"blackHole\", \"strike\"]");s=once(s,"  strike: (...args) => visualNotification.call(\"strike\", ...args),\n  automator: (...args) => visualNotification.call(\"automator\", ...args)\n","  strike: (...args) => visualNotification.call(\"strike\", ...args)\n");}
 if(p===adapter)s=once(s,"  strike: (...args) => GameUI.notify.strike(...args),\n  automator: (...args) => GameUI.notify.automator(...args)\n","  strike: (...args) => GameUI.notify.strike(...args)\n");
 assert.equal(blob(s),baseline[p],p+" K2 exact predecessor");return s;
}
module.exports={consumerTargets,baseline,reverseK2,blob};
