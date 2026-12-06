// Thresholds count the player's actual development during the island campaign.
const ISLAND_SPECIALIZATION_RULES=Object.freeze({
 firstOfferCycle:12,
 offerSize:3,
 tradeWindow:4,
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
 const recent=s.history.filter(row=>row.turn<s.turn&&row.turn>s.turn-ISLAND_SPECIALIZATION_RULES.tradeWindow);
 const tradeCycles=[...recent.map(row=>row.trades),s.trades];
 const deliveries=tradeCycles.reduce((total,trades)=>total+trades.filter(t=>
  s.cells[t.from]?.ownerId===id||s.cells[t.to]?.ownerId===id).length,0)/tradeCycles.length;
 const captures=(s.territoryLog??[]).filter(t=>t.reason==='conquest'&&t.to===id).length;
 const relocations=(s.migration.voluntaryArrivals??[]).filter(t=>t.ownerId===id&&t.arrived>0).length;
 const rules=ISLAND_SPECIALIZATION_RULES;
 return [
  {id:'industrial',units:count('industry'),goal:rules.industry,label:'capacidad industrial',branch:count('filter')?'industrial.clean':'industrial.manufacturing'},
  {id:'commercial',units:deliveries,goal:rules.trade,label:'intercambios por ciclo reciente',branch:roads>=deliveries?'commercial.network':'commercial.logistics'},
  {id:'agricultural',units:count('farm'),goal:rules.agriculture,label:'capacidad agrícola',branch:count('filter')?'agricultural.water':'agricultural.intensive'},
  {id:'war',units:captures,goal:rules.conquest,label:'regiones conquistadas',branch:captures>count('industry')?'war.recruitment':'war.supply'},
  {id:'nomadic',units:relocations,goal:rules.relocation,label:'traslados completados',branch:count('housing')?'nomadic.settlement':'nomadic.expedition'}
 ].map(row=>({...row,name:ORIENTATIONS[row.id].name,nameOfBranch:orientationBranch(row.branch).name,
  active:account.orientation?.orientationId===row.id}));
}

// Only pair effects that already compose in the production or trade formulas.
const ISLAND_SPECIALIZATION_SYNERGIES=Object.freeze({
 'industrial.clean':'circular',
 'commercial.logistics':'logistics',
 'agricultural.intensive':'irrigation'
});

function stepIslandSpecialization(s){
 if(s.mapType!=='island-1'||!s.completeMode||s.turn<ISLAND_SPECIALIZATION_RULES.firstOfferCycle||
    endingStatus(s).ended||governmentStatus(s,s.controlledOwnerId).status!=='active')return;
 const account=civilizationAccount(s);
 if(account.specializationOffer||account.orientation&&account.orientation.orientationId!=='mutation')return;
 const ranked=islandSpecializationProgress(s).map(row=>({
  ...row,tiebreak:uniform(s.seed,s.turn,'specializationOffer',row.id)
 })).sort((a,b)=>b.units/b.goal-a.units/a.goal||a.tiebreak-b.tiebreak);
 const [recommended,...alternatives]=ranked;
 alternatives.sort((a,b)=>a.tiebreak-b.tiebreak);
 const cards=[recommended,...alternatives].slice(0,ISLAND_SPECIALIZATION_RULES.offerSize)
  .map(({id,name,units,goal,label,branch})=>{
   const technology=ISLAND_SPECIALIZATION_SYNERGIES[branch];
   return {id,name,units,goal,label,branch,recommended:id===recommended.id&&units>0,identityId:'suborientation.'+branch,
    ...(technology?{technology,synergyIdentityId:'presentation.specialization.synergy.'+branch}:{})};
  });
 account.specializationOffer={turn:s.turn,cards,identityId:'presentation.specialization.offer'};
}

function validateIslandSpecialization(s,branch){
 const account=civilizationAccount(s);
 if(s.actorId!==s.controlledOwnerId||governmentStatus(s,s.actorId).status!=='active'||
    !account.specializationOffer?.cards.some(card=>card.branch===branch)||
    account.orientation&&account.orientation.orientationId!=='mutation'){
  throw Error('Elige una de las tres cartas disponibles');
 }
}
