// XXXII. Runtime declarations: IDs reference probabilities, effects and visual assets.
// Disabled events have no runtime specification; never activate from a visual or description.
const EVENT_RUNTIME=Object.freeze({
 rain:{priority:1,name:'Lluvia',phase:'weather',durationKey:null,effects:['waterInputAdded']},
 drought:{priority:0,name:'Sequía',phase:'weather',durationKey:'droughtDuration',effects:['baseWaterInputReduced']},
 flood:{priority:0,name:'Inundación',phase:'severe',durationKey:'floodDuration',effects:['regionalFloodDamage','floodRouteCapacityReduced']},
 landslide:{priority:1,name:'Deslizamiento',phase:'severe',durationKey:'slideDuration',effects:['roadClosed']},
 storm:{priority:2,name:'Tormenta',phase:'severe',durationKey:'stormDuration',effects:['stormRouteCapacityReduced']},
 wildfire:{priority:3,name:'Incendio',phase:'severe',durationKey:'fireDuration',effects:['vegetationLost','fireFoodProductionReduced']},
 breakdown:{priority:4,name:'Avería',phase:'severe',durationKey:'breakdownDuration',effects:['regionalBreakdownDamage']},
 goodHarvest:{priority:1,name:'Buena cosecha',phase:'harvest',durationKey:'goodHarvestDuration',effects:['foodProductionIncreased']},
 cropFailure:{priority:0,name:'Mala cosecha',phase:'harvest',durationKey:'cropFailureDuration',effects:['cropFoodProductionReduced']}
});
// Parameter keys point to EVENT_RULES; no duplicated numeric values.
const EVENT_EFFECTS=Object.freeze({
 waterInputAdded:{systemId:'hydrology',targetType:'region',field:'waterInput',operation:'add',parameter:'rainAmount',unit:'water/cycle'},
 baseWaterInputReduced:{systemId:'hydrology',targetType:'region',field:'baseWaterInput',operation:'factor',parameter:'droughtFactor',unit:'ratio'},
 regionalFloodDamage:{systemId:'infrastructure',targetType:'region',field:'condition',operation:'subtract',parameter:'floodDamage',unit:'ratio'},
 floodRouteCapacityReduced:{systemId:'trade',targetType:'road',field:'adjacentRouteCapacity',operation:'factor',parameter:'floodRouteFactor',unit:'ratio'},
 roadClosed:{systemId:'construction',targetType:'road',field:'road.active',operation:'closeRoad',unit:'boolean'},
 stormRouteCapacityReduced:{systemId:'trade',targetType:'road',field:'adjacentRouteCapacity',operation:'factor',parameter:'stormRouteFactor',unit:'ratio'},
 vegetationLost:{systemId:'environment',targetType:'region',field:'deforestation',operation:'boundedAdd',parameter:'fireVegetationLoss',unit:'ratio'},
 fireFoodProductionReduced:{systemId:'production',targetType:'region',field:'foodProduction',operation:'factor',parameter:'fireProductionFactor',unit:'ratio'},
 entityBreakdownDamage:{systemId:'structures',targetType:'structure',field:'condition',operation:'damageStructure',parameter:'breakdownDamage',unit:'ratio',targetInstance:true},
 regionalBreakdownDamage:{systemId:'infrastructure',targetType:'region',field:'condition',operation:'subtract',parameter:'breakdownDamage',unit:'ratio'},
 foodProductionIncreased:{systemId:'production',targetType:'region',field:'foodProduction',operation:'factor',parameter:'goodHarvestFactor',unit:'ratio'},
 cropFoodProductionReduced:{systemId:'production',targetType:'region',field:'foodProduction',operation:'factor',parameter:'cropFailureFactor',unit:'ratio'}
});
// Contexts of actual effects; wood/fauna recipes remain unsupported. No extra damage or event draw.
const CONTEXT_EFFECT_LINKS=Object.freeze({lakeOverflow:['regionalFloodDamage'],marketOverflow:['floodRouteCapacityReduced'],industrialOverflow:['regionalFloodDamage'],farmOverflow:['regionalFloodDamage'],roadOverflow:['floodRouteCapacityReduced'],farmWaterShort:['baseWaterInputReduced'],industryWaterShort:['baseWaterInputReduced'],marketIsolation:['roadClosed'],industryFailure:['entityBreakdownDamage'],filterFailure:['entityBreakdownDamage'],farmFailure:['entityBreakdownDamage']});
const EVENT_CONTEXTS=Object.freeze([
 ['flood','lakeOverflow','region',['lakeCapacityExceeded'],'localizedDamage','event.flood.lakeOverflow'],
 ['flood','marketOverflow','market',['floodActive','marketExposed'],'tradeCapacityReduced','event.flood.market'],
 ['flood','industrialOverflow','industry',['floodActive','industryExposed'],'industryCapacityReduced','event.flood.industry'],
 ['flood','farmOverflow','farm',['floodActive','farmExposed'],'farmCapacityReduced','event.flood.farm'],
 ['flood','roadOverflow','road',['floodActive','roadExposed'],'routeCapacityReduced','event.flood.road'],
 ['drought','farmWaterShort','farm',['droughtActive','farmWaterShort'],'cropInputLimited','event.drought.farm'],
 ['drought','industryWaterShort','industry',['droughtActive','industryWaterShort'],'industryInputLimited','event.drought.industry'],
 ['wildfire','woodInputShort','industry',['woodRecipe','woodStockShort'],'industryInputLimited','event.fire.industry'],
 ['landslide','marketIsolation','market',['roadClosed','noAlternateRoute'],'tradeAccessLost','event.landslide.market'],
 ['breakdown','industryFailure','industry',['industryOperating','entityOrInfrastructureWorn'],'entityConditionReduced','event.breakdown.industry'],
 ['breakdown','filterFailure','filter',['filterOperating','entityOrInfrastructureWorn'],'treatmentReduced','event.breakdown.filter'],
 ['breakdown','farmFailure','farm',['farmOperating','entityOrInfrastructureWorn'],'farmCapacityReduced','event.breakdown.farm'],
 ['PROPOSED.faunaLoss','animalInputShort','industry',['faunaLoss','animalRecipe','animalStockShort'],'industryInputLimited','event.fauna.industry']
].map(([eventId,subeventId,entityType,conditionIds,consequenceId,visualId])=>Object.freeze({id:eventId+'.'+subeventId,eventId,subeventId,entityType,conditionIds,consequenceId,visualId,fallbackVisualId:catalog[eventId]?.visualId??null,status:Object.hasOwn(CONTEXT_EFFECT_LINKS,subeventId)?'experimental':'pending',...(Object.hasOwn(CONTEXT_EFFECT_LINKS,subeventId)?{effectIds:CONTEXT_EFFECT_LINKS[subeventId],activation:eventId==='breakdown'?'entityDamage':'completeMode',evidence:eventId==='breakdown'?'directDamage':'existingEffect'}:{})})));
function eventDefinition(id){const base=catalog[id];if(!base)return null;const runtime=EVENT_RUNTIME[id];return {id,scope:base.scope,conditionIds:base.requires,visualId:base.visualId,status:runtime?'active':'disabled',name:runtime?.name??id,effectIds:runtime?.effects??[],phase:runtime?.phase??null,runtimeScope:runtime?'region':null,...(Object.hasOwn(EVENT_PRESSURE_FORMULAS,id)?{probabilityFormula:'probabilityByPressure',pressureFormulaId:id,probabilitySource:'probabilidades/catalogo.js'}:{}),...(Object.values(EXPANSION_TYPES).some(d=>d.eventId===id)?{experimentalRuntime:'expansion',experimentalConsequence:'reserveConstruction'}:{}),...(id==='breakdown'?{experimentalEffectIds:['entityBreakdownDamage'],experimentalTarget:'structure'}:{})};}
function eventParameter(id,field){const e=EVENT_RUNTIME[id]?.effects.map(k=>EVENT_EFFECTS[k]).find(x=>x.field===field);if(!e?.parameter)throw Error('Missing effect parameter '+id+':'+field);return EVENT_RULES[e.parameter];}

function eventsInPhase(phase){return Object.keys(EVENT_RUNTIME).filter(id=>EVENT_RUNTIME[id].phase===phase).sort((a,b)=>EVENT_RUNTIME[a].priority-EVENT_RUNTIME[b].priority);}
