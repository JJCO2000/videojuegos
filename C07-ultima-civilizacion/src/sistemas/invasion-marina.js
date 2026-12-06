// Island campaign settings. Set enabled to false to restore the land-front opening.
const NAVAL_RULES=Object.freeze({
 enabled:true,
 fog:true,
 allowBorderRoads:false,
 varyBySeed:true,
 firstDeparture:8,
 travelCycles:3,
 retryCycles:5,
 launchChance:.16,
 initialForces:12,
 initialWorkers:8,
 workerGrowth:2,
 workersPerSoldier:1,
 forceGrowth:2,
 forceLimit:48,
 launchMinimum:18,
 forceLossOnDefeat:.55,
 landingDisadvantage:.75,
 rainVariation:.20,
 hazardVariation:.15
});

function initializeIslandInvasion(s){
 const vary=NAVAL_RULES.varyBySeed;
 const climate=vary?uniform(s.seed,0,'islandClimate',s.capital)*2-1:0;
 const profile=domain=>vary?gaussianSeedProfile(s.seed,domain):SEED_PROFILE_RULES.center;
 const aggression=profile('offshoreAggression');
 const hazards=Object.fromEntries(['flood','drought'].map(id=>[id,{profile:profile('islandHazard.'+id),firstEligibleTurn:null}]));
 s.naval={
  rival:'civilization.1',forces:NAVAL_RULES.initialForces,workers:NAVAL_RULES.initialWorkers,aggression,hazards,
  rainFactor:1+climate*NAVAL_RULES.rainVariation,
  hazardFactor:1+climate*NAVAL_RULES.hazardVariation,
  nextDeparture:NAVAL_RULES.firstDeparture,voyage:null,lastBattle:null,landedPopulation:0
 };
}

function islandEventFactor(s,id){
 if(!s.naval)return 1;
 if(id==='rain')return s.naval.rainFactor;
 if(id==='wildfire')return 2-s.naval.hazardFactor;
 return 1;
}

function stepIslandInvasion(s){
 const sea=s.naval;
 if(!sea)return;
 if(sea.voyage){
  if(sea.voyage.arrival<=s.turn)resolveIslandLanding(s);
  return;
 }
 if(s.cells.some(c=>c.ownerId===sea.rival)||sea.aggression===0)return;
 sea.workers=Math.min(NAVAL_RULES.forceLimit*NAVAL_RULES.workersPerSoldier,sea.workers+NAVAL_RULES.workerGrowth);
 const limit=Math.min(NAVAL_RULES.forceLimit,sea.workers/NAVAL_RULES.workersPerSoldier);
 sea.forces=Math.min(limit,sea.forces+NAVAL_RULES.forceGrowth*(SEED_PROFILE_RULES.center+sea.aggression));
 if(s.turn<sea.nextDeparture||sea.forces<NAVAL_RULES.launchMinimum)return;
 if(uniform(s.seed,s.turn,'navalDeparture',0)>=applySeedProfile(NAVAL_RULES.launchChance,sea.aggression))return;
 const coast=s.cells.filter(c=>c.ownerId===s.controlledOwnerId&&c.down===-1);
 if(!coast.length)return;
 const target=coast[Math.floor(uniform(s.seed,s.turn,'navalTarget',0)*coast.length)];
 const troops=Math.floor(sea.forces);
 sea.forces-=troops;
 sea.voyage={target:target.id,departure:s.turn,arrival:s.turn+NAVAL_RULES.travelCycles,troops,
  visualId:NAVAL_VISUAL_IDS.departure,shipVisualId:NAVAL_VISUAL_IDS.ship};
 s.events.unshift({kind:'naval',eventId:'navalVoyage',visualId:NAVAL_VISUAL_IDS.departure,shipVisualId:NAVAL_VISUAL_IDS.ship,id:target.id,text:'Un barco rival se acerca a la región '+(target.id+1)+'.'});
}

function resolveIslandLanding(s){
 const sea=s.naval,ship=sea.voyage,c=s.cells[ship.target];
 sea.nextDeparture=s.turn+NAVAL_RULES.retryCycles;
 if(c.ownerId!==s.controlledOwnerId||c.down!==-1){sea.voyage=null;sea.forces+=ship.troops;return;}
 const coverage=c.soldiers?Math.min(1,supplyPotential(s,c.id).available/campaignFood(c.soldiers)):0;
 const defense=Math.max(1,militaryStrength(c,coverage)+c.pop*MILITARY_RULES.civilResistance);
 const attack=ship.troops*NAVAL_RULES.landingDisadvantage;
 const p=attack/(attack+defense);
 const won=uniform(s.seed,s.turn,'navalBattle',c.id)<p;
 const defenseLoss=militaryCasualties(s,c,battleLosses(c.soldiers,defense,attack));
 if(won){
  transferTerritory(s,c.id,sea.rival,'navalLanding');
  const deployed=ship.troops-battleLosses(ship.troops,attack,defense);
  c.pop+=deployed;
  c.lastDelta+=deployed;
  sea.landedPopulation+=deployed;
  c.soldiers=Math.min(deployed,recruitable(c));
  const key=warKey(sea.rival,s.controlledOwnerId);
  if(!s.military.wars.includes(key))s.military.wars.push(key);
 }else sea.forces+=Math.floor(ship.troops*(1-NAVAL_RULES.forceLossOnDefeat));
 sea.voyage=null;
 const visualId=won?NAVAL_VISUAL_IDS.occupation:NAVAL_VISUAL_IDS.repelled;
 sea.lastBattle={target:c.id,turn:s.turn,conquered:won,visualId,combatVisualId:NAVAL_VISUAL_IDS.combat,shipVisualId:NAVAL_VISUAL_IDS.ship};
 s.military.log.push({eventId:'battle',kind:'naval',visualId:NAVAL_VISUAL_IDS.combat,outcomeVisualId:visualId,shipVisualId:NAVAL_VISUAL_IDS.ship,turn:s.turn,to:c.id,ownerId:sea.rival,targetOwner:s.controlledOwnerId,conquered:won,defenseLoss,outcome:won?'victory':'defeat',probability:p});
 s.events.unshift({kind:'naval',eventId:won?'navalLandingLost':'navalLandingRepelled',visualId,combatVisualId:NAVAL_VISUAL_IDS.combat,shipVisualId:NAVAL_VISUAL_IDS.ship,id:c.id,text:won?'La región '+(c.id+1)+' cayó.':'Desembarco rechazado en la región '+(c.id+1)+'.'});
}

function islandInvasionView(s){
 const {voyage,lastBattle}=s.naval;
 return {fog:NAVAL_RULES.fog,voyage:voyage?{target:voyage.target,departure:voyage.departure,arrival:voyage.arrival,visualId:voyage.visualId,shipVisualId:voyage.shipVisualId}:null,lastBattle};
}

// All player-facing projections apply the same visibility rule.
function islandRegionHidden(s,id){
 return !!s.naval&&NAVAL_RULES.fog&&s.cells[id]?.ownerId!==s.controlledOwnerId;
}

function islandPlayerView(s,projection){
 if(!s.naval||!NAVAL_RULES.fog)return projection;
 const visible=id=>Number.isInteger(id)&&!islandRegionHidden(s,id);
 const foreign=new Set(s.cells.filter(c=>!visible(c.id)).map(c=>c.id));
 const publicEvent=e=>e.kind==='naval'||e.kind==='territory'&&(e.from===s.controlledOwnerId||e.to===s.controlledOwnerId)||
  [e.id,e.regionId,e.origin,e.target,e.from,e.to].filter(Number.isInteger).every(visible)&&
  (!e.ownerId||e.ownerId===s.controlledOwnerId);
 projection.cells=projection.cells.map(c=>foreign.has(c.id)?
  {id:c.id,x:c.x,y:c.y,h:c.h,down:c.down,type:'Territorio rival',ownerId:c.ownerId,hiddenByFog:true,fogVisualId:NAVAL_VISUAL_IDS.fog}:c);
 projection.edges=projection.edges.map(e=>visible(e.a)&&visible(e.b)?e:{id:e.id,a:e.a,b:e.b,active:false});
 projection.trades=projection.trades.filter(t=>visible(t.from)&&visible(t.to));
 projection.queue=projection.queue.filter(q=>q.ownerId===s.controlledOwnerId);
 projection.alerts=projection.alerts.filter(publicEvent);
 projection.events=projection.events.filter(publicEvent);
 projection.regionalHistory=projection.regionalHistory.map(entry=>({
  turn:entry.turn,events:entry.events.filter(publicEvent),alerts:entry.alerts.filter(publicEvent),
  regions:entry.regions.filter(r=>visible(r.id))
 }));
 projection.recentOrders=projection.recentOrders.filter(o=>o.ownerId===s.controlledOwnerId);
 projection.endings=projection.endings.filter(e=>e.id===s.controlledOwnerId);
 projection.politics.log=projection.politics.log.filter(e=>e.from===s.controlledOwnerId||e.to===s.controlledOwnerId);
 projection.civilizations=projection.civilizations.map(c=>c.human?c:{
  id:c.id,human:false,capital:null,regions:c.regions,governmentStatus:c.governmentStatus
 });
 projection.military={wars:projection.military.wars,peaceOffers:projection.military.peaceOffers,
  pending:projection.military.pending.filter(q=>q.ownerId===s.controlledOwnerId),log:[],supply:[]};
 if(projection.migration?.groups)projection.migration.groups=projection.migration.groups.filter(g=>visible(g.from)&&visible(g.to));
 return projection;
}
