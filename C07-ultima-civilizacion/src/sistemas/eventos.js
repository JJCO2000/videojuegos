// R05/R08/R09/R10/R13. Only events with real downstream systems are enabled.
const ACTIVE_EVENTS=Object.freeze(Object.keys(catalog).filter(id=>Object.hasOwn(EVENT_RUNTIME,id)));
function initializeEvents(s){s.eventState={mode:'probabilistic',active:[],cooldowns:{},log:[],current:[]};for(const c of s.cells){c.dryCycles=0;c.wetCycles=0;c.deforestation=0;if(['plain','forest'].includes(c.biomeId)&&uniform(s.seed,0,'desertGeneration',c.id)<EVENT_RULES.desertGeneration){c.biomeId='desert';c.fertility=BIOMES.desert.fertility;c.minerals=BIOMES.desert.minerals;c.access=BIOMES.desert.access;}c.capacity=Math.min(c.reserveHousing,c.water*DEMOGRAPHY.residentsPerEssentialUnit,c.fertility/PRODUCTION_FACTORS.fertilityDivisor*DEMOGRAPHY.residentsPerEssentialUnit);c.value=value(c,s);}s.history=[snapshot(s)];return s}
function eventActive(s,id,target,t=s.turn+1){return s.eventState?.active.find(x=>x.id===id&&x.target===target&&x.start<=t&&t<=x.end)}
function eventContext(s,c,id,t){let active=e=>!!eventActive(s,e,c.id,t),candidates=c.structures?breakdownCandidates(c):[],canBreak=c.structures?candidates.length>0:null;return {localRain:c.rain,dryCycles:c.dryCycles,wetCycles:c.wetCycles,dischargeRatio:c.discharge/Math.max(1,c.flow),slope:neighbors(c.id,s.geography).reduce((max,j)=>Math.max(max,Math.abs(c.h-s.cells[j].h)),0),waterRatio:c.water/Math.max(1,need(c)),fertility:c.fertility,wearSeverity:Math.max(0,1-c.condition,...candidates.map(e=>1-(e.condition??1))),biome:c.biomeId,deforestation:c.deforestation,mountainFavorable:neighbors(c.id,s.geography).some(j=>s.cells[j].biomeId==='mountain'),drought:active('drought'),dryRecent:c.dryCycles>=EVENT_RULES.droughtDryCycles,wetRecent:c.wetCycles>0,mountain:c.biomeId==='mountain',river:c.flow>=WATER_FORMULAS.riverFlowThreshold||c.lake,highWater:c.discharge>=c.flow*EVENT_RULES.floodThreshold,coastal:c.biomeId==='coast',vegetation:c.biomeId==='forest'&&c.deforestation<1,farm:c.farm>0&&c.pop>0,waterEnough:c.water>=need(c),waterShort:c.water<need(c),worn:c.structures?canBreak:c.condition<EVENT_RULES.wornThreshold,operating:c.structures?canBreak:c.pop>0&&(c.industry+c.farm+c.filter+c.housing)>0,hydraulicProtection:false,resilience:!!civilizationAccount(s,c.ownerId).tech.resilience,cooldownActive:active(id)||(s.eventState.cooldowns[id+':'+c.id]??0)>=t};}
function eventStart(s,c,id,t,context,force=false){if(!ACTIVE_EVENTS.includes(id))return null;const base=clamp(islandEventFactor(s,id)*probability(id,{...context,cooldownActive:context.cooldownActive||!!eventActive(s,id,c.id,t)||(s.eventState.cooldowns[id+':'+c.id]??0)>=t}),0,1);const p=islandHazardProbability(s,id,t,base);if(p<=0||(!force&&uniform(s.seed,t,id,c.id)>=p))return null;
 const spec=EVENT_RUNTIME[id],duration=spec.durationKey?EVENT_RULES[spec.durationKey]:1;
 let e={id,target:c.id,start:t,end:t+duration-1,probability:p,visualId:catalog[id].visualId,changes:[]};
 for(const effectId of spec.effects){const effect=EVENT_EFFECTS[c.structures&&effectId==='regionalBreakdownDamage'?'entityBreakdownDamage':effectId];const change=applyEventEffect(s,c,id,effect,t);if(!change)return null;if(s.completeMode)Object.assign(change,{effectId:change.effectId??effectId,origin:c.id,target:change.target??c.id,targetType:effect.targetType,destinationIds:change.target!==undefined?[change.target]:effect.targetType==='road'?s.edges.filter(r=>r.a===c.id||r.b===c.id).map(r=>r.id):[c.id],unit:effect.unit,magnitude:change.factor??change.amount??(typeof change.before==='number'?change.after-change.before:change.after),turn:t,duration});e.changes.push(change);}
 s.eventState.active.push(e);s.eventState.current.push(e);s.eventState.log.push(e);s.eventState.cooldowns[id+':'+c.id]=e.end+catalog[id].cooldown;return e;}
// Closed set of operations; data describes targets, code executes mutations.
function applyEventEffect(s,c,id,effect,t){const {field,operation,parameter}=effect,amount=EVENT_RULES[parameter];
 if(operation==='damageStructure'){const candidates=breakdownCandidates(c);if(!candidates.length)return null;const e=candidates[Math.floor(uniform(s.seed,t,'breakdownTarget',c.id)*candidates.length)],before=e.condition??1;e.condition=Math.max(0,before-amount);const context=EVENT_CONTEXTS.find(x=>x.eventId===id&&x.entityType===e.typeId&&x.status==='experimental');return {field,target:e.id,entityType:e.typeId,before,after:e.condition,unit:effect.unit,effectId:'entityBreakdownDamage',...(context?{contextId:context.id,visualId:context.visualId}:{visualId:catalog[id].visualId})};}
 if(operation==='closeRoad'){const edge=s.edges.filter(x=>x.active&&(x.a===c.id||x.b===c.id)).sort((a,b)=>a.id.localeCompare(b.id))[0];if(!edge)return null;const reachable=s.completeMode?paths(s,c.id).d:null;edge.active=false;edge.damage=id;const lost=reachable?paths(s,c.id).d.flatMap((d,i)=>Number.isFinite(reachable[i])&&!Number.isFinite(d)?[i]:[]):[];return {field,target:edge.id,before:true,after:false,...(s.completeMode?{lostReachability:lost}:{})};}
 if(operation==='subtract'||operation==='boundedAdd'){const before=c[field];c[field]=operation==='subtract'?Math.max(0,before-amount):Math.min(1,before+amount);return {field,before,after:c[field]};}
 if(operation==='add')return {field,amount};
 if(operation==='factor')return {field,factor:amount};
 throw Error('Unknown effect operation '+operation);
}
function startEventCycle(s){const t=s.turn+1,es=s.eventState;es.active=es.active.filter(e=>e.end>=t);es.current=[];s.weatherFactor=1;s.floodWeather=false;s.alerts=[];
 for(const c of s.cells){for(const id of eventsInPhase('weather'))eventStart(s,c,id,t,eventContext(s,c,id,t));const rain=!!eventActive(s,'rain',c.id,t);c.dryCycles=rain?0:c.dryCycles+1;c.wetCycles=rain?EVENT_RULES.wetRecentCycles:Math.max(0,c.wetCycles-1);}}
function eventWaterInput(s,c,t){return c.rain*(eventActive(s,'drought',c.id,t)?eventParameter('drought','baseWaterInput'):1)+(eventActive(s,'rain',c.id,t)?eventParameter('rain','waterInput'):0);}
function afterWaterEvents(s){const t=s.turn;for(const c of s.cells){const severe=eventsInPhase('severe');if(!severe.some(id=>eventActive(s,id,c.id,t)))for(const id of severe){if(eventStart(s,c,id,t,eventContext(s,c,id,t)))break;}c.flood=eventActive(s,'flood',c.id,t)?Math.max(.25,floodIntensity(c.discharge,c.flow,EVENT_RULES.floodThreshold)):0;
 if(!eventsInPhase('harvest').some(id=>eventActive(s,id,c.id,t)))for(const id of eventsInPhase('harvest')){if(eventStart(s,c,id,t,eventContext(s,c,id,t)))break;}}}
function eventCropFactor(s,c){return (usesEventWater(s)&&eventActive(s,'drought',c.id,s.turn)?ISLAND_POLLUTION_RULES.droughtCropFactor:1)*(eventActive(s,'wildfire',c.id,s.turn)?eventParameter('wildfire','foodProduction'):1)*(eventActive(s,'goodHarvest',c.id,s.turn)?eventParameter('goodHarvest','foodProduction'):1)*(eventActive(s,'cropFailure',c.id,s.turn)?eventParameter('cropFailure','foodProduction'):1);}
function eventRouteFactor(s,e){return Math.min(...[e.a,e.b].map(i=>eventActive(s,'flood',i,s.turn)?eventParameter('flood','adjacentRouteCapacity'):eventActive(s,'storm',i,s.turn)?eventParameter('storm','adjacentRouteCapacity'):1));}
function publishEvents(s){const t=s.turn;if(s.completeMode)for(const e of s.eventState.currentContexts??[])s.events.unshift({kind:'event',id:e.regionId,...e,text:label(s.cells[e.regionId])+': '+e.subeventId+' · '+e.measure+' '+round(e.before)+' → '+round(e.after)});for(const e of s.eventState.current){const c=s.cells[e.target];s.events.unshift({kind:'event',id:e.target,eventId:e.id,visualId:e.visualId,text:`${label(c)}: ${EVENT_RUNTIME[e.id].name}${e.id==='landslide'?' · carretera '+e.changes[0].target+' cerrada':e.changes[0]?.effectId==='entityBreakdownDamage'?' · '+B[e.changes[0].entityType].name+' '+e.changes[0].target+' ('+Math.round(e.changes[0].before*100)+'% → '+Math.round(e.changes[0].after*100)+'%)':''}.`,duration:e.end-e.start+1,changes:e.changes});}s.alerts=s.eventState.active.filter(e=>e.id!=='rain').map(e=>({kind:'warning',id:e.target,text:label(s.cells[e.target])+': '+EVENT_RUNTIME[e.id].name,remaining:e.end-t+1}));}
function baseEventProjection(s,c){return s.eventState?s.eventState.active.filter(e=>e.target===c.id&&e.start<=s.turn&&e.end>=s.turn).map(e=>({id:e.id,visualId:e.visualId,name:EVENT_RUNTIME[e.id].name,remaining:e.end-s.turn+1,definitionId:e.id,effectIds:e.changes.some(x=>x.effectId==='entityBreakdownDamage')?['entityBreakdownDamage']:EVENT_RUNTIME[e.id].effects,...(e.changes[0]?.effectId==='entityBreakdownDamage'?{entityId:e.changes[0].target,visualId:e.changes[0].visualId}:{})})):[];}
function eventProjection(s,c){
 const markers=baseEventProjection(s,c);
 if(!s.completeMode||!s.eventState)return markers;
 // Preserve base phenomena and independently expose confirmed contextual effects.
 const active=s.eventState.active.filter(e=>e.target===c.id&&e.start<=s.turn&&e.end>=s.turn);
 const out=markers.map((marker,i)=>({...marker,visualId:active[i].visualId,start:active[i].start,end:active[i].end}));
 out.push(...civicEventMarkers(s,c.id));
 const seen=new Set();
 function add(record,remaining,start,end){
  const def=EVENT_CONTEXTS.find(x=>x.id===record.contextId&&x.status==='experimental');
  if(!def)return;
  const target=record.target??c.id,key=JSON.stringify([def.id,target,start]);
  if(seen.has(key))return;seen.add(key);
  out.push({id:'context.'+def.id,definitionId:def.eventId,contextId:def.id,visualId:def.visualId,name:def.subeventId,entityId:target,remaining,start,end,effectIds:def.effectIds,consequenceId:def.consequenceId});
 }
 for(const e of active)for(const change of e.changes)if(change.contextId)add(change,e.end-s.turn+1,e.start,e.end);
 for(const record of s.eventState.currentContexts??[])if(record.regionId===c.id&&record.turn===s.turn)add(record,1,s.turn,s.turn);
 return out;
}


// Confirmed records remain distinct even when their payloads match.
function civicEventMarkers(s,regionId){
 const markers=[];
 const records=[
  ['military',s.military?.log],
  ['territory',s.territoryLog],
  ['politics',s.politics?.log]
 ];
 for(const [source,log] of records){
  for(let index=(log?.length??0)-1;index>=0;index--){
   const event=log[index];
   if(event.turn!==s.turn)break;
   const {eventId}=event;
   let target,visualId,name;
   if(eventId==='battle'){
    if(!['victory','defeat'].includes(event.outcome))continue;
    target=event.to;visualId=catalog.battle.visualId;name='Batalla';
   }else if(eventId==='territoryTransfer'){
    target=event.id;visualId='event.territoryTransfer';
   }else if(eventId==='secession'){
    target=event.regionId;visualId=catalog.secession.visualId;name='Escisión';
   }else if(eventId==='successionCrisis'){
    target=s.civilizations[event.ownerId]?.capital;visualId=catalog.successionCrisis.visualId;name='Crisis de sucesión';
   }else if(['warDeclaration','peaceOffer','warEnded'].includes(eventId)){
    // Bilateral announcements appear at one government seat.
    target=s.civilizations[event.from]?.capital??s.civilizations[event.to]?.capital;
    visualId=eventId==='warDeclaration'?catalog.warDeclaration.visualId:'event.'+eventId;
    if(eventId==='warDeclaration')name='Declaración de guerra';
   }
   if(target!==regionId||!visualId)continue;
   markers.push({id:eventId,occurrenceId:source+':'+index,definitionId:eventId,visualId,name:name??PRESENTATION_IDENTITIES[visualId].name,remaining:1,start:s.turn,end:s.turn});
  }
 }
 return markers;
}

// Read actual parent effects, not another disaster simulator. Record capacity limits, not invented lost output.
function collectEventConsequences(s,cap){
 if(!s.completeMode)return [];
 const records=[],t=s.turn;
 const add=(id,c,target,measure,before,after,unit,extra={})=>{const d=EVENT_CONTEXTS.find(x=>x.id===id);if(!d||d.status!=='experimental')throw Error('Contexto no registrado '+id);records.push({contextId:d.id,eventId:d.eventId,subeventId:d.subeventId,conditionIds:d.conditionIds,entityType:d.entityType,consequenceId:d.consequenceId,effectIds:d.effectIds,visualId:d.visualId,ownerId:c.ownerId,regionId:c.id,target,turn:t,measure,before,after,unit,...extra});};
 for(const c of s.cells){
  const flood=eventActive(s,'flood',c.id,t),drought=eventActive(s,'drought',c.id,t);
  if(flood){
   if(c.lake&&c.discharge>0)add('flood.lakeOverflow',c,c.id,'lakeDischarge',0,c.discharge,'water/cycle',{regionalCondition:c.condition,damageAtStart:flood.changes.find(x=>x.field==='condition')??null});
   const roads=s.edges.filter(e=>e.active&&(e.a===c.id||e.b===c.id)&&tradeRouteCapacity(s,e)>0&&cap[e.id]<tradeRouteCapacity(s,e));
   let nominal=0,effective=0;for(const e of roads){const base=tradeRouteCapacity(s,e);nominal+=base;effective+=cap[e.id];add('flood.roadOverflow',c,e.id,'routeCapacity',base,cap[e.id],'units/cycle');}
   if(c.pop>0&&roads.length)add('flood.marketOverflow',c,c.id,'incidentRouteCapacity',nominal,effective,'units/cycle',{aggregateMarket:true});
   const noFlood=productiveEnvironment({...c,flood:0}),withFlood=productiveEnvironment(c);
   if(withFlood<noFlood)for(const e of (c.structures??[]).filter(e=>e.status==='operational'&&e.laborAssigned>0&&e.condition>0&&['farm','industry'].includes(e.typeId)))add(e.typeId==='farm'?'flood.farmOverflow':'flood.industrialOverflow',c,e.id,'productiveEnvironment',noFlood,withFlood,'ratio',{actualOutput:e.typeId==='farm'?c.production:c.goodsProduced??0,outputScope:'region'});
  }
  if(drought&&c.pop>0){
   const ratio=Math.min(1,c.water/Math.max(1,need(c)));
   for(const e of (c.structures??[]).filter(e=>e.status==='operational'&&e.laborAssigned>0&&e.condition>0)){
    if(e.typeId==='farm'&&ratio<1)add('drought.farmWaterShort',c,e.id,'waterCoverage',1,ratio,'ratio',{water:c.water,required:need(c)});
    if(e.typeId==='industry'&&c.materials?.waterRatio<1)add('drought.industryWaterShort',c,e.id,'priorWaterCoverage',1,c.materials.waterRatio,'ratio',{actualOutput:c.goodsProduced??0,outputScope:'region'});
   }
  }
  const slide=eventActive(s,'landslide',c.id,t);
  if(slide&&slide.start===t&&c.pop>0)for(const change of slide.changes)if(change.lostReachability?.length)add('landslide.marketIsolation',c,change.target,'reachableRegionsLost',change.lostReachability.length,0,'regions',{destinations:change.lostReachability});
 }
 s.eventState.currentContexts=records;(s.eventState.contextLog??=[]).push(...records);return records;
}
