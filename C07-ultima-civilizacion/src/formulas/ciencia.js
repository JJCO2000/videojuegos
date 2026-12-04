const SCIENCE_RULES=Object.freeze({scienceRate:1,minimumProgress:.2,healthyResidentsPerPoint:350,offerCount:3});
function researchProgress(healthy){return Math.max(SCIENCE_RULES.minimumProgress,healthy/SCIENCE_RULES.healthyResidentsPerPoint)*RULES.scienceRate;}

// Observations from the actual world; no new state or simulated research population.
function scienceOpportunityContext(s){
 const cells=ownedCells(s).filter(c=>c.pop>0),pop=cells.reduce((n,c)=>n+c.pop,0);
 const mean=f=>pop?cells.reduce((n,c)=>n+c.pop*clamp(f(c),0,1),0)/pop:0;
 const shortage=(c,resource)=>{const d=c.diagnostic;return d?d[resource+'Short']/Math.max(1,d[resource+'Need']):0;};
 const farmNeed=mean(c=>shortage(c,'food')),waterNeed=mean(c=>shortage(c,'water')),wear=mean(c=>1-c.condition),pollution=mean(c=>qualityLoss(c));
 const disconnected=mean(c=>{const ns=neighbors(c.id).filter(j=>!s.civilizations||s.cells[j].ownerId===c.ownerId);return ns.length?1-s.edges.filter(e=>e.active&&(e.a===c.id&&ns.includes(e.b)||e.b===c.id&&ns.includes(e.a))).length/ns.length:0;});
 const industryPressure=mean(c=>c.industry>0?qualityLoss(c):0);
 return {irrigation:(farmNeed+waterNeed)/2,purification:(waterNeed+pollution)/2,logistics:(disconnected+farmNeed)/2,circular:industryPressure,storage:farmNeed,resilience:wear};
}
