const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact G2 inverse, called once before the F2 predecessor chain.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverseK2}=require("./revertir-k2.cjs");
const target="src/sistemas/progresion/niveles/core/celestials/pelle/strikes.js",port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
const baseline=Object.freeze({"src/sistemas/progresion/niveles/core/celestials/pelle/strikes.js":"3720c1087d6844edda6fc7a82e3040481d13258b","src/motor/comandos/core/presentation-ports.js":"4ca17ada33db3fdede1205309cbe18fbe1843d0f","src/interfaz/proyecciones/core/presentation-adapters.js":"f00606c7d8657977e1235eb9cb861babd4a865e4"});
const imported="import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseG2(root,p,s=reverse7B2(root,p)){
 if(!baseline[p])return s;
 if(p===port||p===adapter)s=reverseK2(root,p,s);
 if(p===target){assert(!/\bGameUI\b/.test(s));s=once(s,imported,"");s=once(s,"VisualNotificationPresentation.strike(","GameUI.notify.strike(");}
 if(p===port){s=once(s,'["error", "success", "reality", "infinity", "blackHole", "strike"]','["error", "success", "reality", "infinity", "blackHole"]');s=once(s,'  blackHole: (...args) => visualNotification.call("blackHole", ...args),\n  strike: (...args) => visualNotification.call("strike", ...args)\n','  blackHole: (...args) => visualNotification.call("blackHole", ...args)\n');}
 if(p===adapter)s=once(s,'  blackHole: (...args) => GameUI.notify.blackHole(...args),\n  strike: (...args) => GameUI.notify.strike(...args)\n','  blackHole: (...args) => GameUI.notify.blackHole(...args)\n');
 assert.equal(blob(s),baseline[p],p+" G2 exact predecessor");return s;
}
module.exports={target,port,adapter,baseline,reverseG2,blob};
