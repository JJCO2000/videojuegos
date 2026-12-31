const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact F2 inverse, used once before the E2 predecessor chain.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverseG2}=require("./revertir-g2.cjs");
const target="src/sistemas/progresion/niveles/core/celestials/laitela/singularity.js",port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
const baseline=Object.freeze({"src/sistemas/progresion/niveles/core/celestials/laitela/singularity.js":"5485b62cf7c7972cd40308ffe83bd9d650c63d87","src/motor/comandos/core/presentation-ports.js":"600b49c00a75b2f7f82f6e157d5e204248e023ed","src/interfaz/proyecciones/core/presentation-adapters.js":"1a02bf5b1a66740372e72827523b69041d37a032"});
const imported="import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseF2(root,p,s=reverse7B2(root,p)){
 if(!baseline[p])return s;
 if(p===port||p===adapter)s=reverseG2(root,p,s);
 if(p===target){assert(!/\bGameUI\b/.test(s));s=once(s,imported,"");assert.equal(s.split("VisualNotificationPresentation.blackHole(").length-1,2);s=s.replaceAll("VisualNotificationPresentation.blackHole(","GameUI.notify.blackHole(");}
 if(p===port){s=once(s,'["error", "success", "reality", "infinity", "blackHole"]','["error", "success", "reality", "infinity"]');s=once(s,'  infinity: (...args) => visualNotification.call("infinity", ...args),\n  blackHole: (...args) => visualNotification.call("blackHole", ...args)\n','  infinity: (...args) => visualNotification.call("infinity", ...args)\n');}
 if(p===adapter)s=once(s,'  infinity: (...args) => GameUI.notify.infinity(...args),\n  blackHole: (...args) => GameUI.notify.blackHole(...args)\n','  infinity: (...args) => GameUI.notify.infinity(...args)\n');
 assert.equal(blob(s),baseline[p],p+" F2 exact predecessor");return s;
}
module.exports={target,port,adapter,baseline,reverseF2,blob};
