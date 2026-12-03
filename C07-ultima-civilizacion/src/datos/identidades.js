// LXIX: presentation index derived from authoritative definitions; never drives simulation.
const ORIENTATION_IDENTITIES=Object.freeze({industrial:{name:'Industrial'},commercial:{name:'Comercial'},agricultural:{name:'Agrícola'},war:{name:'Guerra'},nomadic:{name:'Nómada'},mutation:{name:'Mutación',rarity:'exceptional'}});
const PRESENTATION_IDENTITIES=Object.freeze({
 ...{
  "scene.worldDry": {
    "name": "Sequía visible en el conjunto del mundo",
    "systemId": "environment",
    "scope": "world",
    "layer": "persistentState",
    "sourceFields": [
      "eventState.active:drought"
    ],
    "eventId": "drought",
    "fallbackVisualId": "event.drought",
    "entityType": "region",
    "conditionIds": [
      "visual.worldDry.present"
    ],
    "consequenceId": "visual.worldDry.appearance"
  },
  "scene.localDry": {
    "name": "Terreno seco y carencia hídrica local",
    "systemId": "hydrology",
    "scope": "region",
    "layer": "persistentState",
    "sourceFields": [
      "eventState.active:drought",
      "water",
      "need"
    ],
    "eventId": "drought",
    "fallbackVisualId": "event.drought",
    "entityType": "region",
    "conditionIds": [
      "visual.localDry.present"
    ],
    "consequenceId": "visual.localDry.appearance"
  },
  "scene.wetGreen": {
    "name": "Vegetación húmeda",
    "systemId": "environment",
    "scope": "region",
    "layer": "persistentState",
    "sourceFields": [
      "wetCycles",
      "water",
      "need",
      "biomeId"
    ],
    "eventId": null,
    "fallbackVisualId": "event.harvest",
    "entityType": "region",
    "conditionIds": [
      "visual.wetGreen.present"
    ],
    "consequenceId": "visual.wetGreen.appearance"
  },
  "scene.vegetationLost": {
    "name": "Vegetación perdida",
    "systemId": "environment",
    "scope": "region",
    "layer": "persistentState",
    "sourceFields": [
      "deforestation"
    ],
    "eventId": "wildfire",
    "fallbackVisualId": "event.fire",
    "entityType": "region",
    "conditionIds": [
      "visual.vegetationLost.present"
    ],
    "consequenceId": "visual.vegetationLost.appearance"
  },
  "scene.cropStress": {
    "name": "Cultivos afectados",
    "systemId": "production",
    "scope": "region",
    "layer": "entityEffect",
    "sourceFields": [
      "farm",
      "pop",
      "water",
      "need",
      "eventState.active:cropFailure"
    ],
    "eventId": "cropFailure",
    "fallbackVisualId": "event.cropFailure",
    "entityType": "farm",
    "conditionIds": [
      "visual.cropStress.present"
    ],
    "consequenceId": "visual.cropStress.appearance"
  },
  "scene.cropAbundant": {
    "name": "Buena cosecha visible",
    "systemId": "production",
    "scope": "region",
    "layer": "entityEffect",
    "sourceFields": [
      "farm",
      "pop",
      "eventState.active:goodHarvest"
    ],
    "eventId": "goodHarvest",
    "fallbackVisualId": "event.harvest",
    "entityType": "farm",
    "conditionIds": [
      "visual.cropAbundant.present"
    ],
    "consequenceId": "visual.cropAbundant.appearance"
  },
  "scene.infrastructureWear": {
    "name": "Infraestructura deteriorada",
    "systemId": "infrastructure",
    "scope": "region",
    "layer": "entityEffect",
    "sourceFields": [
      "condition"
    ],
    "eventId": null,
    "fallbackVisualId": "state.infrastructure.damaged",
    "entityType": "region",
    "conditionIds": [
      "visual.infrastructureWear.present"
    ],
    "consequenceId": "visual.infrastructureWear.appearance"
  },
  "scene.abandoned": {
    "name": "Comunidad deshabitada",
    "systemId": "demography",
    "scope": "region",
    "layer": "entityEffect",
    "sourceFields": [
      "pop"
    ],
    "eventId": null,
    "fallbackVisualId": "state.empty",
    "entityType": "region",
    "conditionIds": [
      "visual.abandoned.present"
    ],
    "consequenceId": "visual.abandoned.appearance"
  },
  "scene.localFlood": {
    "name": "Inundación localizada",
    "systemId": "hydrology",
    "scope": "region",
    "layer": "entityEffect",
    "sourceFields": [
      "flood"
    ],
    "eventId": "flood",
    "fallbackVisualId": "state.flood",
    "entityType": "region",
    "conditionIds": [
      "visual.localFlood.present"
    ],
    "consequenceId": "visual.localFlood.appearance"
  },
  "scene.rain": {
    "name": "Lluvia sobre el paisaje",
    "systemId": "events",
    "scope": "region",
    "layer": "transientPhenomenon",
    "sourceFields": [
      "eventState.active:rain"
    ],
    "eventId": "rain",
    "fallbackVisualId": "event.rain",
    "entityType": "region",
    "conditionIds": [
      "visual.rain.present"
    ],
    "consequenceId": "visual.rain.appearance"
  },
  "scene.fire": {
    "name": "Incendio activo",
    "systemId": "events",
    "scope": "region",
    "layer": "transientPhenomenon",
    "sourceFields": [
      "eventState.active:wildfire"
    ],
    "eventId": "wildfire",
    "fallbackVisualId": "event.fire",
    "entityType": "region",
    "conditionIds": [
      "visual.fire.present"
    ],
    "consequenceId": "visual.fire.appearance"
  },
  "scene.storm": {
    "name": "Tormenta activa",
    "systemId": "events",
    "scope": "region",
    "layer": "transientPhenomenon",
    "sourceFields": [
      "eventState.active:storm"
    ],
    "eventId": "storm",
    "fallbackVisualId": "event.storm",
    "entityType": "region",
    "conditionIds": [
      "visual.storm.present"
    ],
    "consequenceId": "visual.storm.appearance"
  },
  "scene.civilConflict": {
    "name": "Conflicto civil visible",
    "systemId": "society",
    "scope": "region",
    "layer": "entityEffect",
    "sourceFields": [
      "conflict"
    ],
    "eventId": null,
    "fallbackVisualId": "state.conflict",
    "entityType": "region",
    "conditionIds": [
      "visual.civilConflict.present"
    ],
    "consequenceId": "visual.civilConflict.appearance"
  }
},
 'event.peaceOffer':{name:'Oferta de paz',systemId:'military',eventId:'peaceOffer',scope:'pair'},
 'event.warEnded':{name:'Fin de hostilidades',systemId:'military',eventId:'warEnded',scope:'pair',consequenceId:'hostilitiesEnded'},
 'event.territoryTransfer':{name:'Cambio de propietario',systemId:'civilizations',eventId:'territoryTransfer',scope:'region',consequenceId:'ownershipChanged'},
 'state.soldiers':{name:'Guarnición',systemId:'military',entityType:'region',scope:'region'},
 'route.foreignTrade':{name:'Intercambio exterior',systemId:'trade',scope:'route'},
 'state.borderClosed':{name:'Frontera cerrada',systemId:'trade',scope:'civilization'},
 'state.fragmented':{name:'Fragmentación',systemId:'civilizations',scope:'civilization'},
 'state.deteriorated':{name:'Deterioro',systemId:'endings',scope:'civilization'},
 'state.disconnected':{name:'Desconexión territorial',systemId:'endings',scope:'civilization'},
 'state.government.active':{name:'Gobierno activo',systemId:'civilizations',scope:'civilization'},
 'state.government.uninhabited':{name:'Gobierno sin habitantes',systemId:'civilizations',scope:'civilization'},
 'state.government.lostTerritory':{name:'Gobierno sin territorio',systemId:'civilizations',scope:'civilization'},
 'portrait.community':{name:'Voz de la comunidad',systemId:'dialogue',scope:'world'},
 'route.border':{name:'Frontera territorial',systemId:'civilizations',scope:'route'}
});
function identityCards(r){
 const cards={};const add=(category,id,d,extra={})=>{const key=category+'.'+id;const visualId=d.visualId??key;cards[key]={id:key,sourceId:id,category,name:d.name??id,systemId:d.systemId??extra.systemId??null,status:d.status??extra.status??'runtime',scope:d.scope??extra.scope??null,layer:extra.layer??'entityEffect',visualId,fallbackVisualId:d.fallbackVisualId??extra.fallbackVisualId??'visual.placeholder',eventId:d.eventId??null,subeventId:d.subeventId??null,entityType:d.entityType??null,conditionIds:d.conditionIds??[],consequenceId:d.consequenceId??null,effectIds:d.effectIds??[],...extra};};
 for(const [id,d] of Object.entries(r.biomes))add('biome',id,d,{systemId:'geography',scope:'region',layer:'baseTerrain'});
 for(const [id,d] of Object.entries(r.settlements))add('settlement',id,d,{systemId:'geography',scope:'region'});
 for(const [id,d] of Object.entries(r.entities))add('entity',id,d,{scope:'entity'});
 for(const [id,d] of Object.entries(r.entities))if(d.prototype)for(const tier of Object.keys(r.structureScale))add('structure',id+'.'+tier,{...d,visualId:d.visualId+'.'+tier,fallbackVisualId:d.visualId},{scope:'entity',entityType:id});
 for(const [id,d] of Object.entries(r.resources))add('resource',id,d);
 for(const [id,d] of Object.entries(r.technologies))add('technology',id,d,{systemId:'science'});
 for(const [id,d] of Object.entries(r.actions))add('action',id,d);
 for(const [id,d] of Object.entries(r.events)){const runtime=['warDeclaration','battle','successionCrisis','secession'].includes(id);add('event',id,d,{systemId:runtime?(id==='warDeclaration'||id==='battle'?'military':'civilizations'):'events',eventId:id,layer:id==='drought'?'persistentState':'transientPhenomenon',...(runtime?{status:'experimental',activation:'completeMode/explicit resolver',conditionIds:[],conditionSource:'runtime resolver; original probability contract remains disabled'}:{})});}
 for(const d of r.eventContexts)add('context',d.id,d,{systemId:'events',scope:'region',layer:'entityEffect'});
 for(const [id,d] of Object.entries(r.migrationLinks))add('migration',id,d,{systemId:'migration'});
 for(const [id,d] of Object.entries(r.maintenanceLinks))add('maintenance',id,d);
 for(const [id,d] of Object.entries(r.expansions))add('expansion',id,d,{systemId:'expansion'});
 for(const [id,d] of Object.entries(r.endingModel.definitions))add('ending',id,d,{systemId:'endings',scope:'civilization'});
 for(const [id,d] of Object.entries(r.endingModel.trials))add('legacy',id,d,{systemId:'endings',scope:'civilization'});
 for(const [id,d] of Object.entries(ORIENTATION_IDENTITIES))add('orientation',id,d,{systemId:'science',status:'pending',scope:'civilization',rarity:d.rarity??'principal',suborientationIds:[],implementation:'deferred'});
 for(const [id,d] of Object.entries(PRESENTATION_IDENTITIES))add('presentation',id,{...d,visualId:id},{status:'experimental',layer:d.layer??(id.startsWith('state.')?'persistentState':'entityEffect'),...(d.sourceFields?{sourceFields:d.sourceFields,projectionOnly:true}: {})});
 return cards;
}
