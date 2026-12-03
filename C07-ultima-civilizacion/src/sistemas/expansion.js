// One proposal per territory/type; one committed automatic project in the whole world.
function initializeExpansion(s,policy='balanced'){s.expansion={policy:'balanced',cooldowns:{},lastDecision:null,budget:EXPANSION_RULES.initialBudget,initialBudget:EXPANSION_RULES.initialBudget,settings:[]};setExpansionPolicy(s,policy,false);s.history=[snapshot(s)];return s;}
function setExpansionPolicy(s,policy,record=true){if(!s.expansion||!Object.hasOwn(EXPANSION_POLICIES,policy))throw Error('Política de expansión no disponible');s.expansion.policy=policy;if(record)s.orders.push({turn:s.turn+1,type:'expansionPolicy',id:policy,cost:0});}
function setExpansionBudget(s,amount){if(!s.expansion||!EXPANSION_RULES.budgetOptions.includes(amount))throw Error('Presupuesto no disponible');s.expansion.budget=amount;s.expansion.settings.push({turn:s.turn,budget:amount});s.orders.push({turn:s.turn+1,type:'expansionBudget',id:amount,cost:0});}
function expansionCandidate(s,c,type){
 const d=EXPANSION_TYPES[type],eventId=d.eventId,policy=EXPANSION_POLICIES[s.expansion.policy],R=EXPANSION_RULES;
 let validation=null,space=true;const quote=project(s,type,c.id);try{checkStructure(s,type,c.id,"small");}catch(e){space=false;}try{validateOrder(s,type,c.id);}catch(e){validation=e.message;}
 const projected={...c};for(const q of c.structures??[])if(q.status==='building')projected[q.typeId]+=STRUCTURE_SCALE[q.sizeTier].units;
 projected[type]+=1;const labor=allocateLabor(projected),workOK=LABOR.priority.every(k=>labor.assigned[k]===labor.demands[k]);
 const waterEnough=c.water>=need(c),needsMet=c.support>=R.essentialSupport&&waterEnough&&c.food>=need(c)*R.stockHorizon;
 const housing=c.reserveHousing+c.housing*STRUCTURE_TYPES.housing.capacity.residents;
 const demand=type==='housing'?clamp((c.pop/Math.max(1,housing)-R.housingThreshold)/(1-R.housingThreshold),0,1):clamp(1-c[type==='farm'?'food':'goods']/Math.max(1,needForExpansion(c,type)*R.stockHorizon),0,1);
 const oreNeed=projected.industry*MATERIAL_RULES.orePerCapacity;
 const potentialExtraction=extractionPotential(c,labor.unemployed);
 const ctx={farmDemand:demand>0,goodsDemand:demand>0,housingDemand:demand>0,space,funds:!!quote&&s.funds-quote.cost>=R.reserveFunds&&s.expansion.budget>=quote.cost,labor:workOK&&c.pop>0,waterEnough,farmTech:!d.requiredTech||!!s.tech[d.requiredTech],industryTech:!d.requiredTech||!!s.tech[d.requiredTech],industryInputs:waterEnough&&c.ore+potentialExtraction+1e-9>=oreNeed,needsMet,hunger:!needsMet,doctrine:policy.focus,cooldownActive:(s.expansion.cooldowns[eventId+':'+c.id]??0)>s.turn};
 const missing=catalog[eventId].requires.filter(k=>ctx[k]!==true);if(validation)missing.push('constructionValidator');if(c.condition<R.minCondition||c.conflict)missing.push('stableInfrastructure');if(type!=='farm'&&!needsMet)missing.push('essentialNeeds');if(ctx.cooldownActive)missing.push('cooldown');
 const viability=clamp(c.condition,0,1),p=!missing.length&&s.expansion.policy!=='off'?probability(eventId,ctx)*demand*viability:0;
 return {type,eventId,regionId:c.id,quote,demand,viability,p,missing,validation,policy:s.expansion.policy,conditions:Object.fromEntries(catalog[eventId].requires.map(k=>[k,ctx[k]]))};
}
function needForExpansion(c,type){return demand(c,type==='farm'?'food':'goods');}
function expansionStep(s){
 const x=s.expansion;if(!x)return;
 const record=(reason,extra={})=>x.lastDecision={cycle:s.turn,policy:x.policy,reason,...extra};
 if(x.policy==='off'||s.turn>=MAX||!s.cells.some(c=>c.pop)){record('paused');return;}
 // Commands were executed before the tick; the same cycle is reserved for the player.
 if(s.orders.some(o=>o.turn===s.turn&&o.origin!=='auto')){record('manualPriority');return;}
 if(s.migration&&s.turn%MIGRATION_RULES.autoInterval!==0){record('settlementCadence');return;}
 if(x.budget<=0){record('budgetNotAuthorized');return;}
 if(s.queue.some(q=>q.origin==='auto')){record('automaticWorkInProgress');return;}
 const proposals=s.cells.filter(c=>c.pop).flatMap(c=>Object.keys(EXPANSION_TYPES).map(type=>expansionCandidate(s,c,type)));
 const eligible=proposals.filter(p=>p.p>0),selected=eligible.filter(p=>uniform(s.seed,s.turn,p.eventId,p.regionId)<p.p).sort((a,b)=>b.p-a.p||a.regionId-b.regionId||a.type.localeCompare(b.type))[0];
 if(!selected){record(eligible.length?'noDraw':'noEligibleProject',{eligible:eligible.length,blocked:proposals.length-eligible.length});return;}
 const {type,eventId,regionId,p,demand,viability,conditions}=selected;const visualId=catalog[eventId].visualId;
 // Same atomic validator/reservation; no direct increment, no free construction.
 order(s,type,regionId,'small',{eventId,visualId,policy:x.policy,probability:p,demand,viability,conditions,decisionCycle:s.turn});
 x.cooldowns[eventId+':'+regionId]=s.turn+catalog[eventId].cooldown+1;
 x.budget-=selected.quote.cost;const q=s.queue.at(-1);record('ordered',{eligible:eligible.length,eventId,regionId,type,entityId:q.entityId,cost:selected.quote.cost,budgetAfter:x.budget,probability:p,visualId});
 s.events.unshift({kind:'build',id:regionId,eventId,entityId:q.entityId,visualId,text:label(s.cells[regionId])+': iniciativa '+B[type].name+' ('+selected.quote.cost+' fondos; '+selected.quote.time+' ciclos).'});
}
