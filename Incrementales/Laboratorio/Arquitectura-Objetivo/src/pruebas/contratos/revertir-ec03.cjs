const {reverse7B2}=require("./revertir-7b2.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {reverseN19}=require("./revertir-n19.cjs");
const baseline=[
  {
    "path": "src/sistemas/economia/recursos/core/currency.js",
    "previousBlob": "64b1071083eca85b14b0fe8f7d025fce33933760"
  },
  {
    "path": "src/motor/comandos/core/presentation-ports.js",
    "previousBlob": "e90a1d960c100357d0143ed5d09c2e54ed4cc6d7"
  },
  {
    "path": "src/interfaz/proyecciones/core/presentation-adapters.js",
    "previousBlob": "fcc83a40059291364b2d993da8dbbc9a45635eea"
  }
];
const importLine="import { AutobuyerNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n",before="      TabNotification.newAutobuyer.clearTrigger();\n      TabNotification.newAutobuyer.tryTrigger();",after="      AutobuyerNotificationPresentation.refresh();";
const portTail="\n// Synchronous notification boundary: it owns neither the trigger nor the economic state.\nconst autobuyerNotification = createPort(\"AutobuyerNotificationPresentation\", [\"refresh\"]);\nexport const AutobuyerNotificationPresentation = Object.freeze({\n  register: implementation => autobuyerNotification.register(implementation),\n  refresh: () => autobuyerNotification.call(\"refresh\")\n});\n",adapterTail="\n// Keep the two live authority lookups and their ordering; never defer presentation effects here.\nAutobuyerNotificationPresentation.register({\n  refresh() {\n    TabNotification.newAutobuyer.clearTrigger();\n    TabNotification.newAutobuyer.tryTrigger();\n  }\n});\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseEC03(root,p,s=reverse7B2(root,p)){
 const e=baseline.find(x=>x.path===p);assert(e,p);
 if(p.endsWith("/presentation-ports.js")||p.endsWith("/presentation-adapters.js"))s=reverseN19(root,p,s);
 if(p.endsWith("/currency.js")){s=once(s,importLine,"");s=once(s,after,before);}
 else if(p.endsWith("/presentation-ports.js"))s=once(s,portTail,"");
 else if(p.endsWith("/presentation-adapters.js")){s=once(s,"TextPresentation, PrestigePresentation, EventPresentation, AutobuyerNotificationPresentation","TextPresentation, PrestigePresentation, EventPresentation");s=once(s,adapterTail,"");}
 assert.equal(blob(s),e.previousBlob,p+" predecessor 5B.1");return s;
}
module.exports={baseline,reverseEC03};
