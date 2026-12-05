'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {Worker}=require('node:worker_threads'),m=require('../../pruebas/motor.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mc03-worker-'));let checks=0,id=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
async function run(){
 for(const seed of [42,43,44]){
  const account='alice',gameId='worker-'+seed,file=path.join(dir,gameId);
  const receipts=[['p',{status:'verified',provider:'test-play',transactionId:'p',quoteId:'q',accountId:account,sku:'pack_food_large'}],['a',{status:'verified',provider:'test-ad',transactionId:'a',quoteId:'ad',accountId:account,sku:'reward_food'}]];
  const options={workerData:{file,account,gameId,seed,day:'2026-12-04',receipts}};
  let worker=new Worker(path.join(__dirname,'worker_lab.cjs'),options);
  async function request(type,args=[],extra={}){const n=++id;return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{cleanup();reject(Error('worker response timeout'));},15000);const onError=e=>{cleanup();reject(e)};const onMessage=x=>{if(x.id!==n)return;cleanup();resolve(x);};function cleanup(){clearTimeout(timeout);worker.off('message',onMessage);worker.off('error',onError);}worker.on('message',onMessage);worker.on('error',onError);worker.postMessage({id:n,type,args,...extra});});}
  async function ok(t,a=[]){const x=await request(t,a);assert.equal(x.ok,true,x.error);checks++;return x.data;}
  async function bad(t,a=[],extra={}){eq((await request(t,a,extra)).ok,false);}
  try{
   const initial=await ok('state'),owner=initial.controlledOwnerId,region=initial.cells.find(c=>c.ownerId===owner&&c.pop>0),enemy=initial.cells.find(c=>c.ownerId!==owner);
   const expected=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
   eq(initial,m.view(expected));
   await bad('grant',[1000]);await bad('restore',[{}]);await bad('purchase',['fake']);await bad('purchaseOffer',['pack_food_large','bad'],{quantity:99999});eq(await ok('state'),initial);
   const q=await ok('purchaseOffer',['pack_food_large','q']);await ok('purchase',['p']);await bad('deliver',['food',1,'enemy',enemy.id]);eq(await ok('state'),initial);
   const d=await ok('deliver',['food',q.quantity,'d',region.id]);eq(d.origins,{purchase:d.applied,ad:0});eq((await ok('state')).cells[region.id].food,region.food+d.applied);
   await ok('adOffer',['reward_food','ad']);await ok('startAd',['ad']);await ok('closeAd',['ad']);await ok('reward',['a']);eq((await ok('reward',['a'])).duplicate,true);
   const after=await ok('state');await worker.terminate();worker=new Worker(path.join(__dirname,'worker_lab.cjs'),options);
   eq(await ok('state'),after);eq((await ok('deliver',['food',q.quantity,'d',region.id])).duplicate,true);eq(await ok('state'),after);
   await bad('continueHistory');await ok('tick');eq((await ok('state')).turn,after.turn+1);
  }finally{await worker.terminate();}
 }
 console.log(JSON.stringify({mc03WorkerLab:{checks,seeds:3,scope:'private Node worker thread, canonical motor, durable restart and synthetic provider; not browser Worker or production security'}}));
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>fs.rmSync(dir,{recursive:true,force:true}));
