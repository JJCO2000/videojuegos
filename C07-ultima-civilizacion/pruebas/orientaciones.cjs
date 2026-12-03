'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0,cycles=0,choices=0,unlocks=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++};const world=seed=>m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),r=m.registrySnapshot();
for(const o of Object.values(m.ORIENTATIONS))for(const b of Object.values(o.suborientations)){
 const s=world(41001),id=s.controlledOwnerId,other=Object.keys(s.civilizations).find(k=>k!==id),c=s.cells[s.civilizations[id].capital],a=m.civilizationScope(s,id);
 const card=r.identityCards['suborientation.'+b.id];ck(card?.parentOrientationId===o.id&&card.effectIds.includes(b.effectId));ck(r.identityCards['orientation.'+o.id].suborientationIds.includes(b.id));ck(card.conditionIds.every(k=>r.conditions[k]));ck(r.consequences[card.consequenceId]);
 if(o.id==='mutation'){const before=JSON.stringify(s);assert.throws(()=>m.action(s,'chooseOrientation',b.id));checks++;eq(JSON.stringify(s),before);s.civilizations[id].mutationUnlocked=true;}
 const type=b.effectId.startsWith('construction.')?(b.effectId.split('.')[1]==='*'?'farm':b.effectId.split('.')[1]):null,e=s.edges.find(e=>!e.active&&(e.a===c.id||e.b===c.id)&&m.canGovernEdge(a,e));const target=type==='road'?e?.id:c.id,old=type&&target!==undefined?m.project(a,type,target):null;
 const cash=a.funds,pop=m.populationTotal(s);m.action(s,'chooseOrientation',b.id);choices++;eq(a.funds,cash);eq(m.populationTotal(s),pop);eq(m.orientationFactor(a,b.effectId==='construction.*'?'construction.farm':b.effectId),b.factor);eq(m.orientationFactor(s,b.effectId,other),1);
 if(old){const q=m.project(a,type,target);eq(q.cost,Math.ceil(old.cost*b.factor));m.order(a,type,target);eq(a.funds,Math.round((cash-q.cost)*10)/10);}
 if(b.effectId==='recruitCost'){m.action(s,'recruit',{regionId:c.id,count:5});eq(a.funds,Math.round((cash-5*m.MILITARY_RULES.recruitCost*b.factor)*10)/10);eq(c.soldiers,5);}
 if(b.effectId==='routeCapacity'){const road=s.edges.find(e=>s.cells[e.a].ownerId===id&&s.cells[e.b].ownerId===id);eq(m.tradeRouteCapacity(s,road),8*b.factor);}
 if(b.effectId==='voluntaryRisk'){const x=s.cells.find(c=>c.ownerId===id&&c.pop>2&&s.cells.some(d=>d.ownerId===id&&Math.abs(d.x-c.x)+Math.abs(d.y-c.y)===1&&d.reserveHousing-d.pop>=2)),y=s.cells.find(d=>d.ownerId===id&&Math.abs(d.x-x.x)+Math.abs(d.y-x.y)===1&&d.reserveHousing-d.pop>=2);m.action(s,'relocatePopulation',{from:x.id,to:y.id,count:2});eq(s.migration.groups[0].riskFactor,b.factor);}
 const snapshot=JSON.stringify(s);assert.throws(()=>m.action(s,'chooseOrientation',b.id));checks++;eq(JSON.stringify(s),snapshot);for(let i=0;i<12&&m.populationTotal(s);i++){m.cycle(s);cycles++;eq(m.populationTotal(s),s.initialPop+s.births-s.deaths-s.displaced);ck(Object.values(s.civilizations).every(a=>a.funds>=0));}
 eq(m.view(s).civilizations.find(a=>a.id===id).orientation.suborientationId,b.id);
}
for(let seed=41101;seed<42101;seed++){const s=world(seed),a=m.civilizationScope(s);a.tech.irrigation=true;s.turn=1;if(m.discoverMutation(a)){unlocks++;ck(s.civilizations[s.controlledOwnerId].mutationUnlocked);ck(!m.discoverMutation(a));}}
ck(unlocks>0&&unlocks<30,'rare seeded opportunity');console.log(JSON.stringify({checks,cycles,choices,mutationTrials:1000,unlocks}));

let effectChecks=0;const ec=(x,msg)=>{assert(x,msg);effectChecks++},near=(a,b)=>ec(Math.abs(a-b)<1e-7,a+' != '+b);
for(let seed=42201;seed<42221;seed++){
 const s=world(seed),id=s.controlledOwnerId,c=s.cells[s.civilizations[id].capital],before=m.activeIndustryEmission(c,s,2);m.action(s,'chooseOrientation','industrial.clean');near(m.activeIndustryEmission(c,s,2),before*.75);
 const q=world(seed),a=q.cells[q.civilizations[id].capital];m.action(q,'farm',a.id);const duration=q.queue[0].left;for(let i=0;i<=duration;i++)m.cycle(q);const l=a.labor.coverage;const old=m.staffedFoodOutput(a,q,l,1,1);m.action(q,'chooseOrientation','agricultural.intensive');const next=m.staffedFoodOutput(a,q,l,1,1);const farmPart=a.farm*m.STRUCTURE_TYPES.farm.capacity.food*m.techValue(q,'irrigation',1,id)*m.damagedLaborCoverage(a,'farm')*m.eventCropFactor(q,a);near(next-old,farmPart*.25);ec(farmPart>0,'actual farm productive');
 const z=world(seed),x=z.cells[z.civilizations[id].capital];m.action(z,'recruit',{regionId:x.id,count:12});m.action(z,'chooseOrientation','war.supply');x.food=100;const cap=Object.fromEntries(z.edges.map(e=>[e.id,0]));m.militarySupply(z,cap);const p=z.military.supply.find(p=>p.regionId===x.id);near(p.required,m.campaignFood(12)*.8);near(p.consumed,p.required);near(z.military.foodBalance.before-z.military.foodBalance.after,p.consumed);
}
for(const card of Object.values(m.registrySnapshot().identityCards).filter(c=>c.category==='orientation'||c.category==='suborientation'))ec(card.effectIds.every(k=>m.registrySnapshot().orientationEffects[k]));
console.log(JSON.stringify({effectChecks,seedRange:[42201,42220]}));