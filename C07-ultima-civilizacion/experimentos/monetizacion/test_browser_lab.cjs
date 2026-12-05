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
 async function save(d,expected){const db=await database;await new Promise((ok,no)=>{const tx=db.transaction('state','readwrite'),store=tx.objectStore('state');let failure=null;const q=store.get('checkpoint');q.onsuccess=()=>{const actual=q.result?.revision??0;if(actual!==expected){failure=Error('checkpoint conflict');tx.abort();return;}store.put({...d,revision:expected+1},'checkpoint');};tx.oncomplete=ok;tx.onerror=()=>no(tx.error);tx.onabort=()=>no(failure??tx.error??Error('transaction aborted'));});}
 let commercial=null,journal=new Map(),allJournal=new Map(),games=[],sessions=[],stages=[],revision=0,queue=Promise.resolve();
 function restore(d){if(d)check(d.scope==='account'&&d.account===fixture.account,'checkpoint identity mismatch');revision=d?.revision??0;games=d?.games??[];const g=games.find(x=>x.gameId===fixture.gameId);state=g?.state??null;ratings=g?.ratings??[];commercial=labLedger.ledger(verify,d?.ledger??null);allJournal=new Map(d?.journal??[]);journal=new Map([...allJournal].filter(([,x])=>x.gameId===fixture.gameId));sessions=d?.sessions??[];stages=g?.stages??[];}
 const ready=read().then(restore);
 function checkpoint(){const all=new Map(allJournal);for(const [id,x] of journal){check(!all.has(id)||all.get(id).gameId===fixture.gameId,'cross-game delivery replay');all.set(id,x);}const next=games.filter(x=>x.gameId!==fixture.gameId);if(state)next.push({gameId:fixture.gameId,state,ratings,stages});return structuredClone({scope:'account',games:next,ledger:commercial.snapshot(),journal:[...all],sessions,revision,account:fixture.account});}
 const access=()=>check(!stages.length||commercial.unlocked(fixture.account),'historical stage locked');
 const operations=labOps.commercialOperations({motor:{...motor,populationTotal},canon,verify,CATALOG:labLedger.CATALOG,applyDelivery:labDelivery.applyDelivery,clock:()=>fixture.day,transaction:fn=>fn({world:state,account:fixture.account,gameId:fixture.gameId,adSessions:sessions,stages},commercial,journal)});
 const commands=Object.freeze({labOffer:['purchaseOffer','sku','quoteId'],labSettle:['purchase','receiptId'],labAdOffer:['adOffer','sku','quoteId'],labAdStart:['startAd','quoteId'],labAdClose:['closeAd','quoteId'],labAdCancel:['cancelAd','quoteId'],labReward:['reward','receiptId'],labRevoke:['revoke','receiptId'],labHistory:['continueHistory'],labDeliver:['deliver','resource','quantity','deliveryId','regionId']});
 async function handle(msg){
  await ready;restore(await read());const before=checkpoint();
  try{
   check(msg&&typeof msg==='object'&&!Array.isArray(msg)&&typeof msg.type==='string','invalid message');
   let out;
   if(msg.type==='labResume'){check(state,'not initialized');out={type:'state',ack:msg.type,view:view(state)};}
   else if(Object.hasOwn(commands,msg.type)){const [name,...fields]=commands[msg.type];check(state&&Object.keys(msg).length===fields.length+1&&fields.every(k=>Object.hasOwn(msg,k)),'invalid commercial command');out={type:msg.type,data:operations[name](...fields.map(k=>msg[k]))};}
   else if(msg.type==='labAccount'){check(Object.keys(msg).length===1,'invalid account query');const applied=[...journal.values()].filter(x=>x.applied>0);out={type:msg.type,data:{ledger:commercial.snapshot(),assistance:{purchase:applied.some(x=>x.origins.purchase>0),ad:applied.some(x=>x.origins.ad>0)}}};}
   else if(msg.type==='labHistoryRecord'){check(Object.keys(msg).length===1,'invalid history query');out={type:msg.type,data:structuredClone(stages)};}
   else if(msg.type==='labDirectedFinish'){check(fixture.directedHistory===true&&Object.keys(msg).length===1&&state&&!endingStatus(state).ended,'fixture only');state.legacies[state.controlledOwnerId].achieved.agrarianTrial={turn:state.turn,evidence:{fixture:true}};action(state,'finishGame',state.controlledOwnerId);out={type:'state',view:view(state)};}
   else{
    check(msg.type!=='init'||!state,'explicit reset not supported by lab checkpoint');if(msg.type==='action'||msg.type==='tick')access();
    self.postMessage=x=>{out=x;};try{native({data:msg});}finally{self.postMessage=send;}
    check(out&&out.type!=='error',out?.error??'no response');
   }
   if(!['labResume','labAccount','labHistoryRecord','forecast','export'].includes(msg.type)){await save(checkpoint(),revision);revision++;}send(out);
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
  const makeSource=f=>workerSource+'\n'+wrap('labLedger','catalogo_ledger.cjs')+wrap('labDelivery','entrega.cjs')+wrap('labOps','operaciones.cjs')+'const fixture='+JSON.stringify(f)+';\n'+suffix;
  const source=makeSource(fixture);
  const start=()=>page.evaluate(s=>{window.mcWorker?.terminate();const url=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));window.mcWorker=new Worker(url);URL.revokeObjectURL(url);},source);
  const req=(msg,secondary=false)=>page.evaluate(({msg,secondary})=>new Promise((ok,no)=>{const w=secondary?window.mcOther:window.mcWorker;const timer=setTimeout(()=>{cleanup();no(Error('worker timeout'));},15000);function cleanup(){clearTimeout(timer);w.removeEventListener('message',receive);w.removeEventListener('error',fail);}function receive(e){cleanup();ok(e.data);}function fail(e){cleanup();no(Error(e.message));}w.addEventListener('message',receive);w.addEventListener('error',fail);w.postMessage(msg);}),{msg,secondary});
  await start();const init={type:'init',seed,settlementMode:true,completeMode:true,expansionPolicy:'off',mortalityProfile:'standard',difficulty:'normal'};
  const direct=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
  const first=await req(init);eq(first.type,'state');eq(first.view,m.view(direct),'exact browser initial state');
  const owner=first.view.controlledOwnerId,region=first.view.cells.find(c=>c.ownerId===owner&&c.pop>0),enemy=first.view.cells.find(c=>c.ownerId!==owner);
  eq((await req({type:'grant',quantity:999})).type,'error');
  eq((await req({type:'labOffer',sku:'pack_food_large',quoteId:'q',quantity:999})).type,'error');
  eq((await req({type:'labSettle',receiptId:'fake'})).type,'error');
  eq((await req({type:'labResume'})).view,first.view);
  const openOther=(otherSource=source)=>page.evaluate(s=>{window.mcOther?.terminate();const url=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));window.mcOther=new Worker(url);URL.revokeObjectURL(url);},otherSource);
  async function concurrentReceipt(msg){await openOther();await req({type:'labResume'},true);const answers=await Promise.all([req(msg),req(msg,true)]);eq(answers.filter(x=>x.type===msg.type&&x.data.duplicate===false).length,1,'exactly one new credit');for(const x of answers){assert(x.type===msg.type||x.error==='checkpoint conflict');checks++;}eq((await req(msg,true)).data.duplicate,true,'retry after competing callback');await page.evaluate(()=>window.mcOther.terminate());}
  const q=await req({type:'labOffer',sku:'pack_food_large',quoteId:'q'});eq(q.type,'labOffer');
  await concurrentReceipt({type:'labSettle',receiptId:'p'});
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
   await concurrentReceipt({type:'labReward',receiptId:id});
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
  // Two independently loaded workers sharing one IndexedDB checkpoint. A stale write must never overwrite a committed state.
  await openOther();
  eq((await req({type:'labResume'},true)).view,m.view(direct));
  const concurrent=[await Promise.all([req({type:'tick'}),req({type:'tick'},true)])].flat();
  const accepted=concurrent.filter(x=>x.type==='state').length;
  assert(accepted>=1&&accepted<=2);checks++;
  for(const rejected of concurrent.filter(x=>x.type==='error'))eq(rejected.error,'checkpoint conflict');
  for(let i=0;i<accepted;i++)m.cycle(direct);
  eq((await req({type:'labResume'})).view,m.view(direct),'concurrent commits must not lose cycles');
  eq((await req({type:'labResume'},true)).view,m.view(direct),'second worker reloads latest');
  const replay=await Promise.all([req(command),req(command,true)]);
  for(const x of replay){if(x.type==='error')eq(x.error,'checkpoint conflict');else eq(x.data.duplicate,true);}
  eq((await req({type:'labResume'})).view,m.view(direct),'concurrent replay cannot deliver twice');
  // Same account, a distinct civilization checkpoint, quota and license shared.
  await openOther(makeSource({...fixture,gameId:fixture.gameId+'-second'}));
  const second=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
  eq((await req(init,true)).view,m.view(second),'independent second world');
  const firstAccount=(await req({type:'labAccount'})).data,secondAccount=(await req({type:'labAccount'},true)).data;
  eq(secondAccount.ledger,firstAccount.ledger);eq(secondAccount.ledger.entitlements,[fixture.account]);
  eq(secondAccount.assistance,{purchase:false,ad:false});eq(firstAccount.assistance,{purchase:true,ad:false});
  eq((await req({type:'labAdOffer',sku:'reward_funds',quoteId:'new-game-ad'},true)).type,'error');
  eq((await req({type:'labSettle',receiptId:'p'},true)).data.duplicate,true);
  eq((await req(command,true)).type,'error','delivery id cannot cross games');
  const transfer={type:'labDeliver',resource:'food',quantity:1,deliveryId:'second-food',regionId:region.id};
  const transferResult=await req(transfer,true);eq(transferResult.type,'labDeliver');eq(transferResult.data.applied,1);
  second.cells[region.id].food+=1;
  eq((await req({type:'labResume'},true)).view,m.view(second));eq((await req({type:'labResume'})).view,m.view(direct));
  eq((await req({type:'labAccount'},true)).data.assistance,{purchase:true,ad:false});
  eq((await req({type:'labHistoryRecord'},true)).data,[]);
  eq((await req({type:'labHistoryRecord'})).data,[hist.data]);
  await openOther(makeSource({...fixture,gameId:fixture.gameId+'-second'}));eq((await req({type:'labResume'},true)).view,m.view(second));
  eq((await req({type:'labAccount'},true)).data.ledger,(await req({type:'labAccount'})).data.ledger);
  await page.evaluate(()=>{window.mcOther.terminate();window.mcWorker.terminate();});results.push({seed,applied:e.data.applied,adSessions:3,history:'directed',concurrentTicksAccepted:accepted,accountGames:2});
 }
 const result={checks,seeds:3,results,scope:'actual Chromium Web Worker with exact generated core and test-only commercial suffix, atomic IndexedDB checkpoint with revision conflict rejection, concurrent workers, account-scoped wallet/quota/license and independent game checkpoints, test ads, directed historical continuation and simulated revocation; no live provider, production bridge or UI monetization'};
 fs.writeFileSync(path.join(root,'dist/mc03_browser_lab_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({mc03BrowserLab:result}));return result;
 }finally{await ctx.close();}
};
