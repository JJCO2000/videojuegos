function baseTick(s){if(s.turn>=MAX||s.cells.every(c=>c.pop===0))throw Error('Partida terminada');let prev=s.cells.map(c=>({...c})),oldFunds=s.funds;const ev=[],tr=[],cap=Object.fromEntries(s.edges.map(e=>[e.id,techValue(s,'logistics',8)]));s.turn++;s.spent=0;
 // Mass balance: old stock loses 10% by decay, 50% advects one edge, 40% retained. Ocean absorbs exports; treatment removes mass. Newly emitted stock moves next cycle.
 const transport=pollutionTransport(prev);
 stepWater(s,prev,ev);
 if(s.eventState){afterWaterEvents(s);for(const e of s.edges)cap[e.id]*=eventRouteFactor(s,e);}
 const production=stepProduction(s,prev,ev,transport);
 const income=stepTrade(s,cap,tr,production.income);
 if(s.materialMode)finishMaterials(s,prev,tr);
 stepDemography(s,prev,ev,tr);
 return finishTick(s,prev,ev,tr,income,oldFunds,transport,production);
}
