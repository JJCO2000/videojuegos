'use strict';
(function flowTest(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const m=require('./motor.cjs'),core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const phaseNames=['cycle','baseTick','rivalDecision','startEventCycle','climate','pollutionTransport','stepWater','afterWaterEvents','stepProduction','collectEventConsequences','stepTrade','stepForeignTrade','finishMaterials','militarySupply','legacyEconomicObservation','stepDemography','finishTick','society','migrationStep','infrastructure','reconcileGarrisons','resolveCampaigns','science','publishEvents','expansionStep','successionStep','recordLegacies','action','validateActorAction','order','validateOrder','reserveStructure'];
function instrumentation(){
 const trace=[],stack=[];
 function wrap(name,original,set){
  set(function(...args){
   const s=args[0],row={name,parent:stack.at(-1)??null};
   if(['order','validateOrder','reserveStructure'].includes(name)){
    row.funds=s.funds;row.budget=s.expansion?.budget;row.queue=s.queue.length;row.automatic=name==='reserveStructure'?null:!!args[4];
   }
   trace.push(row);stack.push(name);
   try{const result=original.apply(this,args);row.ok=true;if(name==='validateOrder')row.cost=result.cost;return result;}
   catch(error){row.ok=false;throw error;}finally{stack.pop();}
  });
 }
}
const helpers=instrumentation.toString().slice(instrumentation.toString().indexOf('{')+1,instrumentation.toString().lastIndexOf('}'));
const setup=phaseNames.map(name=>'wrap('+JSON.stringify(name)+','+name+',fn=>'+name+'=fn);').join('\n');
const e=vm.runInNewContext(core+'\n'+helpers+'\n'+setup+'\n({newWorld,cycle,action,view,order,expansionStep,expansionCandidate,trace,stack})',{module:{exports:{}}});
const json=JSON.stringify,eq=(a,b,msg)=>assert.equal(json(a),json(b),msg),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-8,msg);
const direct=name=>Array.from(e.trace.filter(x=>x.parent===name),x=>x.name);
const clear=()=>{assert.equal(e.stack.length,0);e.trace.length=0;};
const cases=[['legacy',['legacy']],['probabilistic',['probabilistic']],['labor',['labor']],['entities',['entities']],['materials',['materials']],['expansion',['expansion','balanced']],['settlement',['settlement','balanced']],['rivals',['settlement','balanced','standard','normal',true,true,false,false]],['military',['settlement','balanced','standard','normal',true,true,true,false]],['integrated',['settlement','balanced','standard','hell',true,true,true,true]]];
let pairs=0,cycles=0,projections=0,phaseAssertions=0;const modeCoverage={};
for(const seed of [42,43,44])for(const [label,args] of cases){
 const a=e.newWorld(seed,...args),b=m.newWorld(seed,...args);eq(a,b,'initial '+label);pairs++;modeCoverage[label]??=0;
 for(let t=0;t<12;t++){
  if(m.endingStatus(b).ended)break;
  const owners=a.civilizations?Object.keys(a.civilizations):[],n=owners.length||1;
  clear();e.cycle(a);m.cycle(b);eq(a,b,'instrumented state '+label+'/'+seed+'/'+t);
  const top=[...owners.filter(id=>id!==a.controlledOwnerId).map(()=> 'rivalDecision'),a.eventState?'startEventCycle':'climate','baseTick','society','infrastructure',...(a.military?['reconcileGarrisons','resolveCampaigns']:[]),...Array(n).fill('science'),...(a.eventState?['publishEvents']:[]),...Array(a.civilizations?n:a.expansion?1:0).fill('expansionStep'),...(a.completeMode?['successionStep']:[]),...(a.legacies?['recordLegacies']:[])];
  eq(direct('cycle'),top,'outer phases '+label);phaseAssertions++;
  const physical=['pollutionTransport','stepWater',...(a.eventState?['afterWaterEvents']:[]),'stepProduction',...(a.completeMode?['collectEventConsequences']:[]),'stepTrade',...(a.completeMode?['stepForeignTrade']:[]),...(a.materialMode?['finishMaterials']:[]),...(a.military?['militarySupply']:[]),...(a.legacies?['legacyEconomicObservation']:[]),'stepDemography','finishTick'];
  eq(direct('baseTick'),physical,'physical phases '+label);phaseAssertions++;
  eq(direct('society'),a.migration?['migrationStep']:[],'migration resolver');phaseAssertions++;
  assert(e.trace.filter(x=>x.parent==='cycle'||x.parent==='baseTick'||x.parent==='society').every(x=>x.ok),'phase calls complete');
  const before=json(a);eq(e.view(a),m.view(b),'projection '+label);assert.equal(json(a),before,'view does not mutate');projections++;cycles++;modeCoverage[label]++;
 }
}
assert.equal(pairs,30);assert.equal(cycles,360);assert.equal(projections,360);
let manual=0,automatic=0,rejected=0,validatorChecks=0;
function accepted(s,run,auto){
 const funds=s.funds,budget=s.expansion.budget,n=s.queue.length,orders=s.orders.length;
 clear();run();
 const calls=e.trace.filter(x=>x.parent==='order'),v=calls.find(x=>x.name==='validateOrder'),r=calls.find(x=>x.name==='reserveStructure');
 assert(v?.ok&&r?.ok&&v.automatic===auto);assert(calls.indexOf(v)<calls.indexOf(r));near(v.funds,funds);assert.equal(v.queue,n);near(r.funds,funds-v.cost);near(s.funds,funds-v.cost);near(s.expansion.budget,budget-(auto?v.cost:0));assert.equal(s.queue.length,n+1);assert.equal(s.orders.length,orders+1);
 const q=s.queue.at(-1);assert(s.cells[q.id].structures.some(x=>x.id===q.entityId&&x.status==='building'));assert.equal(s.orders.at(-1).cost,v.cost);validatorChecks++;
}
function reject(s,run,pattern,requireValidator=true){
 const before=json(s);clear();assert.throws(run,pattern);assert.equal(json(s),before,'atomic rejection');assert.equal(e.stack.length,0);
 if(requireValidator){assert(e.trace.some(x=>x.name==='validateOrder'&&!x.ok));assert(!e.trace.some(x=>x.name==='reserveStructure'));}
 rejected++;
}
for(const seed of [42,43,44])for(const type of ['farm','industry','housing','filter']){
 const s=e.newWorld(seed,'expansion','balanced');s.funds=1000;s.expansion.budget=80;accepted(s,()=>e.action(s,type,s.capital),false);manual++;
 const poor=e.newWorld(seed,'expansion','balanced');poor.funds=0;reject(poor,()=>e.action(poor,type,poor.capital),/Fondos insuficientes/);
 const blocked=e.newWorld(seed,'expansion','balanced');blocked.funds=1000;blocked.expansion.budget=0;reject(blocked,()=>e.order(blocked,type,blocked.capital,'small',{eventId:'fixture'}),/Presupuesto automático insuficiente/);
 const empty=e.newWorld(seed,'expansion','balanced');empty.funds=1000;empty.cells[empty.capital].pop=0;reject(empty,()=>e.action(empty,type,empty.capital),/Proyecto no disponible/);
}
for(const type of ['farm','industry','housing']){
 let found=false;
 for(let seed=1;seed<=512&&!found;seed++){
  const s=e.newWorld(seed,'expansion','balanced'),c=s.cells[s.capital];for(const z of s.cells)if(z!==c)z.pop=0;
  c.pop=250;c.initialPop=100;c.water=100;c.food=type==='farm'?0:1000;c.goods=type==='industry'?0:1000;c.support=1;c.condition=1;c.ore=100;c.oreDeposit=1000;c.reserveHousing=type==='housing'?c.pop:1000;s.funds=1000;s.expansion.budget=80;s.turn=1;
  assert(e.expansionCandidate(s,c,type).p>0);const funds=s.funds,budget=s.expansion.budget,before=c[type];clear();e.expansionStep(s);
  const o=s.orders.find(x=>x.origin==='auto');if(!o)continue;
  assert.equal(o.type,type);const calls=e.trace.filter(x=>x.parent==='order'),v=calls.find(x=>x.name==='validateOrder'),r=calls.find(x=>x.name==='reserveStructure');assert(v?.ok&&r?.ok&&v.automatic);assert(calls.indexOf(v)<calls.indexOf(r));near(v.funds,funds);near(r.funds,funds-o.cost);near(s.funds,funds-o.cost);near(s.expansion.budget,budget-o.cost);assert.equal(c[type],before);assert(s.queue.some(q=>q.entityId===o.entityId));validatorChecks++;automatic++;found=true;
 }
 assert(found,type+' automatic reservation');
}
for(const seed of [42,43,44]){
 const s=e.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),own=s.controlledOwnerId,foreign=s.cells.find(c=>c.ownerId!==own&&c.pop>0);s.civilizations[own].funds=1000;
 reject(s,()=>e.action(s,'farm',foreign.id),/fuera de territorio/,false);assert(e.trace.some(x=>x.name==='validateActorAction'&&!x.ok));assert(!e.trace.some(x=>x.name==='order'));
}
assert.equal(manual,12);assert.equal(automatic,3);assert.equal(validatorChecks,15);assert.equal(rejected,39);
const result={pairs,cycles,projections,phaseAssertions,modeCoverage,manual,automatic,rejected,validatorChecks,scope:'isolated runtime trace and exact state equality; Worker protocol separate'};
fs.writeFileSync(path.join(__dirname,'../dist/ce04_flow_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce04Flow:result}));
})();
