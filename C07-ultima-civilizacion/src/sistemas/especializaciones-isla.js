// Thresholds count the player's actual development during the island campaign.
const ISLAND_SPECIALIZATION_RULES=Object.freeze({
 firstOfferCycle:12,
 masteryCycle:100,
 garrisonRegions:2,
 garrisonSoldiers:12,
 garrisonCycles:10,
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

const ISLAND_MASTERY_TECH=Object.freeze({
 'industrial.manufacturing':'resilience','industrial.clean':ISLAND_SPECIALIZATION_SYNERGIES['industrial.clean'],
 'commercial.network':'logistics','commercial.logistics':ISLAND_SPECIALIZATION_SYNERGIES['commercial.logistics'],
 'agricultural.water':'purification','agricultural.intensive':ISLAND_SPECIALIZATION_SYNERGIES['agricultural.intensive']
});

function stepIslandSpecialization(s){
 if(s.mapType!=='island-1'||!s.completeMode||s.turn<ISLAND_SPECIALIZATION_RULES.firstOfferCycle||
    endingStatus(s).ended||governmentStatus(s,s.controlledOwnerId).status!=='active')return;
 const account=civilizationAccount(s);
 if(account.orientation&&account.orientation.orientationId!=='mutation'){
  stepIslandMastery(s,account);
  return;
 }
 if(account.specializationOffer)return;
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

function stepIslandMastery(s,account){
 if(account.mastery||account.masteryOffer)return;
 const initial=orientationBranch(account.orientation.suborientationId);
 const rules=ISLAND_SPECIALIZATION_RULES;
 if(initial.parentOrientationId==='war'&&!account.defenseReady){
  const supplied=s.military.supply.filter(entry=>{
   const cell=s.cells[entry.regionId];
   return cell.ownerId===account.id&&cell.soldiers>=rules.garrisonSoldiers&&
    entry.ownerId===account.id&&entry.required-entry.consumed<=Number.EPSILON*Math.max(1,entry.required);
  });
  const prior=account.lastDefenseTurn===s.turn-1?account.defenseStreak:0;
  account.defenseStreak=supplied.length>=rules.garrisonRegions?prior+1:0;
  account.lastDefenseTurn=s.turn;
  if(account.defenseStreak>=rules.garrisonCycles)account.defenseReady=true;
 }
 if(s.turn<rules.masteryCycle)return;
 const progress=islandSpecializationProgress(s).find(row=>row.id===initial.parentOrientationId);
 const tech=ISLAND_MASTERY_TECH[initial.id];
 if(!(progress.units>=progress.goal||account.defenseReady)||tech&&!account.tech[tech])return;
 const sister=Object.values(ORIENTATIONS[initial.parentOrientationId].suborientations)
  .find(branch=>branch.id!==initial.id);
 account.masteryOffer={turn:s.turn,identityId:'presentation.specialization.masteryOffer',cards:[
  {id:'deepen',name:'Profundizar',branch:initial.id,previousFactor:initial.factor,
   factor:deepenedOrientationFactor(initial.factor),identityId:'presentation.specialization.deepen.'+initial.id},
  {id:'combine',name:'Combinar',branch:sister.id,factor:sister.factor,
   identityId:'presentation.specialization.combine.'+initial.id}
 ]};
}

function chooseMastery(s,id){
 const account=civilizationAccount(s);
 const card=account.masteryOffer?.cards.find(option=>option.id===id);
 if(s.mapType!=='island-1'||s.actorId!==s.controlledOwnerId||governmentStatus(s,s.actorId).status!=='active'||!card||account.mastery){
  throw Error('Elige una de las dos cartas avanzadas disponibles');
 }
 const {branch,factor,identityId}=card;
 const effectId=orientationBranch(branch).effectId;
 account.mastery={id,branch,factor,identityId,turn:s.turn};
 delete account.masteryOffer;
 s.orders.push({turn:s.turn+1,type:'chooseMastery',id,cost:0,identityId,branch,effectId,factor,consequenceId:'masteryActivated'});
 s.events.unshift({kind:'orientation',ownerId:account.id,identityId,visualId:identityId.slice('presentation.'.length),
  consequenceId:'masteryActivated',text:card.name+' · '+orientationBranch(branch).name});
}
