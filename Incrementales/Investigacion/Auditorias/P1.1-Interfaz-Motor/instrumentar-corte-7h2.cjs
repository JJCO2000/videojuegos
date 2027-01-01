const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const crypto=require("node:crypto");
const map=require("./corte-7h1-mapa.json");
const root=process.argv[2]; assert(root);
assert.equal(new Set(map.refs.map(r=>r.id)).size,48);
const files=new Map();
for(const r of map.refs){if(!files.has(r.file))files.set(r.file,[]);files.get(r.file).push(r);}
for(const [file,refs] of files){
 const p=path.join(root,file), original=fs.readFileSync(p);
 const blob=crypto.createHash("sha1").update("blob "+original.length+"\0").update(original).digest("hex");
 assert.equal(blob,refs[0].sourceBlob,file);
 const lines=original.toString().split("\n");
 for(const r of refs)assert.equal(lines[r.currentLine-1],r.statement,r.id);
 for(const r of refs.sort((a,b)=>b.currentLine-a.currentLine||b.column-a.column)){
  const i=r.currentLine-1,c=r.column-1,s=lines[i];
  assert.equal(s.slice(c,c+r.symbol.length),r.symbol,r.id);
  lines[i]=s.slice(0,c)+'(window.__p11H2Hit?.('+JSON.stringify(r.id)+'), '+r.symbol+')'+s.slice(c+r.symbol.length);
 }
 fs.writeFileSync(p,lines.join("\n"));
}
console.log("7H2_INSTRUMENTED",map.refs.length,files.size);
