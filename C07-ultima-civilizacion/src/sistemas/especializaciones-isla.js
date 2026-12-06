// Thresholds count the player's actual development during the island campaign.
const ISLAND_SPECIALIZATION_RULES=Object.freeze({
 industry:3,
 agriculture:4,
 trade:5,
 conquest:2,
 relocation:2
});

function islandSpecializationProgress(s){
 if(s.mapType!=='island-1'||!s.completeMode)return [];
 const id=s.controlledOwnerId,account=civilizationAccount(s,id),cells=s.cells.filter(c=>c.ownerId===id);
 const count=type=>cells.reduce((n,c)=>n+(c[type]??0),0);
 const roads=s.edges.filter(e=>e.active&&s.cells[e.a].ownerId===id&&s.cells[e.b].ownerId===id).length;
 const deliveries=s.trades.filter(t=>s.cells[t.from].ownerId===id||s.cells[t.to].ownerId===id).length;
 const captures=(s.territoryLog??[]).filter(t=>t.reason==='conquest'&&t.to===id).length;
 const relocations=(s.migration.voluntaryArrivals??[]).filter(t=>t.ownerId===id&&t.arrived>0).length;
 const rules=ISLAND_SPECIALIZATION_RULES;
 return [
  {id:'industrial',units:count('industry'),goal:rules.industry,label:'capacidad industrial',branch:count('filter')?'industrial.clean':'industrial.manufacturing'},
  {id:'commercial',units:deliveries,goal:rules.trade,label:'intercambios del ciclo',branch:roads>=deliveries?'commercial.network':'commercial.logistics'},
  {id:'agricultural',units:count('farm'),goal:rules.agriculture,label:'capacidad agrícola',branch:count('filter')?'agricultural.water':'agricultural.intensive'},
  {id:'war',units:captures,goal:rules.conquest,label:'regiones conquistadas',branch:captures>count('industry')?'war.recruitment':'war.supply'},
  {id:'nomadic',units:relocations,goal:rules.relocation,label:'traslados completados',branch:count('housing')?'nomadic.settlement':'nomadic.expedition'}
 ].map(row=>({...row,name:ORIENTATIONS[row.id].name,nameOfBranch:orientationBranch(row.branch).name,
  active:account.orientation?.orientationId===row.id}));
}

function stepIslandSpecialization(s){
 if(s.mapType!=='island-1'||!s.completeMode||endingStatus(s).ended||
    governmentStatus(s,s.controlledOwnerId).status!=='active')return;
 const account=civilizationAccount(s,s.controlledOwnerId);
 if(account.orientation?.orientationId==='mutation')return;
 if(account.mutationUnlocked){
  chooseOrientation(civilizationScope(s),'mutation.adaptation');
  return;
 }
 if(account.orientation)return;
 const eligible=islandSpecializationProgress(s).filter(row=>row.units>=row.goal)
  .sort((a,b)=>b.units/b.goal-a.units/a.goal||a.id.localeCompare(b.id));
 if(eligible.length)chooseOrientation(civilizationScope(s),eligible[0].branch);
}
