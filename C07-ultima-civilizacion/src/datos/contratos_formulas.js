// Metadata only: no coefficients or state. Inputs and outputs reference canonical symbols.
const FORMULA_SIGNATURES=Object.freeze({
  "constructionCost": [
    "baseCost:funds",
    "multiplier:ratio",
    "units:capacityUnits",
    "cost:funds"
  ],
  "orientedConstructionCost": [
    "baseCost:funds",
    "factor:ratio",
    "cost:funds"
  ],
  "automaticConstructionCost": [
    "baseCost:funds",
    "priorCount:installations",
    "cost:funds"
  ],
  "constructionTerrainMultiplier": [
    "height:terrainHeight",
    "multiplier:ratio"
  ],
  "constructionDuration": [
    "baseTime:cycles",
    "type:id",
    "multiplier:ratio",
    "units:capacityUnits",
    "duration:cycles"
  ],
  "roadTerrainCost": [
    "a:terrainHeight",
    "b:terrainHeight",
    "cost:routeCost"
  ],
  "repairEntityCost": [
    "units:capacityUnits",
    "condition:ratio",
    "repairGain:ratio",
    "cost:funds"
  ],
  "constructionWorkRemaining": [
    "left:cycles",
    "remaining:cycles"
  ],
  "allocateLabor": [
    "c:region",
    "allocation:people/sector"
  ],
  "assignedStructureLabor": [
    "required:people",
    "remaining:people",
    "assigned:people"
  ],
  "conditionedLaborCoverage": [
    "live:structures",
    "demand:people(nonzero)",
    "coverage:ratio"
  ],
  "demographicStress": [
    "stress:ratio",
    "deficit:ratio",
    "poison:ratio",
    "stress:ratio"
  ],
  "mortalityComponents": [
    "deficit:ratio",
    "stress:ratio",
    "poison:ratio",
    "crowd:ratio",
    "components:rate/cycle"
  ],
  "demographicHazard": [
    "parts:mortalityComponents",
    "hazard:rate/cycle"
  ],
  "demographicBirthRate": [
    "fs:ratio",
    "ws:ratio",
    "poison:ratio",
    "stress:ratio",
    "pop:people",
    "housing:people",
    "birthRate:rate/cycle"
  ],
  "demographicFlows": [
    "old:people",
    "hazard:rate/cycle",
    "birthRate:rate/cycle",
    "dCarry:peopleFraction",
    "bCarry:peopleFraction",
    "flows:people+carry"
  ],
  "populationTotal": [
    "s:world",
    "total:people"
  ],
  "need": [
    "c:region",
    "need:foodOrWater/cycle"
  ],
  "lakeWaterBalance": [
    "volume:water",
    "inflow:water/cycle",
    "capacity:water",
    "balance:water"
  ],
  "floodIntensity": [
    "q:water/cycle",
    "flow:water/cycle",
    "threshold:ratio",
    "intensity:ratio"
  ],
  "waterQualityLoss": [
    "poll:pollution",
    "discharge:water/cycle",
    "lakeVolume:water",
    "loss:ratio"
  ],
  "waterSupply": [
    "c:region",
    "supply:water/cycle"
  ],
  "waterBalance": [
    "before:water",
    "rain:water/cycle",
    "evap:water/cycle",
    "sea:water/cycle",
    "cells:regions",
    "balance:water"
  ],
  "pollutionFraction": [
    "c:region",
    "lake:boolean",
    "fraction:ratio"
  ],
  "pollutionBalance": [
    "prev:regions",
    "cells:regions",
    "emitted:pollution/cycle",
    "removed:pollution/cycle",
    "decayed:pollution/cycle",
    "exported:pollution/cycle",
    "balance:pollution"
  ],
  "productiveEnvironment": [
    "c:region",
    "initial:ratio",
    "factor:ratio"
  ],
  "legacyProductionWork": [
    "c:region",
    "factor:ratio"
  ],
  "activeIndustryEmission": [
    "c:region",
    "s:world",
    "materialThroughput:capacity/cycle",
    "emission:pollution/cycle"
  ],
  "filterRemoval": [
    "c:region",
    "s:world",
    "raw:pollution",
    "removal:pollution/cycle"
  ],
  "staffedFoodOutput": [
    "c:region",
    "s:world",
    "l:coverage",
    "ratio:ratio",
    "other:ratio",
    "output:food/cycle"
  ],
  "materialGoodsOutput": [
    "c:region",
    "materialThroughput:capacity/cycle",
    "output:goods/cycle"
  ],
  "materialIndustryIncome": [
    "c:region",
    "materialThroughput:capacity/cycle",
    "l:coverage",
    "ratio:ratio",
    "other:ratio",
    "income:funds/cycle"
  ],
  "staffedGoodsOutput": [
    "c:region",
    "ratio:ratio",
    "other:ratio",
    "output:goods/cycle"
  ],
  "staffedIndustryIncome": [
    "c:region",
    "l:coverage",
    "ratio:ratio",
    "other:ratio",
    "income:funds/cycle"
  ],
  "legacyFoodOutput": [
    "c:region",
    "s:world",
    "ratio:ratio",
    "work:ratio",
    "output:food/cycle"
  ],
  "legacyGoodsOutput": [
    "c:region",
    "ratio:ratio",
    "work:ratio",
    "output:goods/cycle"
  ],
  "legacyIndustryIncome": [
    "c:region",
    "ratio:ratio",
    "work:ratio",
    "income:funds/cycle"
  ],
  "extractionPotential": [
    "c:region",
    "workers:people",
    "other:ratio",
    "output:ore/cycle"
  ],
  "mineralConsumption": [
    "desired:capacity/cycle",
    "stock:ore",
    "consumption:ore+capacity/cycle"
  ],
  "mineralBalance": [
    "prev:regions",
    "cells:regions",
    "balance:ore"
  ],
  "demand": [
    "c:region",
    "resource:id",
    "demand:resource/cycle"
  ],
  "tradeScore": [
    "c:region",
    "deficit:resource",
    "d:routeCost",
    "res:id",
    "score:index"
  ],
  "tradeSurplus": [
    "stock:resource",
    "required:resource",
    "surplus:resource"
  ],
  "tradeTransfer": [
    "surplus:resource",
    "deficit:resource",
    "capacity:resource/cycle[]",
    "transfer:resource"
  ],
  "tradeIncome": [
    "amount:resource",
    "income:funds"
  ],
  "foreignTradeQuote": [
    "stock:resource",
    "required:resource",
    "received:resource",
    "deficit:resource",
    "capacity:resource/cycle",
    "cash:funds",
    "quote:resource+funds"
  ],
  "market": [
    "c:region",
    "market:index"
  ],
  "value": [
    "c:region",
    "s:world",
    "value:index 0–100"
  ],
  "probability": [
    "id:eventId",
    "s:conditionContext",
    "p:probability"
  ],
  "expansionProbability": [
    "eventId:id",
    "ctx:conditionContext",
    "demand:ratio",
    "viability:ratio",
    "missingCount:count",
    "policy:id",
    "priorCount:count",
    "p:probability"
  ],
  "expansionSaturation": [
    "priorCount:count",
    "factor:ratio"
  ],
  "probabilityByPressure": [
    "p:probability",
    "pressure:signedIndex",
    "p:probability"
  ],
  "eventPressure": [
    "id:eventId",
    "s:conditionContext",
    "pressure:signedIndex"
  ],
  "centeredEventExposure": [
    "value:ratio",
    "pressure:signedIndex"
  ],
  "scienceOfferWeight": [
    "rarityWeight:weight",
    "pressure:ratio",
    "weight:weight"
  ],
  "migrationTravelRisk": [
    "context:terrainAndWeather",
    "risk:probability"
  ],
  "journeyFatalities": [
    "people:people",
    "risk:ratio",
    "draw:uniform[0,1)",
    "fatalities:people"
  ],
  "droughtCalendar": [
    "seed:integer",
    "next:cycle",
    "calendar:cycles+ratio"
  ],
  "floodCalendar": [
    "seed:integer",
    "next:cycle",
    "phase:cycle"
  ],
  "infrastructureDamage": [
    "turn:cycle",
    "scarcity:ratio",
    "conflict:boolean",
    "flood:ratio",
    "techFactor:ratio",
    "damage:condition/cycle"
  ],
  "socialUnrest": [
    "pop:people",
    "unrest:ratio",
    "scarcity:ratio",
    "loss:ratio",
    "contagion:ratio",
    "crowd:ratio",
    "unrest:ratio"
  ],
  "researchProgress": [
    "healthy:people",
    "progress:sciencePoints/cycle"
  ],
  "scienceOpportunityContext": [
    "s:world",
    "pressures:ratio/technology"
  ],
  "terrainHill": [
    "x:grid",
    "y:grid",
    "hillX:grid",
    "hillY:grid",
    "height:terrainHeight"
  ],
  "terrainHeight": [
    "y:grid",
    "hill:terrainHeight",
    "draw:probability",
    "height:terrainHeight"
  ],
  "terrainRain": [
    "draw:probability",
    "rain:water/cycle"
  ],
  "expansionDemand": [
    "c:region",
    "type:id",
    "housing:people",
    "R:expansionRules",
    "demand:ratio"
  ],
  "expansionEligibility": [
    "s:world",
    "c:region",
    "type:id",
    "quote:cost",
    "space:boolean",
    "validation:reason",
    "eligibility:conditions+demand"
  ],
  "regionalSameTypeCount": [
    "c:region",
    "type:id",
    "count:installations"
  ],
  "difficultyWear": [
    "base:condition/cycle",
    "profile:difficulty",
    "wear:condition/cycle"
  ],
  "difficultyExtraHazard": [
    "parts:mortalityComponents",
    "profile:difficulty",
    "hazard:rate/cycle"
  ],
  "recruitable": [
    "c:region",
    "recruitable:people"
  ],
  "campaignFood": [
    "soldiers:people",
    "ration:food/cycle"
  ],
  "militaryStrength": [
    "c:region",
    "supply:ratio",
    "strength:index"
  ],
  "battleLosses": [
    "n:people",
    "own:index",
    "other:index",
    "losses:people"
  ],
  "orientationFactor": [
    "s:world",
    "effect:id",
    "ownerId:id",
    "factor:ratio"
  ],
  "secessionFunds": [
    "funds:funds",
    "residents:people",
    "totalResidents:people(nonzero)",
    "share:funds"
  ],
  "warInitiativeChance": [
    "readiness:ratio",
    "scarcity:ratio",
    "pressure:ratio",
    "p:probability"
  ],
  "battleChance": [
    "a:region",
    "b:region",
    "supplyA:ratio",
    "supplyB:ratio",
    "result:strength+probability"
  ],
  "successionPressure": [
    "c:region",
    "pressure:ratio"
  ],
  "secessionChance": [
    "c:region",
    "p:probability"
  ],
  "mutationChance": [
    "unlocked:boolean",
    "knowledge:technologyCount",
    "p:probability/discovery"
  ],
  "shortestNetworkPaths": [
    "size:regions",
    "open:edges",
    "from:regionId",
    "paths:distance+predecessor"
  ],
  "route": [
    "p:predecessor",
    "to:regionId",
    "route:edgeId[]"
  ]
});
// CE01 source-reviewed direct non-native dependencies and admissible input/output domains.
// Preconditions document existing callers; do not enforce new game rules or duplicate numeric parameters.
// Transitive dependency and full runtime boundary coverage remain pending.
const FORMULA_CONTRACT_DETAILS=Object.freeze({
  "constructionCost": {
    "dependencies": [],
    "inputDomain": "finite baseCost>=0,multiplier>=0,integer units>=1",
    "outputDomain": "nonnegative integer funds"
  },
  "orientedConstructionCost": {
    "dependencies": [],
    "inputDomain": "finite baseCost>=0,factor>=0",
    "outputDomain": "nonnegative integer funds"
  },
  "automaticConstructionCost": {
    "dependencies": [
      "AUTOMATIC_COST_STEP"
    ],
    "inputDomain": "finite baseCost>=0,integer priorCount>=0",
    "outputDomain": "nonnegative integer funds"
  },
  "constructionTerrainMultiplier": {
    "dependencies": [
      "CONSTRUCTION_TERRAIN_RULES"
    ],
    "inputDomain": "finite height",
    "outputDomain": "multiplier>=1"
  },
  "constructionDuration": {
    "dependencies": [
      "CONSTRUCTION_TERRAIN_RULES"
    ],
    "inputDomain": "integer baseTime>=1,known type,finite multiplier>=0,integer units>=1",
    "outputDomain": "positive integer cycles"
  },
  "roadTerrainCost": {
    "dependencies": [
      "round",
      "CONSTRUCTION_TERRAIN_RULES"
    ],
    "inputDomain": "finite heights a,b",
    "outputDomain": "cost>=1,one decimal"
  },
  "repairEntityCost": {
    "dependencies": [
      "SERVICE_COSTS"
    ],
    "inputDomain": "integer units>=1,condition in [0,1],repairGain>0",
    "outputDomain": "nonnegative integer funds,zero at condition=1"
  },
  "constructionWorkRemaining": {
    "dependencies": [
      "CONSTRUCTION_WORK_PER_TICK"
    ],
    "inputDomain": "integer left>=1 for active work",
    "outputDomain": "integer remaining>=0"
  },
  "allocateLabor": {
    "dependencies": [
      "LABOR"
    ],
    "inputDomain": "nonnegative integer population,initialPop,counts,soldiers if present",
    "outputDomain": "assigned<=demand,employed+unemployed=available,coverage in [0,1]"
  },
  "assignedStructureLabor": {
    "dependencies": [],
    "inputDomain": "integer required>=0,remaining>=0 or nullish",
    "outputDomain": "assigned in [0,required]"
  },
  "conditionedLaborCoverage": {
    "dependencies": [],
    "inputDomain": "positive demand,nonnegative laborAssigned,condition in [0,1] or absent,assigned sum<=demand",
    "outputDomain": "coverage in [0,1]"
  },
  "demographicStress": {
    "dependencies": [
      "DEMOGRAPHY",
      "clamp"
    ],
    "inputDomain": "finite normalized stress,deficit,poison",
    "outputDomain": "stress in [0,1]"
  },
  "mortalityComponents": {
    "dependencies": [
      "DEMOGRAPHY"
    ],
    "inputDomain": "finite nonnegative deficit,stress,poison,crowd",
    "outputDomain": "nonnegative component rates; sum not itself capped"
  },
  "demographicHazard": {
    "dependencies": [
      "clamp"
    ],
    "inputDomain": "finite nonnegative component rates",
    "outputDomain": "hazard in [0,1]"
  },
  "demographicBirthRate": {
    "dependencies": [
      "DEMOGRAPHY"
    ],
    "inputDomain": "fs,ws,poison,stress in [0,1],nonnegative pop,housing",
    "outputDomain": "nonnegative rate,zero at housing limit or full stress"
  },
  "demographicFlows": {
    "dependencies": [],
    "inputDomain": "integer old>=0,hazard in [0,1],finite birthRate>=0,carry fractions from previous valid flow",
    "outputDomain": "integer dead in [0,old],born>=0,zero births if all die; carry rounding tolerance"
  },
  "populationTotal": {
    "dependencies": [],
    "inputDomain": "world with nonnegative resident and in-transit integer counts; disjoint groups",
    "outputDomain": "nonnegative total people"
  },
  "need": {
    "dependencies": [
      "DEMOGRAPHY"
    ],
    "inputDomain": "region pop integer>=0",
    "outputDomain": "nonnegative integer food/water units"
  },
  "lakeWaterBalance": {
    "dependencies": [
      "WATER_FORMULAS"
    ],
    "inputDomain": "finite volume,inflow,capacity>=0",
    "outputDomain": "nonnegative evaporation,discharge,volume<=capacity; conserved water"
  },
  "floodIntensity": {
    "dependencies": [
      "clamp",
      "WATER_FORMULAS"
    ],
    "inputDomain": "finite q,flow,threshold>=0",
    "outputDomain": "intensity in [0,1]"
  },
  "waterQualityLoss": {
    "dependencies": [
      "clamp",
      "WATER_FORMULAS"
    ],
    "inputDomain": "finite poll,discharge,lakeVolume>=0",
    "outputDomain": "loss in [0,WATER_FORMULAS.maxQualityLoss]"
  },
  "waterSupply": {
    "dependencies": [
      "lakeSupplyContribution",
      "round",
      "qualityLoss",
      "condition",
      "STRUCTURE_TYPES",
      "damagedLaborCoverage",
      "WATER_FORMULAS"
    ],
    "inputDomain": "valid region including discharge or flow,water and filter state",
    "outputDomain": "nonnegative rounded supply under valid region invariants"
  },
  "waterBalance": {
    "dependencies": [],
    "inputDomain": "finite nonnegative stock and flows; cells with finite lakeVolume>=0",
    "outputDomain": "finite stock/flow accounting record; no implicit residual"
  },
  "pollutionFraction": {
    "dependencies": [
      "POLLUTION_RULES"
    ],
    "inputDomain": "valid region discharge/lakeVolume>=0; lake defaults to c.lake",
    "outputDomain": "fraction in [0,POLLUTION_RULES.transportShare]"
  },
  "pollutionBalance": {
    "dependencies": [],
    "inputDomain": "regions with nonnegative poll; finite nonnegative emission/removal/decay/export",
    "outputDomain": "finite stock/flow accounting record"
  },
  "productiveEnvironment": {
    "dependencies": [
      "PRODUCTION_FACTORS",
      "condition"
    ],
    "inputDomain": "valid region normalized stress,flood,condition; conflict flag; initial>=0 default 1",
    "outputDomain": "factor in [0,initial] for normalized region"
  },
  "legacyProductionWork": {
    "dependencies": [
      "productiveEnvironment",
      "PRODUCTION_FACTORS"
    ],
    "inputDomain": "valid region pop,initialPop>=0",
    "outputDomain": "factor in [0,1]"
  },
  "activeIndustryEmission": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "techValue",
      "orientationFactor",
      "damagedLaborCoverage",
      "condition"
    ],
    "inputDomain": "valid world,region and nonnegative materialThroughput in material mode",
    "outputDomain": "nonnegative pollution/cycle; mode-specific"
  },
  "filterRemoval": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "damagedLaborCoverage",
      "condition",
      "techValue"
    ],
    "inputDomain": "valid world,region; raw pollution>=0",
    "outputDomain": "removal in [0,raw]"
  },
  "staffedFoodOutput": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "techValue",
      "damagedLaborCoverage",
      "orientationFactor",
      "eventCropFactor",
      "PRODUCTION_FACTORS"
    ],
    "inputDomain": "valid world/region,subsistence coverage and nonnegative ratio,other",
    "outputDomain": "nonnegative food/cycle; subsistence independent of farm multiplier"
  },
  "materialGoodsOutput": {
    "dependencies": [
      "STRUCTURE_TYPES"
    ],
    "inputDomain": "valid minerals>=0 and nonnegative throughput",
    "outputDomain": "nonnegative integer goods/cycle"
  },
  "materialIndustryIncome": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "PRODUCTION_FACTORS"
    ],
    "inputDomain": "valid region,nonnegative throughput,coverage and factors",
    "outputDomain": "nonnegative funds/cycle"
  },
  "staffedGoodsOutput": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "damagedLaborCoverage"
    ],
    "inputDomain": "valid region,nonnegative ratio,other",
    "outputDomain": "nonnegative integer goods/cycle"
  },
  "staffedIndustryIncome": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "damagedLaborCoverage",
      "PRODUCTION_FACTORS"
    ],
    "inputDomain": "valid region,subsistence coverage and nonnegative ratio,other",
    "outputDomain": "nonnegative funds/cycle"
  },
  "legacyFoodOutput": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "techValue",
      "eventCropFactor",
      "PRODUCTION_FACTORS"
    ],
    "inputDomain": "valid world,region,nonnegative ratio,work",
    "outputDomain": "nonnegative food/cycle"
  },
  "legacyGoodsOutput": {
    "dependencies": [
      "STRUCTURE_TYPES"
    ],
    "inputDomain": "valid region,nonnegative ratio,work",
    "outputDomain": "nonnegative integer goods/cycle"
  },
  "legacyIndustryIncome": {
    "dependencies": [
      "STRUCTURE_TYPES",
      "PRODUCTION_FACTORS"
    ],
    "inputDomain": "valid region,nonnegative ratio,work",
    "outputDomain": "nonnegative funds/cycle"
  },
  "extractionPotential": {
    "dependencies": [
      "productiveEnvironment",
      "MATERIAL_RULES"
    ],
    "inputDomain": "valid region oreDeposit,ore,minerals>=0; workers>=0; other>=0 defaults to productiveEnvironment",
    "outputDomain": "nonnegative ore <= deposit and available stock capacity"
  },
  "mineralConsumption": {
    "dependencies": [
      "MATERIAL_RULES"
    ],
    "inputDomain": "finite desired,stock>=0",
    "outputDomain": "0<=consumed<=min(required,stock),throughput<=desired"
  },
  "mineralBalance": {
    "dependencies": [],
    "inputDomain": "prev/cells valid ore,oreDeposit and current materials counters",
    "outputDomain": "finite stock and flow totals"
  },
  "demand": {
    "dependencies": [
      "materialDemand",
      "need",
      "DEMOGRAPHY"
    ],
    "inputDomain": "valid region; recognized resource food/ore/goods",
    "outputDomain": "nonnegative demand"
  },
  "tradeScore": {
    "dependencies": [
      "market",
      "demand",
      "TRADE_RULES"
    ],
    "inputDomain": "valid region,finite deficit; distance>=0 or unreachable Infinity; resource defaults food",
    "outputDomain": "nonnegative score,zero if unreachable or deficit<=0"
  },
  "tradeSurplus": {
    "dependencies": [
      "TRADE_RULES"
    ],
    "inputDomain": "finite stock,required>=0",
    "outputDomain": "surplus in [0,stock]"
  },
  "tradeTransfer": {
    "dependencies": [],
    "inputDomain": "finite nonnegative surplus; nonnegative finite deficit or Infinity for an unlimited forecast; finite nonnegative capacity entries (empty for local supply)",
    "outputDomain": "transfer>=0 and <=every bound"
  },
  "tradeIncome": {
    "dependencies": [
      "TRADE_RULES"
    ],
    "inputDomain": "finite amount>=0",
    "outputDomain": "nonnegative funds"
  },
  "foreignTradeQuote": {
    "dependencies": [
      "tradeSurplus",
      "FOREIGN_TRADE",
      "round"
    ],
    "inputDomain": "finite stock,required,received,deficit,capacity,cash>=0",
    "outputDomain": "nonnegative amount and payment; stock/deficit/capacity/cash bounded within rounding tolerance"
  },
  "market": {
    "dependencies": [
      "SETTLEMENTS",
      "TRADE_RULES"
    ],
    "inputDomain": "valid region pop,value>=0 and optional settlement role",
    "outputDomain": "nonnegative market index"
  },
  "value": {
    "dependencies": [
      "round",
      "clamp",
      "TRADE_RULES"
    ],
    "inputDomain": "valid region and world edges",
    "outputDomain": "index in [0,100]"
  },
  "probability": {
    "dependencies": [
      "catalog",
      "EVENT_RULES",
      "probClamp",
      "war20",
      "relation20",
      "toCycle",
      "probabilityByPressure",
      "eventPressure"
    ],
    "inputDomain": "known event; valid context default {}; recognized diplomatic relation for war",
    "outputDomain": "probability in [0,1]; zero if ineligible or cooldown"
  },
  "expansionProbability": {
    "dependencies": [
      "probability",
      "expansionSaturation"
    ],
    "inputDomain": "known event,eligible context,demand and viability in [0,1],missingCount>=0,known policy,priorCount>=0 default 0",
    "outputDomain": "probability in [0,1]; zero if missing or off"
  },
  "expansionSaturation": {
    "dependencies": [
      "EXPANSION_SATURATION_STEP"
    ],
    "inputDomain": "integer priorCount>=0",
    "outputDomain": "factor in (0,1]"
  },
  "probabilityByPressure": {
    "dependencies": [
      "DYNAMIC_PROBABILITY_RULES"
    ],
    "inputDomain": "finite p in [0,1]; nonfinite pressure treated as neutral",
    "outputDomain": "probability in [0,1]; invalid p throws"
  },
  "eventPressure": {
    "dependencies": [
      "EVENT_PRESSURE_FORMULAS"
    ],
    "inputDomain": "event id and valid observed context; missing observations handled by per-event formula",
    "outputDomain": "finite pressure for valid context; not necessarily bounded before probability clamp"
  },
  "centeredEventExposure": {
    "dependencies": [
      "DYNAMIC_PROBABILITY_RULES"
    ],
    "inputDomain": "finite exposure value",
    "outputDomain": "signed exposure; not a probability"
  },
  "scienceOfferWeight": {
    "dependencies": [
      "SCIENCE_OFFER_RULES",
      "clamp"
    ],
    "inputDomain": "finite rarityWeight>0 and finite pressure",
    "outputDomain": "positive weight; not a normalized probability"
  },
  "migrationTravelRisk": {
    "dependencies": [
      "MIGRATION_RULES",
      "clamp"
    ],
    "inputDomain": "object with mountain,road flags and finite lakeExposure,flood",
    "outputDomain": "nonnegative factors and risk capped by maxRisk"
  },
  "journeyFatalities": {
    "dependencies": [],
    "inputDomain": "integer people>=0,risk in [0,1],draw in [0,1)",
    "outputDomain": "integer deaths in [0,people]"
  },
  "droughtCalendar": {
    "dependencies": [
      "RULES",
      "CLIMATE_LEGACY"
    ],
    "inputDomain": "nonnegative integer seed and cycle; valid cadence/duration parameters",
    "outputDomain": "phase -1 or valid cycle index; nonnegative wait and factor"
  },
  "floodCalendar": {
    "dependencies": [
      "RULES",
      "CLIMATE_LEGACY"
    ],
    "inputDomain": "nonnegative integer next cycle; integer seed; positive cadence",
    "outputDomain": "phase in [0,floodEvery)"
  },
  "infrastructureDamage": {
    "dependencies": [
      "RULES",
      "INFRASTRUCTURE_RULES"
    ],
    "inputDomain": "finite turn>=0,scarcity/flood normalized or absent,conflict flag,techFactor>=0",
    "outputDomain": "nonnegative damage before final condition clamp"
  },
  "socialUnrest": {
    "dependencies": [
      "RULES",
      "clamp",
      "SOCIETY_RULES"
    ],
    "inputDomain": "integer pop>=0 and finite normalized unrest,scarcity,loss,contagion,crowd",
    "outputDomain": "unrest in [0,1],zero without population"
  },
  "researchProgress": {
    "dependencies": [
      "RULES",
      "SCIENCE_RULES"
    ],
    "inputDomain": "finite healthy>=0",
    "outputDomain": "positive rate (baseline minimum)"
  },
  "scienceOpportunityContext": {
    "dependencies": [
      "ownedCells",
      "clamp",
      "qualityLoss",
      "neighbors"
    ],
    "inputDomain": "valid world,region diagnostics if present,neighbor graph",
    "outputDomain": "six pressures in [0,1] under valid world invariants"
  },
  "terrainHill": {
    "dependencies": [
      "WORLD_RULES"
    ],
    "inputDomain": "finite grid coordinates",
    "outputDomain": "height in (0,WORLD_RULES.hillAmplitude] except numerical underflow to 0"
  },
  "terrainHeight": {
    "dependencies": [
      "N",
      "WORLD_RULES"
    ],
    "inputDomain": "valid grid row integer,finite hill,draw in [0,1)",
    "outputDomain": "integer height; not universally nonnegative"
  },
  "terrainRain": {
    "dependencies": [
      "WORLD_RULES"
    ],
    "inputDomain": "draw in [0,1)",
    "outputDomain": "integer rain from WORLD_RULES.rainBase to base+variation-1"
  },
  "expansionDemand": {
    "dependencies": [
      "clamp",
      "needForExpansion"
    ],
    "inputDomain": "valid region,known expansion type,housing>=0,valid rules with housingThreshold<1 and stockHorizon>0",
    "outputDomain": "demand in [0,1]"
  },
  "expansionEligibility": {
    "dependencies": [
      "EXPANSION_TYPES",
      "EXPANSION_POLICIES",
      "EXPANSION_RULES",
      "STRUCTURE_SCALE",
      "allocateLabor",
      "LABOR",
      "need",
      "STRUCTURE_TYPES",
      "expansionDemand",
      "MATERIAL_RULES",
      "extractionPotential",
      "catalog"
    ],
    "inputDomain": "valid expansion world/account/region,known type,validated quote or absent,space and validation result",
    "outputDomain": "context, demand in [0,1],missing reasons; read-only"
  },
  "regionalSameTypeCount": {
    "dependencies": [],
    "inputDomain": "region or nullish; structure list if present,known type",
    "outputDomain": "nonnegative integer count"
  },
  "difficultyWear": {
    "dependencies": [],
    "inputDomain": "finite base>=0,valid profile with nonnegative wear",
    "outputDomain": "nonnegative wear"
  },
  "difficultyExtraHazard": {
    "dependencies": [],
    "inputDomain": "finite nonnegative mortality components,canonical profile scarcity>=1",
    "outputDomain": "nonnegative extra hazard; not total probability"
  },
  "recruitable": {
    "dependencies": [
      "LABOR"
    ],
    "inputDomain": "integer pop>=0 and soldiers>=0 or absent",
    "outputDomain": "integer eligible workers>=0"
  },
  "campaignFood": {
    "dependencies": [
      "MILITARY_RULES"
    ],
    "inputDomain": "integer soldiers>=0",
    "outputDomain": "nonnegative food/cycle"
  },
  "militaryStrength": {
    "dependencies": [
      "clamp",
      "condition",
      "need"
    ],
    "inputDomain": "valid region and finite supply,nonnegative soldiers and water,normalized stress,flood,condition",
    "outputDomain": "nonnegative strength <=soldiers under valid region invariants"
  },
  "battleLosses": {
    "dependencies": [
      "MILITARY_RULES"
    ],
    "inputDomain": "integer n>=0,finite nonnegative own,other strength",
    "outputDomain": "integer losses in [0,n]"
  },
  "orientationFactor": {
    "dependencies": [
      "orientationBranch",
      "civilizationAccount"
    ],
    "inputDomain": "valid world,known effect id,valid owner or default actor",
    "outputDomain": "neutral 1 or canonical branch factor"
  },
  "secessionFunds": {
    "dependencies": [
      "round"
    ],
    "inputDomain": "finite funds>=0 at accounting precision,integer 0<=residents<=totalResidents,totalResidents>0",
    "outputDomain": "rounded transfer in [0,funds] at accounting precision"
  },
  "warInitiativeChance": {
    "dependencies": [
      "MILITARY_AI_RULES",
      "clamp"
    ],
    "inputDomain": "finite readiness,scarcity,pressure",
    "outputDomain": "probability in [0,maxInitiative]"
  },
  "battleChance": {
    "dependencies": [
      "militaryStrength",
      "MILITARY_RULES"
    ],
    "inputDomain": "valid attacker/defender regions and finite supplies",
    "outputDomain": "nonnegative strengths,p in [0,1],zero if attack or supply insufficient"
  },
  "successionPressure": {
    "dependencies": [
      "clamp"
    ],
    "inputDomain": "valid region with finite unrest,scarcity,condition",
    "outputDomain": "pressure in [0,1]"
  },
  "secessionChance": {
    "dependencies": [
      "SUCCESSION_RULES",
      "successionPressure"
    ],
    "inputDomain": "valid region with finite unrest,scarcity,condition",
    "outputDomain": "probability in [0,maxSplitProbability]"
  },
  "mutationChance": {
    "dependencies": [
      "MUTATION_RULES"
    ],
    "inputDomain": "boolean unlocked,integer knowledge>=0",
    "outputDomain": "zero if unlocked or no knowledge,otherwise canonical rate"
  },
  "shortestNetworkPaths": {
    "dependencies": [
      "TinyQueue"
    ],
    "inputDomain": "positive integer size,valid endpoints and from index,finite nonnegative edge costs",
    "outputDomain": "distances>=0 or intentional Infinity for unreachable; predecessor nullable"
  },
  "route": {
    "dependencies": [],
    "inputDomain": "acyclic predecessor array of null or {a:regionId,e:edgeId} records; valid destination",
    "outputDomain": "ordered edge IDs; empty route for origin or unreachable"
  }
});
const FORMULA_OPTIONAL_INPUTS=Object.freeze({"assignedStructureLabor":["remaining"],"pollutionFraction":["lake"],"productiveEnvironment":["initial"],"extractionPotential":["other"],"tradeScore":["res"],"probability":["s"],"expansionProbability":["priorCount"],"orientationFactor":["ownerId"]});
// CE01 advance 2: explicit source locators for shared helpers and non-indexed dependencies.
// These are supporting contracts, not additional game coefficients or a new execution engine.
const FORMULA_AUXILIARY_CONTRACTS=Object.freeze({
  "ISLAND_MASTERY_MULTIPLIER": {
    "id": "ISLAND_MASTERY_MULTIPLIER",
    "source": "formulas/civilizaciones.js",
    "dependencies": [],
    "role": "scale the improvement of a deepened island branch",
    "kind": "supportingCatalog"
  },
  "deepenedOrientationFactor": {
    "id": "deepenedOrientationFactor",
    "source": "formulas/civilizaciones.js",
    "dependencies": ["ISLAND_MASTERY_MULTIPLIER"],
    "role": "scale the change relative to the neutral multiplier",
    "kind": "supportingCalculation",
    "unit": "branch multiplier -> advanced branch multiplier"
  },
  "islandPollutionBand": {
    "id": "islandPollutionBand",
    "source": "formulas/contaminacion.js",
    "dependencies": [
      "ISLAND_POLLUTION_RULES"
    ],
    "role": "presentation band of accumulated exposure",
    "kind": "supportingCalculation",
    "unit": "exposure ratio -> optional band ID"
  },
  "pollutionTransportFraction": {
    "id": "pollutionTransportFraction",
    "source": "formulas/contaminacion.js",
    "dependencies": [
      "hasSurfaceWater",
      "pollutionFraction"
    ],
    "role": "share of contaminant allowed to flow onward",
    "kind": "supportingCalculation",
    "unit": "cell and river-only flag -> ratio"
  },
  "hasSurfaceWater": {
    "id": "hasSurfaceWater",
    "source": "formulas/contaminacion.js",
    "dependencies": [
      "WATER_FORMULAS"
    ],
    "role": "whether a cell has a lake or river flow",
    "kind": "supportingRead",
    "unit": "cell -> boolean"
  },
  "usesEventWater": {
    "id": "usesEventWater",
    "source": "formulas/contaminacion.js",
    "dependencies": [],
    "role": "whether water acts through events in the chosen map",
    "kind": "supportingRead",
    "unit": "map type -> boolean"
  },
  "ISLAND_POLLUTION_RULES": {
    "id": "ISLAND_POLLUTION_RULES",
    "source": "formulas/contaminacion.js",
    "dependencies": [],
    "role": "island pollution thresholds, exposure and crop penalty",
    "kind": "supportingCatalog"
  },
  "ISLAND_ECONOMY_RULES": {
    "id": "ISLAND_ECONOMY_RULES",
    "source": "formulas/costos.js",
    "dependencies": [],
    "role": "island construction payment and regional reserve policy",
    "kind": "supportingCatalog"
  },
  "islandFoodPrice": {
    "id": "islandFoodPrice",
    "source": "formulas/costos.js",
    "dependencies": ["ISLAND_ECONOMY_RULES"],
    "role": "alternative quote from an existing construction price",
    "kind": "supportingCalculation",
    "unit": "construction type and funds -> food units or unavailable"
  },
  "islandFoodSpendable": {
    "id": "islandFoodSpendable",
    "source": "formulas/costos.js",
    "dependencies": ["ISLAND_ECONOMY_RULES", "need"],
    "role": "regional food surplus after reserving the upcoming ration",
    "kind": "supportingCalculation",
    "unit": "regional stock and demand -> spendable food units"
  },
  "N": {
    "id": "N",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "grid dimension",
    "kind": "parameter",
    "unit": "grid side"
  },
  "clamp": {
    "id": "clamp",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "bounded numeric value",
    "kind": "numericUtility",
    "unit": "same unit as input; finite ordered bounds"
  },
  "round": {
    "id": "round",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "round to accounting precision",
    "kind": "numericUtility",
    "unit": "same unit; accounting precision 0.1"
  },
  "neighbors": {
    "id": "neighbors",
    "source": "datos/base.js",
    "dependencies": [
      "HISTORICAL_GEOGRAPHY"
    ],
    "role": "query geographic adjacency; historical graph default",
    "kind": "utility",
    "unit": "region ID, graph -> adjacent region IDs"
  },
  "geographicGraph": {
    "id": "geographicGraph",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "validate finite symmetric geographic adjacency",
    "kind": "utility",
    "unit": "adjacency lists -> immutable validated graph"
  },
  "rectangularGraph": {
    "id": "rectangularGraph",
    "source": "datos/base.js",
    "dependencies": [
      "geographicGraph"
    ],
    "role": "historical ordered rectangular adjacency generator",
    "kind": "utility",
    "unit": "width and height in regions -> graph"
  },
  "HISTORICAL_GEOGRAPHY": {
    "id": "HISTORICAL_GEOGRAPHY",
    "source": "datos/base.js",
    "dependencies": [
      "N",
      "rectangularGraph"
    ],
    "role": "historical compatibility graph",
    "kind": "utility",
    "unit": "validated adjacency lists"
  },
  "EVENT_RULES": {
    "id": "EVENT_RULES",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "canonical event parameters",
    "kind": "supportingCatalog"
  },
  "relation20": {
    "id": "relation20",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "reserved relationship probabilities",
    "kind": "supportingCatalog"
  },
  "war20": {
    "id": "war20",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "reserved doctrine probabilities",
    "kind": "supportingCatalog"
  },
  "toCycle": {
    "id": "toCycle",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "convert horizon probability to per-cycle under constant independent risk",
    "kind": "random",
    "unit": "horizon probability -> cycle probability, positive horizon"
  },
  "probClamp": {
    "id": "probClamp",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "clamp probability",
    "kind": "numericUtility",
    "unit": "finite scalar -> [0,1]"
  },
  "rows": {
    "id": "rows",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "canonical event rows",
    "kind": "supportingCatalog"
  },
  "uniform": {
    "id": "uniform",
    "source": "probabilidades/catalogo.js",
    "dependencies": [],
    "role": "seeded draw in [0,1)",
    "kind": "random",
    "unit": "seed, cycle, event ID, target -> draw in [0,1)"
  },
  "propose": {
    "id": "propose",
    "source": "probabilidades/catalogo.js",
    "dependencies": [
      "probability",
      "uniform",
      "catalog"
    ],
    "role": "event proposal without applying effects",
    "kind": "random",
    "unit": "seed and eligible context -> proposal, does not mutate world"
  },
  "EXPANSION_POLICIES": {
    "id": "EXPANSION_POLICIES",
    "source": "datos/expansion.js",
    "dependencies": [],
    "role": "policy catalogue",
    "kind": "supportingCatalog"
  },
  "EXPANSION_RULES": {
    "id": "EXPANSION_RULES",
    "source": "datos/expansion.js",
    "dependencies": [],
    "role": "expansion parameters",
    "kind": "supportingCatalog"
  },
  "EXPANSION_TYPES": {
    "id": "EXPANSION_TYPES",
    "source": "datos/expansion.js",
    "dependencies": [],
    "role": "expansion definitions",
    "kind": "supportingCatalog"
  },
  "SETTLEMENTS": {
    "id": "SETTLEMENTS",
    "source": "ambientes/catalogo.js",
    "dependencies": [],
    "role": "settlement parameters",
    "kind": "supportingCatalog"
  },
  "STRUCTURE_SCALE": {
    "id": "STRUCTURE_SCALE",
    "source": "datos/entidades.js",
    "dependencies": [],
    "role": "scale catalogue",
    "kind": "supportingCatalog"
  },
  "STRUCTURE_TYPES": {
    "id": "STRUCTURE_TYPES",
    "source": "datos/entidades.js",
    "dependencies": [],
    "role": "capacity catalogue",
    "kind": "supportingCatalog"
  },
  "TinyQueue": {
    "id": "TinyQueue",
    "source": "sistemas/tinyqueue.js",
    "dependencies": [],
    "role": "priority queue helper; ISC",
    "kind": "algorithmUtility",
    "unit": "priority queue"
  },
  "RULES": {
    "id": "RULES",
    "source": "datos/reglas.js",
    "dependencies": [
      "INFRASTRUCTURE_RULES",
      "SERVICE_COSTS",
      "CLIMATE_LEGACY",
      "POLLUTION_RULES",
      "EVENT_RULES",
      "SOCIETY_RULES",
      "SCIENCE_RULES"
    ],
    "role": "compatibility facade, not second editable source",
    "kind": "compatibilityFacade",
    "unit": "canonical parameter references"
  },
  "TECH_EFFECTS": {
    "id": "TECH_EFFECTS",
    "source": "datos/reglas.js",
    "dependencies": [],
    "role": "technology effect catalogue",
    "kind": "supportingCatalog"
  },
  "techValue": {
    "id": "techValue",
    "source": "datos/reglas.js",
    "dependencies": [
      "civilizationAccount",
      "TECH_EFFECTS"
    ],
    "role": "read technology modifier",
    "kind": "supportingRead"
  },
  "civilizationAccount": {
    "id": "civilizationAccount",
    "source": "sistemas/civilizaciones.js",
    "dependencies": [],
    "role": "read canonical account",
    "kind": "supportingRead"
  },
  "ownedCells": {
    "id": "ownedCells",
    "source": "sistemas/civilizaciones.js",
    "dependencies": [],
    "role": "read owned regions",
    "kind": "supportingRead"
  },
  "condition": {
    "id": "condition",
    "source": "sistemas/infraestructura.js",
    "dependencies": [],
    "role": "read regional condition or default 1",
    "kind": "supportingRead"
  },
  "staffed": {
    "id": "staffed",
    "source": "sistemas/infraestructura.js",
    "dependencies": [
      "PRODUCTION_FACTORS"
    ],
    "role": "historical workforce factor",
    "kind": "supportingRead"
  },
  "laborCoverage": {
    "id": "laborCoverage",
    "source": "sistemas/trabajadores.js",
    "dependencies": [
      "staffed"
    ],
    "role": "read labor coverage",
    "kind": "supportingRead"
  },
  "liveStructures": {
    "id": "liveStructures",
    "source": "sistemas/entidades.js",
    "dependencies": [],
    "role": "filter operational entities",
    "kind": "supportingRead"
  },
  "damagedLaborCoverage": {
    "id": "damagedLaborCoverage",
    "source": "sistemas/entidades.js",
    "dependencies": [
      "laborCoverage",
      "liveStructures",
      "conditionedLaborCoverage"
    ],
    "role": "effective labor coverage",
    "kind": "supportingRead"
  },
  "lakeSupplyContribution": {
    "id": "lakeSupplyContribution",
    "source": "formulas/ambiente.js",
    "dependencies": ["WATER_FORMULAS"],
    "role": "gross local stored-water contribution; shared supply and withdrawal",
    "kind": "supportingRead"
  },
  "qualityLoss": {
    "id": "qualityLoss",
    "source": "sistemas/economia.js",
    "dependencies": [
      "waterQualityLoss"
    ],
    "role": "regional water quality loss",
    "kind": "supportingRead"
  },
  "materialDemand": {
    "id": "materialDemand",
    "source": "sistemas/materiales.js",
    "dependencies": [
      "MATERIAL_RULES"
    ],
    "role": "ore demand",
    "kind": "supportingRead"
  },
  "needForExpansion": {
    "id": "needForExpansion",
    "source": "sistemas/expansion.js",
    "dependencies": [
      "demand"
    ],
    "role": "resource demand for expansion",
    "kind": "supportingRead"
  },
  "ORIENTATIONS": {
    "id": "ORIENTATIONS",
    "source": "datos/orientaciones.js",
    "dependencies": [],
    "role": "orientation catalogue",
    "kind": "supportingCatalog"
  },
  "orientationBranch": {
    "id": "orientationBranch",
    "source": "datos/orientaciones.js",
    "dependencies": [
      "ORIENTATIONS"
    ],
    "role": "read branch",
    "kind": "supportingRead"
  },
  "eventActive": {
    "id": "eventActive",
    "source": "sistemas/eventos.js",
    "dependencies": [],
    "role": "read active event",
    "kind": "supportingRead"
  },
  "eventCropFactor": {
    "id": "eventCropFactor",
    "source": "sistemas/eventos.js",
    "dependencies": [
      "eventActive",
      "eventParameter"
    ],
    "role": "conditional crop multiplier",
    "kind": "supportingRead"
  },
  "eventParameter": {
    "id": "eventParameter",
    "source": "datos/eventos.js",
    "dependencies": [
      "EVENT_RUNTIME",
      "EVENT_EFFECTS",
      "EVENT_RULES"
    ],
    "role": "resolve runtime event parameter",
    "kind": "supportingRead"
  },
  "EVENT_RUNTIME": {
    "id": "EVENT_RUNTIME",
    "source": "datos/eventos.js",
    "dependencies": [],
    "role": "runtime event links",
    "kind": "supportingCatalog"
  },
  "EVENT_EFFECTS": {
    "id": "EVENT_EFFECTS",
    "source": "datos/eventos.js",
    "dependencies": [],
    "role": "event effect declarations",
    "kind": "supportingCatalog"
  },
  "COUNT": {
    "id": "COUNT",
    "source": "datos/base.js",
    "dependencies": [
      "N"
    ],
    "role": "number of grid regions",
    "kind": "parameter",
    "unit": "regions"
  },
  "MAX": {
    "id": "MAX",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "simulation horizon",
    "kind": "parameter",
    "unit": "cycles"
  },
  "clone": {
    "id": "clone",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "JSON-compatible state copy",
    "kind": "utility",
    "unit": "JSON-compatible data"
  },
  "rng": {
    "id": "rng",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "legacy seeded sequential random stream",
    "kind": "random",
    "unit": "uint32 seed -> generator of draws in [0,1)"
  },
  "key": {
    "id": "key",
    "source": "datos/base.js",
    "dependencies": [],
    "role": "canonical undirected route identifier",
    "kind": "utility",
    "unit": "region IDs -> edge ID"
  },
  "MIGRATION_PROBABILITY_META": {
    "id": "MIGRATION_PROBABILITY_META",
    "source": "probabilidades/migracion.js",
    "dependencies": [],
    "role": "parameter-unit and horizon declarations",
    "kind": "metadata",
    "unit": "structured unit/horizon declarations"
  },
  "migrationParameterIndex": {
    "id": "migrationParameterIndex",
    "source": "probabilidades/migracion.js",
    "dependencies": [
      "MIGRATION_PROBABILITY_META",
      "MIGRATION_RULES"
    ],
    "role": "migration parameter registry projection",
    "kind": "metadata",
    "unit": "structured parameter cards"
  }
});
// CE02 schema groups: paths | units | range | horizon. No copied parameter values.
const PARAMETER_CATALOG_SCHEMAS=Object.freeze({
  "B": [
    "*.visualId *.name *.description|text|text|definition",
    "*.cost|funds|positive|order",
    "*.time|cycles|positiveInteger|construction"
  ],
  "CONSTRUCTION_TERRAIN_RULES": [
    "freeHeight|terrainHeight|nonnegative|order",
    "heightDivisor roadSlopeDivisor|terrainHeight|positive|order",
    "roadDelayThreshold|multiplier|positive|construction"
  ],
  "AUTOMATIC_COST_STEP": [
    "$|multiplierIncrement/installation|nonnegative|automaticOrder"
  ],
  "SERVICE_COSTS": [
    "repairCost reliefCost|funds|positive|order",
    "scienceCost|funds/cycle|positive|cycle"
  ],
  "CONSTRUCTION_WORK_PER_TICK": [
    "$|cyclesOfWork/cycle|positiveInteger|cycle"
  ],
  "LABOR": [
    "participation subsistenceShare|fraction|unit|cycle",
    "workers.*|people/capacityUnit|positiveInteger|cycle",
    "priority|sectorId[]|idList|cycle"
  ],
  "DEMOGRAPHY": [
    "base scarcity chronic pollution crowd|hazardCoefficient/cycle|unit|cycle",
    "criticalThreshold|stressRatio|unit|cycle",
    "criticalFactor|hazardCoefficient/cycle|nonnegative|cycle",
    "birthRate|birthRate/cycle|unit|cycle",
    "stressMemory stressDeficit stressPollution birthPollution|coefficient|unit|cycle",
    "housingBirthFactor|housingMultiplier|positive|cycle",
    "foodStockLimit|food|positive|afterConsumption",
    "goodsStockLimit|goods|positive|afterConsumption",
    "residentsPerEssentialUnit|residents/essentialUnit|positive|cycle",
    "residentsPerGoodsUnit|residents/goods|positive|cycle"
  ],
  "WATER_FORMULAS": [
    "evaporation|water/sqrt(capacity)/cycle|nonnegative|cycle",
    "floodDivisor|ratio|positive|cycle",
    "qualityDischargeFactor qualityLakeFactor|dilutionCoefficient|nonnegative|cycle",
    "qualityBuffer|pollutionDilutionUnits|positive|cycle",
    "maxQualityLoss conditionSupplyFloor|fraction|unit|cycle",
    "baseSupply lakeSupplyLimit|water|nonnegative|cycle",
    "dischargeSupplyFactor|water/dischargeUnit|nonnegative|cycle",
    "riverFlowThreshold|water/cycle|nonnegative|eligibility",
    "floodNoticeThreshold pollutedMarkerThreshold|ratio|unit|observation"
  ],
  "POLLUTION_RULES": [
    "wasteLeak wasteRetention decayShare transportShare wasteFromEmissionShare|fraction|unit|cycle"
  ],
  "PRODUCTION_FACTORS": [
    "stress conflict flood|fraction|unit|cycle",
    "fertilityDivisor|fertilityIndex/food|positive|cycle",
    "legacyWorkPopulationShare|fraction|unitPositive|cycle",
    "subsistenceIncomeDivisor|residents/funds|positive|cycle"
  ],
  "MATERIAL_RULES": [
    "depositMultiplier|ore/mineralIndex|nonnegative|initialization",
    "stockLimit|ore|positive|cycle",
    "extractionPerWorker|ore/worker/cycle|nonnegative|cycle",
    "orePerCapacity|ore/capacityUnit/cycle|positive|cycle"
  ],
  "TRADE_RULES": [
    "reserve|resourceUnit|nonnegative|transfer",
    "domesticIncomePerUnit|funds/resourceUnit|nonnegative|transfer",
    "distanceExponent|exponent|nonnegative|transfer",
    "marketResidentsPerUnit|residents/marketIndex|positive|transfer",
    "marketValueWeight|marketIndex/valueIndex|nonnegative|transfer",
    "fertilityWeight mineralWeight accessWeight stabilityWeight connectionWeight|indexWeight|unit|cycle",
    "connectionValue|valueIndex/route|nonnegative|cycle",
    "baseRouteCapacity|resourceUnit/cycle|positive|cycle"
  ],
  "FOREIGN_TRADE": [
    "price|funds/resourceUnit|positive|transfer"
  ],
  "catalog": [
    "*.id|eventId|text|definition",
    "*.scope|scope|scope|definition",
    "*.base|probability|unit|rowClock",
    "*.requires|conditionId[]|idList|eligibility",
    "*.cooldown|cycles|nonnegativeInteger|afterEvent",
    "*.effect|text|text|definition",
    "*.visualId|visualId|text|definition",
    "*.clock|clock|clock|definition"
  ],
  "EXPANSION_SATURATION_STEP": [
    "$|multiplierIncrement/installation|nonnegative|proposal"
  ],
  "DYNAMIC_PROBABILITY_RULES": [
    "sensitivity|oddsLogCoefficient|nonnegative|eligibleDraw",
    "neutralExposure|exposureRatio|unit|eligibleDraw",
    "maxPressure|signedIndexMagnitude|positive|eligibleDraw",
    "rainReference|water/cycle|positive|eligibleDraw",
    "slopeReference|terrainHeight|positive|eligibleDraw"
  ],
  "EVENT_PRESSURE_FORMULAS": [
    "*|contextToSignedIndex|function|eligibleDraw"
  ],
  "SCIENCE_OFFER_RULES": [
    "sensitivity|weightLogCoefficient|nonnegative|offer",
    "neutral|pressureRatio|unit|offer"
  ],
  "MIGRATION_RULES": [
    "departureShare|fraction|unit|departure",
    "interval|cycles|positiveInteger|departure",
    "baseDuration|cycles|positiveInteger|journey",
    "roughDuration|cycles|nonnegativeInteger|journey",
    "mountainRisk lakeRisk floodRisk maxRisk|probability|unit|arrival",
    "roadProtection|multiplier|unit|arrival",
    "remainsDecay|fraction|unit|cycle",
    "sanitaryRatio|ratio|positive|cycle",
    "sanitaryMinRemains|residents|nonnegativeInteger|cycle",
    "sanitaryWaterLoss|fraction|unit|cycle",
    "sanitaryHazard|riskIncrement|unit|cycle",
    "autoInterval|cycles|positiveInteger|expansion"
  ],
  "MORTALITY_PROFILES": [
    "*.name|text|text|definition",
    "*.multiplier|hazardMultiplier|positive|cycle",
    "*.labOnly|boolean|boolean|definition",
    "*.until|cycles|positiveInteger|cycle"
  ],
  "CLIMATE_LEGACY": [
    "floodEvery droughtEvery|cycles|positiveInteger|calendar",
    "floodDuration droughtDuration|cycles|positiveInteger|event",
    "floodFactor|rainMultiplier|positive|cycle",
    "floodThreshold|dischargeRatio|positive|cycle",
    "droughtStart|cycles|nonnegativeInteger|calendar",
    "droughtFactor|rainMultiplier|unit|cycle",
    "warning|cycles|nonnegativeInteger|calendar",
    "droughtSeedSpan floodSeedSpan|cycles|positiveInteger|calendar",
    "firstFloodAfter floodWarningLead|cycles|nonnegativeInteger|calendar",
    "rainMinimumFactor rainVariation|multiplier|nonnegative|cycle"
  ],
  "INFRASTRUCTURE_RULES": [
    "wear conflictWear floodWear|conditionCoefficient/cycle|unit|cycle",
    "repairGain|conditionIncrement|unitPositive|repair",
    "wearRampCycles|cycles|positiveInteger|cycle",
    "scarcityWearShare criticalConditionWarning|fraction|unit|cycle",
    "regionalRepairThreshold|fraction|unitPositive|repair"
  ],
  "SOCIETY_RULES": [
    "unrestRate unrestDecay|coefficient|unit|cycle",
    "unrestThreshold flightThreshold|ratio|unit|cycle",
    "flightRate|fraction|unit|departure",
    "reliefEffect|unrestReduction|unit|relief",
    "flightPopulationThreshold flightCollapsePressure flightUnrestTolerance flightScarcityTolerance|ratio|unit|departure",
    "reliefFood|food|positive|relief",
    "lossUnrestFactor contagionUnrestFactor crowdUnrestFactor stabilityRecoveryFactor|coefficient|unit|cycle",
    "flightSlopeDivisor|terrainHeight|positive|departure",
    "exitAfterCycle|cycles|nonnegativeInteger|departure",
    "exitPressure|ratio|unit|departure",
    "exitBudgetDivisor|divisor|positive|departure"
  ],
  "SCIENCE_RULES": [
    "scienceRate|multiplier|positive|cycle",
    "minimumProgress|sciencePoints/cycle|positive|cycle",
    "healthyResidentsPerPoint|residents/point|positive|cycle",
    "offerCount|technologyCount|positiveInteger|offer"
  ],
  "WORLD_RULES": [
    "hillAmplitude coastHeight inlandHeight inlandRowHeight inlandVariation|terrainHeight|nonnegative|initialization",
    "hillWidth|gridDistanceSquared|positive|initialization",
    "coastVariation|terrainHeight|positiveInteger|initialization",
    "rainBase|water/cycle|nonnegativeInteger|initialization",
    "rainVariation|water/cycle|positiveInteger|initialization",
    "mountainPopulation basePopulation|residents|positiveInteger|initialization",
    "populationVariation|residents|positiveInteger|initialization",
    "housingMultiplier|multiplier|positive|initialization",
    "lakeDepthDivisor|terrainHeight/water|positive|initialization",
    "lakeInitialFill|fraction|unit|initialization",
    "initialFood initialGoods|resourceUnit|nonnegative|initialization",
    "initialFunds|funds|nonnegative|initialization",
    "valleyFlowThreshold|water/cycle|nonnegative|initialization"
  ],
  "DIFFICULTIES": [
    "*.wear *.scarcity|multiplier|atLeastOne|cycle"
  ],
  "MILITARY_RULES": [
    "recruitCost|funds/soldier|positive|order",
    "extraFoodPerSoldier|food/soldier/cycle|positive|cycle",
    "minSupply|supplyRatio|unit|battle",
    "terrainDefense|strengthMultiplierIncrement|nonnegative|battle",
    "civilResistance|strength/resident|nonnegative|battle",
    "baseLoss maxLoss|fraction|unit|battle"
  ],
  "MILITARY_AI_RULES": [
    "interval|cycles|positiveInteger|decision",
    "campaignThreshold|probabilityThreshold|unit|decision",
    "maxInitiative|probability|unit|eligibleDecision",
    "baselineOpportunity|ratio|unit|eligibleDecision",
    "recruitableShareDivisor|divisor|positive|decision"
  ],
  "SUCCESSION_RULES": [
    "interval|cycles|positiveInteger|decision",
    "maxSplitProbability|probability|unit|eligibleSuccession"
  ],
  "MUTATION_RULES": [
    "probabilityPerDiscovery|probability|unit|eligibleDiscovery"
  ]
});
function parameterCatalogContract(id,graph){const groups=PARAMETER_CATALOG_SCHEMAS[id];if(!groups)return {};const parameterSchema=Object.fromEntries(groups.flatMap(row=>{const [keys,unit,range,horizon]=row.split('|');return keys.split(' ').map(k=>[k,{unit,range,horizon}]);}));return {parameterSchema,declaredConsumerIds:Object.values(graph).filter(n=>n.dependencies.includes(id)).map(n=>n.id).sort(),parameterStatus:'sourceSchemaIndexedRuntimeValidationPending'};}
const FORMULA_CATALOG_DEPENDENCIES=Object.freeze({"catalog":["rows"],"EVENT_PRESSURE_FORMULAS":["DYNAMIC_PROBABILITY_RULES","EVENT_RULES","centeredEventExposure","probClamp"]});
function formulaDependencyGraph(){const indexed=Object.fromEntries(Object.values(FORMULA_DOMAINS).flatMap(d=>d.symbols.map(id=>[id,{id,source:d.source,dependencies:FORMULA_CONTRACT_DETAILS[id]?.dependencies??FORMULA_CATALOG_DEPENDENCIES[id]??[],kind:FORMULA_SIGNATURES[id]?'calculation':'parameterCatalog'}])));return {...FORMULA_AUXILIARY_CONTRACTS,...indexed};}
function formulaDependencyClosure(id,graph){const seen=new Set(),pending=[...(graph[id]?.dependencies??[])];while(pending.length){const x=pending.pop();if(seen.has(x))continue;seen.add(x);for(const y of graph[x]?.dependencies??[])pending.push(y);}return [...seen].sort();}
function formulaContractIndex(){const graph=formulaDependencyGraph();return Object.fromEntries(Object.entries(FORMULA_DOMAINS).flatMap(([domain,d])=>d.symbols.map(id=>{const sig=FORMULA_SIGNATURES[id],detail=FORMULA_CONTRACT_DETAILS[id];return [id,{id,domain,systemId:d.systemId,source:d.source,kind:sig?'calculation':'parameterCatalog',inputs:sig?sig.slice(0,-1):[],outputs:sig?[sig.at(-1)]:['canonicalParameters:structured'],status:'indexed',dependencyStatus:detail?'directSourceReviewed':'domainIndexed',...(detail?{...detail,dependencyRefs:detail.dependencies.map(key=>({id:key,source:graph[key]?.source??null})),transitiveDependencyIds:formulaDependencyClosure(id,graph),optionalInputs:FORMULA_OPTIONAL_INPUTS[id]??[],limitsStatus:'sampledRuntimeVerified'}:parameterCatalogContract(id,graph)),testScope:'see pruebas/formulas.cjs and domain tests'}];})));}
