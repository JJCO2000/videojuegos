// Reverse only the exact, individually certified 7E.2 changes; never write runtime files.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverse7F2}=require("./revertir-7f2.cjs");
const manifest=require("../../../../../Investigacion/Auditorias/P1.1-Interfaz-Motor/corte-7e2-mapa.json");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
function reverse7E2(root,p,s=fs.readFileSync(path.join(root,p),"utf8")){
 s=reverse7F2(root,p,s);
 const e=manifest.files[p];if(!e)return s;
 if(blob(s)===e.before)return s;
 assert.equal(blob(s),e.after,p+" exact 7E2 candidate");
 const lines=s.split("\n");
 for(const patch of [...e.patches].reverse()){
  assert.deepEqual(lines.slice(patch.at,patch.at+patch.after.length),patch.after,p+" exact 7E2 patch");
  lines.splice(patch.at,patch.after.length,...patch.before);
 }
 const prior=lines.join("\n");assert.equal(blob(prior),e.before,p+" exact 7E1 predecessor");return prior;
}
module.exports={manifest,blob,reverse7E2};
