function pollutionFraction(c,lake=c.lake){return lake?Math.min(.5,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*.5):.5;}
const POLLUTION_RULES=Object.freeze({wasteLeak:.18,wasteRetention:.60});

function pollutionBalance(prev,cells,emitted,removed,decayed,exported){return {before:prev.reduce((a,c)=>a+c.poll,0),after:cells.reduce((a,c)=>a+c.poll,0),emitted,removed,decayed,exported};}
