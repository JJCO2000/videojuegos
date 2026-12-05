'use strict';
// MC03 acceptance independent of the implementation's internal counters.
// No assertion here certifies external providers, production storage or an organic ending.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),crypto=require('node:crypto');
const m=require('../../pruebas/motor.cjs'),{coordinator,accountCoordinator}=require('./coordinador.cjs'),{CATALOG,RESOURCES}=require('./catalogo_ledger.cjs'),{productCards,processCards}=require('./identidades.cjs');
const root=path.join(__dirname,'../..'),core=fs.readFileSync(path.join(root,'pruebas/motor.cjs'),'utf8');
const canon=vm.runInNewContext(core+'\n({farmCost:B.farm.cost,foodDivisor:DEMOGRAPHY.residentsPerEssentialUnit,goodsDivisor:DEMOGRAPHY.residentsPerGoodsUnit,orePerCapacity:MATERIAL_RULES.orePerCapacity})',{module:{exports:{}}});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mc03-accept-'));let checks=0;
const eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++},ck=(a,msg)=>{assert(a,msg);checks++},reject=fn=>{assert.throws(fn);checks++};
const cases=[];
try{
 eq(Object.keys(CATALOG).length,17);eq(Object.keys(productCards).length,17);eq(Object.keys(processCards).length,6);
 for(const p of Object.values(CATALOG)){const card=productCards[p.id];eq(card.visualId,p.visualId);ck(card.conditionId&&card.consequenceId&&card.eventId);}
 for(const f of ['worker.js','autonomo.html','ui.js']){const text=fs.readFileSync(path.join(root,'dist',f),'utf8');for(const id of ['labDirectedFinish','labSettle','test-play','test-ad','commercialOperations'])ck(!text.includes(id),'test fixture leaked into distributed '+f);}
 for(const seed of [42,43,44,45,46,47]){
  const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),account='accept',gameId='accept-'+seed,owner=world.controlledOwnerId,region=world.cells.find(c=>c.ownerId===owner&&c.pop>0),receipts=new Map(),verify=id=>receipts.get(id),file=path.join(dir,gameId);
  let day='2026-12-04',c=coordinator(file,m,canon,verify,{world,account,gameId},{clock:()=>day});
  const restart=()=>{c=coordinator(file,m,canon,verify,null,{clock:()=>day});};
  const buy=(sku,id,ad=false)=>{const q=ad?c.adOffer(sku,id):c.purchaseOffer(sku,id);if(ad)c.startAd(id);receipts.set(id,{status:'pending',provider:ad?'test-ad':'test-play',transactionId:id,quoteId:id,accountId:account,sku});const before=c.read();reject(()=>ad?c.reward(id):c.purchase(id));eq(c.read(),before);receipts.set(id,{...receipts.get(id),status:'verified'});const first=ad?c.reward(id):c.purchase(id);eq(first.duplicate,false);restart();eq((ad?c.reward(id):c.purchase(id)).duplicate,true);return q;};
  const totals=Object.fromEntries(RESOURCES.map(r=>[r,0]));
  for(const p of Object.values(CATALOG).filter(p=>p.kind!=='reward')){const q=buy(p.id,p.id);if(p.resource)totals[p.resource]+=q.quantity;}
  eq(c.read().world,world,'credit and entitlement cannot mutate world');
  for(const [i,r] of RESOURCES.entries()){if(i===3)day='2026-12-05';const q=buy('reward_'+r,'ad-'+r,true);totals[r]+=q.quantity;}
  eq(c.read().world,world,'ad credit cannot mutate world');
  const snap=c.read().ledger;eq(snap.entitlements,[account]);
  for(const r of RESOURCES){eq(new Map(snap.wallets).get(JSON.stringify([account,r])),totals[r]);const target=r==='funds'?m.civilizationAccount(c.read().world,owner):c.read().world.cells[region.id];const before=target[r];const d=c.deliver(r,totals[r],'delivery-'+r,r==='funds'?null:region.id);const expected=r==='funds'?totals[r]:Math.min(totals[r],Math.max(0,Math.floor((r==='food'?m.techValue(world,'storage',m.DEMOGRAPHY.foodStockLimit,owner):r==='goods'?m.DEMOGRAPHY.goodsStockLimit:m.MATERIAL_RULES.stockLimit)-before)));eq(d.applied,expected);eq(d.origins.purchase+d.origins.ad,d.applied);restart();eq(c.deliver(r,totals[r],'delivery-'+r,r==='funds'?null:region.id).duplicate,true);eq(new Map(c.read().ledger.wallets).get(JSON.stringify([account,r])),totals[r]-expected);}
  const complete=c.read();for(const [,lot] of complete.ledger.lots){eq(lot.quantity,lot.available+lot.reserved+lot.applied+lot.withdrawn);eq(lot.reserved,0);}
  const clean=fs.readFileSync(file);fs.writeFileSync(file,Buffer.from('broken checkpoint'));reject(()=>c.read());fs.writeFileSync(file,clean);restart();eq(c.read(),complete);
  const terminal=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);terminal.cells.forEach(x=>x.pop=0);ck(m.endingStatus(terminal).ended);const t=coordinator(file+'-terminal',m,canon,verify,{world:terminal,account,gameId:gameId+'-terminal'},{clock:()=>day});const original=t.read();reject(()=>t.purchaseOffer('pack_food_small','terminal'));reject(()=>t.adOffer('reward_food','terminal-ad'));reject(()=>t.continueHistory());eq(t.read(),original);
  const af=file+'-account';let a=accountCoordinator(af,m,canon,verify,account,{clock:()=>day});a.createGame('one',world);a.createGame('two',world);
  let g1=a.game('one'),g2=a.game('two');const aq=g1.purchaseOffer('pack_food_large','account-q');receipts.set('account-p',{status:'verified',provider:'test-play',transactionId:'account-p',quoteId:aq.quoteId,accountId:account,sku:aq.sku});eq(g2.purchase('account-p').duplicate,false);eq(g1.purchase('account-p').duplicate,true);eq(g1.read().assistance,{purchase:false,ad:false});eq(g2.read().assistance,{purchase:false,ad:false});
  const aq2=g1.purchaseOffer('full_game_unlock','account-u');receipts.set('account-u',{status:'verified',provider:'test-play',transactionId:'account-u',quoteId:aq2.quoteId,accountId:account,sku:aq2.sku});g2.purchase('account-u');eq(g1.read().ledger.entitlements,[account]);eq(g2.read().ledger.entitlements,[account]);
  const adq=g1.adOffer('reward_food','account-ad');g2.startAd('account-ad');receipts.set('account-ad',{status:'verified',provider:'test-ad',transactionId:'account-ad',quoteId:adq.quoteId,accountId:account,sku:adq.sku});eq(g2.reward('account-ad').duplicate,false);eq(g1.reward('account-ad').duplicate,true);
  g1.adOffer('reward_goods','account-ad2');g2.adOffer('reward_ore','account-ad3');reject(()=>g1.adOffer('reward_funds','account-ad4'));
  const d1=g2.deliver('food',aq.quantity,'account-d',region.id);eq(g2.read().assistance,{purchase:d1.applied>0,ad:false});eq(g1.read().assistance,{purchase:false,ad:false});const saved=a.read();reject(()=>g1.deliver('food',aq.quantity,'account-d',region.id));eq(a.read(),saved);
  a=accountCoordinator(af,m,canon,verify,account,{clock:()=>day});g1=a.game('one');g2=a.game('two');eq(a.read(),saved);eq(g2.deliver('food',aq.quantity,'account-d',region.id).duplicate,true);reject(()=>accountCoordinator(af,m,canon,verify,'other').read());reject(()=>a.createGame('one',world));
  cases.push({seed,products:17,resources:4,checkpointHash:crypto.createHash('sha256').update(clean).digest('hex')});
 }
 const result={checks,cases,scope:'independent laboratory acceptance: catalog, all 17 SKUs, physical resources, credit isolation, refund-independent conservation, negative pending/terminal, day rollover, checkpoint corruption and fixture exclusion; browser evidence separate; no provider authentication, distributed atomicity, organic endings or release approval'};
 fs.writeFileSync(path.join(root,'dist/mc03_acceptance_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({mc03Acceptance:result}));
}finally{fs.rmSync(dir,{recursive:true,force:true});}
