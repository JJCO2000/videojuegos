const SCIENCE_RULES=Object.freeze({scienceRate:1});
function researchProgress(healthy){return Math.max(.2,healthy/350)*RULES.scienceRate;}

// Observations from the actual world; no new state or simulated research population.
function scienceOpportunityContext(s){
 const cells=s.cells.filter(c=>c.pop>0),pop=cells.reduce((n,c)=>n+c.pop,0);
 const mean=f=>pop?cells.reduce((n,c)=>n+c.pop*clamp(f(c),0,1),0)/pop:0;
 const shortage=(c,resource)=>{const d=c.diagnostic;return d?d[resource+'Short']/Math.max(1,d[resource+'Need']):0;};
 const farmNeed=mean(c=>shortage(c,'food')),waterNeed=mean(c=>shortage(c,'water')),wear=mean(c=>1-c.condition),pollution=mean(c=>qualityLoss(c));
 const disconnected=mean(c=>neighbors(c.id).length?1-s.edges.filter(e=>e.active&&(e.a===c.id||e.b===c.id)).length/neighbors(c.id).length:0);
 const industryPressure=mean(c=>c.industry>0?qualityLoss(c):0);
 return {irrigation:(farmNeed+waterNeed)/2,purification:(waterNeed+pollution)/2,logistics:(disconnected+farmNeed)/2,circular:industryPressure,storage:farmNeed,resilience:wear};
}

// XXII focus multiplier; opportunity, not guaranteed discovery.
const RESEARCH_FOCUS_FACTOR=2.5;
function focusedResearchWeight(s,k,weight){return weight*(s.migration&&s.researchFocus===TECH_BRANCH[k]?RESEARCH_FOCUS_FACTOR:1);}
