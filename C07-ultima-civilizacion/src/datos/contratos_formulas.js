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
    "pressure:normalized",
    "p:probability"
  ],
  "eventPressure": [
    "id:eventId",
    "s:conditionContext",
    "pressure:normalized"
  ],
  "centeredEventExposure": [
    "value:ratio",
    "pressure:normalized"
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
    "draw:probability",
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
function formulaContractIndex(){return Object.fromEntries(Object.entries(FORMULA_DOMAINS).flatMap(([domain,d])=>d.symbols.map(id=>{const sig=FORMULA_SIGNATURES[id];return [id,{id,domain,systemId:d.systemId,source:d.source,kind:sig?'calculation':'parameterCatalog',inputs:sig?sig.slice(0,-1):[],outputs:sig?[sig.at(-1)]:['canonicalParameters:structured'],status:'indexed',dependencyStatus:'domainIndexed',testScope:'see pruebas/formulas.cjs and domain tests'}];})));}
