// One command registry for dispatch. Construction tools keep B as their source.
const ACTION_HANDLERS=Object.freeze({repair,close,relief,research:selectResearch,road:orderRoad});
function orderRoad(s,id){const candidates=s.edges.filter(e=>!e.active&&(e.a===id||e.b===id)&&!s.queue.some(q=>q.id===e.id));const edge=candidates.sort((a,b)=>a.cost-b.cost||a.id.localeCompare(b.id))[0];if(!edge)throw Error('Sin ruta disponible');order(s,'road',edge.id);}
function actionDefinition(id){if(Object.hasOwn(B,id))return {id,systemId:'construction',entityType:id,visualId:B[id].visualId,kind:'construction'};const systems={repair:'infrastructure',close:'construction',relief:'society',research:'science'};return Object.hasOwn(systems,id)?{id,systemId:systems[id],kind:'command'}:null;}
