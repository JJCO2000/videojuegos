'use strict';
// Laboratory adapter to the real motor state. Never expose this as a client action.
// Only a trusted coordinator supplies a reserved delivery. No payment API or SDK.
function applyDelivery(world,reservation,context,motor, journal){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const d=reservation;
 check(d&&d.status==='reserved'&&typeof d.deliveryId==='string'&&d.deliveryId.length>0&&Number.isSafeInteger(d.quantity)&&d.quantity>0,'invalid reservation');
 check(context&&d.account===context.account&&d.gameId===context.gameId,'wrong account or game');
 check(world&&world.civilizations&&d.ownerId===world.controlledOwnerId,'wrong owner');
 check(journal instanceof Map,'journal required');
 const signature=JSON.stringify([d.account,d.gameId,d.ownerId,d.regionId,d.resource,d.quantity]);
 if(journal.has(d.deliveryId)){const prior=journal.get(d.deliveryId);check(prior.signature===signature,'delivery replay mismatch');return {...prior,duplicate:true};}
 check(!motor.endingStatus(world).ended&&motor.governmentStatus(world,d.ownerId).status==='active','terminal or inactive');
 const allowed=['funds','food','goods','ore'];check(allowed.includes(d.resource),'invalid resource');
 let target,limit;
 if(d.resource==='funds'){
  check(d.regionId===null,'funds target civilization');
  target=motor.civilizationAccount(world,d.ownerId);
  limit=Number.MAX_SAFE_INTEGER;
 }else{
  check(Number.isSafeInteger(d.regionId)&&d.regionId>=0,'invalid region');
  target=world.cells[d.regionId];
  check(target&&target.id===d.regionId&&target.ownerId===d.ownerId&&target.pop>0,'invalid destination');
  if(d.resource==='ore')check(world.materialMode===true,'materials disabled');
  limit=d.resource==='food'?motor.techValue(world,'storage',motor.DEMOGRAPHY.foodStockLimit,d.ownerId):d.resource==='goods'?motor.DEMOGRAPHY.goodsStockLimit:motor.MATERIAL_RULES.stockLimit;
 }
 const before=target[d.resource];check(Number.isFinite(before)&&before>=0&&Number.isFinite(limit)&&limit>=0,'invalid stock');
 const applied=Math.min(d.quantity,Math.max(0,Math.floor(limit-before)));
 const after=before+applied;check(Number.isFinite(after)&&after<=Number.MAX_SAFE_INTEGER,'invalid resulting stock');
 const event={signature,deliveryId:d.deliveryId,gameId:d.gameId,ownerId:d.ownerId,regionId:d.regionId,resource:d.resource,requested:d.quantity,applied,before,after,turn:world.turn,eventId:'commercial.delivery',subeventId:applied===d.quantity?'commercial.resourceApplied':'commercial.partial',visualId:'commercial.delivery.'+d.resource};
 // Same-process atomicity only. Durable coordinator must commit world and journal together.
 target[d.resource]=after;journal.set(d.deliveryId,Object.freeze(event));return {...event,duplicate:false};
}
module.exports={applyDelivery};
