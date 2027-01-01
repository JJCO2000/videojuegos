const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../../..");
const audit=path.join(root,"Incrementales/Investigacion/Auditorias/P1.1-Interfaz-Motor");
const lab=path.join(root,"Incrementales/Laboratorio/Arquitectura-Objetivo");
const read=f=>JSON.parse(fs.readFileSync(path.join(audit,f),"utf8"));
const readContract=f=>JSON.parse(fs.readFileSync(path.join(lab,"src/pruebas/contratos",f),"utf8"));
const git=(...args)=>cp.execFileSync("git",args,{cwd:root,encoding:"utf8"});
const hash=b=>crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
const c=read("Certificacion-Final-P1.1n.json"),m=read("Corte-7A-Matriz.json");
for(const [f,sha] of Object.entries(c.evidenceBlobs))assert.equal(hash(fs.readFileSync(path.join(root,f))),sha,f);
for(const s of c.chain){assert.equal(s.runConclusion,"success");git("merge-base","--is-ancestor",s.recordCommit,"HEAD");}
for(const s of c.priorAuthority)git("merge-base","--is-ancestor",s.commit,"HEAD");
git("merge-base","--is-ancestor",c.base,"HEAD");
git("diff","--exit-code",c.certifiedRuntime,"HEAD","--","Incrementales/Laboratorio/Arquitectura-Objetivo");
git("diff","--exit-code",c.initialReferenceBase,"HEAD","--","Incrementales/Benchmarking");
const tsv=git("cat-file","-p",c.initialInventoryBlob).trim().split("\n").slice(1).map(x=>x.split("\t")),initial={};
for(const x of tsv)initial[x[6]]=(initial[x[6]]||0)+Number(x[4]);
assert.equal(tsv.length,856);assert.deepEqual(initial,{PROTEGIDA:584,LEGITIMA:5372,INDEBIDA:322});
const p=JSON.parse(git("cat-file","-p",c.priorRecordedEvidenceBlob));
assert.equal(p.scopeCounts.removedTotal,41);assert.equal(p.scopeCounts.gameUIImproperRemaining,0);
assert.equal(p.reconciliation.classification.INDEBIDA,281);
const rows=new Map(m.rows.map(r=>[r.id,r])),expected=new Map(),actual=new Map(),items=[];
for(const r of m.rows)for(const o of r.occurrences)expected.set(r.id+":"+o.line,o.count);
const add=(cut,id,line,source,n,status,certifiedLine)=>{
 const r=rows.get(id);assert(r,id);assert.equal(source,r.historical.source,id);
 const k=id+":"+line,old=actual.get(k)||0;actual.set(k,old+n);
 for(let i=1;i<=n;i++)items.push({cut,group:id,line,source,family:r.family,status,occurrence:old+i,...(certifiedLine!==undefined?{certifiedLine}:{})});
};
const b=read("evidencia-corte-7B2-certificacion.json").scope.coverage;
for(const r of b)add("7B.2",r.id,r.line,r.source,r.sites.length,"DESACOPLADA");
const cb=readContract("corte-7c1-cobertura.json"),cm=readContract("corte-7c2-mapa.json").mapping;
const cov={},map={};
for(const r of cb.coverage)cov[r.id+":"+r.line]=(cov[r.id+":"+r.line]||0)+1;
for(const r of cm)map[r.id+":"+r.oldLine]=(map[r.id+":"+r.oldLine]||0)+r.count;
assert.deepEqual(cov,map);
for(const q of c.cut7.lineShiftProofs){
 const f="Incrementales/Laboratorio/Arquitectura-Objetivo/"+q.source;
 const old=git("show",m.sourceCommit+":"+f),now=git("show",cb.baselineCommit+":"+f);
 assert.equal(hash(Buffer.from(old)),q.oldBlob);assert.equal(hash(Buffer.from(now)),q.baselineBlob);
 assert.equal(old.split("\n")[q.oldLine-1],now.split("\n")[q.baselineLine-1]);
}
for(const r of cb.coverage){const q=c.cut7.lineShiftProofs.find(q=>q.group===r.id&&q.baselineLine===r.line);add("7C.2",r.id,q?q.oldLine:r.line,r.source,1,"DESACOPLADA",q?r.line:undefined);}
const d=read("corte-7d1-mapa.json"),d2=new Set(read("corte-7d2-mapa.json").mapping.map(r=>r.id));
assert.equal(d2.size,33);
for(const r of d)for(const s of r.sites){for(let n=1;n<=s.count;n++)assert(d2.has(r.id+":"+s.line+":"+n));add("7D.2",r.id,s.oldLine,r.p,s.count,"DESACOPLADA");}
for(const r of read("corte-7e2-mapa.json").refs)add("7E.2",r.id.split(":")[0],r.historicalLine,r.file,1,"DESACOPLADA");
for(const r of read("corte-7f2-mapa-equivalencia.json").refs)add("7F.2",r.id.split(":")[0],r.historicalLine,r.file,1,"DESACOPLADA");
const g=read("corte-7g1-mapa.json").refs,loc=new Set(read("ubicacion-corte-7g2.json").references.map(r=>r.id));assert.equal(loc.size,24);
for(const r of g)add("7G.2",r.historicalGroup,r.historicalLine,r.file,1,loc.has(r.id)?"LEGITIMA_REUBICADA":"DESACOPLADA");
const h=read("corte-7h3-mapa.json").refs;
for(const r of h){const protectedRef=r.decision.startsWith("PROTECCION");add("7H.3",r.group,r.historicalLine,r.file,1,protectedRef?"PROTECCION_PROVISIONAL":"DESACOPLADA");if(protectedRef){const src=fs.readFileSync(path.join(lab,r.file));assert.equal(hash(src),r.sourceBlob);assert.equal(src.toString().split("\n")[r.currentLine-1],r.statement);}}
assert.equal(items.length,281);assert.equal(actual.size,expected.size);
for(const [k,n] of expected)assert.equal(actual.get(k),n,k);
const sort=x=>x.sort((a,b)=>a.group.localeCompare(b.group)||a.line-b.line||a.occurrence-b.occurrence);
assert.deepEqual(sort(items),c.cut7.ledger);
const total={};for(const r of items)total[r.status]=(total[r.status]||0)+1;
assert.deepEqual(total,{DESACOPLADA:252,LEGITIMA_REUBICADA:24,PROTECCION_PROVISIONAL:5});
assert.equal(41+252+24+5,322);
assert.equal(293+24+5+5372+584,6278);
const last=read("Certificacion-7H.3.json");assert.equal(last.browser.pass,159);assert.equal(last.browser.discrepancies,0);assert.equal(last.browser.pageErrors,0);assert.equal(last.browser.coverage.covered,48);assert.equal(last.runs.at(-1).contracts.passed,146);
assert.equal(last.runs.at(-1).graph.crossImplicit,c.metrics.post7H3.crossImplicit);
assert.equal(last.runs.at(-1).graph.crossStatic,c.metrics.post7H3.crossStatic);
assert.equal(last.runs.at(-1).graph.moduleCycles,0);
console.log("P11N_FINAL_RECONCILIATION",JSON.stringify({historical:6278,initialImproper:322,previousRemoved:41,cut7:281,unique:new Set(items.map(r=>r.group+":"+r.line+":"+r.occurrence)).size,disposition:total,pendingWithoutDisposition:0,evidenceBlobs:Object.keys(c.evidenceBlobs).length,certifiedAncestors:c.chain.length,browserReused:159,contractsReused:146,runtimeUnchanged:true,benchmarkUnchanged:true,scope:"inventoried and tested, not universal SSOT"}));
