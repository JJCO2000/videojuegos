// R01/R10/R13. Datos de representación, no mutaciones ni cálculos en renderer.
function vegetationProjection(c,wildfireActive){
 const lossRatio=c.deforestation;
 if(c.biomeId!=='forest'||!Number.isFinite(lossRatio)||lossRatio<=0)return {};
 return {vegetation:{lossRatio,remainingRatio:1-lossRatio,visualId:'state.vegetation.loss',
  ...(wildfireActive?{contextVisualId:'context.wildfire.vegetationLoss'}:{})}};
}
function recentRepairMarkers(s){
 const byRegion=new Map();
 for(let index=s.orders.length-1;index>=0;index--){
  const order=s.orders[index];
  if(order.turn<s.turn)break;
  if(order.type!=='repair'&&order.type!=='repairStructure')continue;
  const effect=order.effect;
  if(!effect||effect.cycle>s.turn||s.turn-effect.cycle>1)continue;
  if(!byRegion.has(effect.regionId))byRegion.set(effect.regionId,[]);
  const name=effect.linkId==='regionalRepair'?'Infraestructura reparada':'Instalación reparada';
  byRegion.get(effect.regionId).push({visualId:effect.visualId,name,label:'R',effect,occurrenceId:'orders:'+index});
 }
 return byRegion;
}
function regionProjection(c,turn=0,wildfireActive=false,confirmedRepairs=null){return {...vegetationProjection(c,wildfireActive),...(c.maintenance?{maintenanceMarkers:maintenanceProjection(c,turn,confirmedRepairs)}:{}),...(c.remains!==undefined?{fatalityVisualId:remainsHigh(c)?(sanitaryRisk(c)?MIGRATION_LINKS.sanitation.visualId:MIGRATION_LINKS.remains.visualId):null,sanitaryRisk:sanitaryRisk(c)}:{}),type:regionName(c),biomeName:BIOMES[c.biomeId].name,isFlooded:c.flood>WATER_FORMULAS.floodNoticeThreshold,waterVisible:c.flow>=WATER_FORMULAS.riverFlowThreshold||c.lake,waterVisualId:qualityLoss(c)>WATER_FORMULAS.pollutedMarkerThreshold?'water.polluted':'water.clean',terrainVisualId:BIOMES[c.biomeId].visualId,populationState:!c.pop?'empty':c.conflict?'conflict':c.lastDelta<0?'decline':c.lastDelta>0?'growth':'stable',populationTrend:!c.pop?'empty':c.lastDelta<0?'decline':c.lastDelta>0?'growth':'stable',...(c.structures?{entityInstances:structureProjection(c),footprintUsed:footprintUsed(c),footprintLimit:STRUCTURE_LIMITS.regionFootprint}:{}),structureMarkers:c.structures?entityMarkers(c):Object.entries(B).filter(([k,b])=>b.visualId&&c[k]>0).map(([k,b])=>({typeId:k,visualId:b.visualId,count:c[k],status:!c.pop?'abandoned':'present'}))};}
