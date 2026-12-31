const {reverse7B2}=require("./revertir-7b2.cjs");
// Undo only the authorized B3 changes before checking historical hashes.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const {reverseE2,port:e2Port,adapter:e2Adapter}=require("./revertir-e2.cjs");
const baseline=[
  {
    "path": "src/sistemas/progresion/desbloqueos/core/achievements/normal-achievement.js",
    "previousBlob": "1bb92b3f3b4d55c1d13040cf610cd44a008db0c8"
  },
  {
    "path": "src/sistemas/progresion/desbloqueos/core/achievements/secret-achievement.js",
    "previousBlob": "ffb3628736d9843f09620ddce1ed0ceaf8472367"
  },
  {
    "path": "src/sistemas/progresion/desbloqueos/core/imaginary-upgrades.js",
    "previousBlob": "edf32fcd87218fc5ffab6d03cc78179107d8eb46"
  },
  {
    "path": "src/sistemas/progresion/desbloqueos/core/reality-upgrades.js",
    "previousBlob": "90292fda08f19e4087595287f63ef96a6cf962d3"
  },
  {
    "path": "src/motor/comandos/core/presentation-ports.js",
    "previousBlob": "3bfcf0d55befb1adb5f2a25b64956758a20531f8"
  },
  {
    "path": "src/interfaz/proyecciones/core/presentation-adapters.js",
    "previousBlob": "60b030137ec88072a41a93300d3fa40ad739ef6f"
  }
];
const importLine='import { VisualNotificationPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseB3(root,p,s=reverse7B2(root,p)){
 const e=baseline.find(x=>x.path===p);if(!e)return s;
 if(p===e2Port||p===e2Adapter)s=reverseE2(root,p,s);
 if(p.endsWith("/presentation-ports.js")){
  s=once(s,'createPort("VisualNotificationPresentation", ["error", "success", "reality"])','createPort("VisualNotificationPresentation", ["error"])');
  s=once(s,'  error: (...args) => visualNotification.call("error", ...args),\n  success: (...args) => visualNotification.call("success", ...args),\n  reality: (...args) => visualNotification.call("reality", ...args)\n','  error: (...args) => visualNotification.call("error", ...args)\n');
 }else if(p.endsWith("/presentation-adapters.js")){
  s=once(s,'  error: (...args) => GameUI.notify.error(...args),\n  success: (...args) => GameUI.notify.success(...args),\n  reality: (...args) => GameUI.notify.reality(...args)\n','  error: (...args) => GameUI.notify.error(...args)\n');
 }else{
  s=once(s,importLine,"");
  const kinds=p.endsWith("/normal-achievement.js")?["success","reality"]:p.endsWith("/secret-achievement.js")?["success"]:["reality"];
  for(const k of kinds)s=once(s,"VisualNotificationPresentation."+k+"(","GameUI.notify."+k+"(");
 }
 assert.equal(blob(s),e.previousBlob,p+" B3 exact predecessor");return s;
}
module.exports={baseline,reverseB3,blob};
