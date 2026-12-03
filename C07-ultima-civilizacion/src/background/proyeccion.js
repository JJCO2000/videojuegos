// R01/R10/R13. Datos de representación, no mutaciones ni cálculos en renderer.
function regionProjection(c,turn=0){return {...(c.maintenance?{maintenanceMarkers:maintenanceProjection(c,turn)}:{}),...(c.remains!==undefined?{fatalityVisualId:remainsHigh(c)?(sanitaryRisk(c)?MIGRATION_LINKS.sanitation.visualId:MIGRATION_LINKS.remains.visualId):null,sanitaryRisk:sanitaryRisk(c)}:{}),type:regionName(c),biomeName:BIOMES[c.biomeId].name,isFlooded:c.flood>.15,waterVisible:c.flow>=6||c.lake,waterVisualId:qualityLoss(c)>.25?'water.polluted':'water.clean',terrainVisualId:BIOMES[c.biomeId].visualId,populationState:!c.pop?'empty':c.conflict?'conflict':c.lastDelta<0?'decline':c.lastDelta>0?'growth':'stable',populationTrend:!c.pop?'empty':c.lastDelta<0?'decline':c.lastDelta>0?'growth':'stable',...(c.structures?{entityInstances:structureProjection(c),footprintUsed:footprintUsed(c),footprintLimit:STRUCTURE_LIMITS.regionFootprint}:{}),structureMarkers:c.structures?entityMarkers(c):Object.entries(B).filter(([k,b])=>b.visualId&&c[k]>0).map(([k,b])=>({typeId:k,visualId:b.visualId,count:c[k],status:!c.pop?'abandoned':'present'}))};}

// LXX: read-only visual projection, no new physics or RNG. Global tint summarizes regional drought.
function worldScene(s){const dry=s.cells.filter(c=>eventActive(s,'drought',c.id,s.turn)).length;return {droughtRegions:dry,regionCount:s.cells.length,droughtShare:dry/s.cells.length};}
function consequenceScene(s,c,world=worldScene(s)){
 const layers=[],add=(key,intensity)=>{if(intensity>0)layers.push({cardId:'presentation.'+key,visualId:key,intensity:clamp(intensity,0,1)});};
 const active=id=>!!eventActive(s,id,c.id,s.turn),ratio=c.water/Math.max(1,need(c)),localDry=active('drought'),waterShort=clamp(1-ratio,0,1);
 if(world.droughtShare>0)add('scene.worldDry',.12+.28*world.droughtShare);
 if(localDry||waterShort>0)add('scene.localDry',Math.max(localDry?.65:0,waterShort));
 else if(c.biomeId!=='desert'&&c.wetCycles>0&&ratio>=1)add('scene.wetGreen',clamp(c.wetCycles/Math.max(1,EVENT_RULES.wetRecentCycles),0,1));
 add('scene.vegetationLost',c.deforestation??0);
 if(c.farm>0&&c.pop>0){if(active('cropFailure')||waterShort>0)add('scene.cropStress',Math.max(active('cropFailure')?.65:0,waterShort));if(active('goodHarvest'))add('scene.cropAbundant',1);}
 add('scene.infrastructureWear',1-c.condition);
 if(!c.pop)add('scene.abandoned',1);
 if(c.flood>.15)add('scene.localFlood',c.flood);
 if(active('rain'))add('scene.rain',1);
 if(active('wildfire'))add('scene.fire',1);
 if(active('storm'))add('scene.storm',1);
 if(c.conflict)add('scene.civilConflict',1);
 return layers;
}
