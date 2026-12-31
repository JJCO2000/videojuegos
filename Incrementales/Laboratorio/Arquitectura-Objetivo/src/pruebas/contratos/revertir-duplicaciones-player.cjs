const {reverse7B2}=require("./revertir-7b2.cjs");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("./duplicaciones-player.json");
const {reverseEC03}=require("./revertir-ec03.cjs");
function reverseDuplicates(root,p,s=reverse7B2(root,p)){
 if(p==="src/sistemas/economia/recursos/core/currency.js")s=reverseEC03(root,p,s);
 const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 for(const q of [...e.patches].reverse()){
  assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,q.before);
 }
 const b=Buffer.from(s);
 assert.equal(crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex"),e.previousBlob,p);
 return s;
}
module.exports={manifest,reverseDuplicates};
