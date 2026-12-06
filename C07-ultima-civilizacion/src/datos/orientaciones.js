// Canonical active orientation definitions, no state mutation.
const ORIENTATIONS=Object.freeze({
  "industrial": {
    "id": "industrial",
    "name": "Industrial",
    "rarity": "principal",
    "suborientations": {
      "manufacturing": {
        "id": "industrial.manufacturing",
        "name": "Manufactura",
        "parentOrientationId": "industrial",
        "effectId": "construction.industry",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Construir industrias cuesta menos."
      },
      "clean": {
        "id": "industrial.clean",
        "name": "Industria limpia",
        "parentOrientationId": "industrial",
        "effectId": "industryEmission",
        "factor": 0.75,
        "systemId": "pollution",
        "description": "Menor contaminación industrial directa."
      }
    }
  },
  "commercial": {
    "id": "commercial",
    "name": "Comercial",
    "rarity": "principal",
    "suborientations": {
      "network": {
        "id": "commercial.network",
        "name": "Red comercial",
        "parentOrientationId": "commercial",
        "effectId": "construction.road",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Carreteras más económicas."
      },
      "logistics": {
        "id": "commercial.logistics",
        "name": "Logística",
        "parentOrientationId": "commercial",
        "effectId": "routeCapacity",
        "factor": 1.25,
        "systemId": "trade",
        "description": "Mayor capacidad de transporte."
      }
    }
  },
  "agricultural": {
    "id": "agricultural",
    "name": "Agrícola",
    "rarity": "principal",
    "suborientations": {
      "intensive": {
        "id": "agricultural.intensive",
        "name": "Cultivo intensivo",
        "parentOrientationId": "agricultural",
        "effectId": "farmOutput",
        "factor": 1.25,
        "systemId": "production",
        "description": "Mayor producción de granjas operativas."
      },
      "water": {
        "id": "agricultural.water",
        "name": "Gestión hídrica",
        "parentOrientationId": "agricultural",
        "effectId": "construction.filter",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Instalaciones de tratamiento más económicas."
      }
    }
  },
  "war": {
    "id": "war",
    "name": "Guerra",
    "rarity": "principal",
    "suborientations": {
      "recruitment": {
        "id": "war.recruitment",
        "name": "Reclutamiento",
        "parentOrientationId": "war",
        "effectId": "recruitCost",
        "factor": 0.8,
        "systemId": "military",
        "description": "Menor coste de reclutar, sin crear habitantes."
      },
      "supply": {
        "id": "war.supply",
        "name": "Abastecimiento",
        "parentOrientationId": "war",
        "effectId": "campaignFood",
        "factor": 0.8,
        "systemId": "military",
        "description": "Menor ración adicional militar."
      }
    }
  },
  "nomadic": {
    "id": "nomadic",
    "name": "Nómada",
    "rarity": "principal",
    "suborientations": {
      "settlement": {
        "id": "nomadic.settlement",
        "name": "Nuevos asentamientos",
        "parentOrientationId": "nomadic",
        "effectId": "construction.housing",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Vivienda más económica."
      },
      "expedition": {
        "id": "nomadic.expedition",
        "name": "Exploración",
        "parentOrientationId": "nomadic",
        "effectId": "voluntaryRisk",
        "factor": 0.5,
        "systemId": "migration",
        "description": "Menor riesgo en desplazamientos voluntarios."
      }
    }
  },
  "mutation": {
    "id": "mutation",
    "name": "Mutación",
    "rarity": "exceptional",
    "suborientations": {
      "adaptation": {
        "id": "mutation.adaptation",
        "name": "Adaptación excepcional",
        "parentOrientationId": "mutation",
        "effectId": "construction.*",
        "factor": 0.85,
        "systemId": "construction",
        "description": "Coste reducido de todas las construcciones."
      }
    }
  }
});
function orientationBranch(id){if(typeof id!=='string')return null;const [parent,child,...rest]=id.split('.');return !rest.length?ORIENTATIONS[parent]?.suborientations?.[child]??null:null;}
