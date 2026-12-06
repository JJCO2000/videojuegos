'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({stepProduction,pollutionTransport,finishTick,structureCounts})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b);
const seeds=[42,43,44,...Array.from({length:12},(_,i)=>51001+i)],rows=[];
let opportunities=0,noDraw=0,completionPhases=0,checks=0;
const ck=(x,msg)=>{assert(x,msg);checks++;},eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;},n=(a,b,msg)=>{near(a,b,msg);checks++;};
function fixture(seed){
 const s=m.newWorld(seed,'expansion','agriculture'),c=s.cells[s.capital];
 for(const z of s.cells)if(z!==c)z.pop=0;
 Object.assign(c,{pop:250,initialPop:100,water:100,discharge:100,food:0,goods:1000,support:1,condition:1,conflict:false,flood:0,stress:0,poll:0,waste:0,reserveHousing:1000,ore:20,oreDeposit:0});
 s.funds=1000;s.expansion.budget=80;s.turn=1;
 e.structureCounts(c);return {s,c};
}
function stateExceptDecision(s){const x=clone(s);delete x.expansion.lastDecision;return JSON.stringify(x);}
function production(s,id){const w=clone(s),prev=clone(w.cells),t=e.pollutionTransport(prev);e.stepProduction(w,prev,[],t);return w.cells[id].production;}
function eligible(s,c){
 const before=JSON.stringify(s),q=m.expansionCandidate(s,c,'farm');eq(JSON.stringify(s),before,'proposal is read-only');ck(q.p>0,'farm eligible');
 for(const type of ['industry','housing'])eq(m.expansionCandidate(s,c,type).p,0,'other candidate blocked');
 return q;
}
for(const seed of seeds){
 const group=seed<=44?'historical':'additional';
 // T21: every preregistered seed has a bounded sequence of real draws.
 {const {s,c}=fixture(seed);let selected=null,reference=null,quote=null,draws=0;
 for(let t=1;t<=256;t++){
  s.turn=t;quote=eligible(s,c);reference=clone(s);const before=stateExceptDecision(s);m.expansionStep(s);opportunities++;draws++;
  if(s.expansion.lastDecision.reason==='ordered'){selected=s.orders.at(-1);break;}
  eq(s.expansion.lastDecision.reason,'noDraw','eligible but not selected');eq(stateExceptDecision(s),before,'failed draw does not mutate physical/economic state');noDraw++;
 }
 ck(!!selected,'no automatic reservation in preregistered bound: '+seed);
 eq(selected.type,'farm');eq(selected.origin,'auto');eq(selected.id,c.id);eq(selected.probability,quote.p);ck(Object.values(selected.conditions).every(Boolean),'eligibility');
 eq(selected.cost,quote.quote.cost);n(s.funds,reference.funds-selected.cost,'single funds debit');n(s.expansion.budget,reference.expansion.budget-selected.cost,'single authorization debit');
 const entity=c.structures.find(x=>x.id===selected.entityId),q=s.queue.find(x=>x.entityId===selected.entityId);ck(entity&&q,'reservation linked');
 const prototype=m.structurePrototype('farm','small');
 eq(entity.sizeTier,'small');eq(entity.status,'building');eq(entity.createdCycle,s.turn);eq(entity.buildDuration,quote.quote.time);eq(entity.buildCost,selected.cost);eq(q.left,quote.quote.time);eq(q.total,quote.quote.time);
 eq(m.footprintUsed(c),prototype.footprint);eq(c.farm,0,'no capacity before completion');
 const start=s.turn,deadline=start+quote.quote.time,baseline=production(reference,c.id),before=production(s,c.id);
 n(before,baseline,'unfinished farm cannot produce');
 const completion=[],funds=s.funds,budget=s.expansion.budget,pop=m.populationTotal(s);
 while(s.turn<deadline){
  s.turn++;const previous=clone(s.cells);
  e.finishTick(s,previous,[],[],0,funds,{decayed:0,exported:0},{emitted:0,removed:0});
  completionPhases++;const left=deadline-s.turn,job=s.queue.find(x=>x.entityId===entity.id);
  n(s.funds,funds,'no repeat debit');n(s.expansion.budget,budget,'no repeat authorization');eq(m.populationTotal(s),pop,'no demographic mutation in completion phase');
  eq(m.footprintUsed(c),prototype.footprint);
  if(left){ck(!!job,'pending before deadline');eq(job.left,left);eq(entity.status,'building');eq(c.farm,0);n(production(s,c.id),baseline,'no early output');}
  else{ck(!job,'queue cleared');eq(entity.status,'operational');eq(entity.completedCycle,deadline);eq(c.farm,prototype.units);}
  completion.push({turn:s.turn,left,status:entity.status,farm:c.farm});
 }
 reference.turn=s.turn;const control=production(reference,c.id),after=production(s,c.id);
 ck(after>control,'completed farm must increase actual food');n(after-control,prototype.nominalCapacity.food,'actual incremental food capacity under matched ideal inputs');
 const projected=m.structureProjection(c).find(x=>x.id===entity.id);eq(projected.nominalCapacity.food,prototype.nominalCapacity.food);eq(projected.units,prototype.units);
 eq(s.orders.length,reference.orders.length+1,'one automatic order');
 rows.push({id:'T21',seed,group,draws,turn:start,entityId:entity.id,cost:selected.cost,duration:quote.quote.time,probability:quote.p,footprint:prototype.footprint,capacity:prototype.nominalCapacity.food,baseline:control,before,after,completion});
 }
 // T22: separate water and space gates, actual resolver, no debit.
 for(const gate of ['waterEnough','space']){
  const {s,c}=fixture(seed);eligible(s,c);
  if(gate==='waterEnough')c.water=0;
  else{
   c.structures=['housing','housing','filter','filter'].map((type,i)=>({id:'fixture.'+type+'.'+i,typeId:type,regionId:c.id,sizeTier:'large',status:'operational',condition:1,laborAssigned:0,createdCycle:0,completedCycle:0,retiredCycle:null}));
   e.structureCounts(c);eq(m.footprintUsed(c),m.STRUCTURE_LIMITS.regionFootprint);
  }
  const before=JSON.stringify(s),q=m.expansionCandidate(s,c,'farm');eq(JSON.stringify(s),before,'candidate read-only');eq(q.p,0,'blocked probability');ck(q.missing.includes(gate),'expected gate');
  ck(q.conditions[gate]===false,'target gate false');ck(q.conditions[gate==='space'?'waterEnough':'space']===true,'other gate remains true');
  for(const type of ['industry','housing'])eq(m.expansionCandidate(s,c,type).p,0,'other candidate blocked');
  const physical=stateExceptDecision(s),funds=s.funds,budget=s.expansion.budget,capacity=c.farm;
  m.expansionStep(s);
  eq(s.expansion.lastDecision.reason,'noEligibleProject');eq(stateExceptDecision(s),physical,'no state mutation except diagnostic');
  eq(s.funds,funds);eq(s.expansion.budget,budget);eq(c.farm,capacity);eq(s.queue.length,0);eq(s.orders.length,0);
  rows.push({id:'T22',seed,group,gate,probability:q.p,missing:q.missing,conditions:q.conditions,funds,budget,footprint:m.footprintUsed(c),reason:s.expansion.lastDecision.reason});
 }
}
eq(rows.filter(x=>x.id==='T21').length,15);eq(rows.filter(x=>x.id==='T22').length,30);
const result={seeds,cases:rows.length,positive:15,negative:30,opportunities,noDraw,completionPhases,checks,rows,scope:'controlled expansion draws and actual completion phase; not full natural games or visual acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_expansion_evidence.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({ce05Expansion:result}));
})();
