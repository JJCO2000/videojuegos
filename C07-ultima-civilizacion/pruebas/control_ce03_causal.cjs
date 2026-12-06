'use strict';
// CE03.02/.03: independently validate causal metadata against actual source and directed states.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const root=path.join(__dirname,'..'),src=path.join(root,'src'),dist=path.join(root,'dist'),r=m.registrySnapshot(),cards=r.identityCards;
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'ce03_identity_inventory.json'),'utf8'));
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({eventContext,eventStart,collectEventConsequences,productiveEnvironment,tradeRouteCapacity,eventRouteFactor,migrationStep,migrationExposure,sanitaryRisk,remainsHigh,endingStatus,expansionCandidate,drawResearch,orientationFactor,stepWater,applyEventEffect,maintenanceEffect})',{module:{exports:{}}});
const eq=(a,b,msg)=>assert.equal(JSON.stringify(a),JSON.stringify(b),msg),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-8,msg);
const kindCounts={},bindings=new Set();let anchors=0,conditionUses=0;
const verifySource=(source,fn,anchor)=>{assert(source&&fs.existsSync(path.join(src,source)),'source '+source);const s=fs.readFileSync(path.join(src,source),'utf8');assert(s.includes('function '+fn+'('),source+' '+fn);assert(s.includes(anchor),source+' '+anchor);anchors++;};
for(const c of Object.values(cards)){
 const q=c.causalContract;assert(q&&q.kind&&q.meaning,c.id+' applicable classification');kindCounts[q.kind]=(kindCounts[q.kind]??0)+1;
 eq(q.conditionIds,c.conditionIds);eq(q.effectIds,c.effectIds);eq(q.consequenceId,c.consequenceId);eq(q.visualId,c.visualId);
 if(q.functionId)verifySource(q.source,q.functionId,q.anchor);
 if(q.conditionFunction){const source=q.conditionSource??q.source;verifySource(source,q.conditionFunction,'function '+q.conditionFunction+'(');}
 for(const d of q.consumers??[])verifySource(d.source,d.functionId,d.anchor);
 for(const id of c.conditionIds){const d=r.conditions[id];assert(d,c.id+' condition '+id);const matches=d.uses.filter(x=>x.cardId===c.id);assert.equal(matches.length,1);const use=matches[0];if(q.kind==='pending'){assert.equal(use.status,'pending');assert.equal(use.source,null);}else{assert(use.source&&use.functionId&&use.anchor&&use.meaning&&use.role,c.id+' condition evaluator');verifySource(use.source,use.functionId,use.anchor);}bindings.add(id);conditionUses++;}
 if(q.kind==='pending'){assert(!q.functionId&&!q.measure,'pending no executable claim');continue;}
 if(c.consequenceId)assert(r.consequences[c.consequenceId],c.id+' consequence');
 if(c.category==='context')assert(q.measure&&q.unit&&q.functionId,c.id+' context measure');
}
const coreCount=Object.keys(cards).length;
assert.equal(Object.values(kindCounts).reduce((a,b)=>a+b,0),coreCount);
assert.equal(manifest.coreCards,coreCount);
assert.equal(manifest.cards.length,coreCount+27);assert.equal(manifest.issues.length,0);
const shared=r.conditions.waterEnough.uses.filter(x=>x.status!=='pending');
assert(shared.some(x=>x.functionId==='eventContext')&&shared.some(x=>x.functionId==='expansionEligibility'),'shared predicate separate evaluator');
const pending=r.eventContexts.filter(x=>x.status==='pending');assert.equal(pending.length,2);
const contexts=new Set();let checks=0,nonMutation=0,negativeContexts=0,cycles=0,ownerChanges=0;
const verify=(rows,s)=>{for(const x of rows){const c=cards['context.'+x.contextId],q=c.causalContract;assert(c&&q.kind!=='pending');eq([x.eventId,x.subeventId,x.conditionIds,x.entityType,x.consequenceId,x.effectIds,x.visualId],[c.eventId,c.subeventId,c.conditionIds,c.entityType,c.consequenceId,c.effectIds,c.visualId],'complete contextual chain');assert.equal(x.measure,q.measure);assert.equal(x.unit,q.unit);assert.equal(x.turn,s.turn);const currentOwner=s.cells[x.regionId].ownerId;if(x.ownerId!==currentOwner){let owner=x.ownerId;for(const change of s.territoryLog??[])if(change.turn===x.turn&&change.id===x.regionId&&change.from===owner)owner=change.to;assert.equal(owner,currentOwner,'recorded owner reconciles with same-cycle territory changes');ownerChanges++;}assert(Number.isFinite(x.before)&&Number.isFinite(x.after));assert(s.cells[x.regionId]);if(x.entityType==='road')assert(s.edges.some(y=>y.id===x.target));else if(['farm','industry'].includes(x.entityType))assert(s.cells[x.regionId].structures.some(y=>y.id===x.target));contexts.add(x.contextId);checks++;}};
const fixture=seed=>m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true);
const force=(s,c,id)=>m.eventStart(s,c,id,s.turn,Object.fromEntries(m.catalog[id].requires.map(k=>[k,true])),true);
for(let seed=40001;seed<40021;seed++){
 const s=fixture(seed),a=s.cells.find(c=>c.ownerId===s.controlledOwnerId&&c.pop>0&&s.edges.some(z=>z.a===c.id||z.b===c.id));s.turn=1;a.lake=true;a.lakeVolume=a.lakeCapacity=20;a.discharge=3;a.flood=.6;a.water=0;
 a.structures=[{id:'fixture.farm',typeId:'farm',sizeTier:'small',status:'operational',condition:1,laborAssigned:1},{id:'fixture.industry',typeId:'industry',sizeTier:'small',status:'operational',condition:1,laborAssigned:1}];a.farm=1;a.industry=1;a.materials.waterRatio=.4;
 for(const z of s.edges)if((z.a===a.id||z.b===a.id)&&s.cells[z.a].ownerId===s.cells[z.b].ownerId)z.active=true;
 assert(force(s,a,'drought'));assert(force(s,a,'flood'));const cap=Object.fromEntries(s.edges.map(z=>[z.id,m.tradeRouteCapacity(s,z)*m.eventRouteFactor(s,z)]));
 const before=JSON.stringify([s.cells,s.edges]),rows=m.collectEventConsequences(s,cap);verify(rows,s);assert.equal(JSON.stringify([s.cells,s.edges]),before);nonMutation++;
 for(const x of rows){if(x.measure==='productiveEnvironment')near(x.after,e.productiveEnvironment(a));if(x.measure==='routeCapacity'){near(x.before,m.tradeRouteCapacity(s,s.edges.find(z=>z.id===x.target)));near(x.after,cap[x.target]);}if(x.measure==='priorWaterCoverage')near(x.after,a.materials.waterRatio);if(x.measure==='lakeDischarge')near(x.after,a.discharge);}
 for(const id of ['flood.lakeOverflow','flood.marketOverflow','flood.industrialOverflow','flood.farmOverflow','flood.roadOverflow','drought.farmWaterShort','drought.industryWaterShort'])assert(rows.some(x=>x.contextId===id),id);
 // Same event flags, no exposure: do not invent context for inactive factories or zero discharge.
 a.discharge=0;a.structures.forEach(x=>x.laborAssigned=0);const absent=m.collectEventConsequences(s,cap);assert(!absent.some(x=>['flood.lakeOverflow','flood.industrialOverflow','flood.farmOverflow','drought.farmWaterShort','drought.industryWaterShort'].includes(x.contextId)));negativeContexts++;
 const q=fixture(seed);q.turn=1;const z=q.edges.find(z=>q.cells[z.a].ownerId===q.cells[z.b].ownerId&&q.cells[z.a].pop>0);for(const w of q.edges)w.active=w.id===z.id;assert(force(q,q.cells[z.a],'landslide'));const lost=m.collectEventConsequences(q,{});verify(lost,q);assert(lost.some(x=>x.contextId==='landslide.marketIsolation'&&x.destinations.includes(z.b)));
 const w=fixture(seed);for(let t=0;t<20;t++){m.cycle(w);cycles++;verify(w.eventState.currentContexts??[],w);assert.equal(m.populationTotal(w),w.initialPop+w.births-w.deaths-w.displaced);}
}
let breakdownCases=0;
for(const type of ['farm','industry','filter']){
 const s=m.newWorld(42,'entities'),c=s.cells[s.capital];s.funds=1000;m.action(s,type,c.id);for(let t=0;t<m.project(s,type,c.id).time;t++)m.cycle(s);c.pop=1000;c.condition=.5;
 const t=s.turn+1,ctx=m.eventContext(s,c,'breakdown',t);assert(ctx.worn&&ctx.operating);const x=m.eventStart(s,c,'breakdown',t,ctx,true).changes[0],card=cards['context.'+x.contextId];assert(card&&card.causalContract.kind==='directDamage');assert.equal(x.field,card.causalContract.measure);assert.equal(x.unit,card.causalContract.unit);assert.equal(x.visualId,card.visualId);assert(card.effectIds.includes(x.effectId));near(x.before-x.after,m.EVENT_RULES.breakdownDamage);near(c.structures.find(z=>z.id===x.target).condition,x.after);contexts.add(x.contextId);breakdownCases++;
}
assert.equal(contexts.size,11,'all eleven implemented contexts witnessed');
let pendingChecks=0;for(const id of Object.keys(m.catalog).filter(id=>!m.ACTIVE_EVENTS.includes(id))){const s=fixture(42),c=s.cells[0],before=JSON.stringify(s);assert.equal(force(s,c,id),null);assert.equal(JSON.stringify(s),before);pendingChecks++;}
assert.equal(pendingChecks,20);
let orientationCases=0;for(const o of Object.values(r.orientations))for(const b of Object.values(o.suborientations)){const s=fixture(42),id=s.controlledOwnerId;if(o.id==='mutation')s.civilizations[id].mutationUnlocked=true;m.action(s,'chooseOrientation',b.id);const card=cards['suborientation.'+b.id],order=s.orders.at(-1);assert.equal(order.consequenceId,card.consequenceId);assert.equal(order.effectId,b.effectId);assert.equal(order.factor,b.factor);assert.equal(m.orientationFactor(s,b.effectId==='construction.*'?'construction.farm':b.effectId,id),b.factor);assert(s.events.some(x=>x.visualId===card.visualId));orientationCases++;}
let terminalCases=0;for(const id of ['extinction','horizon','legacyComplete']){const s=fixture(42);if(id==='extinction')for(const c of s.cells)c.pop=0;if(id==='horizon')s.turn=1000;if(id==='legacyComplete')s.completedGame={ownerId:s.controlledOwnerId};const d=m.endingStatus(s),card=cards['ending.'+id];assert.equal(d.id,id);assert(d.ended);assert.equal(card.consequenceId,'ending.'+id);terminalCases++;}
// Actual migration transitions: risk is joint, dominant visual is not an attribution
// of every death to a single cause. Same physical group accounting.
let migrationCases=0,maintenanceCases=0,expansionCases=0;
for(const cause of ['mountain','lake','flood','arrival']){
 const s=m.newWorld(11001,'settlement','off'),a=s.cells[0],b=s.cells[1],edge=s.edges.find(z=>z.a===0&&z.b===1);a.biomeId=b.biomeId='plain';a.lake=b.lake=false;a.flood=b.flood=0;edge.active=false;
 if(cause==='mountain')a.biomeId='mountain';if(cause==='lake'){b.lake=true;b.lakeVolume=b.lakeCapacity=10;}if(cause==='flood')a.flood=b.flood=1;
 a.pop=200;a.pop-=100;s.migration.groups=[{id:'migration.fixture',from:0,to:1,people:100,departure:1,arrival:5,visualId:'migration.group'}];s.turn=5;
 const pop=m.populationTotal(s),dest=b.pop,events=[],risk=e.migrationExposure(s,a,b).risk;e.migrationStep(s,s.cells.map(c=>c.pop),events);
 const x=events.find(z=>z.groupId==='migration.fixture'),card=cards['migration.'+cause];assert(x&&card);assert.equal(x.visualId,card.visualId);assert.equal(x.subeventId,card.subeventId);assert.equal(x.dead+x.arrived,100);assert.equal(b.pop-dest,x.arrived);assert.equal(m.populationTotal(s)+x.dead,pop);near(x.risk,risk);assert.equal(s.migration.groups.length,0);if(cause==='arrival')assert.equal(x.dead,0);else assert(x.dead>0);migrationCases++;
}
{
 const s=m.newWorld(42,'settlement','off'),c=s.cells[0];c.pop=1;c.remains=0;c.poll=0;assert.equal(e.sanitaryRisk(c),0);c.remains=1000;assert(e.remainsHigh(c));assert.equal(e.sanitaryRisk(c),0);assert.equal(m.regionProjection(c).fatalityVisualId,cards['migration.remains'].visualId);c.poll=10000;assert(e.sanitaryRisk(c)>0);assert.equal(m.regionProjection(c).fatalityVisualId,cards['migration.sanitation'].visualId);c.pop=0;assert.equal(e.sanitaryRisk(c),0);migrationCases+=3;
}
{
 const s=m.newWorld(42,'settlement','off','standard','normal',true),c=s.cells.find(c=>c.pop>0);s.funds=1000;c.condition=.3;
 const verify=(x,card)=>{eq([x.subeventId,x.conditionIds,x.consequenceId,x.entityType,x.visualId,x.unit],[card.subeventId,card.conditionIds,card.consequenceId,card.entityType,card.visualId,card.causalContract.unit]);near(x.magnitude,x.after-x.before);assert.equal(x.regionId,c.id);assert.equal(x.originId,c.id);assert(Number.isInteger(x.cycle));};
 m.action(s,'repair',c.id);verify(s.orders.at(-1).effect,cards['maintenance.regionalRepair']);maintenanceCases++;
 m.action(s,'farm',c.id);for(let i=0;i<4;i++)m.cycle(s);const farm=c.structures.find(x=>x.typeId==='farm'&&x.status==='operational');assert(farm);farm.condition=.3;s.funds=1000;m.action(s,'repairStructure',farm.id);const x=s.orders.at(-1).effect;verify(x,cards['maintenance.structureRepair']);assert.equal(x.targetId,farm.id);maintenanceCases++;
 m.cycle(s);assert(c.maintenance.lastDamage);verify(c.maintenance.lastDamage,cards['maintenance.regionalWear']);assert(c.maintenance.lastDamage.magnitude<0);maintenanceCases++;
}
// Witness each expansion reservation under its actual selection algorithm.
// A controlled fixture provides demand only for the intended type; no free build.
for(const type of ['farm','industry','housing']){
 let found=false;
 for(let seed=1;seed<=512&&!found;seed++){
  const s=m.newWorld(seed,'expansion','balanced'),c=s.cells[s.capital];for(const z of s.cells)if(z!==c)z.pop=0;c.pop=250;c.initialPop=100;c.water=100;c.food=type==='farm'?0:1000;c.goods=type==='industry'?0:1000;c.support=1;c.condition=1;c.ore=100;c.oreDeposit=1000;c.reserveHousing=type==='housing'?c.pop:1000;s.funds=1000;s.expansion.budget=80;s.turn=1;
  const candidate=e.expansionCandidate(s,c,type);assert(candidate.p>0,type+' eligible');const funds=s.funds,budget=s.expansion.budget,old=c[type];m.expansionStep(s);const order=s.orders.find(o=>o.origin==='auto');if(!order)continue;
  assert.equal(order.type,type);const card=cards['expansion.'+type];assert.equal(order.eventId,card.eventId??r.expansions[type].eventId);assert.equal(order.visualId,card.visualId);assert(Object.values(order.conditions).every(Boolean));assert.equal(c[type],old,'no instant production capacity');near(s.funds,funds-order.cost);near(s.expansion.budget,budget-order.cost);const q=s.queue.find(q=>q.entityId===order.entityId);assert(q&&q.left>0);assert(c.structures.some(z=>z.id===order.entityId&&z.status==='building'));found=true;expansionCases++;
 }
 assert(found,type+' reservation witnessed');
}
// Actual direct effect consumers and their lookup chains. No additional event draw.
let activeEventCases=0,activeEffectCases=0;
for(const id of m.ACTIVE_EVENTS){
 const s=m.newWorld(42,'probabilistic'),c=s.cells[0],edge=s.edges.find(z=>z.a===c.id||z.b===c.id);edge.active=true;c.condition=1;c.deforestation=0;s.turn=1;
 const card=cards['event.'+id],chains=card.causalContract.effects,x=force(s,c,id);assert(x,id+' directed effect');assert.equal(x.visualId,card.visualId);
 const active=chains.filter(d=>d.activation!=='entityModeReplacement');assert.equal(x.changes.length,active.length);
 for(let i=0;i<active.length;i++){
  const d=active[i],change=x.changes[i];verifySource(d.source,d.functionId,'function '+d.functionId+'(');
  assert.equal(d.eventId,id);eq(d.conditionIds,card.conditionIds);assert.equal(d.consequenceId,d.id);assert(r.consequences[d.id]&&r.entities[d.entityType]);assert.equal(d.visualId,card.visualId);assert.equal(d.duration,x.end-x.start+1);assert.equal(change.field,d.field);
  const amount=d.parameterId?m.EVENT_RULES[d.parameterId]:null;
  if(d.functionId==='eventWaterInput')near(m.eventWaterInput(s,c,s.turn),d.operation==='add'?c.rain+amount:c.rain*amount);
  else if(d.functionId==='eventRouteFactor')near(m.eventRouteFactor(s,edge),amount);
  else if(d.functionId==='eventCropFactor')near(m.eventCropFactor(s,c),amount);
  else if(d.operation==='closeRoad')assert(s.edges.some(z=>z.id===change.target&&!z.active));
  else if(d.operation==='subtract')near(change.after,Math.max(0,change.before-amount));
  else if(d.operation==='boundedAdd')near(change.after,Math.min(1,change.before+amount));
  activeEffectCases++;
 }
 activeEventCases++;
}
assert.equal(activeEventCases,9);assert.equal(activeEffectCases,11);
const alternate=cards['event.breakdown'].causalContract.effects.find(x=>x.activation==='entityModeReplacement');assert.equal(alternate.entityType,'structure');assert.equal(alternate.consequenceId,'entityBreakdownDamage');assert.equal(breakdownCases,3);
// Acceptance independent of the implementation that generated the inventory.
function acceptInventory(inv){
 assert.equal(inv.cards.length,coreCount+27);
 assert.equal(new Set(inv.cards.map(c=>c.cardId)).size,coreCount+27);
 assert.equal(new Set(inv.cards.map(c=>c.chain.visualId)).size,inv.visualIds);
 assert.equal(inv.issues.length,0);
 for(const row of inv.cards){
  const c=cards[row.cardId];if(!c){assert.equal(row.origin,'buildOnlyReference');assert.equal(row.inventoryStatus,'presentationOnly');assert.equal(row.causalContract,null);continue;}
  const q=row.causalContract;assert(q&&q.kind);eq(q,c.causalContract,'inventory contract exact '+row.cardId);assert.equal(row.chain.visualId,c.visualId);assert(row.visual.chain.includes(c.visualId));
  if(q.kind==='pending'){assert.equal(q.source,null);assert.equal(q.functionId,null);assert.equal(q.measure,null);}
  else if(q.functionId)assert(q.source&&q.anchor);
 }
}
acceptInventory(manifest);
let closureNegative=0;for(const mutate of [
 x=>x.cards.pop(),
 x=>x.cards[0].chain.visualId='invalidVisual',
 x=>{const row=x.cards.find(c=>c.causalContract?.kind==='pending');row.causalContract.measure='inventedEffect';},
 x=>{const row=x.cards.find(c=>c.causalContract?.kind==='event');row.causalContract.effects[0].unit='invalidUnit';}
]){const copy=JSON.parse(JSON.stringify(manifest));mutate(copy);assert.throws(()=>acceptInventory(copy));closureNegative++;}
assert(ownerChanges>0,'historical owner case actually exercised');
const result={cards:coreCount,buildOnly:manifest.buildOnlyCards,kindCounts,conditionUses,uniqueUsedConditions:bindings.size,sourceAnchors:anchors,contextualKinds:[...contexts].sort(),contextualRecords:checks,breakdownCases,nonMutation,negativeContexts,cycles,ownerChanges,pendingChecks,orientationCases,terminalCases,migrationCases,maintenanceCases,expansionCases,activeEventCases,activeEffectCases,closureNegative,scope:'source/evaluator bindings; directed contexts and existing subsystem tests; not individual output loss, art readiness or validated victory'};
fs.writeFileSync(path.join(dist,'ce03_causal_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce03CausalEvidence:result}));
