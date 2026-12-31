// Reconstruct the exact certified 7C.1 runtime for historical proof chains.
// Does not write or execute historical runtime.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {reverse7D2}=require("./revertir-7d2.cjs");
const manifest=require("./corte-7c2-mapa.json");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
function reverse7C2(root,p,s=fs.readFileSync(path.join(root,p),"utf8")){
 const entry=manifest.files[p];
 if(entry&&blob(s)===entry.before)return s;
 s=reverse7D2(root,p,s);
 if(!entry||blob(s)===entry.before)return s;
 assert.equal(blob(s),entry.after,p+" exact 7C2 candidate");
 const lines=s.split("\n");
 for(const patch of [...entry.patches].reverse()){
  assert.deepEqual(lines.slice(patch.at,patch.at+patch.after.length),patch.after,p+" exact 7C2 patch");
  lines.splice(patch.at,patch.after.length,...patch.before);
 }
 const prior=lines.join("\n");assert.equal(blob(prior),entry.before,p+" exact 7C1 predecessor");return prior;
}
module.exports={manifest,blob,reverse7C2};
