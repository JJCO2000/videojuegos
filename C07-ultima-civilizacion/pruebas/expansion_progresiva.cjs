'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++};
for(let n=0;n<20;n++)for(let base=1;base<=100;base++){eq(m.automaticConstructionCost(base,n),Math.ceil(base*(1+.25*n)));eq(m.expansionSaturation(n),1/(1+n));if(n){ck(m.automaticConstructionCost(base,n)>=m.automaticConstructionCost(base,n-1));ck(m.expansionSaturation(n)<m.expansionSaturation(n-1));}}
function ready(seed=42){const s=m.newWorld(seed,'expansion'),c=s.cells[s.capital];c.pop=250;c.initialPop=100;c.water=100;c.food=0;c.goods=0;c.support=1;c.condition=1;c.ore=20;c.oreDeposit=1000;s.funds=1000;s.expansion.budget=80;return {s,c};}
for(const type of ['farm','industry','housing']){
 const {s,c}=ready();const base=m.project(s,type,c.id).cost;
 eq(m.regionalSameTypeCount(c,type),0);eq(m.project(s,type,c.id,'small',true).cost,base);
 m.order(s,type,c.id);eq(m.regionalSameTypeCount(c,type),1);eq(m.project(s,type,c.id).cost,base);eq(m.project(s,type,c.id,'small',true).cost,Math.ceil(base*1.25));
 const other=s.cells.find(x=>x.id!==c.id);eq(m.regionalSameTypeCount(other,type),0);eq(m.regionalSameTypeCount(c,type==='farm'?'industry':'farm'),0);
 const e=c.structures.find(x=>x.typeId===type);e.status='operational';s.queue=[];c[type]=1;eq(m.regionalSameTypeCount(c,type),1);
 if(type==='industry')c.food=100;if(type==='housing'){c.food=100;c.reserveHousing=1;}
 const q=m.expansionCandidate(s,c,type);eq(q.priorCount,1);eq(q.saturation,.5);eq(q.quote.cost,Math.ceil(base*1.25));
 s.expansion.budget=base;const prior=JSON.stringify(s);assert.throws(()=>m.order(s,type,c.id,'small',{eventId:'test'}));checks++;eq(JSON.stringify(s),prior);
 s.expansion.budget=80;const before=s.funds;m.order(s,type,c.id,'small',{eventId:'test'});eq(s.funds,before-q.quote.cost);eq(s.expansion.budget,80-q.quote.cost);eq(s.orders.at(-1).cost,q.quote.cost);eq(c.structures.at(-1).buildCost,q.quote.cost);eq(m.regionalSameTypeCount(c,type),2);eq(m.expansionCandidate(s,c,type).p,0);
}
for(const id of ['farmExpand','industryExpand','housingExpand']){const ctx=Object.fromEntries(m.catalog[id].requires.map(k=>[k,true]));const p=m.expansionProbability(id,ctx,1,1,0,'balanced',0);ck(p>0);eq(m.expansionProbability(id,ctx,1,1,0,'balanced',1),p/2);eq(m.expansionProbability(id,ctx,1,1,1,'balanced',1),0);eq(m.expansionProbability(id,ctx,1,1,0,'off',1),0);}
console.log(JSON.stringify({progressiveChecks:checks}));
