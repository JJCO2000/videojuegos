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
 for(const id of c.conditionIds){const d=r.conditions[id];assert(d,c.id+' condition '+id);const matches=d.uses.filter(x=>x.cardId===c.id);assert.equal(matches.length,1);const use=matches[0];if(q.kind==='pending'){assert.equal(use.status,'pending');assert.equal(use.source,null);}else{assert(use.source&&use.functionId,c.id+' condition evaluator');}bindings.add(id);conditionUses++;}
 if(q.kind==='pending'){assert(!q.functionId&&!q.measure,'pending no executable claim');continue;}
 if(c.consequenceId)assert(r.consequences[c.consequenceId],c.id+' consequence');
 if(c.category==='context')assert(q.measure&&q.unit&&q.functionId,c.id+' context measure');
}
assert.equal(Object.values(kindCounts).reduce((a,b)=>a+b,0),179);
assert.equal(manifest.cards.length,195);assert.equal(manifest.issues.length,0);
const shared=r.conditions.waterEnough.uses.filter(x=>x.status!=='pending');
assert(shared.some(x=>x.functionId==='eventContext')&&shared.some(x=>x.functionId==='expansionEligibility'),'shared predicate separate evaluator');
const pending=r.eventContexts.filter(x=>x.status==='pending');assert.equal(pending.length,2);
const contexts=new Set();let checks=0,nonMutation=0,negativeContexts=0,cycles=0;
const verify=(rows,s)=>{for(const x of rows){const c=cards['context.'+x.contextId],q=c.causalContract;assert(c&&q.kind!=='pending');eq([x.eventId,x.subeventId,x.conditionIds,x.entityType,x.consequenceId,x.effectIds,x.visualId],[c.eventId,c.subeventId,c.conditionIds,c.entityType,c.consequenceId,c.effectIds,c.visualId],'complete contextual chain');assert.equal(x.measure,q.measure);assert.equal(x.unit,q.unit);assert.equal(x.turn,s.turn);assert.equal(x.ownerId,s.cells[x.regionId].ownerId);assert(Number.isFinite(x.before)&&Number.isFinite(x.after));assert(s.cells[x.regionId]);if(x.entityType==='road')assert(s.edges.some(y=>y.id===x.target));else if(['farm','industry'].includes(x.entityType))assert(s.cells[x.regionId].structures.some(y=>y.id===x.target));contexts.add(x.contextId);checks++;}};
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
const result={cards:179,buildOnly:16,kindCounts,conditionUses,uniqueUsedConditions:bindings.size,sourceAnchors:anchors,contextualKinds:[...contexts].sort(),contextualRecords:checks,breakdownCases,nonMutation,negativeContexts,cycles,pendingChecks,orientationCases,terminalCases,scope:'source/evaluator bindings; directed contexts and existing subsystem tests; not individual output loss, art readiness or validated victory'};
fs.writeFileSync(path.join(dist,'ce03_causal_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce03CausalEvidence:result}));
