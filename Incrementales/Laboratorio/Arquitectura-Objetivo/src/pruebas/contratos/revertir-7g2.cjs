// Scoped exact reversal for historical proofs, without modifying the candidate on disk.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverse7H3}=require("./revertir-7h3.cjs");
const manifest=require("../../../../../Investigacion/Auditorias/P1.1-Interfaz-Motor/corte-7g2-ejecucion-mapa.json");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
function reverse7G2(root,p,s=fs.readFileSync(path.join(root,p),"utf8")){
 s=reverse7H3(root,p,s);
 const e=manifest.files[p];if(!e||blob(s)===e.before)return s;
 assert.equal(blob(s),e.after,p+" exact 7G2 candidate");
 const lines=s.split("\n");
 for(const patch of [...e.patches].reverse()){
  assert.deepEqual(lines.slice(patch.at,patch.at+patch.after.length),patch.after,p+" exact 7G2 patch");
  lines.splice(patch.at,patch.after.length,...patch.before);
 }
 const prior=lines.join("\n");assert.equal(blob(prior),e.before,p+" exact 7G2 predecessor");return prior;
}
module.exports={manifest,blob,reverse7G2};
