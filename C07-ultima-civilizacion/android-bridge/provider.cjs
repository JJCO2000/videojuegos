'use strict';
// Server-side only. Never bundle this file or its credentials into Android or WebView.
const {createHash,createPublicKey,verify:verifySignature}=require('node:crypto');
const {CATALOG}=require('../experimentos/monetizacion/catalogo_ledger.cjs');
const PROVIDERS=Object.freeze({purchaseProvider:'google-play',rewardProvider:'google-admob'});
const PACKAGE='com.jjco2000.ultimacivilizacion';
const PLAY='https://androidpublisher.googleapis.com/androidpublisher/v3/applications/'+PACKAGE;
const ADMOB_KEYS='https://www.gstatic.com/admob/reward/verifier-keys.json';
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const id=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const hash=x=>createHash('sha256').update(x,'utf8').digest('hex');
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const tokenOk=x=>typeof x==='string'&&x.length>0&&x.length<=4096;
async function playRequest(path,{getAccessToken,fetchImpl=fetch},method='GET'){
 check(typeof getAccessToken==='function','server OAuth required');
 const token=await getAccessToken();
 check(typeof token==='string'&&token.length>0,'missing Google OAuth');
 const response=await fetchImpl(PLAY+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(method==='POST'?{body:'{}'}:{}),redirect:'error',signal:AbortSignal.timeout(15000)});
 check(response.ok,'Google Play verification unavailable: '+response.status);
 return method==='GET'?response.json():true;
}
// checkout is a server-created, persisted and account-authenticated quote binding.
// The client must never choose its account, quantity, createdAt or expected offer.
// Only one open checkout per account/product; retries use the same persisted token binding.
async function verifyPlayPurchase(token,checkout,config){
 check(tokenOk(token)&&checkout&&id(checkout.quoteId)&&id(checkout.accountId)&&opaque(checkout.obfuscatedAccountId)&&opaque(checkout.obfuscatedProfileId)&&id(checkout.sku),'invalid checkout');
 const p=CATALOG[checkout.sku];
 check(p&&p.kind!=='reward'&&tokenOk(checkout.offerToken)&&Number.isSafeInteger(checkout.createdAt),'invalid purchase binding');
 const data=await playRequest('/purchases/productsv2/tokens/'+encodeURIComponent(token),config);
 const lines=data.productLineItem;
 check(Array.isArray(lines)&&lines.length===1&&lines[0].productId===checkout.sku,'product mismatch');
 check(data.obfuscatedExternalAccountId===checkout.obfuscatedAccountId&&data.obfuscatedExternalProfileId===checkout.obfuscatedProfileId,'account or quote mismatch');
 const offer=lines[0].productOfferDetails;
 check(offer&&offer.offerToken===checkout.offerToken&&offer.quantity===1&&!offer.rentOfferDetails&&!offer.preorderOfferDetails,'offer mismatch');
 check(typeof config.testOnly==='boolean'&&(config.testOnly?data.testPurchaseContext?.fopType==='TEST':!data.testPurchaseContext),'purchase environment mismatch');
 const state=data.purchaseStateContext?.purchaseState;
 const base={provider:PROVIDERS.purchaseProvider,transactionId:hash(token),accountId:checkout.accountId,quoteId:checkout.quoteId,sku:checkout.sku};
 if(state==='PENDING')return {...base,status:'pending'};
 if(state==='CANCELLED'||offer.refundableQuantity===0)return {...base,status:'revoked'};
 check(state==='PURCHASED'&&offer.refundableQuantity===1,'invalid purchase state');
 const at=Date.parse(data.purchaseCompletionTime);
 check(Number.isFinite(at)&&at>=checkout.createdAt,'purchase predates checkout');
 check(['CONSUMPTION_STATE_YET_TO_BE_CONSUMED','CONSUMPTION_STATE_CONSUMED'].includes(offer.consumptionState),'unknown consumption status');
 check(['ACKNOWLEDGEMENT_STATE_PENDING','ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'].includes(data.acknowledgementState),'unknown acknowledgement');
 return {...base,status:'verified',consumed:offer.consumptionState==='CONSUMPTION_STATE_CONSUMED',acknowledged:data.acknowledgementState==='ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'};
}
// Persist the grant transaction before acknowledgement or consumption. The durable host
// must make commitVerified idempotent and bind the purchase token globally, across accounts.
async function fulfilPlayPurchase(token,checkout,config){
 check(typeof config.commitVerified==='function','durable verified ledger required');
 const receipt=await verifyPlayPurchase(token,checkout,config);
 if(receipt.status!=='verified')return receipt;
 // A consumed token without an existing durable grant must never mint resources.
 const grant=await config.commitVerified(receipt,{requireExisting:receipt.consumed||receipt.acknowledged});
 check(grant?.committed===true&&grant.transactionId===receipt.transactionId,'grant not durably committed');
 const p=CATALOG[receipt.sku];
 if(p.kind==='consumable'&&!receipt.consumed||p.kind==='entitlement'&&!receipt.acknowledged){
  const action=p.kind==='consumable'?'consume':'acknowledge';
  await playRequest('/purchases/products/'+encodeURIComponent(receipt.sku)+'/tokens/'+encodeURIComponent(token)+':'+action,config,'POST');
 }
 return {status:'verified',transactionId:receipt.transactionId,grant};
}
// AdMob sends signature and key_id as the last two parameters. Verify the exact
// signed bytes without reordering/re-encoding. The persisted session defines the reward.
function verifyAdmobCallback(rawQuery,session,keys){
 check(typeof rawQuery==='string'&&rawQuery.length<=16384,'invalid callback');
 const match=/^(.+)&signature=([A-Za-z0-9_-]+={0,2})&key_id=([0-9]+)$/.exec(rawQuery);
 check(match,'invalid signature fields');
 const [,signed,signature,keyId]=match;
 const params=new URLSearchParams(signed);
 const seen=new Set();for(const [name] of params){check(!seen.has(name)&&name!=='signature'&&name!=='key_id','duplicate callback field');seen.add(name);}
 const key=keys.find(x=>String(x.keyId)===keyId);
 check(key&&typeof key.base64==='string','unknown AdMob key');
 const publicKey=createPublicKey({key:Buffer.from(key.base64,'base64'),format:'der',type:'spki'});
 check(publicKey.asymmetricKeyType==='ec'&&verifySignature('sha256',Buffer.from(signed,'utf8'),publicKey,Buffer.from(signature,'base64url')),'invalid AdMob signature');
 check(session&&id(session.quoteId)&&id(session.accountId)&&CATALOG[session.sku]?.kind==='reward','invalid reward session');
 check(params.get('custom_data')===session.quoteId&&params.get('ad_unit')===session.adUnit&&params.get('reward_item')===session.rewardItem&&params.get('reward_amount')===String(session.rewardAmount),'reward mismatch');
 const transactionId=params.get('transaction_id');
 check(typeof transactionId==='string'&&/^[a-fA-F0-9]{1,128}$/.test(transactionId),'missing transaction id');
 return {provider:PROVIDERS.rewardProvider,transactionId,status:'verified',quoteId:session.quoteId,accountId:session.accountId,sku:session.sku};
}
async function fetchAdmobKeys(fetchImpl=fetch){
 const response=await fetchImpl(ADMOB_KEYS,{redirect:'error',signal:AbortSignal.timeout(15000)});
 check(response.ok,'AdMob key service unavailable');
 const data=await response.json();check(Array.isArray(data.keys)&&data.keys.length>0,'no AdMob keys');
 return data.keys;
}
module.exports={PROVIDERS,verifyPlayPurchase,fulfilPlayPurchase,verifyAdmobCallback,fetchAdmobKeys};
