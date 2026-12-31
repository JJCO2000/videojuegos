const {reverse7B2}=require("./revertir-7b2.cjs");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("./escrituras-interfaz.json");
const {reverseI2}=require("./revertir-i2.cjs");
const {reverseHJ2}=require("./revertir-hj2.cjs");
const {consumerTargets,reverseK2}=require("./revertir-k2.cjs");
const {reverseProduction}=require("./revertir-produccion.cjs");
const {reverseU01}=require("./revertir-u01.cjs");
const {target:n19Target,reverseN19}=require("./revertir-n19.cjs");
const {reverseRuntimeProbe}=require("./revertir-eventos-economia.cjs");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function reversePresentationWrites(root,p,s=reverse7B2(root,p)){
 s=reverseI2(root,p,s);
 if(consumerTargets[p])s=reverseK2(root,p,s);
 s=reverseHJ2(root,p,s);
 s=reverseU01(root,p,reverseProduction(root,p,s));
 if(p===n19Target)s=reverseN19(root,p,s);
 if(p==='src/pruebas/integrales/p03-runtime.cjs')s=reverseRuntimeProbe(s);
 const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 assert.equal(blob(s),e.newBlob,p);
 for(const q of [...e.patches].reverse()){
  assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,()=>q.before);
 }
 assert.equal(blob(s),e.previousBlob,p);return s;
}
module.exports={manifest,reversePresentationWrites,blob};
