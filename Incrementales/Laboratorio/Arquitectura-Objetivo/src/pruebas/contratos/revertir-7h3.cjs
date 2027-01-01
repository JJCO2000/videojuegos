// Scoped exact reversal for historical proofs, without modifying the candidate on disk.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverseA07}=require("./revertir-a07.cjs");
const manifest=require("../../../../../Investigacion/Auditorias/P1.1-Interfaz-Motor/corte-7h3-reversion.json");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
function reverse7H3(root,p,s=fs.readFileSync(path.join(root,p),"utf8")){
 s=reverseA07(root,p,s);
 const e=manifest.files[p];if(!e||blob(s)===e.before)return s;
 assert.equal(blob(s),e.after,p+" exact 7H3 candidate");
 const lines=s.split("\n");
 for(const patch of [...e.patches].reverse()){
  assert.deepEqual(lines.slice(patch.at,patch.at+patch.after.length),patch.after,p+" exact 7H3 patch");
  lines.splice(patch.at,patch.after.length,...patch.before);
 }
 const prior=lines.join("\n");assert.equal(blob(prior),e.before,p+" exact 7H3 predecessor");return prior;
}
module.exports={manifest,blob,reverse7H3};
