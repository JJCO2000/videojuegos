const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const map=require("./corte-7g1-mapa.json"),root=process.argv[2],sources={};
const blob=s=>crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex");
for(const [p,h] of Object.entries(map.sourceBlobs)){sources[p]=fs.readFileSync(path.join(root,p),"utf8");assert.equal(blob(sources[p]),h,p);}
const ids=new Set(),counts={};
for(const r of map.refs){assert(!ids.has(r.id));ids.add(r.id);const line=sources[r.file].split("\n")[r.currentLine-1];assert.equal(line,r.statement,r.id);assert.equal(line.slice(r.column-1,r.column-1+r.symbol.length),r.symbol,r.id);assert(map.sourceBlobs[r.provider],r.provider);counts[r.package]=(counts[r.package]||0)+1}
assert.equal(ids.size,51);assert.deepEqual(counts,map.groups);console.log("7G1_INVENTORY",ids.size,JSON.stringify(counts));
