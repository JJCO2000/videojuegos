const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),cp=require("node:child_process");
const map=require("./corte-7h1-mapa.json"),root=process.argv[2],oldRoot=process.argv[3],original=process.argv[4]??path.join(__dirname,"Corte-7A-Matriz.json");
const blob=s=>crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex");
const raw=fs.readFileSync(original,"utf8");assert.equal(blob(raw),map.originalInventory.blob);
const matrix=JSON.parse(raw),rows=matrix.rows.filter(r=>["H","L","J","M"].includes(r.family));
assert.equal(rows.length,21);assert.equal(rows.reduce((n,r)=>n+r.references,0),48);
const source={},old={};for(const [p,h] of Object.entries(map.sourceBlobs)){source[p]=fs.readFileSync(path.join(root,p),"utf8");assert.equal(blob(source[p]),h,p);}
const seen=new Set(),positions=new Set(),families={},decisions={},packages={};
for(const r of map.refs){
 const group=rows.find(x=>x.id===r.group);assert(group,r.id);assert.equal(r.file,group.historical.source);assert.equal(r.provider,group.historical.ownerCandidate);assert.equal(r.family,group.family);assert.equal(r.symbol,group.historical.symbol);assert.equal(r.priorDecision,group.decision);
 assert.equal(r.sourceBlob,map.sourceBlobs[r.file]);assert.equal(r.providerBlob,map.sourceBlobs[r.provider]);
 if(!old[r.file])old[r.file]=oldRoot?fs.readFileSync(path.join(oldRoot,r.file),"utf8"):cp.execFileSync("git",["show",matrix.sourceCommit+":"+path.join(root,r.file)],{encoding:"utf8"});
 assert.equal(blob(old[r.file]),group.sourceBlob,r.file);
 const oldLine=old[r.file].split("\n")[r.historicalLine-1],line=source[r.file].split("\n")[r.currentLine-1];assert.equal(oldLine,line,r.id);assert.equal(line,r.statement,r.id);
 assert.equal(line.slice(r.column-1,r.column-1+r.symbol.length),r.symbol,r.id);assert(group.occurrences.some(x=>x.line===r.historicalLine),r.id);
 const key=[r.file,r.currentLine,r.column].join(":");assert(!seen.has(r.id)&&!positions.has(key));seen.add(r.id);positions.add(key);
 families[r.family]=(families[r.family]||0)+1;decisions[r.decision]=(decisions[r.decision]||0)+1;packages[r.package]=(packages[r.package]||0)+1;
}
for(const group of rows)for(const o of group.occurrences)assert.equal(map.refs.filter(r=>r.group===group.id&&r.historicalLine===o.line).length,o.count);
assert.deepEqual(families,{M:2,H:28,J:7,L:11});
assert.deepEqual(decisions,{INTERVENCION_CANDIDATA_LINEA_BASE_PENDIENTE:43,PROTECCION_PROVISIONAL_PENDIENTE_LINEA_BASE:5});
for(const [p,x] of Object.entries(map.packages))assert.equal(packages[p],x.count,p);
console.log("7H1_INVENTORY",seen.size,JSON.stringify(families),JSON.stringify(decisions),"sources",Object.keys(source).length);
