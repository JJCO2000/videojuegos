function stepWater(s,prev,ev){
 // Per-cycle water budget; single-cell reservoirs, not a full basin merge solver.
 const inflow=Array(COUNT).fill(0);let rainTotal=0,evap=0,sea=0,storedBefore=prev.reduce((a,c)=>a+c.lakeVolume,0);
 for(const c of [...s.cells].sort((a,b)=>b.hydroRank-a.hydroRank)){const rain=s.eventState?eventWaterInput(s,c,s.turn):c.rain*(s.weatherFactor??1)*(.72+.56*rng((s.seed^Math.imul(s.turn,2654435761)^Math.imul(c.id+1,1597334677))>>>0)());rainTotal+=rain;let q=rain+inflow[c.id];if(c.lake){let v=c.lakeVolume+q,e=Math.min(v,.22*Math.sqrt(c.lakeCapacity));evap+=e;v-=e;q=Math.max(0,v-c.lakeCapacity);c.lakeVolume=v-q;}c.discharge=q;c.flood=s.floodWeather?clamp((q/Math.max(1,c.flow)-RULES.floodThreshold)/2,0,1):0;if(c.flood>.15)ev.push({kind:'flood',id:c.id,text:`${label(c)}: inundación; producción y obras existentes expuestas.`});if(c.down>=0)inflow[c.down]+=q;else sea+=q;}
 s.waterBalance={before:storedBefore,rain:rainTotal,evap,sea,after:s.cells.reduce((a,c)=>a+c.lakeVolume,0)};

}
