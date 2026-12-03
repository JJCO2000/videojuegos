// Clasificación provisional sin alterar el perfil físico histórico. Latitud/clima pendientes.
const BIOMES=Object.freeze({mountain:{name:'Montaña',visualId:'terrain.mountain'},valley:{name:'Valle',visualId:'terrain.valley'},coast:{name:'Costa',visualId:'terrain.coast'},forest:{name:'Bosque',visualId:'terrain.forest'},plain:{name:'Llanura',visualId:'terrain.plain'},desert:{name:'Desierto',visualId:'terrain.desert'}});
const LEGACY_TERRAIN={Sierra:'mountain',Valle:'valley',Costa:'coast',Bosque:'forest',Llanura:'plain'};
function assignRegionReferences(c){
 c.biomeId=LEGACY_TERRAIN[c.type]??(c.y===N-1?'coast':c.y===0?'mountain':c.flow>=8?'valley':'plain');
 c.settlementId=c.type==='Capital'?'capital':c.type==='Puerto'?'port':null;
 c.ownerId='civilization-player'; // titular provisional; no simulación territorial aún
 c.biomeVisualId=BIOMES[c.biomeId].visualId;
 return c;
}
