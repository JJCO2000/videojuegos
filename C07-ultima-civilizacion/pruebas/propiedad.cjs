'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++};
for(let seed=32001;seed<32051;seed++){
 const s=m.newWorld(seed,'settlement','off','standard','normal'),before=structuredClone(s);
 m.initializeCivilizations(s);const ids=Object.keys(s.civilizations),a=s.civilizations[ids[0]],b=s.civilizations[ids[1]],sa=m.civilizationScope(s,ids[0]),sb=m.civilizationScope(s,ids[1]);
 eq(ids.length,2);eq(Math.round((a.funds+b.funds)*10),Math.round(before.funds*10));eq(s.cells.map(c=>c.pop),before.cells.map(c=>c.pop));eq(s.cells.map(c=>c.biomeId),before.cells.map(c=>c.biomeId));eq(s.cells.map(c=>[c.food,c.goods,c.water,c.ore,c.oreDeposit,c.h,c.fertility]),before.cells.map(c=>[c.food,c.goods,c.water,c.ore,c.oreDeposit,c.h,c.fertility]));ck(!Object.hasOwn(s,'funds'));ck(a.tech!==b.tech&&a.expansion!==b.expansion);
 eq(m.ownedCells(sa).length,8);eq(m.ownedCells(sb).length,8);ck(m.canGovernRegion(sa,a.capital)&&m.canGovernRegion(sb,b.capital));eq(a.expansion.policy,'off');eq(b.expansion.policy,'balanced');
 const foreign=s.cells.find(c=>c.ownerId===ids[1]),own=s.cells.find(c=>c.ownerId===ids[0]);const state=JSON.stringify(s);assert.throws(()=>m.validateActorAction(sa,'farm',foreign.id));checks++;eq(JSON.stringify(s),state);
 m.validateActorAction(sa,'farm',own.id);const old=b.funds;sa.funds-=1;eq(b.funds,old);eq(a.funds,Math.round((before.funds-old)*10)/10-1);sa.tech.irrigation=true;ck(!b.tech.irrigation);
 for(const e of s.edges)e.active=true;const q=m.paths(s,own.id);ck(Number.isFinite(q.d[a.capital]));ck(!Number.isFinite(q.d[foreign.id]));ck(s.edges.some(e=>!m.canGovernEdge(sa,e)&&e.active));ck(m.civilizationProjection(s).every(x=>x.regions.length===8));
}
console.log(JSON.stringify({ownershipChecks:checks,seeds:50,scope:'initialization and route constraints, not full matches'}));
