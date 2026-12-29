const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reversePackages}=require("./revertir-cierre-paquetes-player.cjs");
const manifest=require("./evidencia-player.json");
function reverseEvidence(root,p,s=reversePackages(root,p)){
 const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 for(const q of [...e.patches].reverse()){assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,q.before);}
 const b=Buffer.from(s);assert.equal(crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex"),e.previousBlob,p);
 return s;
}
module.exports={manifest,reverseEvidence};
