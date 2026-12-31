const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact E2 inverse: preserves all historical predecessor hashes.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverseF2}=require("./revertir-f2.cjs");
const target="src/sistemas/progresion/desbloqueos/core/infinity-challenges.js",port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
const baseline=Object.freeze({"src/sistemas/progresion/desbloqueos/core/infinity-challenges.js":"599236348cabcb8adaea4159d5a6c5835a1e5ee0","src/motor/comandos/core/presentation-ports.js":"84a3ae9e1ff7ac2559bfb62bef767cd963913ffc","src/interfaz/proyecciones/core/presentation-adapters.js":"0b43b5f7be8b5848f963350ea071045c6c76ee8f"});
const imported="import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseE2(root,p,s=reverse7B2(root,p)){
 if(!baseline[p])return s;
 if(p===port||p===adapter)s=reverseF2(root,p,s);
 if(p===target){assert(!/\bGameUI\b/.test(s));s=once(s,imported,"");s=once(s,"VisualNotificationPresentation.infinity(","GameUI.notify.infinity(");}
 if(p===port){s=once(s,'["error", "success", "reality", "infinity"]','["error", "success", "reality"]');s=once(s,'  reality: (...args) => visualNotification.call("reality", ...args),\n  infinity: (...args) => visualNotification.call("infinity", ...args)\n','  reality: (...args) => visualNotification.call("reality", ...args)\n');}
 if(p===adapter)s=once(s,'  reality: (...args) => GameUI.notify.reality(...args),\n  infinity: (...args) => GameUI.notify.infinity(...args)\n','  reality: (...args) => GameUI.notify.reality(...args)\n');
 assert.equal(blob(s),baseline[p],p+" E2 exact predecessor");return s;
}
module.exports={target,port,adapter,baseline,reverseE2,blob};
