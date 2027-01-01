const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),cp=require("node:child_process");
const base="d8de0b0ecf32e1ae204223602842cb7e37da9632";
const root=process.argv[2],map=require("./corte-7h3-mapa.json"),prior=require("./corte-7h1-mapa.json");
const blob=s=>crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex");
const lab="Incrementales/Laboratorio/Arquitectura-Objetivo/";
const git=(...args)=>cp.execFileSync("git",args,{encoding:"utf8",cwd:process.env.GITHUB_WORKSPACE||process.cwd()});
const current={};assert.equal(map.refs.length,48);assert.equal(new Set(map.refs.map(x=>x.id)).size,48);
const actual=git("diff","--name-only",base,"HEAD","--",lab).trim().split("\n").map(f=>f.slice(lab.length)).sort();
const harness=["revertir-7g2.cjs","revertir-7h3.cjs","desacoplamiento-presentacion.test.cjs","referencias.test.cjs","ssot.test.cjs"].map(f=>"src/pruebas/contratos/"+f);
assert.deepEqual(actual,[...Object.keys(map.changes),...harness].sort());
for(const [file,sha] of Object.entries(map.changes)){const s=fs.readFileSync(path.join(root,file),"utf8");assert.equal(blob(s),sha,file);current[file]=s;}
const counts={};let candidates=0,protectedCount=0;
for(const r of map.refs){
 const old=prior.refs.find(x=>x.id===r.id);assert(old);assert.equal(r.file,old.file);
 const s=current[r.file]??fs.readFileSync(path.join(root,r.file),"utf8");
 assert.equal(blob(s),r.sourceBlob,r.id);
 const source=git("show",base+":"+lab+r.file);assert.equal(blob(source),old.sourceBlob,r.id);
 const line=s.split("\n")[r.currentLine-1];assert.equal(line,r.statement,r.id);assert.equal(line.slice(r.column-1,r.column-1+r.symbol.length),r.symbol,r.id);
 if(old.decision.startsWith("PROTECCION_")){assert.equal(old.statement,line,r.id);assert.equal(r.symbol,old.symbol);protectedCount++;}
 else {assert(r.symbol.startsWith("TextPresentation.")||r.symbol.startsWith("PrestigePresentation."),r.id);assert.notEqual(r.statement,old.statement);candidates++;}
 counts[r.package]=(counts[r.package]||0)+1;
}
assert.equal(candidates,43);assert.equal(protectedCount,5);
const p=current["src/motor/comandos/core/presentation-ports.js"],oldp=git("show",base+":"+lab+"src/motor/comandos/core/presentation-ports.js");
assert.equal((p.match(/createPort\("/g)||[]).length,(oldp.match(/createPort\("/g)||[]).length);
console.log("7H3_IDENTITIES",JSON.stringify({candidates,protectedCount,counts,changedRuntimeFiles:Object.keys(map.changes).length,changedHarnessFiles:harness.length,newPorts:0}));
