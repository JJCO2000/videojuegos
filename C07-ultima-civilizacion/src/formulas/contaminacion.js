function pollutionFraction(c,lake=c.lake){return lake?Math.min(POLLUTION_RULES.transportShare,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*POLLUTION_RULES.transportShare):POLLUTION_RULES.transportShare;}
const POLLUTION_RULES=Object.freeze({wasteLeak:.18,wasteRetention:.60,decayShare:.10,transportShare:.50,wasteFromEmissionShare:.35});

function pollutionBalance(prev,cells,emitted,removed,decayed,exported){return {before:prev.reduce((a,c)=>a+c.poll,0),after:cells.reduce((a,c)=>a+c.poll,0),emitted,removed,decayed,exported};}
