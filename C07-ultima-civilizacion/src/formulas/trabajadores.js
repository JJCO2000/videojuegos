// XXXI candidate; R03/R04/R05. Game assumptions, not demographic estimates.
const LABOR=Object.freeze({participation:.60,subsistenceShare:.20,workers:Object.freeze({farm:12,filter:8,industry:20}),priority:Object.freeze(['filter','subsistence','farm','industry'])});
function allocateLabor(c){
 const available=Math.max(0,Math.floor(Math.max(0,c.pop)*LABOR.participation)-(c.soldiers??0)),demands={subsistence:Math.ceil(c.initialPop*LABOR.subsistenceShare)};
 for(const [k,n] of Object.entries(LABOR.workers))demands[k]=c[k]*n;
 let remaining=available,assigned={},coverage={};
 for(const k of LABOR.priority){assigned[k]=Math.min(remaining,demands[k]);remaining-=assigned[k];coverage[k]=demands[k]?assigned[k]/demands[k]:0;}
 return {population:c.pop,available,demands,assigned,coverage,unemployed:remaining,employed:available-remaining};
}

function assignedStructureLabor(required,remaining){return Math.min(required,remaining??0);}
function conditionedLaborCoverage(live,demand){return live.reduce((n,e)=>n+e.laborAssigned*(e.condition??1),0)/demand;}
