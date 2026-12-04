'use strict';
// MC03-B laboratory. No SDK, money, network or physical mutation.
// Quantities are bound to trusted snapshots, never client supplied.
const TIERS=Object.freeze({reward:{multiplier:1,mxn:0},small:{multiplier:5,mxn:19},medium:{multiplier:15,mxn:49},large:{multiplier:40,mxn:99}});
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
// This in-memory adapter represents a trusted verifier in tests only.
// Persisting its JSON is NOT a production database transaction.
function ledger(verify){
 check(typeof verify==='function','trusted verifier required');
 const quotes=new Map(),receipts=new Map(),wallets=new Map(),entitlements=new Set();
 const key=(...x)=>JSON.stringify(x);
 return Object.freeze({
  offer(q){check(q&&identifier(q.quoteId)&&!quotes.has(q.quoteId),'duplicate quote');quotes.set(q.quoteId,Object.freeze({...q}));return q;},
  settle(receipt){
   const v=verify(receipt);check(v&&v.status==='verified'&&identifier(v.transactionId)&&identifier(v.provider),'unverified transaction');
   const tx=key(v.provider,v.transactionId),q=quotes.get(v.quoteId);check(q&&q.accountId===v.accountId&&q.sku===v.sku,'receipt mismatch');
   check((q.kind==='reward'&&v.provider==='test-ad')||(q.kind!=='reward'&&v.provider==='test-play'),'provider mismatch');
   if(receipts.has(tx)){check(receipts.get(tx)===q.quoteId,'transaction replay');return {duplicate:true};}
   check(![...receipts.values()].includes(q.quoteId),'quote already settled');
   if(q.kind==='entitlement')entitlements.add(q.accountId);
   else{const k=key(q.accountId,q.resource),next=(wallets.get(k)??0)+q.quantity;check(positive(next),'wallet overflow');wallets.set(k,next);}
   receipts.set(tx,q.quoteId);return {duplicate:false,quantity:q.quantity,kind:q.kind};
  },
  balance(account,resource){return wallets.get(key(account,resource))??0;},
  unlocked(account){return entitlements.has(account);},
  snapshot(){return {quotes:[...quotes],receipts:[...receipts],wallets:[...wallets],entitlements:[...entitlements]};}
 });
}
module.exports={CATALOG,TIERS,RESOURCES,quote,ledger};
