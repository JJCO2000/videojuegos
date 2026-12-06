function pollutionFraction(c,lake=c.lake){return lake?Math.min(POLLUTION_RULES.transportShare,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*POLLUTION_RULES.transportShare):POLLUTION_RULES.transportShare;}
const POLLUTION_RULES=Object.freeze({wasteLeak:.18,wasteRetention:.60,decayShare:.10,transportShare:.50,wasteFromEmissionShare:.35});

function pollutionBalance(prev,cells,emitted,removed,decayed,exported){return {before:prev.reduce((a,c)=>a+c.poll,0),after:cells.reduce((a,c)=>a+c.poll,0),emitted,removed,decayed,exported};}

const ISLAND_POLLUTION_RULES=Object.freeze({
 visibleRatio:.20,
 elevatedRatio:.30,
 severeRatio:.40,
 regionalExposureCycles:2,
 droughtCropFactor:.75
});

function usesEventWater(s){return s.mapType==='island-1';}

function hasSurfaceWater(c){
 return c.lake||c.flow>=WATER_FORMULAS.riverFlowThreshold;
}

function pollutionTransportFraction(c,riverOnly=false){
 return riverOnly&&!hasSurfaceWater(c)?0:pollutionFraction(c);
}

function islandPollutionBand(ratio){
 const rules=ISLAND_POLLUTION_RULES;
 if(ratio>=rules.severeRatio)return 'severe';
 if(ratio>=rules.elevatedRatio)return 'elevated';
 if(ratio>=rules.visibleRatio)return 'visible';
 return null;
}
