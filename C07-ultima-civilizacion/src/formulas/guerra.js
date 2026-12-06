// LXV: game hypotheses, not empirical military data. No difficulty-specific modifiers.
const MILITARY_RULES=Object.freeze({recruitCost:.5,extraFoodPerSoldier:1/12,minSupply:.5,terrainDefense:.5,civilResistance:.05,baseLoss:.05,maxLoss:.25});
function recruitable(c){return Math.max(0,Math.floor(c.pop*LABOR.participation)-(c.soldiers??0));}
function campaignFood(soldiers){return soldiers*MILITARY_RULES.extraFoodPerSoldier;}
function militaryStrength(c,supply){return (c.soldiers??0)*clamp(supply,0,1)*condition(c)*(1-c.stress)*(1-c.flood)*clamp(c.water/Math.max(1,need(c)),0,1);}

function battleLosses(n,own,other){return Math.min(n,Math.floor(n*(MILITARY_RULES.baseLoss+(MILITARY_RULES.maxLoss-MILITARY_RULES.baseLoss)*other/Math.max(1,own+other))));}

// Decision cadence and initiative hypothesis, not difficulty modifiers or fixed event odds.


