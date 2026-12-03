// LXIX: presentation index derived from authoritative definitions; never drives simulation.

const PRESENTATION_IDENTITIES=Object.freeze({
 'event.nomadicDeparture':{name:'Traslado voluntario',systemId:'migration',eventId:'migration',subeventId:'voluntaryDeparture',scope:'region',entityType:'migrationGroup',conditionIds:['voluntaryRelocationValid'],consequenceId:'populationInTransit',fallbackVisualId:'migration.group'},
 'event.nomadicArrival':{name:'Llegada voluntaria',systemId:'migration',eventId:'migration',subeventId:'voluntaryArrival',scope:'region',entityType:'region',conditionIds:['journeyComplete'],consequenceId:'populationArrived',fallbackVisualId:'migration.group'},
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
 for(const [id,d] of Object.entries(r.endingModel.definitions))add('ending',id,d,{systemId:'endings',scope:d.terminal?'world':'civilization',...(d.terminal&&d.conditionId?{conditionIds:[d.conditionId],consequenceId:'ending.'+id}:{})});
 for(const [id,d] of Object.entries(r.endingModel.trials))add('legacy',id,d,{systemId:'endings',scope:'civilization'});
 for(const [id,d] of Object.entries(r.orientations)){const subs=Object.values(d.suborientations);add('orientation',id,d,{systemId:'civilizations',status:'experimental',scope:'civilization',rarity:d.rarity,suborientationIds:subs.map(b=>b.id),conditionIds:[id==='mutation'?'mutationUnlocked':'orientationAvailable'],consequenceId:'orientationActivated',effectIds:subs.map(b=>b.effectId)});for(const b of subs)add('suborientation',b.id,b,{status:'experimental',scope:'civilization',parentOrientationId:id,conditionIds:[id==='mutation'?'mutationUnlocked':'orientationAvailable'],consequenceId:'orientationActivated',effectIds:[b.effectId],factor:b.factor,description:b.description,fallbackVisualId:'orientation.'+id});}
 for(const [id,d] of Object.entries(PRESENTATION_IDENTITIES))add('presentation',id,{...d,visualId:id},{status:'experimental',layer:id.startsWith('state.')?'persistentState':'entityEffect'});
 return cards;
}
