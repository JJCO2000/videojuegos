// Exact inverse of A07, solely for historical proof reconstruction. Never writes runtime files.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const manifest=require("../../../../../Investigacion/Auditorias/P1.2.2-A07-cambios.json");
const prefix="Incrementales/Laboratorio/Arquitectura-Objetivo/";
const byFile=new Map(manifest.map(e=>[e.path.slice(prefix.length),e]));
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
function reverseA07(root,p,s=fs.readFileSync(path.join(root,p),"utf8")){
 const e=byFile.get(p);if(!e||blob(s)===e.beforeBlob)return s;
 assert.equal(blob(s),e.afterBlob,p+" exact A07 candidate");
 for(const q of [...e.replacements].reverse()){
  assert.equal(s.split(q.after).length-1,q.count,p+" exact A07 patch");
  s=s.split(q.after).join(q.before);
 }
 assert.equal(blob(s),e.beforeBlob,p+" exact A07 predecessor");
 return s;
}
module.exports={reverseA07};
