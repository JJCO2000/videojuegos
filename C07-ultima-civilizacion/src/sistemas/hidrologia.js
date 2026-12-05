function stepWater(s,prev,ev){
 // Per-cycle water budget; single-cell reservoirs, not a full basin merge solver.
 const inflow=Array(prev.length).fill(0);let rainTotal=0,evap=0,sea=0,storedBefore=prev.reduce((a,c)=>a+c.lakeVolume,0);
 for(const c of [...s.cells].sort((a,b)=>b.hydroRank-a.hydroRank)){const rain=s.eventState?eventWaterInput(s,c,s.turn):c.rain*(s.weatherFactor??1)*(CLIMATE_LEGACY.rainMinimumFactor+CLIMATE_LEGACY.rainVariation*rng((s.seed^Math.imul(s.turn,2654435761)^Math.imul(c.id+1,1597334677))>>>0)());rainTotal+=rain;let q=rain+inflow[c.id];if(c.lake){const lake=lakeWaterBalance(c.lakeVolume,q,c.lakeCapacity);evap+=lake.evaporation;q=lake.discharge;c.lakeVolume=lake.volume;}c.discharge=q;c.flood=s.floodWeather?floodIntensity(q,c.flow,RULES.floodThreshold):0;if(c.flood>WATER_FORMULAS.floodNoticeThreshold)ev.push({kind:'flood',id:c.id,text:`${label(c)}: inundación; producción y obras existentes expuestas.`});if(c.down>=0)inflow[c.down]+=q;else sea+=q;}
 s.waterBalance=waterBalance(storedBefore,rainTotal,evap,sea,s.cells);

}
