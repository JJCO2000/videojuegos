const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("./cierre-paquetes-player.json");
const {target:teresaTarget,reverseC2}=require("./revertir-c2.cjs");
const {targets:d3Targets,reverseD3}=require("./revertir-d3.cjs");
const {target:e2Target,reverseE2}=require("./revertir-e2.cjs");
const {target:f2Target,reverseF2}=require("./revertir-f2.cjs");
const {target:g2Target,reverseG2}=require("./revertir-g2.cjs");
const {reverseFunctionalPresentation}=require("./revertir-autoridad-interfaz.cjs");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function reversePackages(root,p,s=reverseFunctionalPresentation(root,p)){
 if(p===teresaTarget)s=reverseC2(root,p,s);
 if(d3Targets[p])s=reverseD3(root,p,s);
 if(p===e2Target)s=reverseE2(root,p,s);
 if(p===f2Target)s=reverseF2(root,p,s);
 if(p===g2Target)s=reverseG2(root,p,s);
 const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 assert.equal(blob(s),e.newBlob,p);
 for(const q of [...e.patches].reverse()){
  assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,()=>q.before);
 }
 assert.equal(blob(s),e.previousBlob,p);return s;
}
module.exports={manifest,reversePackages,blob};
