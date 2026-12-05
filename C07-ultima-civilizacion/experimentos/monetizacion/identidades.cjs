'use strict';
// Derived laboratory cards, not an independent price list or renderer.
const {CATALOG}=require('./catalogo_ledger.cjs');
const productCards=Object.freeze(Object.fromEntries(Object.values(CATALOG).map(p=>[p.id,Object.freeze({id:p.id,systemId:'commercial',entityType:p.kind==='entitlement'?'entitlement':'resource',resource:p.resource??null,resourceCardId:p.resource?'resource.'+p.resource:null,tier:p.tier??null,eventId:p.kind==='reward'?'commercial.ad':'commercial.purchase',subeventId:p.kind==='reward'?'commercial.rewarded':p.kind==='entitlement'?'commercial.unlock':'commercial.consumable',conditionId:p.kind==='reward'?'verifiedRewardAndUniqueTransaction':p.kind==='entitlement'?'verifiedPurchased':'verifiedPurchasedAndUniqueToken',consequenceId:p.kind==='entitlement'?'commercial.entitlementGranted':'commercial.walletCredited',visualId:p.visualId,status:'experimental'})])));
const processCards=Object.freeze(Object.fromEntries([
 ['commercial.offerQuoted','commercial.offer','eligibleOffer','commercial.offerQuoted','commercial.shop'],
 ['commercial.pending','commercial.purchase','pendingOrCancelled','commercial.noGrant','commercial.purchase.pending'],
 ['commercial.resourceApplied','commercial.delivery','validOwnerAndCapacity','commercial.externalResourceInput','commercial.delivery'],
 ['commercial.partial','commercial.delivery','storageCapacityInsufficient','commercial.remainderPreserved','commercial.wallet.pending'],
 ['commercial.continuation','commercial.history','verifiedEntitlementAndEligibleCheckpoint','commercial.stageOpened','commercial.history.continue'],
 ['commercial.revoke','commercial.purchase','providerRevoked','commercial.reconcile','commercial.purchase.revoke']
].map(([id,eventId,conditionId,consequenceId,visualId])=>[id,Object.freeze({id,eventId,subeventId:id,conditionId,consequenceId,visualId,systemId:'commercial',status:'experimental'})])));
module.exports={productCards,processCards};
