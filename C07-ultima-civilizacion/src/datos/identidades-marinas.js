// Stable references shared by the simulation, the map and the incident directory.
const NAVAL_VISUAL_IDS=Object.freeze({
 ship:'entity.navalShip',
 departure:'event.navalVoyage',
 combat:'event.navalBattle',
 occupation:'event.navalLandingLost',
 repelled:'event.navalLandingRepelled',
 fog:'state.enemyFog'
});

const NAVAL_IDENTITIES=Object.freeze({
 [NAVAL_VISUAL_IDS.ship]:{
  name:'Barco rival',entityType:'navalShip',scope:'entity',resolver:'stepIslandInvasion',
  conditionIds:['departureSelected'],relatedVisualIds:[NAVAL_VISUAL_IDS.departure,NAVAL_VISUAL_IDS.combat],
  description:'Embarcación en tránsito. Su arte puede cambiar sin modificar la travesía ni el combate.'
 },
 [NAVAL_VISUAL_IDS.departure]:{
  name:'Barco rival en camino',eventId:'navalVoyage',subeventId:'voyageStarted',
  entityType:'navalShip',scope:'region',resolver:'stepIslandInvasion',
  conditionIds:['departureSelected'],consequenceId:'coastThreatened',
  relatedVisualIds:[NAVAL_VISUAL_IDS.ship,NAVAL_VISUAL_IDS.combat]
 },
 [NAVAL_VISUAL_IDS.combat]:{
  name:'Combate de desembarco',eventId:'navalBattle',emittedEventId:'battle',subeventId:'landingResolved',
  parentEventId:'battle',entityType:'region',scope:'region',resolver:'resolveIslandLanding',
  conditionIds:['voyageArrived','coastDefended'],consequenceId:'landingOutcomeRecorded',
  relatedVisualIds:[NAVAL_VISUAL_IDS.ship,NAVAL_VISUAL_IDS.occupation,NAVAL_VISUAL_IDS.repelled]
 },
 [NAVAL_VISUAL_IDS.occupation]:{
  name:'Desembarco enemigo',eventId:'navalLandingLost',subeventId:'landingWon',
  parentEventId:'navalBattle',entityType:'region',scope:'region',resolver:'resolveIslandLanding',
  conditionIds:['landingWon'],consequenceId:'ownershipChanged',
  relatedVisualIds:[NAVAL_VISUAL_IDS.combat,'event.territoryTransfer',NAVAL_VISUAL_IDS.fog]
 },
 [NAVAL_VISUAL_IDS.repelled]:{
  name:'Desembarco rechazado',eventId:'navalLandingRepelled',subeventId:'landingRepelled',
  parentEventId:'navalBattle',entityType:'region',scope:'region',resolver:'resolveIslandLanding',
  conditionIds:['landingRepelled'],consequenceId:'coastHeld',relatedVisualIds:[NAVAL_VISUAL_IDS.combat]
 },
 [NAVAL_VISUAL_IDS.fog]:{
  name:'Territorio rival bajo neblina',entityType:'region',scope:'region',resolver:'islandRegionHidden',
  conditionIds:['foreignOwnership','fogEnabled'],consequenceId:'foreignDetailsHidden',
  relatedVisualIds:[NAVAL_VISUAL_IDS.occupation]
 }
});

function navalIdentityConditions(){
 const source='sistemas/invasion-marina.js';
 const conditions={
  departureSelected:['stepIslandInvasion','const target=coast','A valid coastal target is chosen after the departure gates and seeded draw.'],
  voyageArrived:['stepIslandInvasion','sea.voyage.arrival<=s.turn','The voyage has reached its scheduled arrival cycle.'],
  coastDefended:['resolveIslandLanding','const defense=Math.max','The defender belongs to the player and the combat uses garrison and population.'],
  landingWon:['resolveIslandLanding','if(won){','The seeded landing combat was won by the attacker.'],
  landingRepelled:['resolveIslandLanding','else sea.forces+=','The seeded landing combat was repelled.'],
  foreignOwnership:['islandRegionHidden','ownerId!==s.controlledOwnerId','A foreign owner holds the region.'],
  fogEnabled:['islandRegionHidden','NAVAL_RULES.fog','Fog is enabled for the current naval campaign.']
 };
 return Object.fromEntries(Object.entries(conditions).map(([id,[functionId,anchor,meaning]])=>
  [id,{id,systemId:'military',status:'experimental',source,functionId,anchor,meaning}]));
}

function navalIdentityConsequences(){
 const source='sistemas/invasion-marina.js';
 const links={
  coastThreatened:['stepIslandInvasion','naval.voyage','voyage'],
  landingOutcomeRecorded:['resolveIslandLanding','naval.lastBattle','combat outcome'],
  coastHeld:['resolveIslandLanding','naval.lastBattle.conquered','boolean'],
  foreignDetailsHidden:['islandPlayerView','view.cells.hiddenByFog','boolean']
 };
 return Object.fromEntries(Object.entries(links).map(([id,[functionId,field,unit]])=>
  [id,{id,systemId:'military',status:'experimental',source,functionId,field,unit}]));
}
