function pollutionFraction(c,lake=c.lake){return lake?Math.min(.5,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*.5):.5;}
const POLLUTION_RULES=Object.freeze({wasteLeak:.18,wasteRetention:.60});
