// Canonical symbol locations, no numerical values.
const FORMULA_DOMAINS=Object.freeze({
  "costs": {
    "systemId": "construction",
    "source": "formulas/costos.js",
    "symbols": [
      "B",
      "constructionCost",
      "constructionTerrainMultiplier",
      "constructionDuration",
      "SERVICE_COSTS",
      "roadTerrainCost",
      "repairEntityCost"
    ]
  },
  "labor": {
    "systemId": "labor",
    "source": "formulas/trabajadores.js",
    "symbols": [
      "LABOR",
      "allocateLabor"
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
      "demographicBirthRate"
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
      "waterSupply"
    ]
  },
  "pollution": {
    "systemId": "pollution",
    "source": "formulas/contaminacion.js",
    "symbols": [
      "pollutionFraction",
      "POLLUTION_RULES"
    ]
  },
  "production": {
    "systemId": "production",
    "source": "formulas/produccion.js",
    "symbols": [
      "PRODUCTION_FACTORS",
      "productiveEnvironment",
      "legacyProductionWork"
    ]
  },
  "materials": {
    "systemId": "materials",
    "source": "formulas/materiales.js",
    "symbols": [
      "MATERIAL_RULES",
      "extractionPotential"
    ]
  },
  "trade": {
    "systemId": "trade",
    "source": "formulas/comercio.js",
    "symbols": [
      "demand",
      "tradeScore"
    ]
  },
  "eventProbability": {
    "systemId": "events",
    "source": "probabilidades/catalogo.js",
    "symbols": [
      "catalog",
      "probability"
    ]
  },
  "travelProbability": {
    "systemId": "migration",
    "source": "probabilidades/migracion.js",
    "symbols": [
      "MIGRATION_RULES",
      "MORTALITY_PROFILES",
      "migrationTravelRisk"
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
      "researchProgress"
    ]
  }
});
