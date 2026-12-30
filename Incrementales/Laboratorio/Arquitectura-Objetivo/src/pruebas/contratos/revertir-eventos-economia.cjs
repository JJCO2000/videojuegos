const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const baseline=[
  {
    "path": "src/motor/comandos/core/event-hub.js",
    "previousBlob": "8186d5c25bc6e75b902ea7c641b0877f30303ef5"
  },
  {
    "path": "src/motor/comandos/core/presentation-ports.js",
    "previousBlob": "bfe6ff97f33271dd03120705fc6f0d39309c3f1e"
  },
  {
    "path": "src/interfaz/proyecciones/core/presentation-adapters.js",
    "previousBlob": "eadbbfb63a514e5d169f6bb4618d028b74541483"
  },
  {
    "path": "src/sistemas/economia/compras/core/game-mechanics/puchasable.js",
    "previousBlob": "822fcf97297f408260eaf4c19f65d3ce252be63d"
  },
  {
    "path": "src/sistemas/economia/compras/core/game-mechanics/rebuyable.js",
    "previousBlob": "5a214674269de994e2f9ab227e42b46187bded80"
  }
];
const importLine='import { EventPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
const portTail="\n// Forward presentation effects to the existing UI queue; no queue or player state is owned here.\nconst events = createPort(\"EventPresentation\", [\"dispatch\", \"requestUpdate\"]);\nexport const EventPresentation = Object.freeze({\n  register: implementation => events.register(implementation),\n  dispatch: (event, args) => events.call(\"dispatch\", event, args),\n  requestUpdate: () => events.call(\"requestUpdate\")\n});\n";
const adapterTail="\n// Resolve the live UI authority only when called, after global composition.\nEventPresentation.register({\n  dispatch: (event, args) => GameUI.dispatch(event, args),\n  requestUpdate: () => GameUI.update()\n});\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseEventPresentation(root,p,source=fs.readFileSync(path.join(root,p),"utf8")){
 const e=baseline.find(x=>x.path===p);assert(e,p);let s=source;
 if(p.endsWith("/event-hub.js")){s=once(s,importLine+"\n","");s=once(s,"EventPresentation.dispatch(event, args);","GameUI.dispatch(event, args);");}
 else if(p.endsWith("/presentation-ports.js"))s=once(s,portTail,"");
 else if(p.endsWith("/presentation-adapters.js")){s=once(s,"TextPresentation, PrestigePresentation, EventPresentation","TextPresentation, PrestigePresentation");s=once(s,adapterTail,"");}
 else {s=once(s,importLine,"");s=once(s,"EventPresentation.requestUpdate();","GameUI.update();");}
 assert.equal(blob(s),e.previousBlob,p+" previous source");return s;
}
module.exports={baseline,reverseEventPresentation};
