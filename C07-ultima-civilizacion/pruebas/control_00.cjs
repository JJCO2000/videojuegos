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

// CE01 advance 3: explicit executable smoke/boundary coverage for every indexed calculation.
// Not exhaustive coverage of the admissible domain; cases exercise real compiled functions.
const boundaryFns=vm.runInNewContext(compiled+'\nObject.fromEntries(['+contracts.map(c=>'['+JSON.stringify(c.id)+','+c.id+']').join(',')+'])',{module:{exports:{}}});
const covered=new Set();let boundaryCases=0;
function finiteTree(x){if(typeof x==='number')return Number.isFinite(x);if(x===undefined)return false;if(x&&typeof x==='object')return Object.values(x).every(finiteTree);return true;}
const nonnegative=x=>Number.isFinite(x)&&x>=0,unit=x=>nonnegative(x)&&x<=1,integer=x=>Number.isInteger(x)&&x>=0;
function exercise(id,args,oracle,allowInfinity=false){const before=JSON.stringify(args),result=boundaryFns[id](...args);ck(allowInfinity||finiteTree(result),id+' finite result');ck(oracle(result),id+' boundary oracle');eq(JSON.stringify(args),before,id+' no argument mutation');covered.add(id);boundaryCases++;return result;}
const ew=m.newWorld(42,'expansion'),ec=ew.cells[ew.capital],cl={subsistence:1};
const zero={...ec,pop:0,stress:1,flood:1,condition:0};
const r0={...ec,ore:0,oreDeposit:0,materials:{required:0,extracted:0,consumed:0,imports:0,exports:0}};
const zeroMort={base:0,scarcity:0,chronic:0,pollution:0,crowd:0,critical:0};
exercise('constructionCost',[0,1,1],v=>v===0);
exercise('orientedConstructionCost',[0,1],v=>v===0);
exercise('automaticConstructionCost',[20,0],v=>v===20);
exercise('constructionTerrainMultiplier',[180],v=>v===1);
exercise('constructionDuration',[2,'road',2.2,1],v=>v===2);
exercise('roadTerrainCost',[0,0],v=>v===1);
exercise('repairEntityCost',[1,1,.48],v=>v===0);
exercise('constructionWorkRemaining',[1],v=>v===0);
exercise('allocateLabor',[{pop:0,initialPop:100,farm:1,filter:1,industry:1}],v=>v.available===0&&v.employed===0&&v.unemployed===0);
exercise('assignedStructureLabor',[3,undefined],v=>v===0);
exercise('conditionedLaborCoverage',[[],1],v=>v===0);
exercise('demographicStress',[1,1,1],unit);
exercise('mortalityComponents',[0,0,0,0],v=>v.base>0&&v.scarcity===0&&v.chronic===0&&v.pollution===0&&v.crowd===0&&v.critical===0);
exercise('demographicHazard',[zeroMort],v=>v===0);
exercise('demographicBirthRate',[0,1,0,0,100,100],v=>v===0);
exercise('demographicFlows',[1,1,.075,0,0],v=>v.dead===1&&v.born===0&&v.dCarry===0&&v.bCarry===0);
exercise('populationTotal',[{cells:[{pop:0}],migration:{groups:[{people:3}]}}],v=>v===3);
exercise('need',[{pop:0}],v=>v===0);
exercise('lakeWaterBalance',[0,0,0],v=>v.volume===0&&v.discharge===0&&v.evaporation===0);
exercise('floodIntensity',[0,0,1],v=>v===0);
exercise('waterQualityLoss',[0,0,0],v=>v===0);
exercise('waterSupply',[ec],nonnegative);
exercise('waterBalance',[0,0,0,0,[{lakeVolume:0}]],v=>Object.values(v).every(x=>x===0));
exercise('pollutionFraction',[{lake:true,discharge:0,lakeVolume:0}],v=>v===0);
exercise('pollutionBalance',[[{poll:0}],[{poll:0}],0,0,0,0],v=>Object.values(v).every(x=>x===0));
exercise('productiveEnvironment',[zero],v=>v===0);
exercise('legacyProductionWork',[zero],v=>v===0);
exercise('activeIndustryEmission',[ec,{...ew,materialMode:true},0],v=>v===0);
exercise('filterRemoval',[ec,ew,0],v=>v===0);
exercise('staffedFoodOutput',[ec,ew,cl,0,1],v=>v===0);
exercise('materialGoodsOutput',[ec,0],v=>v===0);
exercise('materialIndustryIncome',[ec,0,cl,0,1],v=>v===0);
exercise('staffedGoodsOutput',[ec,0,1],v=>v===0);
exercise('staffedIndustryIncome',[ec,cl,0,1],v=>v===0);
exercise('legacyFoodOutput',[ec,ew,0,1],v=>v===0);
exercise('legacyGoodsOutput',[ec,0,1],v=>v===0);
exercise('legacyIndustryIncome',[ec,0,1],v=>v===0);
exercise('extractionPotential',[r0,100,1],v=>v===0);
exercise('mineralConsumption',[1,0],v=>v.consumed===0&&v.throughput===0&&v.required>0);
exercise('mineralBalance',[[r0],[r0]],v=>Object.values(v).every(x=>x===0));
exercise('demand',[r0,'ore'],v=>v===0);
exercise('tradeScore',[ec,10,Infinity,'food'],v=>v===0);
exercise('tradeSurplus',[0,1],v=>v===0);
exercise('tradeTransfer',[5,5,[0,10]],v=>v===0);
exercise('tradeIncome',[0],v=>v===0);
exercise('foreignTradeQuote',[100,0,0,10,10,0],v=>v.amount===0&&v.payment===0);
exercise('market',[{pop:0,value:0}],v=>v===0);
exercise('value',[ec,ew],v=>nonnegative(v)&&v<=100);
exercise('probability',['farmExpand',{}],v=>v===0);
exercise('expansionProbability',['farmExpand',{},1,1,0,'off'],v=>v===0);
exercise('expansionSaturation',[0],v=>v===1);
exercise('probabilityByPressure',[1,100],v=>v===1);
exercise('eventPressure',['rain',{}],v=>v===0);
exercise('centeredEventExposure',[.5],v=>v===0);
exercise('scienceOfferWeight',[1,.5],v=>v===1);
exercise('migrationTravelRisk',[{mountain:false,lakeExposure:0,flood:0,road:false}],v=>v.risk===0);
exercise('journeyFatalities',[0,1,0],v=>v===0);
exercise('droughtCalendar',[0,0],v=>v.phase===-1&&v.factor===1&&v.until>0);
exercise('floodCalendar',[0,0],v=>v===0);
exercise('infrastructureDamage',[0,1,true,1,1],v=>v===0);
exercise('socialUnrest',[0,1,1,1,1,1],v=>v===0);
exercise('researchProgress',[0],v=>v>0);
exercise('scienceOpportunityContext',[{...ew,cells:[]}],v=>Object.values(v).every(x=>x===0));
exercise('terrainHill',[0,0,0,0],v=>v===180);
exercise('terrainHeight',[3,0,0],v=>v===20);
exercise('terrainRain',[0],v=>v===2);
exercise('expansionDemand',[ec,'housing',Math.max(1,ec.pop)*100,m.EXPANSION_RULES],v=>v===0);
exercise('expansionEligibility',[ew,ec,'farm',null,false,'test-block'],v=>v.missing.includes('funds')&&v.missing.includes('constructionValidator')&&unit(v.demand));
exercise('regionalSameTypeCount',[null,'farm'],v=>v===0);
exercise('difficultyWear',[0,m.DIFFICULTIES.hell],v=>v===0);
exercise('difficultyExtraHazard',[zeroMort,m.DIFFICULTIES.hell],v=>v===0);
exercise('recruitable',[{pop:0,soldiers:0}],v=>v===0);
exercise('campaignFood',[0],v=>v===0);
exercise('militaryStrength',[{...ec,soldiers:0},0],v=>v===0);
exercise('battleLosses',[0,0,0],v=>v===0);
exercise('orientationFactor',[{completeMode:false},'construction.farm'],v=>v===1);
exercise('secessionFunds',[100,0,100],v=>v===0);
exercise('warInitiativeChance',[0,0,1],v=>v===0);
exercise('battleChance',[{...ec,soldiers:0},{...ec,soldiers:0},0,0],v=>v.p===0&&nonnegative(v.defense));
exercise('successionPressure',[{unrest:0,scarcity:0,condition:1}],v=>v===0);
exercise('secessionChance',[{unrest:0,scarcity:0,condition:1}],v=>v===0);
exercise('mutationChance',[true,100],v=>v===0);
exercise('shortestNetworkPaths',[2,[],0],v=>v.d[0]===0&&v.d[1]===Infinity&&v.p[1]===null,true);
exercise('route',[[null,null],1],v=>Array.isArray(v)&&v.length===0);
eq([...covered].sort(),contracts.map(c=>c.id).sort(),'every indexed calculation has executed boundary fixture');
// Lexical candidate locations for manual consumer audit; not a JS AST or proof of executed call paths.
const allSources=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?allSources(path.join(dir,e.name)):e.name.endsWith('.js')?[path.join(dir,e.name)]:[]);
const sourceFiles=allSources(root).map(file=>({file:path.relative(root,file).split(path.sep).join('/'),lines:fs.readFileSync(file,'utf8').split('\n')}));
const consumerCandidates=Object.fromEntries(contracts.map(c=>{const regex=new RegExp('\\b'+c.id+'\\s*\\(','g');return [c.id,sourceFiles.flatMap(({file,lines})=>lines.flatMap((line,i)=>{const count=[...line.matchAll(regex)].length-(new RegExp('^function\\s+'+c.id+'\\b').test(line)?1:0);return count>0?[{file,line:i+1,count}]:[];}))];}));
const report={calculations:covered.size,boundaryCases,consumerCandidateLocations:Object.values(consumerCandidates).reduce((n,a)=>n+a.length,0),withoutLexicalCandidates:Object.keys(consumerCandidates).filter(id=>!consumerCandidates[id].length),scope:'executed boundary fixtures and lexical call candidates, not exhaustive domain/caller proof'};
console.log(JSON.stringify({ce01Boundary:report}));

// CE01 advance 4: instrument actual call paths, not only direct formula fixtures.
// Recreate only the historical duplicated flood expression for an A/B regression;
// all other source and coefficients are identical to the candidate.
const previousFlood="Math.max(.25,clamp((c.discharge/Math.max(1,c.flow)-RULES.floodThreshold)/2,0,1))",canonicalFlood="Math.max(.25,floodIntensity(c.discharge,c.flow,EVENT_RULES.floodThreshold))";
ck(compiled.split(canonicalFlood).length===2,'one canonical flood event consumer');
const oldFloodCore=compiled.replace(canonicalFlood,previousFlood);
const eps=1e-8,nearNonnegative=x=>Number.isFinite(x)&&x>=-eps,nearUnit=x=>nearNonnegative(x)&&x<=1+eps;
const checksByFormula={},preconditionCounts={};let runtimeCalls=0,preconditionChecks=0;
let auditContext='';
function inputCheck(id,ok){preconditionChecks++;preconditionCounts[id]=(preconditionCounts[id]??0)+1;ck(ok,'runtime precondition '+id+' '+auditContext);}

const plainObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const worldValid=s=>plainObject(s)&&Array.isArray(s.cells)&&Array.isArray(s.edges);
const regionWater=c=>nearNonnegative(c.poll)&&nearNonnegative(c.discharge??c.flow)&&nearNonnegative(c.lakeVolume??0);
const environmentValid=c=>nearUnit(c.stress)&&nearUnit(c.flood)&&nearUnit(c.condition??1);
const knownEvent=id=>Object.hasOwn(m.catalog,id);
function validPredecessor(p,to){if(!Array.isArray(p)||!Number.isInteger(to)||to<0||to>=p.length)return false;const seen=new Set();while(p[to]!=null){if(seen.has(to))return false;seen.add(to);const entry=p[to];if(!plainObject(entry)||!Number.isInteger(entry.a)||entry.a<0||entry.a>=p.length||typeof entry.e!=='string')return false;to=entry.a;}return true;}
ck(validPredecessor([null,{a:0,e:'0-1'}],1),'predecessor object contract');
ck(!validPredecessor([{a:1,e:'0-1'},{a:0,e:'0-1'}],1),'reject predecessor cycle in auditor');
ck(!validPredecessor([null,{a:2,e:'0-1'}],1),'reject out-of-range predecessor in auditor');
function auditInput(id,a){
 switch(id){
 case 'conditionedLaborCoverage': inputCheck(id,a[1]>0&&Number.isFinite(a[1])&&a[0].every(e=>nearNonnegative(e.laborAssigned)&&nearUnit(e.condition??1))&&a[0].reduce((n,e)=>n+e.laborAssigned,0)<=a[1]+eps);break;
 case 'secessionFunds':inputCheck(id,nearNonnegative(a[0])&&Number.isInteger(a[1])&&a[1]>=0&&Number.isInteger(a[2])&&a[2]>0&&a[1]<=a[2]);break;
 case 'repairEntityCost':inputCheck(id,Number.isInteger(a[0])&&a[0]>=1&&nearUnit(a[1])&&Number.isFinite(a[2])&&a[2]>0);break;
 case 'constructionWorkRemaining':inputCheck(id,Number.isInteger(a[0])&&a[0]>=1);break;
 case 'constructionCost':inputCheck(id,nearNonnegative(a[0])&&nearNonnegative(a[1])&&Number.isInteger(a[2])&&a[2]>=1);break;
 case 'demographicFlows':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&nearUnit(a[1])&&nearNonnegative(a[2])&&nearUnit(a[3])&&nearUnit(a[4]));break;
 case 'demographicBirthRate':inputCheck(id,a.slice(0,4).every(nearUnit)&&a.slice(4).every(nearNonnegative));break;
 case 'allocateLabor':inputCheck(id,['pop','initialPop','farm','filter','industry'].every(k=>Number.isInteger(a[0][k])&&a[0][k]>=0)&&Number.isInteger(a[0].soldiers??0)&&(a[0].soldiers??0)>=0);break;
 case 'lakeWaterBalance':inputCheck(id,a.every(nearNonnegative));break;
 case 'floodIntensity':case 'waterQualityLoss':inputCheck(id,a.every(nearNonnegative));break;
 case 'mineralConsumption':inputCheck(id,a.every(nearNonnegative));break;
 case 'tradeTransfer':inputCheck(id,nearNonnegative(a[0])&&(nearNonnegative(a[1])||a[1]===Infinity)&&Array.isArray(a[2])&&a[2].every(nearNonnegative));break;
 case 'foreignTradeQuote':inputCheck(id,a.every(nearNonnegative));break;
 case 'tradeScore':inputCheck(id,nearNonnegative(a[1])&&(nearNonnegative(a[2])||a[2]===Infinity));break;
 case 'probabilityByPressure':inputCheck(id,nearUnit(a[0]));break;
 case 'expansionProbability':inputCheck(id,nearUnit(a[2])&&nearUnit(a[3])&&Number.isInteger(a[4])&&a[4]>=0&&Number.isInteger(a[6]??0)&&(a[6]??0)>=0);break;
 case 'journeyFatalities':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&nearUnit(a[1])&&a[2]>=0&&a[2]<1);break;
 case 'battleLosses':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&a.slice(1).every(nearNonnegative));break;
 case 'shortestNetworkPaths':inputCheck(id,Number.isInteger(a[0])&&a[0]>0&&Number.isInteger(a[2])&&a[2]>=0&&a[2]<a[0]&&a[1].every(e=>Number.isInteger(e.a)&&e.a>=0&&e.a<a[0]&&Number.isInteger(e.b)&&e.b>=0&&e.b<a[0]&&nearNonnegative(e.cost)));break;
 case 'scienceOfferWeight':inputCheck(id,Number.isFinite(a[0])&&a[0]>0&&Number.isFinite(a[1]));break;

 case 'campaignFood':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0);break;
 case 'warInitiativeChance':inputCheck(id,a.every(Number.isFinite));break;
 case 'battleChance':inputCheck(id,a.slice(2).every(nearUnit)&&a.slice(0,2).every(c=>Number.isInteger(c.soldiers??0)&&(c.soldiers??0)>=0&&nearNonnegative(c.pop)));break;
 case 'militaryStrength':inputCheck(id,Number.isInteger(a[0].soldiers??0)&&(a[0].soldiers??0)>=0&&nearNonnegative(a[0].water)&&nearUnit(a[0].stress)&&nearUnit(a[0].flood)&&nearUnit(a[0].condition??1)&&Number.isFinite(a[1]));break;
 case 'recruitable':inputCheck(id,Number.isInteger(a[0].pop)&&a[0].pop>=0&&Number.isInteger(a[0].soldiers??0)&&(a[0].soldiers??0)>=0);break;
 case 'successionPressure':case 'secessionChance':inputCheck(id,[a[0].unrest,a[0].scarcity,a[0].condition].every(nearUnit));break;
 case 'mutationChance':inputCheck(id,typeof a[0]==='boolean'&&Number.isInteger(a[1])&&a[1]>=0);break;
 case 'need':inputCheck(id,Number.isInteger(a[0].pop)&&a[0].pop>=0);break;
 case 'populationTotal':inputCheck(id,a[0].cells.every(c=>Number.isInteger(c.pop)&&c.pop>=0)&&(a[0].migration?.groups??[]).every(g=>Number.isInteger(g.people)&&g.people>=0));break;
 case 'demographicStress':case 'mortalityComponents':inputCheck(id,a.every(nearUnit));break;
 case 'demographicHazard':inputCheck(id,Object.values(a[0]).every(nearNonnegative));break;
 case 'socialUnrest':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&a.slice(1).every(nearUnit));break;
 case 'researchProgress':case 'tradeIncome':inputCheck(id,nearNonnegative(a[0]));break;
 case 'tradeSurplus':inputCheck(id,a.every(nearNonnegative));break;
 case 'assignedStructureLabor':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&(a[1]==null||Number.isInteger(a[1])&&a[1]>=0));break;
 case 'constructionTerrainMultiplier':case 'roadTerrainCost':case 'terrainHill':inputCheck(id,a.every(Number.isFinite));break;
 case 'constructionDuration':inputCheck(id,Number.isInteger(a[0])&&a[0]>0&&typeof a[1]==='string'&&nearNonnegative(a[2])&&Number.isInteger(a[3])&&a[3]>0);break;
 case 'orientedConstructionCost':inputCheck(id,a.every(nearNonnegative));break;
 case 'automaticConstructionCost':inputCheck(id,nearNonnegative(a[0])&&Number.isInteger(a[1])&&a[1]>=0);break;
 case 'expansionSaturation':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0);break;
 case 'terrainHeight':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&a[0]<4&&Number.isFinite(a[1])&&a[2]>=0&&a[2]<1);break;
 case 'terrainRain':inputCheck(id,a[0]>=0&&a[0]<1);break;
 case 'centeredEventExposure':inputCheck(id,Number.isFinite(a[0]));break;
 case 'difficultyWear':inputCheck(id,nearNonnegative(a[0])&&nearNonnegative(a[1].wear));break;
 case 'difficultyExtraHazard':inputCheck(id,Object.values(a[0]).every(nearNonnegative)&&a[1].scarcity>=1);break;
 case 'infrastructureDamage':inputCheck(id,nearNonnegative(a[0])&&nearUnit(a[1]??0)&&nearUnit(a[3]??0)&&nearNonnegative(a[4]));break;
 case 'migrationTravelRisk':inputCheck(id,Number.isFinite(a[0].lakeExposure)&&Number.isFinite(a[0].flood));break;
 // Shared structural predicates for runtime preconditions. Do not introduce new gameplay restrictions.
 case 'waterSupply':inputCheck(id,regionWater(a[0])&&nearNonnegative(a[0].filter)&&nearUnit(a[0].condition??1));break;
 case 'waterBalance':inputCheck(id,a.slice(0,4).every(nearNonnegative)&&Array.isArray(a[4])&&a[4].every(c=>nearNonnegative(c.lakeVolume)));break;
 case 'pollutionFraction':inputCheck(id,!(a[1]??a[0].lake)||nearNonnegative(a[0].lakeVolume)&&nearNonnegative(a[0].discharge));break;
 case 'pollutionBalance':inputCheck(id,a.slice(0,2).every(cs=>Array.isArray(cs)&&cs.every(c=>nearNonnegative(c.poll)))&&a.slice(2).every(nearNonnegative));break;
 case 'productiveEnvironment':inputCheck(id,environmentValid(a[0])&&nearNonnegative(a[1]??1));break;
 case 'legacyProductionWork':inputCheck(id,environmentValid(a[0])&&nearNonnegative(a[0].pop)&&nearNonnegative(a[0].initialPop));break;
 case 'activeIndustryEmission':inputCheck(id,worldValid(a[1])&&nearNonnegative(a[0].industry)&&nearUnit(a[0].condition??1)&&(!a[1].materialMode||nearNonnegative(a[2])));break;
 case 'filterRemoval':inputCheck(id,worldValid(a[1])&&nearNonnegative(a[0].filter)&&nearUnit(a[0].condition??1)&&nearNonnegative(a[2]));break;
 case 'staffedFoodOutput':inputCheck(id,worldValid(a[1])&&nearNonnegative(a[0].fertility)&&nearNonnegative(a[0].farm)&&nearUnit(a[2].subsistence)&&nearUnit(a[3])&&nearNonnegative(a[4]));break;
 case 'materialGoodsOutput':inputCheck(id,nearNonnegative(a[0].minerals)&&nearNonnegative(a[1]));break;
 case 'materialIndustryIncome':inputCheck(id,nearNonnegative(a[0].pop)&&nearNonnegative(a[1])&&nearUnit(a[2].subsistence)&&nearUnit(a[3])&&nearNonnegative(a[4]));break;
 case 'staffedGoodsOutput':case 'legacyGoodsOutput':inputCheck(id,nearNonnegative(a[0].industry)&&nearNonnegative(a[0].minerals)&&nearUnit(a[1])&&nearNonnegative(a[2]));break;
 case 'staffedIndustryIncome':inputCheck(id,nearNonnegative(a[0].industry)&&nearNonnegative(a[0].pop)&&nearUnit(a[1].subsistence)&&nearUnit(a[2])&&nearNonnegative(a[3]));break;
 case 'legacyFoodOutput':inputCheck(id,worldValid(a[1])&&nearNonnegative(a[0].fertility)&&nearNonnegative(a[0].farm)&&nearUnit(a[2])&&nearNonnegative(a[3]));break;
 case 'legacyIndustryIncome':inputCheck(id,nearNonnegative(a[0].industry)&&nearNonnegative(a[0].pop)&&nearUnit(a[1])&&nearNonnegative(a[2]));break;
 case 'extractionPotential':inputCheck(id,['oreDeposit','ore','minerals'].every(k=>nearNonnegative(a[0][k]))&&nearNonnegative(a[1])&&(a[2]===undefined?environmentValid(a[0]):nearNonnegative(a[2])));break;
 case 'mineralBalance':inputCheck(id,a.slice(0,2).every(cs=>Array.isArray(cs)&&cs.every(c=>nearNonnegative(c.ore)&&nearNonnegative(c.oreDeposit)))&&a[1].every(c=>['extracted','consumed','imports','exports'].every(k=>nearNonnegative(c.materials?.[k]))));break;
 case 'demand':inputCheck(id,Number.isInteger(a[0].pop)&&a[0].pop>=0&&['food','goods','ore'].includes(a[1])&&(a[1]!=='ore'||nearNonnegative(a[0].materials?.required??0)));break;
 case 'market':inputCheck(id,nearNonnegative(a[0].pop)&&nearNonnegative(a[0].value??0));break;
 case 'value':inputCheck(id,worldValid(a[1])&&['fertility','minerals','access'].every(k=>nearNonnegative(a[0][k]))&&nearUnit(a[0].stress));break;
 case 'probability':inputCheck(id,knownEvent(a[0])&&plainObject(a[1]??{})&&(a[0]!=='warDeclaration'||['ally','friend','known','neutral','enemy'].includes(a[1]?.relation??'neutral')));break;
 case 'eventPressure':inputCheck(id,knownEvent(a[0])&&plainObject(a[1]));break;
 case 'droughtCalendar':case 'floodCalendar':inputCheck(id,Number.isInteger(a[0])&&a[0]>=0&&Number.isInteger(a[1])&&a[1]>=0);break;
 case 'scienceOpportunityContext':inputCheck(id,worldValid(a[0])&&a[0].cells.every(c=>nearNonnegative(c.pop)&&(!c.pop||nearUnit(c.condition)&&regionWater(c)&&(!c.diagnostic||['foodShort','foodNeed','waterShort','waterNeed'].every(k=>nearNonnegative(c.diagnostic[k]))))));break;
 case 'expansionDemand':inputCheck(id,['farm','industry','housing'].includes(a[1])&&nearNonnegative(a[0].pop)&&nearNonnegative(a[0].food)&&nearNonnegative(a[0].goods)&&nearNonnegative(a[2])&&a[3].housingThreshold>=0&&a[3].housingThreshold<1&&a[3].stockHorizon>0);break;
 case 'expansionEligibility':inputCheck(id,worldValid(a[0])&&plainObject(a[0].expansion)&&nearNonnegative(a[0].funds)&&nearNonnegative(a[0].expansion.budget)&&['farm','industry','housing'].includes(a[2])&&(a[3]==null||nearNonnegative(a[3].cost))&&typeof a[4]==='boolean'&&(a[5]==null||typeof a[5]==='string'));break;
 case 'regionalSameTypeCount':inputCheck(id,(a[0]==null||plainObject(a[0])&&Array.isArray(a[0].structures??[]))&&typeof a[1]==='string');break;
 case 'orientationFactor':inputCheck(id,plainObject(a[0])&&typeof a[1]==='string'&&(!a[0].completeMode||Object.hasOwn(a[0].civilizations,a[2]??a[0].actorId??a[0].controlledOwnerId)));break;
 case 'route':inputCheck(id,validPredecessor(a[0],a[1]));break;

 }
}
function auditCall(id,fn,args){auditInput(id,args);const out=fn(...args);runtimeCalls++;checksByFormula[id]=(checksByFormula[id]??0)+1;
 if(id==='shortestNetworkPaths'){ck(out.d.every(v=>nearNonnegative(v)||v===Infinity),'runtime graph distances');}
 else ck(finiteTree(out),'runtime finite result '+id+' '+auditContext);
 if(['probability','probabilityByPressure','expansionProbability','warInitiativeChance','secessionChance','mutationChance','demographicHazard','floodIntensity','waterQualityLoss','conditionedLaborCoverage'].includes(id))ck(nearUnit(out),'bounded runtime '+id+' '+auditContext);
 return out;
}
const instrument=contracts.map(c=>c.id+'=((fn)=>(...args)=>auditCall('+JSON.stringify(c.id)+',fn,args))('+c.id+');').join('\n');
const instrumented=vm.runInNewContext(compiled+'\n'+instrument+'\n({newWorld,cycle,view,action,endingStatus,afterWaterEvents})',{module:{exports:{}},auditCall});
const historical=vm.runInNewContext(oldFloodCore+'\n({newWorld,cycle,view,action,endingStatus,afterWaterEvents})',{module:{exports:{}}});
let pairedWorlds=0,pairedCycles=0,pairedProjections=0;
function sameState(a,b,where){eq(JSON.stringify(a),JSON.stringify(b),where);}
function runPair(args,scenario){
 auditContext=scenario+' initialization';const a=instrumented.newWorld(...args),b=historical.newWorld(...args);pairedWorlds++;sameState(a,b,scenario+' initial');
 if(a.completeMode){for(const [engine,s] of [[instrumented,a],[historical,b]]){engine.action(s,'chooseOrientation','agricultural.intensive');engine.action(s,'expansionBudget',80);}sameState(a,b,scenario+' orders');}
 for(let t=1;t<=28;t++){if(instrumented.endingStatus(a).ended)break;auditContext=scenario+' turn '+t;instrumented.cycle(a);historical.cycle(b);sameState(a,b,auditContext);pairedCycles++;
 if(t===1||t===14||t===28){sameState(instrumented.view(a),historical.view(b),auditContext+' projection');pairedProjections++;}}
}
for(const seed of [42,43,44]){
 for(const mode of ['legacy','probabilistic','labor','entities','materials','expansion','settlement'])runPair([seed,mode],'seed '+seed+' '+mode);
 for(const difficulty of ['normal','hell'])runPair([seed,'settlement','balanced','standard',difficulty,true,true,true,true],'seed '+seed+' complete '+difficulty);
}
// Force the exact affected branch without changing the production event probabilities.
let forcedFloodCases=0;
for(const discharge of [0,1,5,20,100])for(const flow of [0,1,5,20]){
 auditContext='prepared flood '+discharge+'/'+flow;const a=instrumented.newWorld(42,'probabilistic'),b=historical.newWorld(42,'probabilistic');
 for(const s of [a,b]){s.turn=1;const c=s.cells[0];c.discharge=discharge;c.flow=flow;s.eventState.active.push({id:'flood',target:c.id,start:1,end:2});}
 instrumented.afterWaterEvents(a);historical.afterWaterEvents(b);sameState(a,b,auditContext);forcedFloodCases++;
}
console.log(JSON.stringify({ce01Runtime:{pairedWorlds,pairedCycles,pairedProjections,forcedFloodCases,runtimeCalls,preconditionChecks,preconditionFormulaCount:Object.keys(preconditionCounts).length,formulaCount:Object.keys(checksByFormula).length,unobservedFormulas:contracts.map(c=>c.id).filter(id=>!checksByFormula[id]),preconditionCounts,scope:'actual sampled consumers; exact A/B against former flood expression; not universal proof'}}));

// CE01 advance 5: reach the five missing consumers with prepared states and real system calls.
// Keep the natural paired-run counts separate from controlled fixtures.
const sampledBefore={calls:runtimeCalls,preconditions:preconditionChecks,coverage:Object.keys(checksByFormula).length};
const directed=vm.runInNewContext(compiled+'\n'+instrument+'\n({newWorld,cycle,action,damagedLaborCoverage,allocateStructureLabor,allocateLabor,militarySupply,resolveCampaigns,rivalMilitaryIntent,createSecession,populationTotal,need,uniform})',{module:{exports:{}},auditCall});
const closeEnough=(a,b)=>Math.abs(a-b)<1e-7;
let damagedCases=0,warCases=0,initiativeCases=0,secessionCases=0,localSupplyCases=0;
for(const seed of [42,43,44]){
 auditContext='prepared damaged farm '+seed;
 const s=directed.newWorld(seed,'entities'),c=s.cells[s.capital];c.food=80;
 directed.action(s,'farm',c.id);
 directed.cycle(s);directed.cycle(s);
 const e=c.structures.find(e=>e.typeId==='farm'&&e.status==='operational');
 ck(!!e,'farm completed through real construction');c.pop=Math.max(c.pop,100);c.soldiers=0;c.labor=directed.allocateLabor(c);
 for(const condition of [0,.25,.5,.75]){
  e.condition=condition;directed.allocateStructureLabor(c,s.turn);
  const demand=c.labor.demands.farm;
  ck(demand>0&&e.laborAssigned>0,'positive farm labor demand');
  ck(closeEnough(directed.damagedLaborCoverage(c,'farm'),e.laborAssigned*condition/demand),'damaged consumer oracle');
  damagedCases++;
 }
}
for(const seed of [34002,34004,34006]){
 auditContext='prepared military '+seed;
 const s=directed.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),[a,b]=Object.keys(s.civilizations);
 const x=s.cells.find(c=>c.ownerId===a&&s.edges.some(e=>e.a===c.id&&s.cells[e.b].ownerId===b||e.b===c.id&&s.cells[e.a].ownerId===b));
 const y=s.cells.find(c=>c.ownerId===b&&s.edges.some(e=>e.a===x.id&&e.b===c.id||e.b===x.id&&e.a===c.id));
 directed.action(s,'recruit',{regionId:x.id,count:12});directed.action(s,'recruit',{regionId:y.id,count:6},'small',b);
 for(const c of s.cells){c.food=80;c.water=100;c.condition=1;c.stress=0;c.flood=0;c.scarcity=0;}s.turn=6;
 const initiativeBefore=checksByFormula.warInitiativeChance??0;
 const unchanged=JSON.stringify(s);directed.rivalMilitaryIntent(s,a);eq(JSON.stringify(s),unchanged,'initiative read only');
 ck((checksByFormula.warInitiativeChance??0)>initiativeBefore,'real initiative consumer reached');initiativeCases++;
 directed.action(s,'declareWar',b);directed.action(s,'campaign',{from:x.id,to:y.id});
 const cap=Object.fromEntries(s.edges.map(e=>[e.id,0])),pop=directed.populationTotal(s),beforeFunds=Object.values(s.civilizations).reduce((n,a)=>n+a.funds,0);
 directed.militarySupply(s,cap);
 ck(s.military.supply.some(q=>q.regionId===x.id&&q.coverage===1&&q.allocations.some(z=>z.id===x.id&&z.path.length===0)),'local supply needs no road');
 ck(closeEnough(s.military.foodBalance.before-s.military.foodBalance.consumed,s.military.foodBalance.after),'food conservation');localSupplyCases++;
 directed.resolveCampaigns(s);const battle=s.military.log.find(z=>z.eventId==='battle');
 ck(battle&&['victory','defeat'].includes(battle.outcome),'real battle resolution reached');
 ck(directed.populationTotal(s)===pop-battle.attackLoss-battle.defenseLoss,'battle population conservation');
 ck(closeEnough(Object.values(s.civilizations).reduce((n,a)=>n+a.funds,0),beforeFunds),'battle did not create funds');warCases++;
 // Independent secession state avoids mixing conquest and political fixtures.
 const q=directed.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),owner=q.controlledOwnerId,account=q.civilizations[owner];
 const own=q.cells.filter(c=>c.ownerId===owner&&c.pop>0),region=own.find(c=>c.id!==account.capital),totalResidents=own.reduce((n,c)=>n+c.pop,0);
 ck(!!region&&totalResidents>0,'eligible secession fixture');const prevFunds=account.funds,prevPop=directed.populationTotal(q),allFunds=Object.values(q.civilizations).reduce((n,a)=>n+a.funds,0);
 const noMutation=JSON.stringify(q);assert.throws(()=>directed.createSecession(q,account.capital));eq(JSON.stringify(q),noMutation,'capital secession rejected atomically');
 const split=directed.createSecession(q,region.id);
 eq(split.transferredFunds,Math.round(prevFunds*region.pop/totalResidents*10)/10,'secession funds oracle');
 ck(closeEnough(Object.values(q.civilizations).reduce((n,a)=>n+a.funds,0),allFunds),'secession funds conserved');
 eq(directed.populationTotal(q),prevPop,'secession population conserved');eq(region.ownerId,split.to,'secession transferred territory');secessionCases++;
}
eq(Object.keys(checksByFormula).sort(),contracts.map(c=>c.id).sort(),'all indexed calculations reached through actual consumers');
eq(Object.keys(preconditionCounts).sort(),contracts.map(c=>c.id).sort(),'every calculation has at least one runtime input check');
for(const id of ['conditionedLaborCoverage','campaignFood','battleLosses','secessionFunds','warInitiativeChance'])ck((preconditionCounts[id]??0)>0,id+' real consumer precondition reached');
console.log(JSON.stringify({ce01DirectedConsumers:{naturalCoverage:sampledBefore.coverage,combinedCoverage:Object.keys(checksByFormula).length,damagedCases,warCases,initiativeCases,secessionCases,localSupplyCases,additionalCalls:runtimeCalls-sampledBefore.calls,additionalPreconditions:preconditionChecks-sampledBefore.preconditions,preconditionFormulaCount:Object.keys(preconditionCounts).length,remainingPreconditionFormulas:contracts.map(c=>c.id).filter(id=>!preconditionCounts[id]),scope:'prepared valid states plus sampled actual consumers; not exhaustive domain proof'}}));

// CE01 advance 7: inventory completeness within the 20 canonical owner files and base utilities.
// This is deliberately scoped: inline arithmetic elsewhere is not declared fully inventoried.
const owners=new Set([...Object.values(r.formulaDomains).map(d=>d.source),'datos/base.js']);
let inventoryDeclarations=0;
for(const owner of owners){
 const content=fs.readFileSync(path.join(root,owner),'utf8');
 const declared=[...content.matchAll(/^(?:function|class|const)\s+([A-Za-z_$][\w$]*)\b/gm)].map(m=>m[1]);
 if(owner==='datos/base.js')for(const id of ['COUNT','MAX','round','clone']){ck(new RegExp(',\\s*'+id+'\\s*=').test(content),id+' multi-declaration');declared.push(id);}
 for(const id of declared){ck(graph[id]?.source===owner,id+' inventoried in '+owner);inventoryDeclarations++;}
 const expected=Object.values(graph).filter(n=>n.source===owner).map(n=>n.id).sort();
 eq([...new Set(declared)].sort(),expected,owner+' exact inventory');
}
// Array prototypes differ across VM contexts; compare actual ordered IDs in the host realm.
const foreignArray=vm.runInNewContext("['N','COUNT']");
eq(Array.from(foreignArray),['N','COUNT'],'cross-realm dependency list preserves order and values');
ck(!Array.from(foreignArray).every((id,i)=>id===['COUNT','N'][i]),'comparison distinguishes changed dependencies');
const auxCards=r.formulaAuxiliaryContracts;
ck(auxCards&&Object.keys(auxCards).length===50,'47 historical auxiliary cards plus 3 geographic utilities, separate from 84 calculations');for(const id of ['geographicGraph','rectangularGraph','HISTORICAL_GEOGRAPHY'])ck(auxCards[id]?.source==='datos/base.js',id+' geographic auxiliary contract');
for(const [id,node] of Object.entries(auxCards)){ck(node.id===id&&node.source===graph[id].source&&typeof node.kind==='string',id+' auxiliary classification');eq(Array.from(node.dependencies),Array.from(graph[id].dependencies),id+' auxiliary edges');ck(!Object.hasOwn(r.formulaContracts,id),id+' no duplicate formula contract');}
const utility=vm.runInNewContext(compiled+'\n({N,COUNT,MAX,clone,key,rng,neighbors,uniform,toCycle,probClamp,migrationParameterIndex})',{module:{exports:{}}});
eq(utility.COUNT,utility.N**2,'grid count');ck(Number.isInteger(utility.MAX)&&utility.MAX>0,'valid horizon');
for(const seed of [0,1,42,4294967295]){const a=utility.rng(seed),b=utility.rng(seed);for(let i=0;i<32;i++){const x=a();ck(x>=0&&x<1,'sequential draw bounds');eq(x,b(),'sequential reproducibility');}}
for(let i=0;i<utility.COUNT;i++){const ns=utility.neighbors(i);ck(new Set(ns).size===ns.length,'unique neighbors');for(const j of ns){ck(j!==i&&utility.neighbors(j).includes(i),'symmetric adjacency');eq(utility.key(i,j),utility.key(j,i),'canonical edge ID');}}
const original={v:[{n:1}]},copied=utility.clone(original);copied.v[0].n=2;eq(original.v[0].n,1,'independent clone');
const migrationMeta=utility.migrationParameterIndex();for(const [id,p] of Object.entries(migrationMeta)){eq(p.id,id,'migration parameter ID');eq(p.value,m.MIGRATION_RULES[id],'migration metadata references canonical value');}
let limitCases=0;const limits=(ok,msg)=>{ck(ok,msg);limitCases++;};
for(const stock of [0,.1,1,10,100])for(const deficit of [0,.1,1,10,Infinity])for(const capacity of [[],[0],[.1],[1,10],[100,1]]){const q=boundaryFns.tradeTransfer(stock,deficit,capacity);limits(Number.isFinite(q)&&q>=0&&q===Math.min(stock,deficit,...capacity),'trade local and unlimited demand bounds');}
for(const volume of [0,.1,1,100])for(const inflow of [0,.1,1,100])for(const capacity of [0,.1,1,100]){
 const q=boundaryFns.lakeWaterBalance(volume,inflow,capacity);limits(Object.values(q).every(nonnegative)&&q.volume<=capacity+eps&&Math.abs(volume+inflow-q.volume-q.evaporation-q.discharge)<eps,'lake capacity and conservation');
}
for(const pop of [0,1,10,100,10000])for(const hazard of [0,.001,.2,.999,1])for(const births of [0,.001,.075])for(const dCarry of [0,.1,.9999999995])for(const bCarry of [0,.1,.999]){
 const q=boundaryFns.demographicFlows(pop,hazard,births,dCarry,bCarry);limits(Number.isInteger(q.dead)&&q.dead>=0&&q.dead<=pop&&Number.isInteger(q.born)&&q.born>=0&&q.dCarry>=-eps&&q.dCarry<1+eps&&q.bCarry>=0&&q.bCarry<1+eps&&(q.dead!==pop||q.born===0&&q.dCarry===0&&q.bCarry===0),'demographic integer bounds and carry tolerance');
}
for(const p of [0,.0001,.01,.5,.99,.9999,1]){
 let last=-1;for(const pressure of [-100,-1,-.5,0,.5,1,100]){const q=boundaryFns.probabilityByPressure(p,pressure);limits(unit(q)&&q>=last,'odds monotonic');last=q;}
 for(const pressure of [NaN,Infinity,-Infinity])limits(Math.abs(boundaryFns.probabilityByPressure(p,pressure)-p)<eps,'nonfinite pressure neutral by contract');
}
for(const volume of [0,.1,1,100])for(const discharge of [0,.1,1,100])limits(boundaryFns.pollutionFraction({lake:true,lakeVolume:volume,discharge})>=0&&boundaryFns.pollutionFraction({lake:true,lakeVolume:volume,discharge})<=.5,'lake pollution fraction cap');
console.log(JSON.stringify({ce01Inventory:{ownerFiles:owners.size,inventoryDeclarations,auxiliaryCards:Object.keys(auxCards).length,graphNodes:graphIds.length,limitCases,scope:'canonical owners/base only; selected numerical grids and utility contracts'}}));

// CE02: validate every canonical catalog leaf, not another editable copy of the values.
const pc=Object.values(r.formulaContracts).filter(c=>c.kind==='parameterCatalog');
const pv=vm.runInNewContext(compiled+'\nObject.fromEntries(['+pc.map(c=>'['+JSON.stringify(c.id)+','+c.id+']').join(',')+'])',{module:{exports:{}}});
const schemas=vm.runInNewContext(compiled+'\nPARAMETER_CATALOG_SCHEMAS',{module:{exports:{}}});
eq(Object.keys(schemas).sort(),pc.map(c=>c.id).sort(),'exact registered catalog schemas');
ck(pc.length===30&&['TRADE_RULES','CONSTRUCTION_TERRAIN_RULES','WORLD_RULES'].every(id=>Object.hasOwn(schemas,id)),'27 baseline catalogs plus three explicit owners');
function catalogLeaves(value,key='$'){return value!==null&&typeof value==='object'&&!Array.isArray(value)?Object.entries(value).flatMap(([name,x])=>catalogLeaves(x,key==='$'?name:key+'.'+name)):[{key,value}];}
function schemaMatch(pattern,key){const p=pattern.split('.'),k=key.split('.');return p.length===k.length&&p.every((x,i)=>x==='*'||x===k[i]);}
const validRange={unit:x=>Number.isFinite(x)&&x>=0&&x<=1,unitPositive:x=>Number.isFinite(x)&&x>0&&x<=1,nonnegative:x=>Number.isFinite(x)&&x>=0,positive:x=>Number.isFinite(x)&&x>0,atLeastOne:x=>Number.isFinite(x)&&x>=1,nonnegativeInteger:x=>Number.isInteger(x)&&x>=0,positiveInteger:x=>Number.isInteger(x)&&x>0,text:x=>typeof x==='string'&&x.length>0,boolean:x=>typeof x==='boolean',function:x=>typeof x==='function',idList:x=>Array.isArray(x)&&x.every(s=>typeof s==='string'&&s.length>0)&&new Set(x).size===x.length,scope:x=>['region','entity','route','pair','civilization'].includes(x),clock:x=>['cycle','decision'].includes(x)};
let parameterLeaves=0,schemaPatterns=0,lexicalCatalogLocations=0;
const parameterAudit=[];
for(const c of pc){
 const schema=c.parameterSchema;ck(schema&&Object.keys(schema).length>0,c.id+' schema');
 const leaves=catalogLeaves(pv[c.id]),patterns=Object.keys(schema),seen=new Set();
 for(const leaf of leaves){const match=patterns.filter(p=>schemaMatch(p,leaf.key));eq(match.length,1,c.id+'.'+leaf.key+' exactly one schema');const d=schema[match[0]];seen.add(match[0]);ck(typeof d.unit==='string'&&d.unit.length>0&&typeof d.horizon==='string'&&d.horizon.length>0,c.id+'.'+leaf.key+' units/horizon');ck(Object.hasOwn(validRange,d.range)&&validRange[d.range](leaf.value),c.id+'.'+leaf.key+' range '+d.range);parameterLeaves++;}
 eq([...seen].sort(),patterns.sort(),c.id+' no orphan patterns');schemaPatterns+=patterns.length;
 eq(c.declaredConsumerIds,Object.values(graph).filter(n=>n.dependencies.includes(c.id)).map(n=>n.id).sort(),c.id+' reverse references');
 const re=new RegExp('\\b'+c.id+'\\b','g'),locations=sourceFiles.flatMap(({file,lines})=>lines.flatMap((line,i)=>{if(![...line.matchAll(re)].length||file===c.source&&new RegExp('^const\\s+'+c.id+'\\b').test(line))return [];return [{file,line:i+1}];})).filter(x=>!['datos/contratos_formulas.js','datos/formulas.js'].includes(x.file));
 ck(locations.length>0,c.id+' consumer candidate exists');lexicalCatalogLocations+=locations.length;
 parameterAudit.push({id:c.id,leaves:leaves.length,schemaPatterns:patterns.length,declaredConsumers:c.declaredConsumerIds.length,candidateLocations:locations.length});
}
eq(Object.keys(pv.catalog).length,29,'base event inventory');
for(const [id,row] of Object.entries(pv.catalog)){eq(row.id,id,'event key identity');eq(row.clock,['scienceOffer','successionCrisis'].includes(id)?'decision':'cycle','event horizon');}
for(const [id,fn] of Object.entries(pv.EVENT_PRESSURE_FORMULAS)){ck(Object.hasOwn(pv.catalog,id),'pressure event key exists');ck(Number.isFinite(fn({})),'missing observations neutral');}
eq(Array.from(pv.LABOR.priority).sort(),['farm','filter','industry','subsistence'],'labor priority sectors');
eq(Object.keys(pv.LABOR.workers).sort(),['farm','filter','industry'],'labor worker sectors');
ck(pv.MILITARY_RULES.baseLoss<=pv.MILITARY_RULES.maxLoss,'battle loss ordering');
ck(pv.CLIMATE_LEGACY.floodDuration<pv.CLIMATE_LEGACY.floodEvery&&pv.CLIMATE_LEGACY.droughtDuration<pv.CLIMATE_LEGACY.droughtEvery,'calendar ordering');
for(const [id,d] of Object.entries(migrationMeta)){const schema=r.formulaContracts.MIGRATION_RULES.parameterSchema[id];ck(!!schema,'migration leaf schema '+id);eq(schema.unit,d.unit,'migration unit concordance');eq(schema.horizon,d.horizon,'migration horizon concordance');}
ck(!validRange.unit(-.01)&&!validRange.unit(1.01)&&!validRange.positive(0)&&!validRange.positiveInteger(.5)&&!validRange.nonnegative(Infinity),'range negative controls');
console.log(JSON.stringify({ce02CatalogSchema:{catalogs:pc.length,parameterLeaves,schemaPatterns,lexicalCatalogLocations,catalogAudit:parameterAudit,scope:'schema coverage and admissible current values; semantic consumer/key audit and duplicated ownership pending'}}));

// CE02 advance 2: trace the compatibility facade and event-effect parameter ownership.
const rulesSource=fs.readFileSync(path.join(root,'datos/reglas.js'),'utf8');
const aliasMatches=[...rulesSource.matchAll(/\b([A-Za-z]\w*):([A-Z][A-Z_]+)\.([A-Za-z]\w*)\b/g)];
const aliases=Object.fromEntries(aliasMatches.map(([,key,owner,field])=>[key,{owner,field}]));
eq(Object.keys(aliases).length,aliasMatches.length,'unique RULES aliases');
const facade=vm.runInNewContext(compiled+'\n({RULES,EVENT_RULES,EVENT_RUNTIME,EVENT_EFFECTS,TECH_EFFECTS,owners:Object.fromEntries(['+[...new Set(Object.values(aliases).map(a=>a.owner))].map(id=>'['+JSON.stringify(id)+','+id+']').join(',')+']),eventParameter})',{module:{exports:{}}});
const facadeKeys=Object.keys(facade.RULES).filter(k=>!['version','tech'].includes(k)).sort();
eq(Object.keys(aliases).sort(),facadeKeys,'every facade parameter points to a canonical owner');
for(const [key,a] of Object.entries(aliases)){ck(Object.hasOwn(facade.owners[a.owner],a.field),key+' canonical parameter exists');ck(facade.RULES[key]===facade.owners[a.owner][a.field],key+' alias is not independently editable');}
const weatherEffectKeys=new Set(),durationKeys=new Set();
for(const [id,spec] of Object.entries(facade.EVENT_RUNTIME)){
 ck(Object.hasOwn(pv.catalog,id),id+' runtime registered');
 if(spec.durationKey){ck(Number.isInteger(facade.EVENT_RULES[spec.durationKey])&&facade.EVENT_RULES[spec.durationKey]>0,id+' valid duration parameter');durationKeys.add(spec.durationKey);}
 for(const effectId of spec.effects){const e=facade.EVENT_EFFECTS[effectId];ck(!!e,id+' valid effect reference');if(e.parameter){ck(Object.hasOwn(facade.EVENT_RULES,e.parameter)&&Number.isFinite(facade.EVENT_RULES[e.parameter]),id+' canonical effect value');eq(facade.eventParameter(id,e.field),facade.EVENT_RULES[e.parameter],id+' reads same parameter');weatherEffectKeys.add(e.parameter);}}
}
for(const e of Object.values(facade.EVENT_EFFECTS))if(e.parameter)ck(Number.isFinite(facade.EVENT_RULES[e.parameter]),'all effect parameters exist');
eq(Object.keys(facade.RULES.tech).sort(),Object.keys(facade.TECH_EFFECTS).sort(),'technology effect keys');
for(const [id,t] of Object.entries(facade.RULES.tech)){ck(t.cost>0&&Object.hasOwn(facade.RULES.rarityWeights,t.rarity)&&(t.prereq===null||Object.hasOwn(facade.RULES.tech,t.prereq)),'technology references '+id);ck(Number.isFinite(facade.TECH_EFFECTS[id].value)&&facade.TECH_EFFECTS[id].value>0,'technology parameter '+id);}
// Counterfactual constants in isolated compiled copies, not changes to live configuration.
function replaceOnce(source,oldText,newText){ck(source.split(oldText).length===2,'unique counterfactual source '+oldText);return source.replace(oldText,newText);}
const eventChanged=replaceOnce(compiled,'wetRecentCycles:2,floodThreshold:1.35','wetRecentCycles:2,floodThreshold:100');
const legacyChanged=replaceOnce(compiled,'floodFactor:2.6,floodThreshold:1.35','floodFactor:2.6,floodThreshold:100');
function floodProbe(source){
 const e=vm.runInNewContext(source+'\n({newWorld,afterWaterEvents,stepWater,eventContext})',{module:{exports:{}}});
 const a=e.newWorld(42,'probabilistic');a.turn=1;const c=a.cells[0];c.discharge=3;c.flow=1;a.eventState.active.push({id:'flood',target:c.id,start:1,end:2});const eligible=e.eventContext(a,c,'flood',1).highWater;e.afterWaterEvents(a);
 const b=e.newWorld(42,'legacy');b.turn=1;b.floodWeather=true;
 for(const z of b.cells){z.lake=false;z.lakeVolume=0;z.rain=3;z.flow=1;z.down=-1;}
 e.stepWater(b,b.cells.map(z=>({...z})),[]);
 return {eventIntensity:c.flood,eligible,legacyIntensity:Array.from(b.cells,z=>z.flood)};
}
const baselineFlood=floodProbe(compiled),eventVariant=floodProbe(eventChanged),legacyVariant=floodProbe(legacyChanged);
ck(baselineFlood.eligible&&baselineFlood.eventIntensity>.25&&baselineFlood.legacyIntensity.some(x=>x>0),'nontrivial flood control');
ck(!eventVariant.eligible&&eventVariant.eventIntensity===.25,'event threshold changes eligibility and prepared event intensity');
eq(eventVariant.legacyIntensity,baselineFlood.legacyIntensity,'event parameter does not affect legacy climate');
eq(legacyVariant.eventIntensity,baselineFlood.eventIntensity,'legacy parameter does not affect probabilistic intensity');
eq(legacyVariant.eligible,baselineFlood.eligible,'legacy parameter does not affect probabilistic eligibility');
ck(legacyVariant.legacyIntensity.every(x=>x===0),'legacy threshold changes legacy intensity');
console.log(JSON.stringify({ce02Ownership:{facadeAliases:Object.keys(aliases).length,weatherDurationKeys:durationKeys.size,weatherEffectKeys:weatherEffectKeys.size,technologyKeys:Object.keys(facade.TECH_EFFECTS).length,floodIsolationCases:3,baselineFlood,eventVariant,legacyVariant,scope:'canonical facade links, event references and isolated parameter perturbation; not complete key-consumer census'}}));
