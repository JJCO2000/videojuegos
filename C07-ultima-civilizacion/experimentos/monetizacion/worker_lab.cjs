'use strict';
// MC03 private Node worker experiment. Not the browser Worker or a payment verifier.
// The trusted laboratory parent supplies fixed synthetic provider receipts at startup.
// Never expose this channel to the renderer or use it for real purchases.
const {parentPort,workerData}=require('node:worker_threads');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {coordinator}=require('./coordinador.cjs');
const motor=require('../../pruebas/motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'../../pruebas/motor.cjs'),'utf8');
const canon=vm.runInNewContext(core+'\n({farmCost:B.farm.cost,foodDivisor:DEMOGRAPHY.residentsPerEssentialUnit,goodsDivisor:DEMOGRAPHY.residentsPerGoodsUnit,orePerCapacity:MATERIAL_RULES.orePerCapacity})',{module:{exports:{}}});
const receipts=new Map(workerData.receipts);
const initial=fs.existsSync(workerData.file)?null:{account:workerData.account,gameId:workerData.gameId,world:motor.newWorld(workerData.seed,'settlement','off','standard','normal',true,true,true,true)};
const c=coordinator(workerData.file,motor,canon,id=>receipts.get(id),initial,{clock:()=>workerData.day});
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const same=c.read();check(same.account===workerData.account&&same.gameId===workerData.gameId,'checkpoint identity mismatch');
const arity=Object.freeze({state:0,purchaseOffer:2,purchase:1,adOffer:2,startAd:1,closeAd:1,cancelAd:1,reward:1,revoke:1,deliver:4,tick:0,continueHistory:0});
parentPort.on('message',m=>{
 try{
  check(m&&typeof m==='object'&&!Array.isArray(m)&&Number.isSafeInteger(m.id)&&Object.hasOwn(arity,m.type)&&Array.isArray(m.args)&&m.args.length===arity[m.type]&&Object.keys(m).length===3,'invalid message');
  // No arbitrary setters, restore/import, grant, price, snapshot or receipt injection.
  const data=m.type==='state'?motor.view(c.read().world):c[m.type](...m.args);
  parentPort.postMessage({id:m.id,ok:true,data});
 }catch(e){parentPort.postMessage({id:m?.id??null,ok:false,error:String(e.message)});}
});
