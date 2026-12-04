'use strict';
// CE02.07 independent cumulative regression: actual immutable historical Git source,
// not a reconstruction of substitutions from the new code.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),repository=path.join(root,'..'),prefix='C07-ultima-civilizacion/';
const BASE='34ae0ef5f4a5a4b8dddd66f20ece0096a23fa6e6';
const git=(...args)=>cp.execFileSync('git',['-C',repository,...args],{encoding:'utf8',maxBuffer:16*1024*1024});
assert.equal(git('rev-parse',BASE+'^{commit}').trim(),BASE,'historical source pinned');
const build=git('show',BASE+':'+prefix+'build.py'),names=[...build.match(/names=\[([^\n]+)\]/)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]);
assert.equal(names.length,64,'historical core file list');
const before=names.map(n=>git('show',BASE+':'+prefix+'src/'+n)).join('\n');
const after=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const get=source=>vm.runInNewContext(source+'\n({newWorld,cycle,action,view,endingStatus,civilizationAccount,registrySnapshot,probability,legacyView:typeof diagnosticBaseline==="function"?s=>{const corrected=diagnose;diagnose=diagnosticBaseline;try{return view(s)}finally{diagnose=corrected}}:view})',{module:{exports:{}}});
// Historical counterfactual removes exactly the new withdrawal statement, not its effects from live output.
const withdrawal=" if(s.completeMode){const extractions=[];for(const c of s.cells){if(!c.lake||!prev[c.id].pop)continue;const before=c.lakeVolume,amount=lakeSupplyContribution(c);c.lakeVolume-=amount;extractions.push({regionId:c.id,turn:s.turn,before,after:c.lakeVolume,amount,unit:'water/cycle'});}const h=s.waterBalance;s.waterBalance={...waterBalance(h.before,h.rain,h.evap,h.sea,s.cells),extraction:extractions.reduce((n,x)=>n+x.amount,0),extractions};}\n";
assert.equal(after.split(withdrawal).length,2,'exact new hydraulic sink statement');
const causalMetadata="if(s.completeMode)Object.assign(change,{effectId:change.effectId??effectId,origin:c.id,target:change.target??c.id,targetType:effect.targetType,destinationIds:change.target!==undefined?[change.target]:effect.targetType==='road'?s.edges.filter(r=>r.a===c.id||r.b===c.id).map(r=>r.id):[c.id],unit:effect.unit,magnitude:change.factor??change.amount??(typeof change.before==='number'?change.after-change.before:change.after),turn:t,duration});";
assert.equal(after.split(causalMetadata).length,2,'exact new causal metadata statement');
const a=get(after.replace(withdrawal,'').replace(causalMetadata,'')),b=get(before),json=JSON.stringify,eq=(x,y,msg)=>assert.equal(json(x),json(y),msg);
const index=JSON.parse(fs.readFileSync(path.join(root,'dist','ce02_parameter_index.json'),'utf8'));
function acceptInventory(r){
 assert.equal(r.mainCatalogs+r.auxiliaryCatalogs,51);
 assert.equal(r.fields.length,924);
 assert.equal(new Set(r.fields.map(f=>f.catalog+'.'+f.key)).size,r.fields.length,'unique field identities');
 assert.equal(r.sourceScope.length,64);assert.equal(new Set(r.sourceScope).size,64);
 for(const f of r.fields){assert(f.unit&&f.horizon&&f.status&&r.sourceScope.includes(f.source),'field owner/unit/horizon '+f.catalog+'.'+f.key);if(f.numeric)assert(f.refs?.length>0,'numeric reference '+f.catalog+'.'+f.key);}
 assert.equal(r.fields.filter(f=>f.numeric).length,435);
 // Historical CE02 contained 74 literals. CE05 adds exactly two display-only conversions.
 const added=['round(c.unrest*100)','round(sanitaryRisk(c)*100)'];
 for(const anchor of added)assert.equal(r.inline.rows.filter(x=>x.file==='sistemas/diagnostico.js'&&x.literal==='100'&&x.ownerAnchors.includes(anchor)).length,1,'explicit CE05 conversion '+anchor);
 assert.equal(r.inline.count,74+added.length);assert.equal(r.inline.classified,r.inline.count);assert.deepEqual(r.inline.remaining,[]);
 assert.equal(r.localRules.length,14);assert(r.localRules.every(q=>!q.decision.includes('pending')));
}
acceptInventory(index);
assert.equal(index.fields.find(f=>f.catalog==='catalog'&&f.key==='rain.base').status,'overriddenReferenceRainBase','rain row base is overridden');
assert.equal(index.fields.find(f=>f.catalog==='catalog'&&f.key==='rain.cooldown').status,'activeEvent','rain cooldown remains active');
// Negative sensitivity for the overwritten row; positive sensitivity for actual biome owner.
function variant(from,to){assert.equal(after.split(from).length,2,'unique parameter mutation anchor');return get(after.replace(from,to));}
const rainRow=variant("['rain','region',.09,[],0,","['rain','region',.75,[],0,"),rainBiome=variant('rainBase:{desert:.01,plain:.09,','rainBase:{desert:.01,plain:.45,');
let rainOverrideCases=0;for(const biome of ['desert','plain','forest','jungle','coast','mountain','valley','unknown'])for(const drought of [false,true])for(const mountainFavorable of [false,true])for(const deforestation of [0,1])for(const localRain of [0,3,10]){const ctx={biome,drought,mountainFavorable,deforestation,localRain};assert.equal(a.probability('rain',ctx),rainRow.probability('rain',ctx),'overridden rain base has no effect');rainOverrideCases++;}
assert(rainBiome.probability('rain',{biome:'plain',localRain:3})>a.probability('rain',{biome:'plain',localRain:3}),'actual biome coefficient controls probability');
const invalid=JSON.parse(json(index));invalid.fields.find(f=>f.numeric).refs=[];assert.throws(()=>acceptInventory(invalid),'missing reference must reject closure');
const duplicate=JSON.parse(json(index));duplicate.fields[1]=duplicate.fields[0];assert.throws(()=>acceptInventory(duplicate),'duplicate identity must reject closure');
const pending=JSON.parse(json(index));pending.localRules[0].decision='pending';assert.throws(()=>acceptInventory(pending),'unresolved local rule must reject closure');
assert.equal(Object.values(a.registrySnapshot().formulaContracts).filter(c=>c.kind==='calculation').length,84,'CE01 calculation inventory preserved');
const changes=git('diff','--name-only',BASE,'HEAD','--',prefix).trim().split('\n');
// The CE02 acceptance restriction is frozen at its approved technical commit;
// CE04 explicitly audits the Worker message boundary, not rendering/native distribution.
const CE02_ACCEPTED='c09f5b00ebea885ad5d0bc7605b54f0cfcd0b411';
assert.equal(git('rev-parse',CE02_ACCEPTED+'^{commit}').trim(),CE02_ACCEPTED);
const ce02Paths=git('diff','--name-only',BASE,CE02_ACCEPTED,'--',prefix).trim().split('\n');
assert(!ce02Paths.some(p=>/\/src\/diseño\/|\/src\/background\/worker\.js$|\/android\/|\/ios\/|\/capacitor\.config/.test(p)),'no renderer, worker or native distribution changes in CE02 scope');
assert(!changes.some(p=>/\/src\/diseño\/|\/android\/|\/ios\/|\/capacitor\.config/.test(p)),'no renderer or native distribution changes during structural controls');
const cases=[
 ['legacy',['legacy']],['probabilistic',['probabilistic']],['labor',['labor']],['entities',['entities']],['materials',['materials']],['expansion',['expansion','balanced']],['settlement',['settlement','balanced']],['rivals',['settlement','balanced','standard','normal',true,true,false,false]],['military',['settlement','balanced','standard','normal',true,true,true,false]],['integrated',['settlement','balanced','standard','hell',true,true,true,true]]
];
let pairs=0,cycles=0,projections=0,accepted=0,rejected=0,ends=0;
const tally={};
const commands=(e,s,t)=>{
 const owner=s.controlledOwnerId,account=e.civilizationAccount(s,owner),own=s.cells.filter(c=>c.pop>0&&(!s.civilizations||c.ownerId===owner)),c=own[0];
 if(!c)return null;
 if(t===0&&account.offers.length)return ['research',account.offers[0]];
 if(t===1)return ['farm',c.id];
 if(t===3)return ['industry',c.id];
 if(t===5)return ['filter',c.id];
 if(t===7)return ['housing',c.id];
 if(t===9)return ['road',c.id];
 if(t===12)return ['repair',c.id];
 if(t===15&&s.expansion&&!s.civilizations||t===15&&s.civilizations&&account.expansion)return ['expansionBudget',40];
 if(t===18&&s.completeMode&&!account.orientation)return ['chooseOrientation','agricultural.intensive'];
 if(t===21)return ['not-a-real-action',c.id];
 return null;
};
function apply(e,s,cmd){try{e.action(s,...cmd);return {ok:true};}catch(err){return {ok:false,message:err.message};}}
for(const seed of [0,17,42,97])for(const [label,args] of cases){
 const x=a.newWorld(seed,...args),y=b.newWorld(seed,...args);const tag=label+'/'+seed;
 eq(x,y,'actual historical initial state '+tag);pairs++;
 for(const [e,s] of [[a,x],[b,y]])e.civilizationAccount(s,s.controlledOwnerId).funds=250;
 for(let t=0;t<36;t++){
  eq(a.endingStatus(x),b.endingStatus(y),'ending status '+tag+'/'+t);
  if(a.endingStatus(x).ended){ends++;break;}
  const cmd=commands(a,x,t);if(cmd){
   const first=apply(a,x,cmd),second=apply(b,y,cmd);eq(first,second,'command result '+tag+'/'+cmd[0]);eq(x,y,'state after command '+tag+'/'+cmd[0]);
   if(first.ok)accepted++;else rejected++;const row=tally[cmd[0]]??={accepted:0,rejected:0};row[first.ok?'accepted':'rejected']++;
  }
  a.cycle(x);b.cycle(y);eq(x,y,'cumulative historical state '+tag+'/'+t);cycles++;
  if(t===0||t===11||t===23||t===35){const current=a.view(x),prior=a.legacyView(x);eq(prior,b.view(y),'cumulative historical projection '+tag+'/'+t);for(const c of current.cells){eq(c.explanation.facts,prior.cells[c.id].explanation.facts,'unchanged diagnostic facts');c.explanation={...c.explanation,causes:prior.cells[c.id].explanation.causes,options:prior.cells[c.id].explanation.options};}eq(current,prior,'only authorized diagnosis text differs '+tag+'/'+t);projections++;}
 }
}
assert.equal(pairs,40);assert(cycles>=1000&&projections>=100&&accepted>0&&rejected>0,'nonvacuous global coverage');
for(const key of ['research','farm','industry','filter','housing','road','repair','expansionBudget','chooseOrientation'])assert(tally[key]&&tally[key].accepted>0,'command actually accepted '+key);
assert(tally['not-a-real-action']?.rejected>0,'invalid action actually rejected');
// Independently verify the one approved deliberate behavioral change, public relief
// command: normalize only food in the OLD state, never hide other differences.
let reliefCases=0,deliberateDifferences=0,destroyedCases=0,compatibleCases=0;
for(const [label,args] of cases.filter(([k])=>['legacy','probabilistic','materials','settlement','integrated'].includes(k)))for(const storage of [false,true])for(const stock of [0,60,79,80,81,100,119,120,150]){
 const x=a.newWorld(42,...args),y=b.newWorld(42,...args),owner=x.controlledOwnerId,id=x.cells.find(c=>c.pop>0&&(!x.civilizations||c.ownerId===owner)).id;
 for(const [e,s] of [[a,x],[b,y]]){const account=e.civilizationAccount(s,owner);account.funds=100;account.tech.storage=storage;s.cells[id].food=stock;s.cells[id].unrest=.8;}
 eq(x,y,'relief fixture '+label);
 eq(apply(a,x,['relief',id]),{ok:true},'new aid accepted');eq(apply(b,y,['relief',id]),{ok:true},'old aid accepted');
 const expected=stock+Math.min(18,Math.max(0,(storage?120:80)-stock)),old=Math.min(80,stock+18);
 assert.equal(x.cells[id].food,expected,'new intended food');assert.equal(y.cells[id].food,old,'old historical food');
 if(expected!==old)deliberateDifferences++;else compatibleCases++;
 if(old<stock)destroyedCases++;
 y.cells[id].food=expected;eq(x,y,'only allowed difference is aid food '+label+'/'+storage+'/'+stock);reliefCases++;
}
assert.equal(reliefCases,90);assert(deliberateDifferences>0&&destroyedCases>0&&compatibleCases>0);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const result={baseline:BASE,historicalCoreSha256:digest(before),candidateGit:git('rev-parse','HEAD').trim(),candidateCompiledSha256:digest(after),inventoryFields:index.fields.length,numericKeys:435,negativeAcceptanceTests:3,rainOverrideCases,rainBiomePositiveProbe:1,pairs,cycles,projections,accepted,rejected,ends,commandCounts:tally,reliefCases,deliberateDifferences,destroyedCases,compatibleCases,changedPaths:changes.length,ce02ScopeCommit:CE02_ACCEPTED,ce02ScopeChangedPaths:ce02Paths.length,scope:'actual historical source vs current engine with only the new hydraulic withdrawal and causal record enrichment disabled in this historical counterfactual; intentional aid difference isolated; actual current extraction tested separately; no balance claim'};
fs.writeFileSync(path.join(root,'dist','ce02_closure_evidence.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({ce02CumulativeClosure:result}));
