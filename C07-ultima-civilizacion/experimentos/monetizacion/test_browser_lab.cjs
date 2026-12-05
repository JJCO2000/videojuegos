'use strict';
// Test-only: executed on exact generated Web Worker plus a commercial adapter.
// Never copied into dist; synthetic receipts are fixtures, NOT authentication.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../..'),m=require('../../pruebas/motor.cjs');
const wrap=(name,file)=>'const '+name+'=(()=>{const module={exports:{}};\n'+fs.readFileSync(path.join(__dirname,file),'utf8')+'\nreturn module.exports;})();\n';
const suffix=String.raw`
(()=>{
 const native=self.onmessage,send=self.postMessage.bind(self),check=(x,msg)=>{if(!x)throw Error(msg)};
 const canon={farmCost:B.farm.cost,foodDivisor:DEMOGRAPHY.residentsPerEssentialUnit,goodsDivisor:DEMOGRAPHY.residentsPerGoodsUnit,orePerCapacity:MATERIAL_RULES.orePerCapacity};
 const motor={endingStatus,governmentStatus,civilizationAccount,techValue,DEMOGRAPHY,MATERIAL_RULES};
 const verify=id=>fixture.receipts.find(r=>r.id===id)?.value;
 const open=()=>new Promise((ok,no)=>{const q=indexedDB.open(fixture.db,1);q.onupgradeneeded=()=>q.result.createObjectStore('state');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
 const database=open();
 async function read(){const db=await database;return new Promise((ok,no)=>{const q=db.transaction('state').objectStore('state').get('checkpoint');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}
 async function save(d){const db=await database;await new Promise((ok,no)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').put(d,'checkpoint');tx.oncomplete=ok;tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error);});}
 let commercial=null,journal=new Map(),sessions=[],stages=[],queue=Promise.resolve();
 function restore(d){state=d?.state??null;ratings=d?.ratings??[];commercial=labLedger.ledger(verify,d?.ledger??null);journal=new Map(d?.journal??[]);sessions=d?.sessions??[];stages=d?.stages??[];}
 const ready=read().then(d=>{if(d)check(d.gameId===fixture.gameId&&d.account===fixture.account,'checkpoint identity mismatch');restore(d);});
 function checkpoint(){return structuredClone({state,ratings,ledger:commercial.snapshot(),journal:[...journal],sessions,stages,gameId:fixture.gameId,account:fixture.account});}
 const access=()=>check(!stages.length||commercial.unlocked(fixture.account),'historical stage locked');
 const snapshot=()=>({gameId:fixture.gameId,ownerId:state.controlledOwnerId,active:!endingStatus(state).ended&&governmentStatus(state,state.controlledOwnerId).status==='active',materialMode:state.materialMode,regions:state.cells.map(c=>({id:c.id,ownerId:c.ownerId,pop:c.pop,industry:c.industry}))});
 async function handle(msg){
  await ready;const before=checkpoint();
  try{
   check(msg&&typeof msg==='object'&&!Array.isArray(msg)&&typeof msg.type==='string','invalid message');
   let out;
   if(msg.type==='labResume'){check(state,'not initialized');out={type:'state',ack:msg.type,view:view(state)};}
   else if(msg.type==='labOffer'){check(state&&Object.keys(msg).length===3,'invalid offer');check(labLedger.CATALOG[msg.sku]?.kind!=='reward','not purchase');if(msg.sku!=='full_game_unlock')access();out={type:'labOffer',data:commercial.offer(snapshot(),msg.sku,msg.quoteId,fixture.account,canon)};}
   else if(msg.type==='labSettle'){check(state&&Object.keys(msg).length===2,'invalid receipt');check(verify(msg.receiptId)?.provider==='test-play','not play receipt');out={type:'labSettle',data:commercial.settle(msg.receiptId)};}
   else if(msg.type==='labAdOffer'){check(state&&Object.keys(msg).length===3&&labLedger.CATALOG[msg.sku]?.kind==='reward','invalid ad offer');access();check(!sessions.some(x=>x.id===msg.quoteId),'duplicate session');check(sessions.filter(x=>x.day===fixture.day&&x.status!=='cancelled').length<3,'ad quota');const q=commercial.offer(snapshot(),msg.sku,msg.quoteId,fixture.account,canon);sessions.push({id:msg.quoteId,day:fixture.day,status:'offered'});out={type:msg.type,data:q};}
   else if(['labAdStart','labAdClose','labAdCancel'].includes(msg.type)){check(Object.keys(msg).length===2,'invalid session command');const a=sessions.find(x=>x.id===msg.quoteId);const expected=msg.type==='labAdClose'?'started':'offered';check(a&&a.status===expected,'invalid session state');a.status=msg.type==='labAdStart'?'started':msg.type==='labAdClose'?'closedUnverified':'cancelled';out={type:msg.type};}
   else if(msg.type==='labReward'){check(Object.keys(msg).length===2,'invalid reward');const v=verify(msg.receiptId),a=sessions.find(x=>x.id===v?.quoteId);check(v?.provider==='test-ad'&&v.status==='verified'&&a&&['started','closedUnverified','settled'].includes(a.status),'invalid reward');const result=commercial.settle(msg.receiptId);a.status='settled';out={type:msg.type,data:result};}
   else if(msg.type==='labRevoke'){check(Object.keys(msg).length===2,'invalid revocation');out={type:msg.type,data:commercial.revoke(msg.receiptId)};}
   else if(msg.type==='labHistory'){check(Object.keys(msg).length===1&&state,'invalid history command');check(commercial.unlocked(fixture.account),'entitlement required');const e=endingStatus(state);check(e.id==='legacyComplete'&&state.completedGame&&state.turn<MAX&&populationTotal(state)>0&&governmentStatus(state,state.controlledOwnerId).status==='active'&&!stages.length,'not eligible');const record={id:'historical.stage.2',originalEnding:structuredClone(state.completedGame),originalOutcome:e.outcome,turn:state.turn,visualId:'commercial.history.continue'};stages.push(record);delete state.completedGame;out={type:msg.type,data:record};}
   else if(msg.type==='labHistoryRecord'){check(Object.keys(msg).length===1,'invalid history query');out={type:msg.type,data:structuredClone(stages)};}
   else if(msg.type==='labDirectedFinish'){check(fixture.directedHistory===true&&Object.keys(msg).length===1&&state&&!endingStatus(state).ended,'fixture only');state.legacies[state.controlledOwnerId].achieved.agrarianTrial={turn:state.turn,evidence:{fixture:true}};action(state,'finishGame',state.controlledOwnerId);out={type:'state',view:view(state)};}
   else if(msg.type==='labDeliver'){
    check(state&&Object.keys(msg).length===5,'invalid delivery');
    const old=journal.get(msg.deliveryId);
    if(old){check(old.resource===msg.resource&&old.requested===msg.quantity&&old.regionId===msg.regionId,'delivery replay mismatch');out={type:'labDeliver',data:{...old,duplicate:true}};}
    else{access();const r=commercial.reserve(fixture.account,msg.resource,msg.quantity,fixture.gameId,msg.deliveryId,state.controlledOwnerId,msg.regionId);
     const e=labDelivery.applyDelivery(state,r,{account:fixture.account,gameId:fixture.gameId},motor,journal),confirmed=commercial.confirm(msg.deliveryId,e.applied);const record={...e,origins:confirmed.origins};journal.set(msg.deliveryId,record);out={type:'labDeliver',data:record};}
   }else{
    check(msg.type!=='init'||!state,'explicit reset not supported by lab checkpoint');if(msg.type==='action'||msg.type==='tick')access();
    self.postMessage=x=>{out=x;};try{native({data:msg});}finally{self.postMessage=send;}
    check(out&&out.type!=='error',out?.error??'no response');
   }
   await save(checkpoint());send(out);
  }catch(e){restore(before);send({type:'error',error:String(e.message)});}
 }
 self.onmessage=({data})=>{queue=queue.then(()=>handle(data)).catch(e=>send({type:'error',error:String(e.message)}));};
})();
`;
module.exports=async function run(browser,origin){
 const ctx=await browser.newContext(),page=await ctx.newPage();await page.goto(origin+'/registro.json');
 const workerSource=fs.readFileSync(path.join(root,'dist/worker.js'),'utf8');
 let checks=0;const eq=(x,y,label)=>{assert.deepEqual(x,y,label);checks++;};
 const results=[];
 try{
 for(const seed of [42,43,44]){
  const fixture={gameId:'browser-'+seed,account:'alice',db:'mc03-test-'+seed,day:'2026-12-04',directedHistory:true,receipts:[{id:'p',value:{status:'verified',provider:'test-play',transactionId:'p',quoteId:'q',accountId:'alice',sku:'pack_food_large'}}]};
  for(const [id,provider,sku,status='verified',transactionId=id] of [['ad1','test-ad','reward_food'],['ad2','test-ad','reward_goods'],['ad3','test-ad','reward_ore'],['cancel','test-ad','reward_food'],['unlock','test-play','full_game_unlock'],['revoke','test-play','full_game_unlock','revoked','unlock'],['unlock2','test-play','full_game_unlock']])fixture.receipts.push({id,value:{status,provider,transactionId,quoteId:id,accountId:'alice',sku}});
  const source=workerSource+'\n'+wrap('labLedger','catalogo_ledger.cjs')+wrap('labDelivery','entrega.cjs')+'const fixture='+JSON.stringify(fixture)+';\n'+suffix;
  const start=()=>page.evaluate(s=>{window.mcWorker?.terminate();const url=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));window.mcWorker=new Worker(url);URL.revokeObjectURL(url);},source);
  const req=msg=>page.evaluate(msg=>new Promise((ok,no)=>{const w=window.mcWorker;const timer=setTimeout(()=>{cleanup();no(Error('worker timeout'));},15000);function cleanup(){clearTimeout(timer);w.removeEventListener('message',receive);w.removeEventListener('error',fail);}function receive(e){cleanup();ok(e.data);}function fail(e){cleanup();no(Error(e.message));}w.addEventListener('message',receive);w.addEventListener('error',fail);w.postMessage(msg);}),msg);
  await start();const init={type:'init',seed,settlementMode:true,completeMode:true,expansionPolicy:'off',mortalityProfile:'standard',difficulty:'normal'};
  const direct=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
  const first=await req(init);eq(first.type,'state');eq(first.view,m.view(direct),'exact browser initial state');
  const owner=first.view.controlledOwnerId,region=first.view.cells.find(c=>c.ownerId===owner&&c.pop>0),enemy=first.view.cells.find(c=>c.ownerId!==owner);
  eq((await req({type:'grant',quantity:999})).type,'error');
  eq((await req({type:'labOffer',sku:'pack_food_large',quoteId:'q',quantity:999})).type,'error');
  eq((await req({type:'labSettle',receiptId:'fake'})).type,'error');
  eq((await req({type:'labResume'})).view,first.view);
  const q=await req({type:'labOffer',sku:'pack_food_large',quoteId:'q'});eq(q.type,'labOffer');
  eq((await req({type:'labSettle',receiptId:'p'})).data.duplicate,false);
  eq((await req({type:'labDeliver',resource:'food',quantity:1,deliveryId:'bad',regionId:enemy.id})).type,'error');
  eq((await req({type:'labResume'})).view,first.view);
  const command={type:'labDeliver',resource:'food',quantity:q.data.quantity,deliveryId:'d',regionId:region.id};
  const e=await req(command);eq(e.type,'labDeliver');eq(e.data.origins,{purchase:e.data.applied,ad:0});
  direct.cells[region.id].food+=e.data.applied;
  eq((await req({type:'labResume'})).view,m.view(direct),'physical resource application');
  await start();eq((await req({type:'labResume'})).view,m.view(direct),'IndexedDB restart');
  eq((await req(command)).data.duplicate,true);
  eq((await req({type:'labSettle',receiptId:'p'})).data.duplicate,true);
  eq((await req({...command,quantity:command.quantity+1})).type,'error');
  eq((await req(init)).type,'error');
  m.cycle(direct);eq((await req({type:'tick'})).view,m.view(direct),'real browser cycle parity');
  await start();eq((await req({type:'labResume'})).view,m.view(direct),'second restart');
  const beforeAds=await req({type:'labResume'});
  eq((await req({type:'labAdOffer',sku:'reward_food',quoteId:'cancel'})).type,'labAdOffer');
  eq((await req({type:'labAdCancel',quoteId:'cancel'})).type,'labAdCancel');
  eq((await req({type:'labReward',receiptId:'cancel'})).type,'error');
  for(const [id,sku] of [['ad1','reward_food'],['ad2','reward_goods'],['ad3','reward_ore']]){
   eq((await req({type:'labAdOffer',sku,quoteId:id})).type,'labAdOffer');
   eq((await req({type:'labReward',receiptId:id})).type,'error');
   eq((await req({type:'labAdStart',quoteId:id})).type,'labAdStart');
   eq((await req({type:'labAdClose',quoteId:id})).type,'labAdClose');
   await start();
   eq((await req({type:'labReward',receiptId:id})).data.duplicate,false);
   eq((await req({type:'labReward',receiptId:id})).data.duplicate,true);
  }
  eq((await req({type:'labAdOffer',sku:'reward_funds',quoteId:'ad4'})).type,'error');
  eq((await req({type:'labResume'})).view,beforeAds.view,'ad credit cannot mutate world');
  eq((await req({type:'labHistory'})).type,'error');
  const finish=await req({type:'labDirectedFinish'});eq(finish.type,'state');
  direct.legacies[owner].achieved.agrarianTrial={turn:direct.turn,evidence:{fixture:true}};m.action(direct,'finishGame',owner);
  eq(finish.view,m.view(direct),'directed real finish action parity');
  eq((await req({type:'labHistory'})).type,'error');
  eq((await req({type:'labOffer',sku:'full_game_unlock',quoteId:'unlock'})).type,'labOffer');
  eq((await req({type:'labSettle',receiptId:'unlock'})).type,'labSettle');
  const hist=await req({type:'labHistory'});eq(hist.type,'labHistory');eq(hist.data.originalEnding,direct.completedGame);
  delete direct.completedGame;eq((await req({type:'labResume'})).view,m.view(direct));
  await start();eq((await req({type:'labHistoryRecord'})).data,[hist.data]);
  eq((await req({type:'labHistory'})).type,'error');
  eq((await req({type:'labRevoke',receiptId:'revoke'})).data.entitlementActive,false);
  eq((await req({type:'tick'})).type,'error');
  eq((await req({type:'labResume'})).view,m.view(direct));
  eq((await req({type:'labOffer',sku:'full_game_unlock',quoteId:'unlock2'})).type,'labOffer');
  eq((await req({type:'labSettle',receiptId:'unlock2'})).type,'labSettle');
  m.cycle(direct);eq((await req({type:'tick'})).view,m.view(direct),'post-repurchase cycle parity');
  eq((await req({type:'labHistoryRecord'})).data,[hist.data]);
  await page.evaluate(()=>window.mcWorker.terminate());results.push({seed,applied:e.data.applied,adSessions:3,history:'directed'});
 }
 const result={checks,seeds:3,results,scope:'actual Chromium Web Worker with exact generated core and test-only commercial suffix, atomic IndexedDB checkpoint, test ads, directed historical continuation and simulated revocation; no live provider, production bridge or UI monetization'};
 fs.writeFileSync(path.join(root,'dist/mc03_browser_lab_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({mc03BrowserLab:result}));return result;
 }finally{await ctx.close();}
};
