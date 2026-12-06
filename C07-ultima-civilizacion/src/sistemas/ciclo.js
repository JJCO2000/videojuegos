function baseTick(s){if(s.turn>=MAX||populationTotal(s)===0)throw Error('Partida terminada');let prev=s.cells.map(c=>({...c})),oldFunds=civilizationAccount(s).funds;const ev=[],tr=[],cap=Object.fromEntries(s.edges.map(e=>[e.id,tradeRouteCapacity(s,e)]));s.turn++;if(s.civilizations){for(const a of Object.values(s.civilizations))a.spent=0;}else s.spent=0;
 // Mass balance: old stock loses 10% by decay, 50% advects one edge, 40% retained. Ocean absorbs exports; treatment removes mass. Newly emitted stock moves next cycle.
 const transport=pollutionTransport(prev,usesEventWater(s));
 stepWater(s,prev,ev);
 if(s.eventState){afterWaterEvents(s);for(const e of s.edges)cap[e.id]*=eventRouteFactor(s,e);}
 const production=stepProduction(s,prev,ev,transport);
 if(usesEventWater(s))updateIslandPollution(s);
 if(s.completeMode)collectEventConsequences(s,cap);
 const income=stepTrade(s,cap,tr,production.income,production.incomeByOwner);
 if(s.completeMode)stepForeignTrade(s,cap,tr,production.incomeByOwner);
 if(s.materialMode)finishMaterials(s,prev,tr);
 if(s.military)militarySupply(s,cap);
 if(s.legacies)s.legacyEconomic=legacyEconomicObservation(s,tr,true);
 stepDemography(s,prev,ev,tr);
 if(s.completeMode){const extractions=[];for(const c of s.cells){if(!c.lake||!prev[c.id].pop)continue;const before=c.lakeVolume,amount=lakeSupplyContribution(c);c.lakeVolume-=amount;extractions.push({regionId:c.id,turn:s.turn,before,after:c.lakeVolume,amount,unit:'water/cycle'});}const h=s.waterBalance;s.waterBalance={...waterBalance(h.before,h.rain,h.evap,h.sea,s.cells),extraction:extractions.reduce((n,x)=>n+x.amount,0),extractions};}
 return finishTick(s,prev,ev,tr,income,oldFunds,transport,production);
}
