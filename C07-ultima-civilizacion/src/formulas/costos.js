// Catálogo único de acciones de construcción. Capacidad/huella individual: pendiente XXIV.
const B=Object.freeze({industry:{visualId:'structure.industry',name:'Industria',description:'Genera fondos y bienes si hay trabajadores y agua; emite contaminación.',cost:20,time:3},farm:{visualId:'structure.farm',name:'Granja',description:'Produce alimento; necesita agua, trabajadores e infraestructura.',cost:14,time:2},filter:{visualId:'structure.filter',name:'Tratamiento',description:'Reduce contaminación y aumenta agua potable; requiere trabajadores.',cost:16,time:2},road:{visualId:'route.road',name:'Carretera',description:'Conecta con un vecino y permite intercambiar excedentes; no crea recursos.',cost:12,time:2},housing:{visualId:'structure.housing',name:'Viviendas',description:'Amplía capacidad residencial; no genera agua ni alimento.',cost:18,time:2}});

const CONSTRUCTION_TERRAIN_RULES=Object.freeze({freeHeight:180,heightDivisor:1200,roadDelayThreshold:2.2,roadSlopeDivisor:180});
function constructionCost(baseCost,multiplier,units){return Math.ceil(baseCost*multiplier*units);}
function constructionTerrainMultiplier(height){return 1+Math.max(0,height-CONSTRUCTION_TERRAIN_RULES.freeHeight)/CONSTRUCTION_TERRAIN_RULES.heightDivisor;}
function constructionDuration(baseTime,type,multiplier,units){return baseTime+(type==='road'&&multiplier>CONSTRUCTION_TERRAIN_RULES.roadDelayThreshold?1:0)+units-1;}
const SERVICE_COSTS=Object.freeze({repairCost:10,reliefCost:12,scienceCost:2});
function roadTerrainCost(a,b){return round(1+Math.abs(a-b)/CONSTRUCTION_TERRAIN_RULES.roadSlopeDivisor);}
function repairEntityCost(units,condition,repairGain){return Math.ceil(SERVICE_COSTS.repairCost*units*Math.min(1,(1-condition)/repairGain));}

// Existing work rate: one cycle per tick, no material or workforce gating in active rules.
const CONSTRUCTION_WORK_PER_TICK=1;
function constructionWorkRemaining(left){return left-CONSTRUCTION_WORK_PER_TICK;}

// LVIII: automatic construction only; one local same-type installation adds 25%.
const AUTOMATIC_COST_STEP=.25;
function automaticConstructionCost(baseCost,priorCount){return Math.ceil(baseCost*(1+AUTOMATIC_COST_STEP*priorCount));}

function orientedConstructionCost(baseCost,factor){return Math.ceil(baseCost*factor);}

// Isla: an alternative payment uses owned stocks while protecting the next ration in each region.
const ISLAND_ECONOMY_RULES=Object.freeze({
 foodPayable:Object.freeze(['farm','industry']),
 foodPerFund:1,
 foodReserveCycles:1
});

function islandFoodPrice(type,cost){
 return ISLAND_ECONOMY_RULES.foodPayable.includes(type)?
  Math.ceil(cost*ISLAND_ECONOMY_RULES.foodPerFund):null;
}
function islandFoodSpendable(cell){
 if(!cell)return 0;
 return Math.max(0,cell.food-need(cell)*ISLAND_ECONOMY_RULES.foodReserveCycles);
}
