
function expansionDemand(c,type,housing,R){return type==='housing'?clamp((c.pop/Math.max(1,housing)-R.housingThreshold)/(1-R.housingThreshold),0,1):clamp(1-c[type==='farm'?'food':'goods']/Math.max(1,needForExpansion(c,type)*R.stockHorizon),0,1);}
