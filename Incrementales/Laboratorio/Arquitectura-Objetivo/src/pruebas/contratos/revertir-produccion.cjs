const {reverse7B2}=require("./revertir-7b2.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const baseline=[
  {
    "path": "src/sistemas/produccion/multiplicadores/core/tickspeed.js",
    "previousBlob": "fbb02f97177a42c2360606d18da392195c813c52"
  },
  {
    "path": "src/sistemas/produccion/multiplicadores/core/replicanti.js",
    "previousBlob": "6a4a83f569d6af29a1d52e6a43180396532ed291"
  }
];
const importLine="import { EventPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseProduction(root,p,s=reverse7B2(root,p)){
 const e=baseline.find(x=>x.path===p);if(!e)return s;
 s=once(s,importLine,"");
 s=once(s,"EventPresentation.requestUpdate();","GameUI.update();");
 assert.equal(blob(s),e.previousBlob,p+" predecessor 6B.1");
 return s;
}
module.exports={baseline,reverseProduction};
