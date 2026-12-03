// Read observed demand; apply same validator and atomic construction order. R06–R09.
function initializeExpansion(s){s.expansion={enabled:true,budget:EXPANSION_RULES.initialBudget,initialBudget:EXPANSION_RULES.initialBudget,log:[],settings:[]};return s;}
function setExpansion(s,enabled){if(!s.expansion||typeof enabled!=='boolean')throw Error('Automatización no disponible');if(s.expansion.enabled!==enabled){s.expansion.enabled=enabled;s.expansion.settings.push({turn:s.turn,enabled});}}
function setExpansionBudget(s,amount){if(!s.expansion||!EXPANSION_RULES.budgetOptions.includes(amount))throw Error('Presupuesto no disponible');s.expansion.budget=amount;s.expansion.settings.push({turn:s.turn,budget:amount});}
function expansionCandidate(s,c,eventId){
 const policy=EXPANSION_POLICIES[eventId];if(!policy)throw Error('Expansión desconocida');
 const type=policy.type,t=s.turn+1,quote=project(s,type,c.id),d=structurePrototype(type),diag=c.diagnostic;
 let space=true;try{checkStructure(s,type,c.id,'small')}catch{space=false;}
 const future={...c};for(const e of c.structures??[])if(e.status==='building')future[e.typeId]+=STRUCTURE_SCALE[e.sizeTier].units;future[type]++;
 const l=allocateLabor(future),housing=c.reserveHousing+c.housing*STRUCTURE_TYPES.housing.capacity.residents;
 const foodShort=diag?.foodShort??0,goodsShort=diag?.goodsShort??0;
 const farmDemand=foodShort>0||((diag?.production??Infinity)<need(c)&&c.food<need(c));
 const housingDemand=c.pop>housing*EXPANSION_RULES.housingPressure,goodsDemand=goodsShort>0;
 const waterEnough=c.water>=need(c),labor=d.laborRequired?l.assigned[type]===l.demands[type]:l.unemployed>0;
 const expectedOre=l.unemployed*c.minerals/100*MATERIAL_RULES.extractionPerWorker*(1-.35*c.stress)*(1-.45*(c.conflict?1:0))*condition(c)*(1-.65*c.flood);
 const industryInputs=waterEnough&&c.ore>=future.industry*MATERIAL_RULES.orePerCapacity&&(Math.min(c.oreDeposit,expectedOre)+(c.materials?.imports??0)>=future.industry*MATERIAL_RULES.orePerCapacity);
 const context={farmDemand,goodsDemand,housingDemand,space,funds:s.funds-quote.cost>=EXPANSION_RULES.reserveFunds&&s.expansion.budget>=quote.cost,labor,waterEnough,industryInputs,farmTech:!!B.farm,industryTech:!!B.industry,needsMet:c.support>=1,hunger:(diag?.foodShort??0)>0,cooldownActive:(s.expansion.log.findLast(e=>e.eventId===eventId&&e.regionId===c.id)?.cycle??-100)+catalog[eventId].cooldown>=t};
 const demandFactor=type==='farm'?clamp(Math.max(foodShort,need(c)-c.food)/Math.max(1,need(c)),0,1):type==='housing'?clamp(c.pop/Math.max(1,housing)-EXPANSION_RULES.housingPressure,0,1):clamp(goodsShort/Math.max(1,demand(c,'goods')),0,1);
 const viable=!!diag&&c.pop>0&&!c.conflict&&condition(c)>=EXPANSION_RULES.minimumCondition;
 const p=viable?probability(eventId,context)*demandFactor*condition(c):0;
 return {eventId,type,regionId:c.id,cycle:t,quote,context,demandFactor,viable,p,visualId:B[type].visualId};
}
function stepExpansion(s){
 if(!s.expansion?.enabled||s.expansion.budget<=0||s.turn>=MAX||!s.cells.some(c=>c.pop)||s.orders.some(o=>o.turn===s.turn+1&&o.source!=='automatic')||s.expansion.log.filter(e=>e.cycle===s.turn+1).length>=EXPANSION_RULES.maxOrdersPerCycle)return null;
 const candidates=s.cells.flatMap(c=>Object.keys(EXPANSION_POLICIES).map(id=>expansionCandidate(s,c,id))).filter(x=>x.p>0&&uniform(s.seed,x.cycle,x.eventId,x.regionId)<x.p).sort((a,b)=>EXPANSION_POLICIES[a.eventId].priority-EXPANSION_POLICIES[b.eventId].priority||b.demandFactor-a.demandFactor||a.regionId-b.regionId);
 const x=candidates[0];if(!x)return null;
 order(s,x.type,x.regionId,'small');const o=s.orders.at(-1);o.source='automatic';o.eventId=x.eventId;s.expansion.budget-=o.cost;
 const e={...x,entityId:o.entityId,cost:o.cost,fundsAfter:s.funds,budgetAfter:s.expansion.budget};s.expansion.log.push(e);return e;
}
function expansionMessage(e){return {kind:'build',id:e.regionId,entityId:e.entityId,source:'automatic',eventId:e.eventId,visualId:e.visualId,text:`Desarrollo automático: ${B[e.type].name} (${e.cost} fondos). ${e.type==='farm'?'Necesidad de alimento.':e.type==='housing'?'Presión residencial.':'Demanda de bienes e insumos disponibles.'}`};}
