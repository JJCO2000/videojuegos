const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("./autoridad-interfaz.json");
const {reversePresentationWrites}=require("./revertir-escrituras-interfaz.cjs");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function reverseFunctionalPresentation(root,p,s=reversePresentationWrites(root,p)){
 const e=manifest.files.find(x=>x.path===p);if(!e)return s;
 assert.equal(blob(s),e.newBlob,p);
 for(const q of [...e.patches].reverse()){
  assert.equal(s.split(q.after).length-1,1,p);s=s.replace(q.after,()=>q.before);
 }
 assert.equal(blob(s),e.previousBlob,p);return s;
}
module.exports={manifest,reverseFunctionalPresentation,blob};
