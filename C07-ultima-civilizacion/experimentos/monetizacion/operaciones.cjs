'use strict';
// Single portable commercial ruleset for Node and browser laboratory adapters.
// Persistence and provider verification are supplied by the trusted host.
function commercialOperations({motor,canon,verify,transaction,CATALOG,applyDelivery,dailyLimit=3,clock,clone=structuredClone,purchaseProvider='test-play',rewardProvider='test-ad'}){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 check(Number.isSafeInteger(dailyLimit)&&dailyLimit>0,'invalid quota');
 const access=(d,l)=>check(!d.stages.length||l.unlocked(d.account),'historical stage locked');
 const snapshot=d=>({gameId:d.gameId,ownerId:d.world.controlledOwnerId,active:!motor.endingStatus(d.world).ended&&motor.governmentStatus(d.world,d.world.controlledOwnerId).status==='active',materialMode:d.world.materialMode,regions:d.world.cells.map(c=>({id:c.id,ownerId:c.ownerId,pop:c.pop,industry:c.industry}))});
 return Object.freeze({
  purchaseOffer(sku,id){return transaction((d,l)=>{check(Object.hasOwn(CATALOG,sku)&&CATALOG[sku].kind!=='reward','not purchase');if(CATALOG[sku].kind!=='entitlement')access(d,l);return l.offer(snapshot(d),sku,id,d.account,canon);});},
  purchase(receipt){return transaction((d,l)=>{const v=verify(receipt);check(v?.provider===purchaseProvider,'not play receipt');return l.settle(receipt);});},
  revoke(receipt){return transaction((d,l)=>l.revoke(receipt));},
  adOffer(sku,id){return transaction((d,l)=>{check(CATALOG[sku]?.kind==='reward','not reward');access(d,l);const day=clock();check(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day),'invalid day');check(!d.adSessions.some(s=>s.id===id),'duplicate session');check(d.adSessions.filter(s=>s.day===day&&s.status!=='cancelled').length<dailyLimit,'ad quota');const q=l.offer(snapshot(d),sku,id,d.account,canon);d.adSessions.push({id,day,status:'offered'});return q;});},
  startAd(id){return transaction(d=>{const s=d.adSessions.find(s=>s.id===id);check(s&&s.status==='offered','not startable');s.status='started';return true;});},
  closeAd(id){return transaction(d=>{const s=d.adSessions.find(s=>s.id===id);check(s&&s.status==='started','not closable');s.status='closedUnverified';return true;});},
  cancelAd(id){return transaction(d=>{const s=d.adSessions.find(s=>s.id===id);check(s&&s.status==='offered','not cancellable');s.status='cancelled';return true;});},
  reward(receipt){return transaction((d,l)=>{const v=verify(receipt);check(v?.provider===rewardProvider&&v.status==='verified','not verified ad');const s=d.adSessions.find(s=>s.id===v.quoteId);check(s&&['started','closedUnverified','settled'].includes(s.status),'invalid ad session');const result=l.settle(receipt);s.status='settled';return result;});},
  deliver(resource,quantity,deliveryId,regionId=null){return transaction((d,l,j)=>{const prior=j.get(deliveryId);if(prior){check(prior.resource===resource&&prior.requested===quantity&&prior.regionId===regionId,'delivery replay mismatch');return {...prior,duplicate:true};}access(d,l);const reservation=l.reserve(d.account,resource,quantity,d.gameId,deliveryId,d.world.controlledOwnerId,regionId);const event=applyDelivery(d.world,reservation,d,motor,j);const confirmed=l.confirm(deliveryId,event.applied);const logged={...event,origins:confirmed.origins};j.set(deliveryId,logged);return logged;});},
  tick(){return transaction((d,l)=>{access(d,l);motor.cycle(d.world);return d.world.turn;});},
  continueHistory(){return transaction((d,l)=>{check(l.unlocked(d.account),'entitlement required');const w=d.world,e=motor.endingStatus(w);check(e.id==='legacyComplete'&&w.completedGame&&w.turn<1000&&motor.populationTotal(w)>0&&motor.governmentStatus(w,w.controlledOwnerId).status==='active','not eligible for continuation');check(!d.stages.length,'continuation already used');d.stages.push({id:'historical.stage.2',originalEnding:clone(w.completedGame),originalOutcome:e.outcome,turn:w.turn,visualId:'commercial.history.continue'});delete w.completedGame;return clone(d.stages[0]);});}
 });
}
module.exports={commercialOperations};
