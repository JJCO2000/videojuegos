function pollutionTransport(prev,riverOnly=false){
 const incoming=Array(prev.length).fill(0);let exported=0,decayed=0,removed=0,emitted=0;for(const c of prev){const fraction=pollutionTransportFraction(c,riverOnly);const moving=fraction*c.poll;decayed+=POLLUTION_RULES.decayShare*c.poll;if(c.down>=0)incoming[c.down]+=moving;else exported+=moving}

return {incoming,exported,decayed,removed,emitted};
}

function updateIslandPollution(s){
 for(const cell of s.cells){
  const ratio=qualityLoss(cell),band=islandPollutionBand(ratio);
  const river=hasSurfaceWater(cell);
  cell.riverPollutionExposure=river&&band?(cell.riverPollutionExposure??0)+1:0;
  const regional=!!band&&(river
   ?cell.riverPollutionExposure>=ISLAND_POLLUTION_RULES.regionalExposureCycles
   :cell.poll>0);
  cell.pollutionState={
   ratio,
   riverVisualId:river&&band?'pollution.river.'+band:null,
   regionVisualId:regional?'pollution.region.'+band:null
  };
 }
}
