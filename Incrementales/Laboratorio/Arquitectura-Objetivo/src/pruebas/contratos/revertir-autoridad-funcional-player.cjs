const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("./autoridad-funcional-player.json");
const {reverseAliasLimits}=require("./revertir-limites-alias-player.cjs");
function reverseFunctional(root,p){
 let s=reverseAliasLimits(root,p);const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 for(const q of [...e.patches].reverse()){assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,q.before);}
 const b=Buffer.from(s);
 assert.equal(crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex"),e.previousBlob,p);return s;
}
module.exports={manifest,reverseFunctional};
