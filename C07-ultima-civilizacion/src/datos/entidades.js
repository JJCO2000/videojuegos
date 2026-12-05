// XXXIII: one prototype table, scale in base-capacity units; game hypotheses.
const STRUCTURE_SCALE=Object.freeze({small:Object.freeze({units:1,name:'Pequeña'}),medium:Object.freeze({units:2,name:'Mediana'}),large:Object.freeze({units:3,name:'Grande'})});
const STRUCTURE_TYPES=Object.freeze({farm:Object.freeze({footprint:2,capacity:{food:16}}),industry:Object.freeze({footprint:2,capacity:{goodsBase:4,goodsMineralDivisor:25,funds:2,pollution:24}}),filter:Object.freeze({footprint:1,capacity:{water:8,pollutionRemoval:22}}),housing:Object.freeze({footprint:1,capacity:{residents:85}})});
const STRUCTURE_LIMITS=Object.freeze({regionFootprint:12,maxInstancesPerType:2,legacyMaxUnitsPerType:2});
function structurePrototype(type,tier='small'){const b=STRUCTURE_TYPES[type],scale=STRUCTURE_SCALE[tier];if(!b||!scale)throw Error('Tipo o tamaño no disponible');return {typeId:type,sizeTier:tier,units:scale.units,footprint:b.footprint*scale.units,nominalCapacity:Object.fromEntries(Object.entries(b.capacity).map(([id,v])=>[id,id==='goodsMineralDivisor'?v:v*scale.units])),laborRequired:(LABOR.workers[type]??0)*scale.units,visualId:B[type].visualId+'.'+tier,baseVisualId:B[type].visualId};}

