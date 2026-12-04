// LXIX: presentation index derived from authoritative definitions; never drives simulation.

const PRESENTATION_IDENTITIES=Object.freeze({
 'event.nomadicDeparture':{name:'Traslado voluntario',systemId:'migration',eventId:'migration',subeventId:'voluntaryDeparture',scope:'region',entityType:'migrationGroup',conditionIds:['voluntaryRelocationValid'],consequenceId:'populationInTransit',fallbackVisualId:'migration.group'},
 'event.nomadicArrival':{name:'Llegada voluntaria',systemId:'migration',eventId:'migration',subeventId:'voluntaryArrival',scope:'region',entityType:'region',conditionIds:['journeyComplete'],consequenceId:'populationArrived',fallbackVisualId:'migration.group'},
 'event.peaceOffer':{name:'Oferta de paz',systemId:'military',eventId:'peaceOffer',subeventId:'offerRegistered',scope:'pair',entityType:'civilization',conditionIds:['peaceOfferEligible'],consequenceId:'peaceOfferRegistered',resolver:'offerPeace'},
 'event.warEnded':{name:'Fin de hostilidades',systemId:'military',eventId:'warEnded',subeventId:'hostilitiesTerminated',scope:'pair',entityType:'civilization',conditionIds:['hostilitiesActive'],consequenceId:'hostilitiesEnded',resolver:'endWar'},
 'event.territoryTransfer':{name:'Cambio de propietario',systemId:'civilizations',eventId:'territoryTransfer',subeventId:'ownerChanged',scope:'region',entityType:'region',conditionIds:['territoryTransferValid'],consequenceId:'ownershipChanged',resolver:'transferTerritory'},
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
// Identity-only references. Do not extend the probability catalog or activate events.
function identityEventReferences(){
 const refs=Object.fromEntries(Object.values(PRESENTATION_IDENTITIES).filter(d=>d.resolver).map(d=>[d.eventId,{id:d.eventId,status:'experimental',systemId:d.systemId,source:SYSTEMS[d.systemId],functionId:d.resolver,kind:'explicitResolver',scope:d.scope,conditionIds:d.conditionIds,consequenceId:d.consequenceId}]));
 for(const d of EVENT_CONTEXTS.filter(x=>x.status==='pending'&&!Object.hasOwn(catalog,x.eventId)))refs[d.eventId]={id:d.eventId,status:'pending',systemId:'events',source:'datos/eventos.js',kind:'proposal',scope:'region',functionId:null};
 return refs;
}
function identityCards(r){
 const cards={};const add=(category,id,d,extra={})=>{const key=category+'.'+id;const visualId=d.visualId??key;cards[key]={id:key,sourceId:id,category,name:d.name??id,systemId:d.systemId??extra.systemId??null,status:d.status??extra.status??'runtime',scope:d.scope??extra.scope??null,layer:extra.layer??'entityEffect',visualId,fallbackVisualId:d.fallbackVisualId??extra.fallbackVisualId??'visual.placeholder',eventId:d.eventId??null,subeventId:d.subeventId??null,entityType:d.entityType??null,conditionIds:d.conditionIds??[],consequenceId:d.consequenceId??null,effectIds:d.effectIds??[],...extra};};
 for(const [id,d] of Object.entries(r.biomes))add('biome',id,d,{systemId:'geography',scope:'region',layer:'baseTerrain'});
 for(const [id,d] of Object.entries(r.settlements))add('settlement',id,d,{systemId:'geography',scope:'region'});
 for(const [id,d] of Object.entries(r.entities))add('entity',id,d,{scope:id==='road'?'route':id==='region'||id==='lake'||id==='market'||id==='subsistence'||id==='extraction'?'region':id==='civilization'?'civilization':'entity'});
 for(const [id,d] of Object.entries(r.entities))if(d.prototype)for(const tier of Object.keys(r.structureScale))add('structure',id+'.'+tier,{...d,visualId:d.visualId+'.'+tier,fallbackVisualId:d.visualId},{scope:'entity',entityType:id});
 for(const [id,d] of Object.entries(r.resources))add('resource',id,d);
 for(const [id,d] of Object.entries(r.technologies))add('technology',id,d,{systemId:'science'});
 for(const [id,d] of Object.entries(r.actions))add('action',id,d);
 for(const [id,d] of Object.entries(r.events)){const runtime=['warDeclaration','battle','successionCrisis','secession'].includes(id),expansion=Object.values(r.expansions).find(x=>x.eventId===id);add('event',id,d,{systemId:expansion?'expansion':runtime?(id==='warDeclaration'||id==='battle'?'military':'civilizations'):'events',eventId:id,layer:id==='drought'?'persistentState':'transientPhenomenon',...(runtime?{status:'experimental',probabilityStatus:d.status,activation:'opt-in/explicit resolver',conditionIds:[],conditionSource:'runtime resolver; original probability contract remains disabled'}:{}),...(expansion?{status:'experimental',probabilityStatus:d.status,activation:'expansionStep',entityType:expansion.entityType,consequenceId:expansion.consequenceId,subeventId:'automaticConstructionReserved'}:{})});}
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
