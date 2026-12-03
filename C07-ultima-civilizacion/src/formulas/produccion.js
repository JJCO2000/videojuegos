const PRODUCTION_FACTORS=Object.freeze({stress:.35,conflict:.45,flood:.65});
function productiveEnvironment(c,initial=1){const R=PRODUCTION_FACTORS;return initial*(1-R.stress*c.stress)*(1-R.conflict*(c.conflict?1:0))*condition(c)*(1-R.flood*c.flood);}
function legacyProductionWork(c){return c.pop>0?productiveEnvironment(c,Math.min(1,c.pop/Math.max(1,c.initialPop*.5))):0;}
