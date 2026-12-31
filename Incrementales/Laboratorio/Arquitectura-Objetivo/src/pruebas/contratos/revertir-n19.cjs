const {reverse7B2}=require("./revertir-7b2.cjs");
// C6C.6: undo exactly the N19 routing and common provider delegation for historical hash checks.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {reverseB3}=require("./revertir-b3.cjs");
const target="src/sistemas/progresion/niveles/core/celestials/pelle/rifts.js";
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
const baseline=[{path:target,previousBlob:"c5ca527d6aea16ee8f165fcadb7fa4a48b4fa125"},{path:port,previousBlob:"ce1770e3d3c812e0c700e79751c6881be257d3f9"},{path:adapter,previousBlob:"bb928d0e4595d9aa16bbe864e88d26e3d88ad063"}];
const importLine='import { VisualNotificationPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
const portTail="\n// Synchronous DOM notification boundary; delivery, duration and state stay with the existing provider.\nconst visualNotification = createPort(\"VisualNotificationPresentation\", [\"error\"]);\nexport const VisualNotificationPresentation = Object.freeze({\n  register: implementation => visualNotification.register(implementation),\n  error: (...args) => visualNotification.call(\"error\", ...args)\n});\n",adapterTail="\n// Resolve the live notification receiver at invocation; forward exactly the supplied arguments.\nVisualNotificationPresentation.register({\n  error: (...args) => GameUI.notify.error(...args)\n});\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseN19(root,p,s=reverse7B2(root,p)){
 const e=baseline.find(x=>x.path===p);if(!e)return s;
 if(p===port||p===adapter)s=reverseB3(root,p,s);
 if(p===target){assert(!/\bGameUI\b/.test(s),"N19 direct UI remains");s=once(s,importLine,"");s=once(s,"VisualNotificationPresentation.error(","GameUI.notify.error(");}
 else if(p===port)s=once(s,portTail,"");
 else {s=once(s,"AutobuyerNotificationPresentation, VisualNotificationPresentation }","AutobuyerNotificationPresentation }");s=once(s,adapterTail,"");}
 assert.equal(blob(s),e.previousBlob,p+" N19 exact predecessor");return s;
}
module.exports={target,port,adapter,baseline,reverseN19,blob};
