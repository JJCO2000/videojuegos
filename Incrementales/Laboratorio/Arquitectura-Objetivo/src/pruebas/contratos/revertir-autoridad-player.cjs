const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("./autoridad-player.json");
const {reverseB3}=require("./revertir-b3.cjs");
const {reverseDuplicates}=require("./revertir-duplicaciones-player.cjs");
const {reverseFunctional}=require("./revertir-autoridad-funcional-player.cjs");
const read=(root,p)=>fs.readFileSync(path.join(root,p),"utf8");
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function reverseAuthority(root,p){
 let s=reverseDuplicates(root,p,reverseFunctional(root,p));
 if(p==="src/sistemas/progresion/desbloqueos/core/achievements/secret-achievement.js")s=reverseB3(root,p,s);
 const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 if(e.movedTo){assert.equal(s,e.facade,p);s=read(root,e.movedTo);}
 else for(const q of e.patches){assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,q.before);}
 assert.equal(blob(s),e.previousBlob,p);return s;
}
module.exports={manifest,reverseAuthority};
