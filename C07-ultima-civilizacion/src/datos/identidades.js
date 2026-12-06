// LXIX: presentation index derived from authoritative definitions; never drives simulation.

const PRESENTATION_IDENTITIES=Object.freeze({
 'specialization.masteryOffer':{name:'Oferta de rama avanzada',systemId:'civilizations',scope:'civilization'},
 ...Object.fromEntries(Object.values(ORIENTATIONS).filter(o=>o.id!=='mutation').flatMap(o=>
  Object.values(o.suborientations).flatMap(initial=>['deepen','combine'].map(mode=>{
   const target=mode==='deepen'?initial:Object.values(o.suborientations).find(branch=>branch.id!==initial.id);
   const id='specialization.'+mode+'.'+initial.id;
   return [id,{name:(mode==='deepen'?'Profundizar ':'Combinar con ')+target.name,
    systemId:'civilizations',scope:'civilization',fallbackVisualId:'suborientation.'+target.id,
    consequenceId:'masteryActivated'}];
  })))),
 'specialization.offer':{name:'Oferta de especialización',systemId:'civilizations',scope:'civilization'},
 ...Object.fromEntries(Object.entries(ISLAND_SPECIALIZATION_SYNERGIES).map(([id,technology])=>[
  'specialization.synergy.'+id,{name:orientationBranch(id).name+' y '+RULES.tech[technology].name,
   systemId:orientationBranch(id).systemId,scope:'civilization',fallbackVisualId:'orientation.'+orientationBranch(id).parentOrientationId}
 ])),
 'indicator.population':{name:'Población',systemId:'demography',scope:'world'},
 'indicator.food':{name:'Alimento',systemId:'production',scope:'civilization'},
 'pollution.river.visible':{name:'Contaminación en río · 20%',systemId:'pollution',scope:'region',fallbackVisualId:'water.polluted',conditionIds:['pollutionRiver20']},
 'pollution.river.elevated':{name:'Contaminación en río · 30%',systemId:'pollution',scope:'region',fallbackVisualId:'water.polluted',conditionIds:['pollutionRiver30']},
 'pollution.river.severe':{name:'Contaminación en río · 40%',systemId:'pollution',scope:'region',fallbackVisualId:'water.polluted',conditionIds:['pollutionRiver40']},
 'pollution.region.visible':{name:'Contaminación en región · 20%',systemId:'pollution',scope:'region',fallbackVisualId:'water.polluted',conditionIds:['pollutionRegion20']},
 'pollution.region.elevated':{name:'Contaminación en región · 30%',systemId:'pollution',scope:'region',fallbackVisualId:'water.polluted',conditionIds:['pollutionRegion30']},
 'pollution.region.severe':{name:'Contaminación en región · 40%',systemId:'pollution',scope:'region',fallbackVisualId:'water.polluted',conditionIds:['pollutionRegion40']},
 'event.nomadicDeparture':{name:'Traslado voluntario',systemId:'migration',eventId:'migration',subeventId:'voluntaryDeparture',scope:'region',entityType:'migrationGroup',conditionIds:['voluntaryRelocationValid'],consequenceId:'populationInTransit',fallbackVisualId:'migration.group'},
 'event.nomadicArrival':{name:'Llegada voluntaria',systemId:'migration',eventId:'migration',subeventId:'voluntaryArrival',scope:'region',entityType:'region',conditionIds:['journeyComplete'],consequenceId:'populationArrived',fallbackVisualId:'migration.group'},
 'event.peaceOffer':{name:'Oferta de paz',systemId:'military',eventId:'peaceOffer',subeventId:'offerRegistered',scope:'pair',entityType:'civilization',conditionIds:['peaceOfferEligible'],consequenceId:'peaceOfferRegistered',resolver:'offerPeace'},
 'event.warEnded':{name:'Fin de hostilidades',systemId:'military',eventId:'warEnded',subeventId:'hostilitiesTerminated',scope:'pair',entityType:'civilization',conditionIds:['hostilitiesActive'],consequenceId:'hostilitiesEnded',resolver:'endWar'},
 'event.territoryTransfer':{name:'Cambio de propietario',systemId:'civilizations',eventId:'territoryTransfer',subeventId:'ownerChanged',scope:'region',entityType:'region',conditionIds:['territoryTransferValid'],consequenceId:'ownershipChanged',resolver:'transferTerritory'},
 'state.vegetation.loss':{name:'Pérdida persistente de vegetación',systemId:'environment',scope:'region',entityType:'region',fallbackVisualId:'terrain.forest',effectIds:['vegetationLost']},
 'context.wildfire.vegetationLoss':{name:'Incendio activo con pérdida de vegetación',systemId:'environment',scope:'region',entityType:'region',fallbackVisualId:'event.fire',effectIds:['vegetationLost']},
 'water.lake.polluted':{name:'Lago contaminado',systemId:'pollution',scope:'region',entityType:'lake',fallbackVisualId:'water.polluted'},
 'state.warActive':{name:'Guerra activa',systemId:'military',entityType:'civilization',scope:'pair'},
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
function islandEconomyIdentities(){
 const cards={};
 for(const type of ISLAND_ECONOMY_RULES.foodPayable)for(const payment of ['funds','food']){
  const id='construction.'+type+'.'+payment;
  cards[id]={name:B[type].name+(payment==='food'?' con Alimento':' con Fondos'),systemId:'construction',scope:'region',visualId:id,fallbackVisualId:B[type].visualId};
 }
 const id='economy.emergencyRations';
 cards[id]={name:'Raciones de emergencia',systemId:'society',scope:'region',visualId:id,fallbackVisualId:'visual.placeholder'};
 return cards;
}

function islandPollutionIdentityConditions(){
 const conditions={};
 for(const [visual,d] of Object.entries(PRESENTATION_IDENTITIES)){
  if(!visual.startsWith('pollution.'))continue;
  const id=d.conditionIds[0];
  conditions[id]={id,systemId:'pollution',status:'experimental',source:'sistemas/contaminacion.js',
   functionId:'updateIslandPollution',anchor:visual.startsWith('pollution.river.')?"river&&band?'pollution.river.'":"regional?'pollution.region.'",
   meaning:'The corresponding pollution band is visible on the river or on the region according to its exposure.'};
 }
 return conditions;
}

function identityEventReferences(){
 const refs=Object.fromEntries(Object.values(PRESENTATION_IDENTITIES).filter(d=>d.resolver).map(d=>[d.eventId,{id:d.eventId,status:'experimental',systemId:d.systemId,source:SYSTEMS[d.systemId],functionId:d.resolver,kind:'explicitResolver',scope:d.scope,conditionIds:d.conditionIds,consequenceId:d.consequenceId}]));
 for(const d of Object.values(NAVAL_IDENTITIES).filter(d=>d.eventId))refs[d.eventId]={id:d.eventId,status:'experimental',systemId:'military',source:'sistemas/invasion-marina.js',functionId:d.resolver,kind:'explicitResolver',scope:d.scope,conditionIds:d.conditionIds,consequenceId:d.consequenceId,...(d.emittedEventId?{emittedEventId:d.emittedEventId}:{})};
 for(const d of EVENT_CONTEXTS.filter(x=>x.status==='pending'&&!Object.hasOwn(catalog,x.eventId)))refs[d.eventId]={id:d.eventId,status:'pending',systemId:'events',source:'datos/eventos.js',kind:'proposal',scope:'region',functionId:null};
 return refs;
}
// Explicit resolver identities are separate from the disabled historical probability rows.
function explicitEventIdentities(){return {"warDeclaration":["military","declareWar","warDeclarationEligible","warStateEstablished","civilization","warEstablished","military.wars","warPair","military available, distinct inhabited target, not at war, bordering own garrison"],"battle":["military","resolveCampaigns","queuedCampaign","campaignOutcomeRecorded","region","campaignResolved","military.log","campaign","queued campaign; cancellation and no supply are outcomes, not necessarily combat"],"successionCrisis":["civilizations","successionStep","successionDue","governmentGenerationAdvanced","civilization","generationAdvanced","politics.generation","generation","complete mode, positive cycle divisible by succession interval, inhabited government"],"secession":["civilizations","createSecession","secessionValid","independentGovernmentCreated","region","governmentCreated","civilizations","government","complete mode, inhabited noncapital region, at least two inhabited regions in origin"],"migration":["migration","migrationStep","migrationDecisionEligible","populationInTransit","migrationGroup","journeyStarted","migration.groups","residents","cadence, pressure, eligible destination capacity, at least one resident retained"],"scienceOffer":["science","drawResearch","researchDrawInvoked","scienceOffersGenerated","civilization","technologyOffersDrawn","offers","technologyIds","called at initialization, completion or new government; only eligible technologies, possibly empty"]};}
function identityCards(r){
 const cards={};const add=(category,id,d,extra={})=>{const key=category+'.'+id;const visualId=d.visualId??key;cards[key]={id:key,sourceId:id,category,name:d.name??id,systemId:d.systemId??extra.systemId??null,status:d.status??extra.status??'runtime',scope:d.scope??extra.scope??null,layer:extra.layer??'entityEffect',visualId,fallbackVisualId:d.fallbackVisualId??extra.fallbackVisualId??'visual.placeholder',eventId:d.eventId??null,subeventId:d.subeventId??null,entityType:d.entityType??null,conditionIds:d.conditionIds??[],consequenceId:d.consequenceId??null,effectIds:d.effectIds??[],...extra};};
 for(const [id,d] of Object.entries(r.biomes))add('biome',id,d,{systemId:'geography',scope:'region',layer:'baseTerrain'});
 for(const [id,d] of Object.entries(r.settlements))add('settlement',id,d,{systemId:'geography',scope:'region'});
 for(const [id,d] of Object.entries(r.entities))add('entity',id,d,{scope:id==='road'?'route':id==='region'||id==='lake'||id==='market'||id==='subsistence'||id==='extraction'?'region':id==='civilization'?'civilization':'entity'});
 for(const [id,d] of Object.entries(r.entities))if(d.prototype)for(const tier of Object.keys(r.structureScale))add('structure',id+'.'+tier,{...d,visualId:d.visualId+'.'+tier,fallbackVisualId:d.visualId},{scope:'entity',entityType:id});
 for(const [id,d] of Object.entries(r.resources))add('resource',id,d);
 for(const [id,d] of Object.entries(r.technologies))add('technology',id,d,{systemId:'science'});
 for(const [id,d] of Object.entries(r.actions))add('action',id,d);
 for(const [id,d] of Object.entries(r.events)){const runtime=explicitEventIdentities()[id],expansion=Object.values(r.expansions).find(x=>x.eventId===id);add('event',id,d,{systemId:expansion?'expansion':runtime?runtime[0]:'events',eventId:id,layer:id==='drought'?'persistentState':'transientPhenomenon',...(runtime?{status:id==='scienceOffer'?'runtime':'experimental',probabilityStatus:d.status,activation:runtime[1],conditionIds:[runtime[2]],consequenceId:runtime[3],entityType:runtime[4],subeventId:runtime[5],conditionSource:'actual resolver; original probability contract remains disabled'}:{}),...(expansion?{status:'experimental',probabilityStatus:d.status,activation:'expansionStep',entityType:expansion.entityType,consequenceId:expansion.consequenceId,subeventId:'automaticConstructionReserved'}:{})});}
 for(const d of r.eventContexts)add('context',d.id,d,{systemId:'events',scope:'region',layer:'entityEffect'});
 for(const [id,d] of Object.entries(r.migrationLinks))add('migration',id,d,{systemId:'migration'});
 for(const [id,d] of Object.entries(r.maintenanceLinks))add('maintenance',id,d);
 for(const [id,d] of Object.entries(r.expansions))add('expansion',id,d,{systemId:'expansion'});
 for(const [id,d] of Object.entries(r.endingModel.definitions))add('ending',id,d,{systemId:'endings',scope:d.terminal?'world':'civilization',...(d.terminal&&d.conditionId?{conditionIds:[d.conditionId],consequenceId:'ending.'+id}:{})});
 for(const [id,d] of Object.entries(r.endingModel.trials))add('legacy',id,d,{systemId:'endings',scope:'civilization'});
 for(const [id,d] of Object.entries(r.orientations)){const subs=Object.values(d.suborientations);add('orientation',id,d,{systemId:'civilizations',status:'experimental',scope:'civilization',rarity:d.rarity,suborientationIds:subs.map(b=>b.id),conditionIds:[id==='mutation'?'mutationUnlocked':'orientationAvailable'],consequenceId:'orientationActivated',effectIds:subs.map(b=>b.effectId)});for(const b of subs)add('suborientation',b.id,b,{status:'experimental',scope:'civilization',parentOrientationId:id,conditionIds:[id==='mutation'?'mutationUnlocked':'orientationAvailable'],consequenceId:'orientationActivated',effectIds:[b.effectId],factor:b.factor,description:b.description,fallbackVisualId:'orientation.'+id});}
 for(const [id,d] of Object.entries(islandEconomyIdentities()))add('presentation',id,d);
 for(const [id,d] of Object.entries(PRESENTATION_IDENTITIES))add('presentation',id,{...d,visualId:id},{status:'experimental',layer:id.startsWith('state.')?'persistentState':'entityEffect'});
 for(const [id,d] of Object.entries(NAVAL_IDENTITIES))add('presentation',id,{...d,visualId:id},{systemId:'military',layer:id===NAVAL_VISUAL_IDS.fog?'persistentState':'entityEffect',relatedVisualIds:d.relatedVisualIds,parentEventId:d.parentEventId??null,...(d.description?{description:d.description}:{})});
 for(const c of Object.values(cards))c.causalContract=identityCausalContract(c,r);
 return cards;
}
// A per-use contract avoids assigning a shared condition ID to the wrong evaluator.
// These descriptors are read-only and never used to authorize a gameplay action.
function cardsForOrientationEffect(id){
 const [source,functionId,anchor,unit]=({"construction.industry":["sistemas/construccion.js","project","orientationFactor(s,'construction.'+type)","funds"],"construction.road":["sistemas/construccion.js","project","orientationFactor(s,'construction.'+type)","funds"],"construction.filter":["sistemas/construccion.js","project","orientationFactor(s,'construction.'+type)","funds"],"construction.housing":["sistemas/construccion.js","project","orientationFactor(s,'construction.'+type)","funds"],"construction.*":["sistemas/construccion.js","project","orientationFactor(s,'construction.'+type)","funds"],"industryEmission":["formulas/produccion.js","activeIndustryEmission","orientationFactor(s,'industryEmission'","pollution/cycle"],"routeCapacity":["sistemas/intercambio.js","tradeRouteCapacity","orientationFactor(","units/cycle"],"farmOutput":["formulas/produccion.js","staffedFoodOutput","orientationFactor(s,'farmOutput'","food/cycle"],"recruitCost":["sistemas/guerra.js","militaryRecruit","orientationFactor(s,'recruitCost'","funds"],"campaignFood":["sistemas/guerra.js","militarySupply","orientationFactor(s,\'campaignFood\'","food/cycle"],"voluntaryRisk":["sistemas/migracion.js","relocatePopulation","orientationFactor(s,'voluntaryRisk'","ratio"]})[id];
 return {id,source,functionId,anchor,unit};
}
function identityCausalContract(c,r){
 const make=(kind,source,functionId,anchor,measure,unit,meaning,extra={})=>({kind,source,functionId,anchor,measure,unit,meaning,conditionIds:c.conditionIds,consequenceId:c.consequenceId,effectIds:c.effectIds,visualId:c.visualId,...extra});
 const pending=()=>make('pending',null,null,null,null,null,'No executable effect claimed; reserved reference or unsupported rule.');
 if(c.status==='pending'||c.status==='disabled')return pending();
 const id=c.sourceId,cat=c.category;
 if(cat==='event'){
  const x=explicitEventIdentities()[id];
  if(x)return make('resolver',r.systems[x[0]],x[1],'function '+x[1]+'(',x[6],x[7],x[8],{probabilityStatus:c.probabilityStatus});
  if(c.activation==='expansionStep')return make('reservation','sistemas/expansion.js','expansionStep','order(s,type,regionId', 'queue.left','cycles','Paid reservation; capacity only after completion.',{conditionSource:'formulas/expansion.js',conditionFunction:'expansionEligibility'});
  if(r.events[id].status==='active')return make('event','sistemas/eventos.js','eventStart','function eventStart(','changes','perEffect','Eligibility via eventContext and probability; apply or downstream consume registered effects.',{conditionFunction:'eventContext',targetTypes:[...new Set([...c.effectIds,...(r.events[id].experimentalEffectIds??[])].map(k=>r.eventEffects[k].targetType))],effects:[...c.effectIds,...(r.events[id].experimentalEffectIds??[])].map(k=>identityEffectChain(c,k,r))});
 }
 if(cat==='context'){
  const x=({"flood.lakeOverflow":["collectEventConsequences","lakeDischarge","water/cycle","observed","c.lake&&c.discharge>0","lake overflow discharge; regional damage is a separate recorded effect, not discharge"],"flood.marketOverflow":["collectEventConsequences","incidentRouteCapacity","units/cycle","counterfactualCapacity","c.pop>0&&roads.length","aggregate incident route capacity, not volume actually traded"],"flood.industrialOverflow":["collectEventConsequences","productiveEnvironment","ratio","counterfactualCapacity","withFlood<noFlood","productive environment factor; actualOutput is regional, not individual lost goods"],"flood.farmOverflow":["collectEventConsequences","productiveEnvironment","ratio","counterfactualCapacity","withFlood<noFlood","productive environment factor; actualOutput is regional, not individual lost food"],"flood.roadOverflow":["collectEventConsequences","routeCapacity","units/cycle","counterfactualCapacity","cap[e.id]<tradeRouteCapacity(s,e)","nominal versus effective capacity, not destruction of road"],"drought.farmWaterShort":["collectEventConsequences","waterCoverage","ratio","conditionalObservation","e.typeId==='farm'&&ratio<1","water coverage while drought active, not attribution of entire shortage to drought"],"drought.industryWaterShort":["collectEventConsequences","priorWaterCoverage","ratio","conditionalObservation","e.typeId==='industry'&&c.materials?.waterRatio<1","prior-cycle water input coverage; actualOutput regional"],"landslide.marketIsolation":["collectEventConsequences","reachableRegionsLost","regions","directNetworkChange","change.lostReachability?.length","reachable destinations lost, not all trade eliminated"],"breakdown.industryFailure":["applyEventEffect","condition","ratio","directDamage","operation==='damageStructure'","installation condition, not quantity of lost goods"],"breakdown.filterFailure":["applyEventEffect","condition","ratio","directDamage","operation==='damageStructure'","installation condition, not quantity of lost water treatment"],"breakdown.farmFailure":["applyEventEffect","condition","ratio","directDamage","operation==='damageStructure'","installation condition, not quantity of lost food"]})[id];
  if(x)return make(x[3],'sistemas/eventos.js',x[0],x[4],x[1],x[2],x[5],{effectRelation:x[3]==='directDamage'?'direct':'contributingEventNotMeasurement',entityType:c.entityType});
 }
 if(cat==='migration'){
  const x=({"departure":["migrationStep","people","residents","transition","pressure<RULES.flightThreshold","pressure and destination capacity; not unrest alone"],"mountain":["migrationExposure","risk","ratio","riskComponent","const mountain=a.biomeId==='mountain'||b.biomeId==='mountain'","road protection evaluated; risk reduced, not necessarily eliminated"],"lake":["migrationExposure","risk","ratio","riskComponent","const lake=b.lake&&b.lakeVolume>0","road protection evaluated; risk reduced, not necessarily eliminated"],"flood":["migrationExposure","risk","ratio","riskComponent","const flood=clamp(Math.max(a.flood,b.flood),0,1)","risk component, not independent cause of every fatality"],"arrival":["migrationStep","arrived","residents","transition","if(s.turn<g.arrival)","arrival due; surviving residents added, group removed"],"remains":["remainsHigh","remains","residents","observation","c.remains>=Math.max","current remains load, not cumulative deaths"],"sanitation":["sanitaryRisk","hazard","ratio/cycle","conditionalRisk","c.pop>0&&remainsHigh(c)&&qualityLoss(c)>=","inhabited, remains threshold and unsafe water jointly required"]})[id];
  return make(x[3],'sistemas/migracion.js',x[0],x[4],x[1],x[2],x[5]);
 }
 if(cat==='maintenance'){
  const fn={regionalWear:'infrastructure',regionalRepair:'repair',structureRepair:'repairStructure'}[id];
  return make('transition',r.systems[c.systemId],fn,'maintenanceEffect(s,c,','condition','ratio','Before/after condition, target, cycle, cost and magnitude recorded; maintenance telemetry opt-in.');
 }
 if(cat==='expansion')return make('reservation','sistemas/expansion.js','expansionStep','order(s,type,regionId','queue.left','cycles','Paid reservation, no instant capacity.',{conditionSource:'formulas/expansion.js',conditionFunction:'expansionEligibility'});
 if(cat==='ending')return make('terminal','historia/desenlaces.js','endingStatus','function endingStatus(','outcome','categorical','Terminal outcome; legacyComplete is provisional, not validated victory.');
 if(cat==='legacy')return make('observation','historia/desenlaces.js','recordLegacies','r.achieved[key]','achieved','trial','Evidence of experimental trial, not a validated victory.',{conditionFunction:'legacyObservation',duration:r.endingModel.trials[id].duration});
 if(cat==='orientation'||cat==='suborientation'){
  const consumers=c.effectIds.map(cardsForOrientationEffect);
  return make(cat==='orientation'?'choiceGroup':'transition','sistemas/civilizaciones.js','chooseOrientation','a.orientation=','orientation','suborientationId','Only the selected branch applies; mutation requires unlock, not all parent effects simultaneously.',{consumers});
 }
 if(cat==='presentation'&&Object.hasOwn(NAVAL_IDENTITIES,id)){
  const {resolver}=NAVAL_IDENTITIES[id];
  const kind=id===NAVAL_VISUAL_IDS.ship||id===NAVAL_VISUAL_IDS.fog?'observation':'transition';
  return make(kind,'sistemas/invasion-marina.js',resolver,'function '+resolver+'(',c.consequenceId,'record','Naval scenario transition or projection backed by the Worker.');
 }
 if(cat==='presentation'&&c.eventId){
  const d=PRESENTATION_IDENTITIES[id],fn=d.resolver??(id==='event.nomadicDeparture'?'relocatePopulation':'migrationStep');
  return make('transition',r.systems[c.systemId],fn,'function '+fn+'(',c.consequenceId,'record','Existing transition; reference may be derived from order, group or log, not new physical effect.');
 }
 if(cat==='presentation'&&id==='specialization.masteryOffer')return make('observation','sistemas/especializaciones-isla.js','stepIslandMastery','account.masteryOffer=','masteryOffer','cards','Two options become available once the timing and evidence gates are met.');
 if(cat==='presentation'&&(id.startsWith('specialization.deepen.')||id.startsWith('specialization.combine.')))
  return make('transition','sistemas/especializaciones-isla.js','chooseMastery','account.mastery=','civilizations.mastery','branch effect','The player accepts one eligible advanced branch effect.');
 if(cat==='presentation'&&id==='specialization.offer')return make('observation','sistemas/especializaciones-isla.js','stepIslandSpecialization','account.specializationOffer=','specializationOffer','cards','A stable selection of three branches becomes available at the first milestone.');
 if(cat==='presentation'&&id.startsWith('specialization.synergy.')){
  const branchId=id.slice('specialization.synergy.'.length);
  const branch=orientationBranch(branchId),technology=ISLAND_SPECIALIZATION_SYNERGIES[branchId];
  const consumer=cardsForOrientationEffect(branch.effectId);
  return make('observation',consumer.source,consumer.functionId,consumer.anchor,branch.effectId,consumer.unit,'Both the technology and the selected branch modify the same calculation.',{relatedIdentityIds:['suborientation.'+branchId,'technology.'+technology]});
 }
 if(cat==='presentation'&&id.startsWith('construction.'))return make('transition','sistemas/construccion.js','order','const amount=payment','orders.cost',id.endsWith('.food')?'food':'funds','The selected payment is debited once when the construction is reserved.');
 if(cat==='presentation'&&id==='economy.emergencyRations')return make('transition','sistemas/sociedad.js','relief','c.food+=amount','cells.food','food','Local rations purchased with funds once per region per cycle.');
 if(cat==='presentation'&&id.startsWith('pollution.'))return make('observation','sistemas/contaminacion.js','updateIslandPollution','function updateIslandPollution(','pollutionState','ratio','Exposure is projected to the river first and to the region after sustained exposure.');
 if(cat==='presentation'&&id==='indicator.food')return make('observation','background/motor.js','view','function view(','foodStock','units','Sum of food stored in controlled regions.');
 if(cat==='presentation'&&id==='indicator.population')return make('observation','formulas/poblacion.js','populationTotal','function populationTotal(','population','people','Living residents and people in transit.');
 if(cat==='presentation'&&(id==='state.vegetation.loss'||id==='context.wildfire.vegetationLoss'))return make('observation','background/proyeccion.js','vegetationProjection','function vegetationProjection(','deforestation','ratio','Forest with recorded vegetation loss. The combined identity additionally requires an active wildfire in the same region.');
 if(cat==='presentation')return make('observation',r.systems[c.systemId],null,null,null,null,'State, route or dialogue reference; not a standalone causal event.');
 if(cat==='action'){
  const fn=id==='finishGame'||id==='continueGovernment'?id:ACTION_HANDLERS[id]?.name??'order';
  const source=id==='road'?'datos/acciones.js':id==='chooseMastery'?'sistemas/especializaciones-isla.js':r.systems[c.systemId];
  return make('command',source,fn,'function '+fn+'(',null,null,'Command entry; validates and delegates. Detailed subsystem effects verified in associated causal cards and CE04/CE05.');
 }
 return make('definition',r.systems[c.systemId],null,null,null,null,'Entity, resource, technology or terrain definition; no independent event chain required.');
}

// Conditions can be prerequisites, observed predicates, modifiers or historical
// names. In particular a road reduces migration risk; absence of road is not
// a required condition for a death. Keep historical IDs, specify actual role.
function identityConditionUse(c,id){
 const q=c.causalContract,kind=q.kind,base={cardId:c.id,status:kind==='pending'?'pending':c.status,systemId:c.systemId,source:q.conditionSource??q.source,functionId:q.conditionFunction??q.functionId,role:'predicate',meaning:q.meaning,anchor:q.anchor};
 if(kind==='pending')return {...base,role:'reserved',source:null,functionId:null,anchor:null};
 const entry=(anchor,meaning,role='predicate',extra={})=>({...base,anchor,meaning,role,...extra});
 if(c.category==='presentation'&&(Object.hasOwn(NAVAL_IDENTITIES,c.sourceId)||c.sourceId.startsWith('pollution.'))){
  const binding=(Object.hasOwn(NAVAL_IDENTITIES,c.sourceId)?navalIdentityConditions():islandPollutionIdentityConditions())[id];
  if(binding)return entry(binding.anchor,binding.meaning,'predicate',{source:binding.source,functionId:binding.functionId});
 }
 if(c.category==='event'&&kind==='event'){
  const map={dryRecent:['dryRecent:c.dryCycles>=','dry-cycle threshold'],river:['river:c.flow>=','river threshold or lake'],highWater:['highWater:c.discharge>=','discharge relative to normal flow'],mountain:["mountain:c.biomeId==='mountain'","mountain biome"],wetRecent:['wetRecent:c.wetCycles>0','recent wet cycles'],coastal:["coastal:c.biomeId==='coast'","coastal biome"],vegetation:["vegetation:c.biomeId==='forest'","forest with vegetation remaining"],farm:['farm:c.farm>0&&c.pop>0','inhabited region with farm'],waterEnough:['waterEnough:c.water>=need(c)','water meets demand'],waterShort:['waterShort:c.water<need(c)','water below demand'],worn:['worn:c.structures?canBreak','worn region or eligible damaged installation'],operating:['operating:c.structures?canBreak','operation/assigned labor required']};
  if(map[id])return entry(...map[id]);
 }
 if(kind==='reservation'){
  const map={farmDemand:'farmDemand:demand>0',goodsDemand:'goodsDemand:demand>0',housingDemand:'housingDemand:demand>0',space:'space,funds:',funds:'s.funds-quote.cost>=R.reserveFunds',labor:'labor:workOK&&c.pop>0',waterEnough:'waterEnough=usesEventWater(s)||c.water>=need(c)',farmTech:'farmTech:!d.requiredTech',industryTech:'industryTech:!d.requiredTech',industryInputs:'industryInputs:waterEnough&&c.ore'};
  return entry(map[id]??'const missing=catalog[eventId].requires',id+' evaluated by expansionEligibility; additional construction validator, infrastructure and budget gates also apply');
 }
 if(c.category==='context'){
  const map={lakeCapacityExceeded:['c.lake&&c.discharge>0','lake discharge after reservoir balance; flood must be active'],floodActive:["eventActive(s,'flood',c.id,t)",'flood active in region'],marketExposed:['c.pop>0&&roads.length','inhabited region with reduced incident road capacity'],industryExposed:["['farm','industry'].includes(e.typeId)",'operational assigned industry, positive condition and lower productive factor'],farmExposed:["['farm','industry'].includes(e.typeId)",'operational assigned farm, positive condition and lower productive factor'],roadExposed:['cap[e.id]<tradeRouteCapacity(s,e)','effective capacity less than nominal'],droughtActive:["eventActive(s,'drought',c.id,t)",'drought active'],farmWaterShort:["e.typeId==='farm'&&ratio<1",'farm water coverage less than one'],industryWaterShort:["e.typeId==='industry'&&c.materials?.waterRatio<1",'industry prior water coverage less than one'],roadClosed:['change.lostReachability?.length','closed road from landslide record'],noAlternateRoute:['change.lostReachability?.length','previously reachable destinations no longer reachable; not necessarily all routes'],industryOperating:["const candidates=breakdownCandidates(c)",'actual selected eligible industry instance'],filterOperating:["const candidates=breakdownCandidates(c)",'actual selected eligible filter instance'],farmOperating:["const candidates=breakdownCandidates(c)",'actual selected eligible farm instance'],entityOrInfrastructureWorn:["const candidates=breakdownCandidates(c)",'eligible candidate has assigned workers and regional or individual wear']};
  if(map[id])return entry(...map[id]);
 }
 if(c.category==='migration'){
  if(id==='unrestHigh')return entry('pressure<RULES.flightThreshold','combined unrest, scarcity or population-collapse pressure; historical ID');
  if(id==='destination')return entry('if(!candidates.length)continue','eligible adjacent destination with available capacity');
  if(id==='roughTerrain')return entry("const mountain=a.biomeId==='mountain'||b.biomeId==='mountain'",'mountain exposure contributes to risk','riskComponent');
  if(id==='unprotectedRoute')return entry('const {factors,risk}=migrationTravelRisk','road protection reduces combined risk; absence of road is NOT a prerequisite for deaths','modifier');
  if(id==='lakeExposure')return entry('const lake=b.lake&&b.lakeVolume>0','lake volume relative to capacity','riskComponent');
  if(id==='floodExposure')return entry('const flood=clamp(Math.max(a.flood,b.flood),0,1)','maximum flood exposure of origin and destination','riskComponent');
  if(id==='journeyComplete')return entry('if(s.turn<g.arrival)','arrival cycle reached');
  if(id==='recentDeathsHigh')return entry(c.sourceId==='sanitation'?'remainsHigh(c)':'c.remains>=Math.max','remaining load, not cumulative deaths');
  if(id==='unsafeWater')return entry('qualityLoss(c)>=MIGRATION_RULES.sanitaryWaterLoss','water quality loss above sanitary threshold');
  if(id==='inhabited')return entry('c.pop>0&&remainsHigh(c)','living residents required');
 }
 if(c.category==='maintenance'){
  const map={regionalDamageApplied:['c.condition<old','regional condition actually decreased'],regionalConditionRepairable:['condition(c)>=INFRASTRUCTURE_RULES.regionalRepairThreshold','repair requires condition below threshold'],regionalRepairFundsAvailable:['s.funds<RULES.repairCost','sufficient repair funds'],operationalStructureDamaged:['!q.eligible','operational damaged installation; quote evaluates eligibility'],structureRepairFundsAvailable:['s.funds<q.cost','sufficient quoted repair funds'],inhabited:[c.sourceId==='structureRepair'?'!q.eligible':'!c?.pop','inhabited region required']};
  if(map[id])return entry(...map[id]);
 }
 if(c.category==='ending'){
  const map={populationZero:['p===0','global living population including transit is zero'],simulationHorizon:['s.turn>=MAX','configured horizon reached'],provisionalLegacy:['s.completedGame','explicit accepted finish after provisional trial, not automatic victory']};
  if(map[id])return entry(...map[id]);
 }
 if(c.category==='orientation'||c.category==='suborientation')return entry(id==='mutationUnlocked'?'!a.mutationUnlocked':'const prior=a.orientation?.orientationId',id==='mutationUnlocked'?'mutation unlocked; no second mutation, complete mode and game not ended':'initial branch available only without an existing orientation; complete mode and game not ended');
 if(c.category==='presentation'&&id==='journeyComplete')return entry('if(s.turn<g.arrival)','arrival due; voluntary arrival attributed only if destination owner remains original');
 return base;
}

// Multi-effect events have a chain per actual effect; derived effect subevent
// IDs are for lookup only, not additional events or duplicated mutations.
function identityEffectChain(c,id,r){
 const d=r.eventEffects[id],spec=EVENT_RUNTIME[c.sourceId],fn=d.operation==='add'||d.field==='baseWaterInput'?'eventWaterInput':d.field==='adjacentRouteCapacity'?'eventRouteFactor':d.field==='foodProduction'?'eventCropFactor':'applyEventEffect';
 return {id,eventId:c.eventId,subeventId:'effect.'+id,conditionIds:c.conditionIds,entityType:d.targetType,consequenceId:id,visualId:c.visualId,source:'sistemas/eventos.js',functionId:fn,field:d.field,operation:d.operation,unit:d.unit,parameterId:d.parameter??null,duration:spec.durationKey?EVENT_RULES[spec.durationKey]:1,phase:spec.phase,activation:id==='entityBreakdownDamage'?'entityModeReplacement':id==='regionalBreakdownDamage'?'legacyRegionalReplacement':'runtime',measureKind:d.operation==='factor'?'multiplier':d.operation==='add'?'addition':'stateTransition',derivedIdentity:true};
}
