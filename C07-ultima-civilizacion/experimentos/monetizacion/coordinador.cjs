'use strict';
// MC03 laboratory: single-process durable envelope. No remote payment or production authority.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const v8=require('node:v8');
const {ledger,CATALOG}=require('./catalogo_ledger.cjs');
const {applyDelivery}=require('./entrega.cjs');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const clone=x=>v8.deserialize(v8.serialize(x));
function saveAtomic(file,data){
 const bytes=v8.serialize(data),digest=crypto.createHash('sha256').update(bytes).digest('hex');
 const tmp=file+'.tmp-'+crypto.randomUUID(),fd=fs.openSync(tmp,'wx',0o600);
 try{fs.writeFileSync(fd,v8.serialize({digest,bytes}));fs.fsyncSync(fd);}finally{fs.closeSync(fd)}
 fs.renameSync(tmp,file);const dir=fs.openSync(path.dirname(file),'r');try{fs.fsyncSync(dir)}finally{fs.closeSync(dir)}
}
function load(file){
 const {bytes,digest}=v8.deserialize(fs.readFileSync(file));check(crypto.createHash('sha256').update(bytes).digest('hex')===digest,'checkpoint checksum');
 const d=v8.deserialize(bytes);check(d.version===1,'checkpoint version');return d;
}
function coordinator(file,motor,canon,verify,initial=null,{dailyLimit=3,clock=()=>new Date().toISOString().slice(0,10)}={}){
 check(Number.isSafeInteger(dailyLimit)&&dailyLimit>0,'invalid quota');
 if(!fs.existsSync(file)){check(initial&&initial.world&&initial.account&&initial.gameId,'initial world required');saveAtomic(file,{version:1,...clone(initial),ledger:null,journal:[],adSessions:[],stages:[]});}
 // Local synchronous single writer only; callers may not run multiple processes against this file.
 function transaction(fn){const d=load(file),l=ledger(verify,d.ledger),j=new Map(d.journal);const out=fn(d,l,j);d.ledger=l.snapshot();d.journal=[...j];saveAtomic(file,d);return clone(out);}
 const access=(d,l)=>check(!d.stages.length||l.unlocked(d.account),'historical stage locked');
 const snapshot=d=>({gameId:d.gameId,ownerId:d.world.controlledOwnerId,active:!motor.endingStatus(d.world).ended&&motor.governmentStatus(d.world,d.world.controlledOwnerId).status==='active',materialMode:d.world.materialMode,regions:d.world.cells.map(c=>({id:c.id,ownerId:c.ownerId,pop:c.pop,industry:c.industry}))});
 return {
  read:()=>clone(load(file)),
  purchaseOffer(sku,id){return transaction((d,l)=>{check(Object.hasOwn(CATALOG,sku)&&CATALOG[sku].kind!=='reward','not purchase');if(CATALOG[sku].kind!=='entitlement')access(d,l);return l.offer(snapshot(d),sku,id,d.account,canon);});},
  purchase(receipt){return transaction((d,l)=>{const v=verify(receipt);check(v?.provider==='test-play','not play receipt');return l.settle(receipt);});},
  revoke(receipt){return transaction((d,l)=>l.revoke(receipt));},
  adOffer(sku,id){return transaction((d,l)=>{check(CATALOG[sku]?.kind==='reward','not reward');access(d,l);const day=clock();check(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day),'invalid day');check(!d.adSessions.some(s=>s.id===id),'duplicate session');check(d.adSessions.filter(s=>s.day===day&&s.status!=='cancelled').length<dailyLimit,'ad quota');const q=l.offer(snapshot(d),sku,id,d.account,canon);d.adSessions.push({id,day,status:'offered'});return q;});},
  startAd(id){return transaction(d=>{const s=d.adSessions.find(s=>s.id===id);check(s&&s.status==='offered','not startable');s.status='started';return true;});},
  closeAd(id){return transaction(d=>{const s=d.adSessions.find(s=>s.id===id);check(s&&s.status==='started','not closable');s.status='closedUnverified';return true;});},
  cancelAd(id){return transaction(d=>{const s=d.adSessions.find(s=>s.id===id);check(s&&s.status==='offered','not cancellable');s.status='cancelled';return true;});},
  reward(receipt){return transaction((d,l)=>{const v=verify(receipt);check(v?.provider==='test-ad'&&v.status==='verified','not verified ad');const s=d.adSessions.find(s=>s.id===v.quoteId);check(s&&['started','closedUnverified','settled'].includes(s.status),'invalid ad session');const result=l.settle(receipt);s.status='settled';return result;});},
  deliver(resource,quantity,deliveryId,regionId=null){return transaction((d,l,j)=>{const prior=j.get(deliveryId);if(prior){check(prior.resource===resource&&prior.requested===quantity&&prior.regionId===regionId,'delivery replay mismatch');return {...prior,duplicate:true};}access(d,l);const reservation=l.reserve(d.account,resource,quantity,d.gameId,deliveryId,d.world.controlledOwnerId,regionId);const event=applyDelivery(d.world,reservation,d,motor,j);const confirmed=l.confirm(deliveryId,event.applied);const logged={...event,origins:confirmed.origins};j.set(deliveryId,logged);return logged;});},
  tick(){return transaction((d,l)=>{access(d,l);motor.cycle(d.world);return d.world.turn;});},
  continueHistory(){return transaction((d,l)=>{check(l.unlocked(d.account),'entitlement required');const w=d.world,e=motor.endingStatus(w);check(e.id==='legacyComplete'&&w.completedGame&&w.turn<1000&&motor.populationTotal(w)>0&&motor.governmentStatus(w,w.controlledOwnerId).status==='active','not eligible for continuation');check(!d.stages.length,'continuation already used');d.stages.push({id:'historical.stage.2',originalEnding:clone(w.completedGame),originalOutcome:e.outcome,turn:w.turn,visualId:'commercial.history.continue'});delete w.completedGame;return clone(d.stages[0]);});}
 };
}
module.exports={coordinator};
