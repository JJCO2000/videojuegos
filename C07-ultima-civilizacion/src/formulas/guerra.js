// LXV: game hypotheses, not empirical military data. No difficulty-specific modifiers.
const MILITARY_RULES=Object.freeze({recruitCost:.5,extraFoodPerSoldier:1/12,minSupply:.5,terrainDefense:.5,civilResistance:.05,baseLoss:.05,maxLoss:.25});
function recruitable(c){return Math.max(0,Math.floor(c.pop*LABOR.participation)-(c.soldiers??0));}
function campaignFood(soldiers){return soldiers*MILITARY_RULES.extraFoodPerSoldier;}
function militaryStrength(c,supply){return (c.soldiers??0)*clamp(supply,0,1)*condition(c)*(1-c.stress)*(1-c.flood)*clamp(c.water/Math.max(1,need(c)),0,1);}
function battleChance(a,b,supplyA,supplyB){const attack=militaryStrength(a,supplyA),defense=militaryStrength(b,supplyB)*(1+MILITARY_RULES.terrainDefense*(b.biomeId==='mountain'?1:0))+MILITARY_RULES.civilResistance*b.pop;return {attack,defense,p:attack>0&&supplyA>=MILITARY_RULES.minSupply?attack/(attack+Math.max(1,defense)):0};}
function battleLosses(n,own,other){return Math.min(n,Math.floor(n*(MILITARY_RULES.baseLoss+(MILITARY_RULES.maxLoss-MILITARY_RULES.baseLoss)*other/Math.max(1,own+other))));}

// Decision cadence and initiative hypothesis, not difficulty modifiers or fixed event odds.
const MILITARY_AI_RULES=Object.freeze({interval:6,campaignThreshold:.5,maxInitiative:.2,baselineOpportunity:.25});
function warInitiativeChance(readiness,scarcity,pressure){const R=MILITARY_AI_RULES;return R.maxInitiative*clamp(readiness,0,1)*(1-clamp(scarcity,0,1))*(R.baselineOpportunity+(1-R.baselineOpportunity)*clamp(pressure,0,1));}
