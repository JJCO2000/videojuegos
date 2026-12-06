// Canonical symbol locations, no numerical values.
const FORMULA_DOMAINS=Object.freeze({
  "costs": {
    "systemId": "construction",
    "source": "formulas/costos.js",
    "symbols": [
      "B",
      "CONSTRUCTION_TERRAIN_RULES",
      "constructionCost", "orientedConstructionCost",
      "AUTOMATIC_COST_STEP",
      "automaticConstructionCost",
      "constructionTerrainMultiplier",
      "constructionDuration",
      "SERVICE_COSTS",
      "roadTerrainCost",
      "repairEntityCost",
      "CONSTRUCTION_WORK_PER_TICK",
      "constructionWorkRemaining"
    ]
  },
  "labor": {
    "systemId": "labor",
    "source": "formulas/trabajadores.js",
    "symbols": [
      "LABOR",
      "allocateLabor",
      "assignedStructureLabor",
      "conditionedLaborCoverage"
    ]
  },
  "population": {
    "systemId": "demography",
    "source": "formulas/poblacion.js",
    "symbols": [
      "DEMOGRAPHY",
      "demographicStress",
      "mortalityComponents",
      "demographicHazard",
      "demographicBirthRate",
      "demographicFlows",
      "populationTotal",
      "need"
    ]
  },
  "environment": {
    "systemId": "hydrology",
    "source": "formulas/ambiente.js",
    "symbols": [
      "WATER_FORMULAS",
      "lakeWaterBalance",
      "floodIntensity",
      "waterQualityLoss",
      "waterSupply",
      "waterBalance"
    ]
  },
  "pollution": {
    "systemId": "pollution",
    "source": "formulas/contaminacion.js",
    "symbols": [
      "pollutionFraction",
      "POLLUTION_RULES",
      "pollutionBalance"
    ]
  },
  "production": {
    "systemId": "production",
    "source": "formulas/produccion.js",
    "symbols": [
      "PRODUCTION_FACTORS",
      "productiveEnvironment",
      "legacyProductionWork",
      "activeIndustryEmission",
      "filterRemoval",
      "staffedFoodOutput",
      "materialGoodsOutput",
      "materialIndustryIncome",
      "staffedGoodsOutput",
      "staffedIndustryIncome",
      "legacyFoodOutput",
      "legacyGoodsOutput",
      "legacyIndustryIncome"
    ]
  },
  "materials": {
    "systemId": "materials",
    "source": "formulas/materiales.js",
    "symbols": [
      "MATERIAL_RULES",
      "extractionPotential",
      "mineralConsumption",
      "mineralBalance"
    ]
  },
  "trade": {
    "systemId": "trade",
    "source": "formulas/comercio.js",
    "symbols": [
      "demand",
      "tradeScore",
      "tradeSurplus",
      "tradeTransfer",
      "tradeIncome", "TRADE_RULES", "FOREIGN_TRADE", "foreignTradeQuote",
      "market",
      "value"
    ]
  },
  "eventProbability": {
    "systemId": "events",
    "source": "probabilidades/catalogo.js",
    "symbols": [
      "catalog",
      "probability",
      "expansionProbability",
      "EXPANSION_SATURATION_STEP",
      "expansionSaturation",
      "DYNAMIC_PROBABILITY_RULES",
      "probabilityByPressure",
      "EVENT_PRESSURE_FORMULAS",
      "eventPressure",
      "centeredEventExposure",
      "SCIENCE_OFFER_RULES",
      "scienceOfferWeight"
    ]
  },
  "travelProbability": {
    "systemId": "migration",
    "source": "probabilidades/migracion.js",
    "symbols": [
      "MIGRATION_RULES",
      "MORTALITY_PROFILES",
      "migrationTravelRisk",
      "journeyFatalities"
    ]
  },
  "climate": {
    "systemId": "climate",
    "source": "formulas/clima.js",
    "symbols": [
      "CLIMATE_LEGACY",
      "droughtCalendar",
      "floodCalendar"
    ]
  },
  "infrastructure": {
    "systemId": "infrastructure",
    "source": "formulas/infraestructura.js",
    "symbols": [
      "INFRASTRUCTURE_RULES",
      "infrastructureDamage"
    ]
  },
  "society": {
    "systemId": "society",
    "source": "formulas/sociedad.js",
    "symbols": [
      "SOCIETY_RULES",
      "socialUnrest"
    ]
  },
  "science": {
    "systemId": "science",
    "source": "formulas/ciencia.js",
    "symbols": [
      "SCIENCE_RULES",
      "researchProgress",
      "scienceOpportunityContext"
    ]
  },
  "geography": {
    "systemId": "geography",
    "source": "formulas/geografia.js",
    "symbols": [
      "WORLD_RULES",
      "terrainHill",
      "terrainHeight",
      "terrainRain"
    ]
  },
  "expansion": {
    "systemId": "expansion",
    "source": "formulas/expansion.js",
    "symbols": [
      "expansionDemand",
      "expansionEligibility",
      "regionalSameTypeCount"
    ]
  },
  "difficulty": {
    "systemId": "motor",
    "source": "formulas/dificultad.js",
    "symbols": ["DIFFICULTIES", "difficultyWear", "difficultyExtraHazard"]
  },
  "military": {"systemId":"military","source":"formulas/guerra.js","symbols":["MILITARY_RULES","recruitable","campaignFood","militaryStrength","battleLosses"]},
  "political": {"systemId":"civilizations","source":"formulas/civilizaciones.js","symbols":["orientationFactor","secessionFunds"]},
  "integratedProbability": {"systemId":"civilizations","source":"probabilidades/catalogo.js","symbols":["MILITARY_AI_RULES","warInitiativeChance","battleChance","SUCCESSION_RULES","successionPressure","secessionChance","MUTATION_RULES","mutationChance"]},
  "network": {
    "systemId": "economy",
    "source": "formulas/redes.js",
    "symbols": [
      "shortestNetworkPaths",
      "route"
    ]
  }
});
