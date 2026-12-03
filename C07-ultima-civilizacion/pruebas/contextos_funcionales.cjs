'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0,cycles=0;const counts={};const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++};
const r=m.registrySnapshot();function verify(rows){for(const x of rows){counts[x.contextId]=(counts[x.contextId]??0)+1;const card=r.identityCards['context.'+x.contextId];ck(card&&card.visualId===x.visualId&&card.consequenceId===x.consequenceId);ck(x.conditionIds.every(k=>r.conditions[k]));ck(x.effectIds.every(k=>r.eventEffects[k]));ck(Number.isFinite(x.before)&&Number.isFinite(x.after));}}
function fixture(seed){return m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true);}
function force(s,c,id){return m.eventStart(s,c,id,s.turn,Object.fromEntries(m.catalog[id].requires.map(k=>[k,true])),true);}
for(let seed=40001;seed<40021;seed++){
 const s=fixture(seed),a=s.cells.find(c=>c.ownerId===s.controlledOwnerId&&c.pop>0&&s.edges.some(e=>e.a===c.id||e.b===c.id));s.turn=1;a.lake=true;a.lakeVolume=a.lakeCapacity=20;a.discharge=3;a.flood=.6;a.water=0;
 a.structures=[{id:'fixture.farm',typeId:'farm',sizeTier:'small',status:'operational',condition:1,laborAssigned:1},{id:'fixture.industry',typeId:'industry',sizeTier:'small',status:'operational',condition:1,laborAssigned:1}];a.farm=1;a.industry=1;a.materials.waterRatio=.4;
 for(const e of s.edges)if((e.a===a.id||e.b===a.id)&&s.cells[e.a].ownerId===s.cells[e.b].ownerId)e.active=true;
 ck(!!force(s,a,'drought'));ck(!!force(s,a,'flood'));const cap=Object.fromEntries(s.edges.map(e=>[e.id,m.tradeRouteCapacity(s,e)*m.eventRouteFactor(s,e)]));
 const before=JSON.stringify(s.cells),edges=JSON.stringify(s.edges),rows=m.collectEventConsequences(s,cap);verify(rows);eq(JSON.stringify(s.cells),before);eq(JSON.stringify(s.edges),edges);
 for(const id of ['flood.lakeOverflow','flood.marketOverflow','flood.industrialOverflow','flood.farmOverflow','flood.roadOverflow','drought.farmWaterShort','drought.industryWaterShort'])ck(rows.some(x=>x.contextId===id),id);
 const q=fixture(seed);q.turn=1;const e=q.edges.find(e=>q.cells[e.a].ownerId===q.cells[e.b].ownerId&&q.cells[e.a].pop>0);for(const z of q.edges)z.active=z.id===e.id;const c=q.cells[e.a];ck(!!force(q,c,'landslide'));ck(!e.active);const lost=m.collectEventConsequences(q,{});verify(lost);ck(lost.some(x=>x.contextId==='landslide.marketIsolation'&&x.destinations.includes(e.b)));
 const z=fixture(seed);for(let t=0;t<20;t++){m.cycle(z);cycles++;verify(z.eventState.currentContexts??[]);eq(m.populationTotal(z),z.initialPop+z.births-z.deaths-z.displaced);}
}
ck(r.eventContexts.filter(x=>x.status==='pending').length===2);console.log(JSON.stringify({checks,cycles,counts,seeds:20}));
