// Canonical resource identity, units and trade eligibility. Formulas stay in systems.
const RESOURCES=Object.freeze({
 food:{name:'Alimentos',unit:'units',tradable:true,producerIds:['subsistence','farm'],systemId:'production'},
 goods:{name:'Bienes',unit:'units',tradable:true,producerIds:['industry'],systemId:'production'},
 water:{name:'Agua',unit:'units/cycle',tradable:false,producerIds:['filter','region'],systemId:'hydrology'},
 poll:{name:'Contaminación',unit:'mass',tradable:false,producerIds:['industry'],systemId:'pollution'},
 funds:{name:'Fondos',unit:'funds',tradable:false,producerIds:['industry','subsistence'],systemId:'economy'},
 ore:{name:'Mineral',unit:'units',tradable:true,producerIds:['extraction'],systemId:'materials',mode:'materials'},
 science:{name:'Ciencia',unit:'points',tradable:false,producerIds:[],systemId:'science'}
});
const TRADE_RESOURCES=Object.freeze(Object.keys(RESOURCES).filter(id=>RESOURCES[id].tradable&&!RESOURCES[id].mode));

const MATERIAL_RULES=Object.freeze({depositMultiplier:10,stockLimit:30,extractionPerWorker:.25,orePerCapacity:2});
const MATERIAL_RECIPE=Object.freeze({id:"industry.ore",entityType:"industry",inputId:"ore",outputId:"goods",parameter:"orePerCapacity",systemId:"materials",status:"experimental"});
