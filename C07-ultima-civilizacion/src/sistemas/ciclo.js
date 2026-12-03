function baseTick(s){if(s.turn>=MAX||populationTotal(s)===0)throw Error('Partida terminada');let prev=s.cells.map(c=>({...c})),oldFunds=civilizationAccount(s).funds;const ev=[],tr=[],cap=Object.fromEntries(s.edges.map(e=>[e.id,s.civilizations&&s.cells[e.a].ownerId!==s.cells[e.b].ownerId?0:techValue(s,'logistics',8,s.cells[e.a].ownerId)]));s.turn++;if(s.civilizations){for(const a of Object.values(s.civilizations))a.spent=0;}else s.spent=0;
 // Mass balance: old stock loses 10% by decay, 50% advects one edge, 40% retained. Ocean absorbs exports; treatment removes mass. Newly emitted stock moves next cycle.
 const transport=pollutionTransport(prev);
 stepWater(s,prev,ev);
 if(s.eventState){afterWaterEvents(s);for(const e of s.edges)cap[e.id]*=eventRouteFactor(s,e);}
 const production=stepProduction(s,prev,ev,transport);
 const income=stepTrade(s,cap,tr,production.income,production.incomeByOwner);
 if(s.materialMode)finishMaterials(s,prev,tr);
 if(s.military)militarySupply(s,cap);
 if(s.legacies)s.legacyEconomic=legacyEconomicObservation(s,tr,true);
 stepDemography(s,prev,ev,tr);
 return finishTick(s,prev,ev,tr,income,oldFunds,transport,production);
}
