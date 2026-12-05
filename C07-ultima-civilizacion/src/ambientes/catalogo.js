// R02/R10. Identidad física separada del rol urbano y de la apariencia.
// Valores heredados de V0.12: no son todavía un modelo de clima por latitud.
const BIOMES=Object.freeze({
 mountain:Object.freeze({name:'Sierra',visualId:'terrain.mountain',fertility:25,minerals:95,access:35}),
 valley:Object.freeze({name:'Valle',visualId:'terrain.valley',fertility:95,minerals:30,access:65}),
 coast:Object.freeze({name:'Costa',visualId:'terrain.coast',fertility:50,minerals:30,access:35}),
 forest:Object.freeze({name:'Bosque',visualId:'terrain.forest',fertility:60,minerals:40,access:35}),
 plain:Object.freeze({name:'Llanura',visualId:'terrain.plain',fertility:75,minerals:45,access:35}),
 desert:Object.freeze({name:'Desierto',visualId:'terrain.desert',fertility:25,minerals:40,access:35})
});
const SETTLEMENTS=Object.freeze({capital:Object.freeze({name:'Capital',fertility:45,minerals:40,access:85,pop:180,marketBonus:90}),port:Object.freeze({name:'Puerto',fertility:35,minerals:30,access:95,pop:110,marketBonus:70})});
function regionName(c){return SETTLEMENTS[c.settlementRole]?.name??BIOMES[c.biomeId].name}
function physicalProfile(c){return SETTLEMENTS[c.settlementRole]??BIOMES[c.biomeId]}
function classifyBiome(c,random){return c.y===0?'mountain':c.flow>=WORLD_RULES.valleyFlowThreshold?'valley':c.y===N-1?'coast':random()<EVENT_RULES.forestChance?'forest':'plain'}
function initializeIdentity(c,capital,port,random,seed){c.ownerId='civilization.0';c.settlementRole=c.id===capital?'capital':c.id===port?'port':null; // no nuevos sorteos en flujo histórico
 const independent=()=>rng((seed^Math.imul(c.id+1,2654435761))>>>0)();
 c.biomeId=classifyBiome(c,c.settlementRole?independent:random);
}
