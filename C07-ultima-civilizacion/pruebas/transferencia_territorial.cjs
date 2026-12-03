'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0,transfers=0,completed=0,cancelled=0,capitalChanges=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++},near=(a,b)=>ck(Math.abs(a-b)<1e-8);
const physical=s=>s.cells.map(({ownerId,...c})=>c),accounts=s=>Object.values(s.civilizations).map(a=>[a.funds,a.tech,a.science,a.research,a.expansion.budget]);
for(let seed=33001;seed<33051;seed++)for(const level of ['normal','hard','extreme','hell']){
 const s=m.newWorld(seed,'settlement','off','standard',level,false,true),[a,b]=Object.keys(s.civilizations),c=s.cells.find(c=>c.ownerId===b&&s.edges.some(e=>(e.a===c.id&&s.cells[e.b].ownerId===a)||(e.b===c.id&&s.cells[e.a].ownerId===a)));
 const before=JSON.stringify(s);for(const args of [[-1,a,'conquest'],[c.id,b,'conquest'],[c.id,'bad','conquest'],[c.id,a,'bad']]){assert.throws(()=>m.transferTerritory(s,...args));checks++;eq(JSON.stringify(s),before);}
 assert.throws(()=>m.action(s,'transferTerritory',c.id));checks++;eq(JSON.stringify(s),before);
 m.action(s,'farm',c.id,'small',b);const q=s.queue.find(x=>x.id===c.id),entity=q.entityId;
 const e=s.edges.find(e=>(e.a===c.id||e.b===c.id)&&s.cells[e.a].ownerId===b&&s.cells[e.b].ownerId===b);e.active=false;m.order(m.civilizationScope(s,b),'road',e.id);
 const pop=m.populationTotal(s),state=structuredClone(physical(s)),money=structuredClone(accounts(s)),funds=s.civilizations[a].funds+s.civilizations[b].funds;
 const r=m.transferTerritory(s,c.id,a,'conquest');transfers++;cancelled+=r.cancelled.length;eq(c.ownerId,a);eq(physical(s),state);eq(m.populationTotal(s),pop);eq(accounts(s),money);near(s.civilizations[a].funds+s.civilizations[b].funds,funds);eq(s.queue.find(x=>x.entityId===entity).ownerId,a);ck(!s.queue.some(x=>x.id===e.id));eq(r.cancelled.length,1);eq(r.transferred.length,1);ck(!m.canGovernRegion(m.civilizationScope(s,b),c.id));
 const rejection=JSON.stringify(s);assert.throws(()=>m.action(s,'repair',c.id,'small',b));checks++;eq(JSON.stringify(s),rejection);
 for(let i=0;i<q.left&&m.populationTotal(s)>0;i++)m.cycle(s);
 const farm=c.structures.find(e=>e.id===entity);ck(['operational','abandonedConstruction'].includes(farm.status));completed+=farm.status==='operational';ck(m.structureProjection(c).find(e=>e.id===entity).ownerId===a);eq(m.populationTotal(s),s.initialPop+s.births-s.deaths-s.displaced);
 const seat=s.civilizations[b].capital;if(seat!==null){const p=m.populationTotal(s),x=structuredClone(physical(s)),cash=structuredClone(accounts(s));m.transferTerritory(s,seat,a,'politicalTransfer');capitalChanges++;eq(m.populationTotal(s),p);eq(physical(s),x);eq(accounts(s),cash);ck(s.civilizations[b].capital===null||s.cells[s.civilizations[b].capital].ownerId===b);}
}
let supplyChecks=0;for(let seed=33301;seed<33351;seed++){const s=m.newWorld(seed,'settlement','off','standard','normal',false,true),a=s.controlledOwnerId,c=s.cells.find(c=>c.ownerId===a);for(const x of s.cells)x.food=100;for(const e of s.edges)e.active=true;
 const before=JSON.stringify(s),p=m.supplyPotential(s,c.id);ck(p.available>0);ck(p.allocations.every(x=>s.cells[x.id].ownerId===a));eq(JSON.stringify(s),before);near(p.available,p.allocations.reduce((n,x)=>n+x.amount,0));
 const local=p.allocations.find(x=>x.id===c.id).amount;for(const e of s.edges)if(e.a===c.id||e.b===c.id)e.active=false;near(m.supplyPotential(s,c.id).available,local);for(const e of s.edges)e.active=true;s.civilizations[a].tech.logistics=true;ck(m.supplyPotential(s,c.id).available>=p.available);supplyChecks+=6;
}
console.log(JSON.stringify({territoryChecks:checks,transfers,cancelled,completed,capitalChanges,supplyScenarios:50,supplyChecks}));
