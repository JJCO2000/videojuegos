
function expansionDemand(c,type,housing,R){return type==='housing'?clamp((c.pop/Math.max(1,housing)-R.housingThreshold)/(1-R.housingThreshold),0,1):clamp(1-c[type==='farm'?'food':'goods']/Math.max(1,needForExpansion(c,type)*R.stockHorizon),0,1);}

function expansionEligibility(s,c,type,quote,space,validation){
 const d=EXPANSION_TYPES[type],eventId=d.eventId,policy=EXPANSION_POLICIES[s.expansion.policy],R=EXPANSION_RULES;
 const projected={...c};for(const q of c.structures??[])if(q.status==='building')projected[q.typeId]+=STRUCTURE_SCALE[q.sizeTier].units;
 projected[type]+=1;const labor=allocateLabor(projected),workOK=LABOR.priority.every(k=>labor.assigned[k]===labor.demands[k]);
 const waterEnough=usesEventWater(s)||c.water>=need(c),needsMet=c.support>=R.essentialSupport&&waterEnough&&c.food>=need(c)*R.stockHorizon;
 const housing=c.reserveHousing+c.housing*STRUCTURE_TYPES.housing.capacity.residents;
 const demand=expansionDemand(c,type,housing,R);
 const oreNeed=projected.industry*MATERIAL_RULES.orePerCapacity;
 const potentialExtraction=extractionPotential(c,labor.unemployed);
 const ctx={farmDemand:demand>0,goodsDemand:demand>0,housingDemand:demand>0,space,funds:!!quote&&s.funds-quote.cost>=R.reserveFunds&&s.expansion.budget>=quote.cost,labor:workOK&&c.pop>0,waterEnough,farmTech:!d.requiredTech||!!s.tech[d.requiredTech],industryTech:!d.requiredTech||!!s.tech[d.requiredTech],industryInputs:waterEnough&&c.ore+potentialExtraction+1e-9>=oreNeed,needsMet,hunger:!needsMet,doctrine:policy.focus,cooldownActive:(s.expansion.cooldowns[eventId+':'+c.id]??0)>s.turn};
 const missing=catalog[eventId].requires.filter(k=>ctx[k]!==true);if(validation)missing.push('constructionValidator');if(c.condition<R.minCondition||c.conflict)missing.push('stableInfrastructure');if(type!=='farm'&&!needsMet)missing.push('essentialNeeds');if(ctx.cooldownActive)missing.push('cooldown');
 return {ctx,demand,missing};
}

// Count live/reserved installations, not all regional infrastructure or capacity units.
function regionalSameTypeCount(c,type){return (c?.structures??[]).filter(e=>e.typeId===type&&['operational','building'].includes(e.status)).length;}
