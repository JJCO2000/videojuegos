// One proposal per territory/type; one committed automatic project in the whole world.
function initializeExpansion(s,policy='balanced'){s.expansion={policy:'balanced',cooldowns:{},lastDecision:null,budget:EXPANSION_RULES.initialBudget,initialBudget:EXPANSION_RULES.initialBudget,settings:[]};setExpansionPolicy(s,policy,false);s.history=[snapshot(s)];return s;}
function setExpansionPolicy(s,policy,record=true){if(!s.expansion||!Object.hasOwn(EXPANSION_POLICIES,policy))throw Error('Política de expansión no disponible');s.expansion.policy=policy;if(record)s.orders.push({turn:s.turn+1,type:'expansionPolicy',id:policy,cost:0});}
function setExpansionBudget(s,amount){if(!s.expansion||!EXPANSION_RULES.budgetOptions.includes(amount))throw Error('Presupuesto no disponible');s.expansion.budget=amount;s.expansion.settings.push({turn:s.turn,budget:amount});s.orders.push({turn:s.turn+1,type:'expansionBudget',id:amount,cost:0});}
function expansionCandidate(s,c,type){
 const d=EXPANSION_TYPES[type],eventId=d.eventId;
 let validation=null,space=true;const priorCount=regionalSameTypeCount(c,type),quote=project(s,type,c.id,'small',true);try{checkStructure(s,type,c.id,"small");}catch(e){space=false;}try{validateOrder(s,type,c.id,'small',true);}catch(e){validation=e.message;}
 const {ctx,demand,missing}=expansionEligibility(s,c,type,quote,space,validation);
 const viability=clamp(c.condition,0,1),p=expansionProbability(eventId,ctx,demand,viability,missing.length,s.expansion.policy,priorCount);
 return {type,eventId,regionId:c.id,quote,priorCount,baseCost:project(s,type,c.id).cost,saturation:expansionSaturation(priorCount),demand,viability,p,missing,validation,policy:s.expansion.policy,conditions:Object.fromEntries(catalog[eventId].requires.map(k=>[k,ctx[k]]))};
}
function needForExpansion(c,type){return demand(c,type==='farm'?'food':'goods');}
function expansionStep(s){
 const x=s.expansion;if(!x)return;
 const community=s.mapType==='island-1'&&s.actorId===s.controlledOwnerId;
 const record=(reason,extra={})=>x.lastDecision={cycle:s.turn,policy:x.policy,reason,...extra};
 if(x.policy==='off'||s.turn>=MAX||!ownedCells(s).some(c=>c.pop)){record('paused');return;}
 // Commands were executed before the tick; the same cycle is reserved for the player.
 if(s.orders.some(o=>o.turn===s.turn&&o.origin!=='auto'&&(!s.civilizations||o.ownerId===s.actorId))){record('manualPriority');return;}
 if(s.migration&&s.turn%MIGRATION_RULES.autoInterval!==0){record('settlementCadence');return;}
 if(x.budget<=0&&!community){record('budgetNotAuthorized');return;}
 if(s.queue.some(q=>q.origin==='auto'&&(!s.civilizations||q.ownerId===s.actorId))){record('automaticWorkInProgress');return;}
 // Island communities supervise subsistence. The existing validator enforces cost and local capacity.
 if(community)x.budget=Math.max(x.budget,EXPANSION_RULES.islandCommunityBudget);
 const types=community?['farm']:Object.keys(EXPANSION_TYPES);
 const proposals=ownedCells(s).filter(c=>c.pop).flatMap(c=>types.map(type=>expansionCandidate(s,c,type)));
 const eligible=proposals.filter(p=>p.p>0),selected=eligible.filter(p=>community||uniform(s.seed,s.turn,p.eventId,p.regionId)<p.p).sort((a,b)=>b.p-a.p||a.regionId-b.regionId||a.type.localeCompare(b.type))[0];
 if(!selected){record(eligible.length?'noDraw':'noEligibleProject',{eligible:eligible.length,blocked:proposals.length-eligible.length});return;}
 const {type,eventId,regionId,p,demand,viability,conditions,priorCount,baseCost,saturation}=selected;const visualId=catalog[eventId].visualId;
 // Same atomic validator/reservation; no direct increment, no free construction.
 order(s,type,regionId,'small',{eventId,visualId,policy:x.policy,probability:p,demand,viability,conditions,priorCount,baseCost,saturation,decisionCycle:s.turn});
 x.cooldowns[eventId+':'+regionId]=s.turn+catalog[eventId].cooldown+1;
 const q=s.queue.at(-1);record('ordered',{eligible:eligible.length,eventId,regionId,type,entityId:q.entityId,cost:selected.quote.cost,budgetAfter:x.budget,probability:p,visualId});
 s.events.unshift({kind:'build',id:regionId,eventId,entityId:q.entityId,visualId,text:label(s.cells[regionId])+': iniciativa '+B[type].name+' ('+selected.quote.cost+' fondos; '+selected.quote.time+' ciclos).'});
}
