'use strict';
// MC03-B laboratory. No SDK, money, network or physical mutation.
// Quantities are bound to trusted snapshots, never client supplied.
const TIERS=Object.freeze(Object.fromEntries(Object.entries({reward:{multiplier:1,mxn:0},small:{multiplier:5,mxn:19},medium:{multiplier:15,mxn:49},large:{multiplier:40,mxn:99}}).map(([k,v])=>[k,Object.freeze(v)])));
const RESOURCES=Object.freeze(['funds','food','goods','ore']);
const CATALOG=Object.freeze(Object.fromEntries([['full_game_unlock',Object.freeze({id:'full_game_unlock',kind:'entitlement',mxn:99,visualId:'commercial.unlock'})],...RESOURCES.flatMap(resource=>Object.keys(TIERS).map(tier=>{const reward=tier==='reward',id=reward?'reward_'+resource:'pack_'+resource+'_'+tier;return [id,Object.freeze({id,kind:reward?'reward':'consumable',resource,tier,...TIERS[tier],visualId:reward?'commercial.reward.'+resource:'commercial.pack.'+resource+'.'+tier})]}))]));
const positive=n=>Number.isSafeInteger(n)&&n>0;
const nonnegative=n=>Number.isSafeInteger(n)&&n>=0;
const identifier=x=>typeof x==='string'&&x.length>0&&x.length<=256;
function check(x,msg){if(!x)throw Error(msg)}
function quote(snapshot,sku,quoteId,accountId,canon){
 const p=Object.hasOwn(CATALOG,sku)?CATALOG[sku]:null;
 check(p&&identifier(quoteId)&&identifier(accountId)&&identifier(snapshot?.gameId),'invalid quote');
 const q={version:1,quoteId,accountId,gameId:snapshot.gameId,sku,kind:p.kind,visualId:p.visualId};
 if(p.kind==='entitlement')return Object.freeze({...q,quantity:1});
 check(snapshot.active===true&&identifier(snapshot.ownerId)&&Array.isArray(snapshot.regions),'inactive owner');
 check(snapshot.regions.every(c=>c&&nonnegative(c.id)&&nonnegative(c.pop)&&nonnegative(c.industry)&&identifier(c.ownerId)),'invalid region fields');
 check(new Set(snapshot.regions.map(c=>c.id)).size===snapshot.regions.length,'duplicate regions');
 const own=snapshot.regions.filter(c=>c.ownerId===snapshot.ownerId&&positive(c.pop));
 check(own.length>0&&new Set(own.map(c=>c.id)).size===own.length,'invalid regions');
 check(own.every(c=>nonnegative(c.id)&&nonnegative(c.industry)),'invalid region fields');
 check(positive(canon.farmCost)&&positive(canon.foodDivisor)&&positive(canon.goodsDivisor)&&positive(canon.orePerCapacity),'invalid canon');
 if(p.resource==='ore')check(snapshot.materialMode===true,'materials disabled');
 const base=p.resource==='funds'?own.length*canon.farmCost:p.resource==='food'?own.reduce((n,c)=>n+Math.ceil(c.pop/canon.foodDivisor),0):p.resource==='goods'?own.reduce((n,c)=>n+Math.ceil(c.pop/canon.goodsDivisor),0):Math.max(own.length,own.reduce((n,c)=>n+c.industry,0)*canon.orePerCapacity);
 const quantity=base*p.multiplier;
 check(positive(base)&&positive(quantity),'invalid quantity');
 return Object.freeze({...q,ownerId:snapshot.ownerId,resource:p.resource,quantity});
}
// Trusted single-process laboratory ledger. Production needs provider verification and transactional storage.
// Each verified receipt is a lot; the wallet is a derived sum, not a second authority.
function ledger(verify,initial=null,{purchaseProvider='test-play',rewardProvider='test-ad'}={}){
 check(typeof verify==='function','trusted verifier required');
 check(identifier(purchaseProvider)&&identifier(rewardProvider)&&purchaseProvider!==rewardProvider,'invalid provider configuration');
 check(!initial||initial.version===2,'ledger schema unsupported');
 const quotes=new Map(initial?.quotes??[]),receipts=new Map(initial?.receipts??[]),lots=new Map(initial?.lots??[]),revoked=new Set(initial?.revoked??[]),deliveries=new Map(initial?.deliveries??[]);
 const key=(...x)=>JSON.stringify(x);
 const balance=(account,resource)=>[...lots.values()].filter(x=>x.account===account&&x.resource===resource).reduce((n,x)=>n+x.available,0);
 const unlocked=account=>[...receipts].some(([tx,qid])=>!revoked.has(tx)&&quotes.get(qid)?.accountId===account&&quotes.get(qid)?.kind==='entitlement');
 function checkLot(l){check([l.quantity,l.available,l.reserved,l.applied,l.withdrawn].every(nonnegative)&&l.quantity===l.available+l.reserved+l.applied+l.withdrawn,'lot conservation');}
 for(const l of lots.values())checkLot(l);
 return Object.freeze({
  offer(snapshot,sku,quoteId,accountId,canon){const q=quote(snapshot,sku,quoteId,accountId,canon);check(!quotes.has(q.quoteId),'duplicate quote');quotes.set(q.quoteId,q);return q;},
  settle(receipt){
   const v=verify(receipt);check(v&&v.status==='verified'&&identifier(v.transactionId)&&identifier(v.provider),'unverified transaction');
   const tx=key(v.provider,v.transactionId),q=quotes.get(v.quoteId);check(q&&q.accountId===v.accountId&&q.sku===v.sku,'receipt mismatch');
   check((q.kind==='reward'&&v.provider===rewardProvider)||(q.kind!=='reward'&&v.provider===purchaseProvider),'provider mismatch');
   if(receipts.has(tx)){check(receipts.get(tx)===q.quoteId,'transaction replay');return {duplicate:true,revoked:revoked.has(tx)};}
   check(![...receipts.values()].includes(q.quoteId),'quote already settled');
   if(q.kind!=='entitlement'){check(positive(balance(q.accountId,q.resource)+q.quantity),'wallet overflow');lots.set(tx,{account:q.accountId,resource:q.resource,source:q.kind==='reward'?'ad':'purchase',quantity:q.quantity,available:q.quantity,reserved:0,applied:0,withdrawn:0});}
   receipts.set(tx,q.quoteId);return {duplicate:false,quantity:q.quantity,kind:q.kind};
  },
  balance,unlocked,
  reserve(account,resource,quantity,gameId,deliveryId,ownerId,regionId=null){
   check(identifier(account)&&RESOURCES.includes(resource)&&positive(quantity)&&identifier(gameId)&&identifier(deliveryId)&&identifier(ownerId),'invalid reservation');
   const request={account,resource,quantity,gameId,deliveryId,ownerId,regionId};
   if(deliveries.has(deliveryId)){const old=deliveries.get(deliveryId);check(Object.keys(request).every(k=>old[k]===request[k]),'delivery replay mismatch');return structuredClone(old);}
   check(balance(account,resource)>=quantity,'insufficient balance');
   let remaining=quantity;const allocations=[];
   for(const [tx,l] of lots){if(!remaining)break;if(l.account!==account||l.resource!==resource||!l.available)continue;const q=Math.min(l.available,remaining);l.available-=q;l.reserved+=q;remaining-=q;checkLot(l);allocations.push({tx,source:l.source,quantity:q});}
   check(remaining===0,'allocation mismatch');const d={...request,status:'reserved',allocations};deliveries.set(deliveryId,d);return structuredClone(d);
  },
  confirm(deliveryId,applied){
   const d=deliveries.get(deliveryId);check(d&&nonnegative(applied)&&applied<=d.quantity,'invalid confirmation');
   if(d.status==='confirmed'){check(d.applied===applied,'confirmation replay mismatch');return structuredClone(d);}
   let remaining=applied;const origins={purchase:0,ad:0};
   for(const a of d.allocations){const l=lots.get(a.tx),used=Math.min(a.quantity,remaining);check(l&&l.reserved>=a.quantity,'missing reservation lot');remaining-=used;l.reserved-=a.quantity;l.applied+=used;l.available+=a.quantity-used;origins[l.source]+=used;checkLot(l);}
   check(remaining===0,'applied mismatch');const done={...d,status:'confirmed',applied,origins};deliveries.set(deliveryId,done);return structuredClone(done);
  },
  revoke(receipt){
   const v=verify(receipt);check(v?.status==='revoked'&&v.provider===purchaseProvider&&identifier(v.transactionId),'unverified revocation');
   const tx=key(v.provider,v.transactionId),qid=receipts.get(tx),q=quotes.get(qid);check(q&&q.accountId===v.accountId&&q.sku===v.sku,'revocation mismatch');
   const l=lots.get(tx);if(revoked.has(tx))return {duplicate:true,withdrawn:l?.withdrawn??0,alreadyApplied:l?.applied??0};
   check(!l||l.reserved===0,'reconcile reserved delivery first');
   if(l){l.withdrawn+=l.available;l.available=0;checkLot(l);}revoked.add(tx);
   return {duplicate:false,withdrawn:l?.withdrawn??0,alreadyApplied:l?.applied??0,entitlementActive:unlocked(q.accountId)};
  },
  snapshot(){const wallets=new Map();for(const l of lots.values())wallets.set(key(l.account,l.resource),balance(l.account,l.resource));const entitlements=[...new Set([...quotes.values()].map(q=>q.accountId))].filter(unlocked);return JSON.parse(JSON.stringify({version:2,quotes:[...quotes],receipts:[...receipts],lots:[...lots],revoked:[...revoked],wallets:[...wallets],entitlements,deliveries:[...deliveries]}));}
 });
}
module.exports={CATALOG,TIERS,RESOURCES,quote,ledger};
