'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs'),fs=require('node:fs'),path=require('node:path');
let checks=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++};
const r=m.registrySnapshot(),root=path.join(__dirname,'../src'),sources=Object.entries(r.formulaDomains);
const ids=sources.flatMap(([id,d])=>d.symbols);eq(new Set(ids).size,ids.length);eq(Object.keys(r.formulaContracts).length,ids.length);
for(const [domain,d] of sources){const src=fs.readFileSync(path.join(root,d.source),'utf8');for(const id of d.symbols){const c=r.formulaContracts[id];ck(c.source===d.source&&c.systemId===d.systemId&&c.domain===domain);const isFunction=new RegExp('^function '+id+'\\b','m').test(src);if(isFunction){ck(c.kind==='calculation',id+' signature missing');ck(c.inputs.length>0&&c.outputs.length>0,id+' I/O');}else ck(c.kind==='parameterCatalog',id+' parameter metadata');}}
for(const x of [0,.1,.5,1])for(const y of [0,.1,.5,1])for(const z of [0,.1,.5,1]){const c={unrest:x,scarcity:y,condition:z};const p=m.secessionChance(c);ck(Number.isFinite(p)&&p>=0&&p<=m.SUCCESSION_RULES.maxSplitProbability);ck(Math.abs(p-.35*(x+y+1-z)/3)<1e-12);const w=m.warInitiativeChance(x,y,z);ck(w>=0&&w<=1);}
for(const unlocked of [true,false])for(const n of [0,1,6])eq(m.mutationChance(unlocked,n),unlocked||!n?0:.005);
for(const funds of [0,.1,1,20,100])for(const pop of [1,2,10,100])for(const n of [1,2,10,100].filter(n=>n>=pop)){const a=m.secessionFunds(funds,pop,n);ck(a>=0&&a<=funds+1e-9);ck(Math.abs(a+Math.round((funds-a)*10)/10-funds)<1e-8);}
for(const stock of [0,1,2,10,100])for(const need of [0,1,10])for(const dest of [0,1,10])for(const cap of [0,.1,1,8])for(const cash of [0,.1,1,20]){const q=m.foreignTradeQuote(stock,need,dest,need,cap,cash);ck(Number.isFinite(q.amount)&&Number.isFinite(q.payment));ck(q.amount>=0&&q.amount<=m.tradeSurplus(stock,need)+1e-8&&q.amount<=Math.max(0,need-dest)+1e-8&&q.amount<=cap+1e-8);ck(q.payment>=0&&q.payment<=cash+1e-8);if(q.amount>0)ck(q.payment>0);}
console.log(JSON.stringify({control00Checks:checks,domains:sources.length,symbols:ids.length,calculationContracts:Object.values(r.formulaContracts).filter(c=>c.kind==='calculation').length,parameterContracts:Object.values(r.formulaContracts).filter(c=>c.kind==='parameterCatalog').length}));

 // CE01: prove all indexed function signatures match actual compiled declarations and all declared direct symbols exist.
 // The VM reads the generated core, not a second implementation. Native JS builtins are excluded from dependency metadata.
const vm=require('node:vm'),compiled=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const contracts=Object.values(r.formulaContracts).filter(c=>c.kind==='calculation');
const direct=[...new Set(contracts.flatMap(c=>c.dependencies??[]))];
const names=[...new Set([...contracts.map(c=>c.id),...direct])];
const declarations=vm.runInNewContext(compiled+'\nObject.fromEntries(['+names.map(id=>'['+JSON.stringify(id)+',typeof '+id+"==='undefined'?null:(typeof "+id+"==='function'?"+id+".toString():typeof "+id+')]').join(',')+'])',{module:{exports:{}}});
function argumentNames(source){const begin=source.indexOf('('),args=[];let depth=0,start=begin+1;for(let i=start;i<source.length;i++){const ch=source[i];if(ch===')'&&depth===0){if(source.slice(start,i).trim())args.push(source.slice(start,i).trim());break;}if(ch===','&&depth===0){args.push(source.slice(start,i).trim());start=i+1;continue;}if('({['.includes(ch))depth++;else if(')}]'.includes(ch))depth--;}return args;}
for(const c of contracts){
 ck(typeof declarations[c.id]==='string'&&declarations[c.id].startsWith('function'),c.id+' compiled calculation');
 const args=argumentNames(declarations[c.id]),actual=args.map(a=>a.startsWith('{')?'context':a.split('=')[0].trim());
 eq(actual,c.inputs.map(a=>a.split(':')[0]),c.id+' exact input names/order');
 if(c.id==='migrationTravelRisk')eq(args[0],'{mountain,lakeExposure,flood,road}','destructured context');
 for(let i=0;i<args.length;i++)if(args[i].includes('='))ck(c.optionalInputs.includes(actual[i]),c.id+' default recorded');
 ck(c.dependencyStatus==='directSourceReviewed'&&Array.isArray(c.dependencies),c.id+' direct dependency contract');
 ck(typeof c.inputDomain==='string'&&c.inputDomain.length>0&&typeof c.outputDomain==='string'&&c.outputDomain.length>0,c.id+' domain contract');
 for(const d of c.dependencies)ck(declarations[d]!==null,c.id+' dependency resolves '+d);
}
eq(contracts.length,84,'CE01 baseline indexed functions');
const disconnected=m.shortestNetworkPaths(2,[],0);eq(disconnected.d,[0,Infinity],'unreachable distance is intentional Infinity');eq(m.route(disconnected.p,1),[],'unreachable route is empty');
eq(m.lakeWaterBalance(0,0,0),{evaporation:0,discharge:0,volume:0},'empty lake');
eq(m.repairEntityCost(1,1,.48),0,'fully repaired cost');
eq(m.conditionedLaborCoverage([{laborAssigned:3,condition:0}],3),0,'zero condition labor coverage');
eq(m.conditionedLaborCoverage([{laborAssigned:3,condition:1}],3),1,'full condition labor coverage');
console.log(JSON.stringify({ce01SourceReviewed:contracts.length,directDependencySymbols:direct.length,scope:'signatures, direct symbol existence and source-declared domains; not full transitive or boundary proof'}));

// CE01 advance 2: all declared dependency nodes resolve to their exact source and the declared closure is complete.
const graph=vm.runInNewContext(compiled+'\nformulaDependencyGraph()',{module:{exports:{}}});
const graphIds=Object.keys(graph);let dependencyEdges=0;
for(const [id,node] of Object.entries(graph)){
 const file=path.join(root,node.source);ck(fs.existsSync(file),id+' owner exists');
 const content=fs.readFileSync(file,'utf8');
 const declaration=new RegExp('^(?:function|class|const)\\s+'+id+'\\b|^const [^\\n]*,\\s*'+id+'\\s*=','m');
 ck(declaration.test(content),id+' declaration in owner '+node.source);
 for(const target of node.dependencies){ck(!!graph[target],id+' graph edge '+target);dependencyEdges++;}
}
for(const c of contracts){
 const seen=new Set(),queue=[...c.dependencies];while(queue.length){const id=queue.shift();if(seen.has(id))continue;seen.add(id);ck(!!graph[id],c.id+' closure '+id);queue.push(...graph[id].dependencies);}
 eq(c.transitiveDependencyIds,[...seen].sort(),c.id+' dependency closure');
 eq(c.dependencyRefs,c.dependencies.map(id=>({id,source:graph[id].source})),c.id+' direct owner references');
 ck(!seen.has(c.id),c.id+' no declared self cycle');
}
// Evaluate actual compiled helpers without a new engine; pure calls must leave their input fixture unchanged.
const helpers=vm.runInNewContext(compiled+'\n({uniform,toCycle,probClamp,propose,clamp,round,waterQualityLoss,tradeSurplus,demographicHazard,demographicBirthRate,expansionSaturation,migrationTravelRisk,battleChance,scienceOfferWeight,conditionedLaborCoverage})',{module:{exports:{}}});
for(const seed of [0,1,42,4294967295])for(const cycle of [0,1,1000]){const a=helpers.uniform(seed,cycle,'test',0);ck(a>=0&&a<1,'seeded draw bounds');eq(a,helpers.uniform(seed,cycle,'test',0),'seeded repeatability');}
for(const q of [0,.2,.5,1])for(const n of [1,5,20]){const p=helpers.toCycle(q,n);ck(Math.abs(1-(1-p)**n-q)<1e-10,'horizon probability round trip');}
for(const x of [-100,0,.5,1,100]){const p=helpers.probClamp(x);ck(p>=0&&p<=1,'probability clamp');}
for(const pop of [0,1,100]){eq(helpers.demographicBirthRate(0,1,0,0,pop,100),0,'births without food');eq(helpers.demographicBirthRate(1,0,0,0,pop,100),0,'births without water');eq(helpers.demographicBirthRate(1,1,0,1,pop,100),0,'births at full stress');}
for(const s of [0,1,100])for(const n of [0,1,100])ck(helpers.tradeSurplus(s,n)<=s,'trade surplus cannot create goods');
for(const c of [0,.5,1]){const live=[{laborAssigned:3,condition:c}],before=JSON.stringify(live);eq(helpers.conditionedLaborCoverage(live,3),c,'conditioned coverage');eq(JSON.stringify(live),before,'read-only labor coverage');}
for(const lakeExposure of [0,.5,1])for(const flood of [0,.5,1]){const context={mountain:true,road:false,lakeExposure,flood};const before=JSON.stringify(context);const bare=helpers.migrationTravelRisk(context).risk,safe=helpers.migrationTravelRisk({...context,road:true}).risk;ck(safe<=bare&&bare<=m.MIGRATION_RULES.maxRisk,'travel risk bounds');eq(JSON.stringify(context),before,'risk calculation read-only');}
for(const stock of [0,1,100])for(const discharge of [0,1,100]){const loss=helpers.waterQualityLoss(stock,discharge,0);ck(loss>=0&&loss<=.95,'water quality loss bounds');}
console.log(JSON.stringify({ce01GraphNodes:graphIds.length,declaredDependencyEdges:dependencyEdges,calculationClosures:contracts.length,scope:'declared graph and source locators; caller constraints and exhaustive runtime limits remain pending'}));
