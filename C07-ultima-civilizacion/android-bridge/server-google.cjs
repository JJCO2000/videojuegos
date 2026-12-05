'use strict';
// Server-only provider boundary. This file must never be copied to Android/web assets.
// Authenticated server supplies frozen quote/session and OAuth token; no client-supplied authority.
const {createHash,verify:verifySignature}=require('node:crypto');
const {CATALOG}=require('../experimentos/monetizacion/catalogo_ledger.cjs');
const PACKAGE='com.jjco2000.ultimacivilizacion';
const ROOT='https://androidpublisher.googleapis.com/androidpublisher/v3/applications/'+PACKAGE;
const KEYS='https://www.gstatic.com/admob/reward/verifier-keys.json';
const check=(x,msg)=>{if(!x)throw Error(msg)};
const id=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const hash=x=>createHash('sha256').update(x).digest('hex');
function provider({getAccessToken,fetchImpl=fetch,now=Date.now}={}){
 check(typeof getAccessToken==='function','server OAuth required');
 async function json(url,options={}){const r=await fetchImpl(url,{...options,redirect:'error',signal:AbortSignal.timeout(10000)});check(r.ok,'provider HTTP '+r.status);return r.json();}
 async function play(token,q){
  check(typeof token==='string'&&token.length>0&&token.length<=4096,'invalid token');
  check(q&&id(q.quoteId)&&id(q.accountId)&&Object.hasOwn(CATALOG,q.sku)&&CATALOG[q.sku].kind!=='reward'&&opaque(q.playAccountId)&&opaque(q.playProfileId),'invalid trusted quote');
  const access=await getAccessToken();check(typeof access==='string'&&access.length>0,'OAuth unavailable');
  const p=await json(ROOT+'/purchases/productsv2/tokens/'+encodeURIComponent(token),{headers:{Authorization:'Bearer '+access}});
  check(p.obfuscatedExternalAccountId===q.playAccountId&&p.obfuscatedExternalProfileId===q.playProfileId,'purchase account/quote mismatch');
  check(p.productLineItem?.length===1&&p.productLineItem[0].productId===q.sku,'product mismatch');
  const d=p.productLineItem[0].productOfferDetails;
  check(d?.quantity===1&&!d.rentOfferDetails&&!d.preorderOfferDetails,'unsupported purchase quantity/type');
  // Test-only adapter by design. A real charge never becomes a test grant.
  check(p.testPurchaseContext?.fopType==='TEST','not a Play license-test purchase');
  const state=p.purchaseStateContext?.purchaseState;
  check(['PURCHASED','PENDING','CANCELLED'].includes(state),'unknown purchase state');
  const consumed=d.consumptionState==='CONSUMPTION_STATE_CONSUMED';
  const acknowledged=p.acknowledgementState==='ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED';
  const status=state==='CANCELLED'||(state==='PURCHASED'&&d.refundableQuantity===0)?'revoked':state==='PENDING'?'pending':'verified';
  if(status==='verified'){check(d.refundableQuantity===1,'unknown refund quantity');check(['CONSUMPTION_STATE_YET_TO_BE_CONSUMED','CONSUMPTION_STATE_CONSUMED'].includes(d.consumptionState),'unknown consumption state');check(['ACKNOWLEDGEMENT_STATE_PENDING','ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'].includes(p.acknowledgementState),'unknown acknowledgement state');}
  // Normalized evidence, not a grant. Consumed/acknowledged tokens must be reconciled against durable storage.
  return Object.freeze({provider:'google-play-license-test',transactionId:hash(token),quoteId:q.quoteId,accountId:q.accountId,sku:q.sku,status,consumed,acknowledged});
 }
 let cached=null,expires=0;
 async function keys(force=false){if(!force&&cached&&now()<expires)return cached;const data=await json(KEYS);check(Array.isArray(data.keys)&&data.keys.length>0,'invalid AdMob keyset');cached=new Map(data.keys.map(k=>[String(k.keyId),k.pem]));expires=now()+12*60*60*1000;return cached;}
 async function ad(rawQuery,session){
  check(typeof rawQuery==='string'&&rawQuery.length<=8192&&session&&id(session.id)&&id(session.accountId)&&id(session.quoteId)&&CATALOG[session.sku]?.kind==='reward'&&session.testOnly===true,'invalid trusted test session');
  // Use original raw query; never sort or re-encode signed content. Restrict context to URL-safe session ID.
  const match=/^(.+)&signature=([A-Za-z0-9_-]+={0,2})&key_id=([0-9]+)$/.exec(rawQuery);
  check(match,'invalid SSV signature fields');
  const params=new URLSearchParams(match[1]),unique=new Set();
  for(const [k] of params){check(!unique.has(k)&&k!=='signature'&&k!=='key_id','duplicate SSV field');unique.add(k);}
  check(params.get('custom_data')===session.id&&/^[A-Za-z0-9_-]+$/.test(session.id),'SSV session mismatch');
  check(params.get('ad_unit')===session.adUnit&&params.get('reward_item')===session.rewardItem&&params.get('reward_amount')===String(session.rewardAmount),'SSV reward mismatch');
  const tx=params.get('transaction_id');check(typeof tx==='string'&&/^[a-fA-F0-9]{1,128}$/.test(tx),'invalid SSV transaction');
  const timestamp=Number(params.get('timestamp'));check(Number.isSafeInteger(timestamp)&&timestamp>0,'invalid SSV timestamp');
  let key=(await keys()).get(match[3]);if(!key)key=(await keys(true)).get(match[3]);check(key,'unknown SSV key');
  check(verifySignature('sha256',Buffer.from(match[1],'utf8'),key,Buffer.from(match[2],'base64url')),'invalid SSV signature');
  return Object.freeze({provider:'google-admob-ssv-test',transactionId:tx,quoteId:session.quoteId,accountId:session.accountId,sku:session.sku,status:'verified',timestamp});
 }
 return Object.freeze({play,ad});
}
module.exports={provider,PACKAGE};
