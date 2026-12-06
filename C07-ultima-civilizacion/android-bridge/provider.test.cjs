'use strict';
// Deterministic tests of Google's documented payload shapes; no live purchase, ad or credentials.
const assert=require('node:assert/strict');
const {generateKeyPairSync,sign}=require('node:crypto');
const {ledger}=require('../experimentos/monetizacion/catalogo_ledger.cjs');
const {PROVIDERS,verifyPlayPurchase,fulfilPlayPurchase,verifyAdmobCallback}=require('./provider.cjs');
(async()=>{
 const receipts=new Map(),l=ledger(r=>receipts.get(r),null,PROVIDERS),canon={farmCost:14,foodDivisor:12,goodsDivisor:45,orePerCapacity:2};
 const world={gameId:'g',active:true,ownerId:'o',materialMode:true,regions:[{id:0,ownerId:'o',pop:120,industry:1}]};
 const q=l.offer(world,'pack_food_small','q','a',canon);
 const binding={quoteId:q.quoteId,sku:q.sku,accountId:q.accountId,obfuscatedAccountId:'opaque',obfuscatedProfileId:'quote-q',offerToken:'offer',createdAt:Date.parse('2026-01-01T00:00:00Z')};
 const fixture=()=>({productLineItem:[{productId:q.sku,productOfferDetails:{offerToken:'offer',quantity:1,refundableQuantity:1,consumptionState:'CONSUMPTION_STATE_YET_TO_BE_CONSUMED'}}],obfuscatedExternalAccountId:'opaque',obfuscatedExternalProfileId:'quote-q',purchaseStateContext:{purchaseState:'PURCHASED'},testPurchaseContext:{fopType:'TEST'},purchaseCompletionTime:'2026-01-01T00:01:00Z',acknowledgementState:'ACKNOWLEDGEMENT_STATE_PENDING'});
 let payload=fixture(),posts=0,commits=0;
 const config={testOnly:true,getAccessToken:async()=>'synthetic-oauth',fetchImpl:async(url,opt)=>{
  assert.match(url,/^https:\/\/androidpublisher\.googleapis\.com\//);
  if(opt.method==='POST'){assert.match(url,/:consume$/);assert.equal(l.balance('a','food'),q.quantity);posts++;payload.productLineItem[0].productOfferDetails.consumptionState='CONSUMPTION_STATE_CONSUMED';return {ok:true};}
  return {ok:true,json:async()=>structuredClone(payload)};
 },commitVerified:async(r,{requireExisting})=>{
  if(requireExisting)assert.ok(receipts.has(r.transactionId),'consumed token must already be recorded');
  receipts.set(r.transactionId,r);l.settle(r.transactionId);commits++;
  return {committed:true,transactionId:r.transactionId};
 }};
 assert.equal((await verifyPlayPurchase('token',binding,config)).status,'verified');
 await assert.rejects(()=>verifyPlayPurchase('token',{...binding,accountId:'b',obfuscatedAccountId:'wrong'},config),/account or quote mismatch/);
 await assert.rejects(()=>verifyPlayPurchase('token',binding,{...config,testOnly:false}),/environment mismatch/);
 payload.purchaseStateContext.purchaseState='PENDING';
 assert.equal((await fulfilPlayPurchase('token',binding,config)).status,'pending');
 assert.equal(commits,0);assert.equal(posts,0);assert.equal(l.balance('a','food'),0);
 payload=fixture();await fulfilPlayPurchase('token',binding,config);
 assert.equal(posts,1);assert.equal(l.balance('a','food'),q.quantity);
 await fulfilPlayPurchase('token',binding,config);
 assert.equal(posts,1);assert.equal(l.balance('a','food'),q.quantity);
 payload=fixture();payload.productLineItem[0].productOfferDetails.quantity=2;
 await assert.rejects(()=>verifyPlayPurchase('token',binding,config),/offer mismatch/);
 payload=fixture();payload.productLineItem[0].productOfferDetails.refundableQuantity=0;
 assert.equal((await verifyPlayPurchase('token',binding,config)).status,'revoked');
 const ad=l.offer(world,'reward_food','ad-q','a',canon);
 const session={quoteId:ad.quoteId,accountId:ad.accountId,sku:ad.sku,adUnit:'unit',rewardItem:'food',rewardAmount:1};
 const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const keys=[{keyId:42,base64:publicKey.export({format:'der',type:'spki'}).toString('base64')}];
 const signed='ad_unit=unit&custom_data=ad-q&reward_amount=1&reward_item=food&transaction_id=abcdef42';
 const query=signed+'&signature='+sign('sha256',Buffer.from(signed),privateKey).toString('base64url')+'&key_id=42';
 const reward=verifyAdmobCallback(query,session,keys);
 receipts.set(reward.transactionId,reward);l.settle(reward.transactionId);l.settle(reward.transactionId);
 assert.equal(l.balance('a','food'),q.quantity+ad.quantity);
 assert.throws(()=>verifyAdmobCallback(query.replace('reward_amount=1','reward_amount=2'),session,keys),/signature/);
 assert.throws(()=>verifyAdmobCallback(query,{...session,quoteId:'other'},keys),/reward mismatch/);
 assert.throws(()=>verifyAdmobCallback(query,session,[]),/unknown AdMob key/);
 console.log('PASS: provider payload verification, pending, mismatch, deduplication, consume-after-grant, signed SSV and tampering');
})().catch(e=>{console.error(e);process.exitCode=1;});
