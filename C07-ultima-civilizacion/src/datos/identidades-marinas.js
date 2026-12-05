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
  name:'Combate de desembarco',eventId:'navalBattle',subeventId:'landingResolved',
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
