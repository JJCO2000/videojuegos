'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm'),v8=require('node:v8');
const m=require('../../pruebas/motor.cjs'),{coordinator}=require('./coordinador.cjs');
const core=fs.readFileSync(path.join(__dirname,'../../pruebas/motor.cjs'),'utf8');
const canon=vm.runInNewContext(core+'\n({farmCost:B.farm.cost,foodDivisor:DEMOGRAPHY.residentsPerEssentialUnit,goodsDivisor:DEMOGRAPHY.residentsPerGoodsUnit,orePerCapacity:MATERIAL_RULES.orePerCapacity})',{module:{exports:{}}});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mc03-'));let checks=0;
function eq(a,b){assert.deepEqual(a,b);checks++}function reject(fn){assert.throws(fn);checks++}
try{
 const {productCards,processCards}=require('./identidades.cjs'),{CATALOG}=require('./catalogo_ledger.cjs');
 eq(Object.keys(productCards).sort(),Object.keys(CATALOG).sort());
 for(const [id,p] of Object.entries(productCards)){eq(p.visualId,CATALOG[id].visualId);eq(typeof p.conditionId,'string');eq(typeof p.consequenceId,'string');}
 eq(processCards['commercial.revoke'].status,'experimental');
 for(const seed of [42,43,44]){
 const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),account='alice',gameId='game-'+seed,owner=world.controlledOwnerId;
 const region=world.cells.find(c=>c.ownerId===owner&&c.pop>0),enemy=world.cells.find(c=>c.ownerId!==owner);
 const receipts=new Map(),verify=id=>receipts.get(id),file=path.join(dir,gameId),opts={clock:()=> '2026-12-04'};
 let c=coordinator(file,m,canon,verify,{world,account,gameId},opts);
 const restart=()=>{c=coordinator(file,m,canon,verify,null,opts);};
 function pay(sku,id,ad=false){const q=ad?c.adOffer(sku,id):c.purchaseOffer(sku,id);if(ad){c.startAd(id);c.closeAd(id);}receipts.set(id,{status:'verified',provider:ad?'test-ad':'test-play',transactionId:id,quoteId:id,accountId:account,sku});(ad?c.reward:c.purchase)(id);return q;}
 eq(c.read().world,world);reject(()=>c.purchase('missing'));reject(()=>c.reward('missing'));
 const food=pay('pack_food_large','food'),funds=pay('pack_funds_small','funds'),goods=pay('pack_goods_small','goods'),ore=pay('pack_ore_small','ore');restart();
 const stock=c.read().world.cells[region.id].food,foodLimit=m.techValue(world,'storage',m.DEMOGRAPHY.foodStockLimit,owner);
 const d=c.deliver('food',food.quantity,'delivery-food',region.id);eq(d.applied,Math.min(food.quantity,Math.floor(foodLimit-stock)));eq(c.read().world.cells[region.id].food,stock+d.applied);eq(d.origins,{purchase:d.applied,ad:0});
 restart();eq(c.deliver('food',food.quantity,'delivery-food',region.id).duplicate,true);eq(c.read().world.cells[region.id].food,stock+d.applied);
 const bal=()=>new Map(c.read().ledger.wallets).get(JSON.stringify([account,'food']))??0;eq(bal(),food.quantity-d.applied);
 const before=c.read();reject(()=>c.deliver('food',1,'bad',enemy.id));eq(c.read(),before);
 const money=m.civilizationAccount(c.read().world,owner).funds;c.deliver('funds',funds.quantity,'delivery-funds');eq(m.civilizationAccount(c.read().world,owner).funds,money+funds.quantity);
 for(const [resource,q] of [['goods',goods],['ore',ore]]){const prior=c.read().world.cells[region.id][resource],de=c.deliver(resource,q.quantity,'delivery-'+resource,region.id);eq(c.read().world.cells[region.id][resource],prior+de.applied);}
 const ad=pay('reward_food','ad1',true);eq(bal(),food.quantity-d.applied+ad.quantity);restart();eq(c.reward('ad1').duplicate,true);eq(bal(),food.quantity-d.applied+ad.quantity);
 receipts.set('refund',{status:'revoked',provider:'test-play',transactionId:'food',accountId:account,sku:'pack_food_large'});
 const refund=c.revoke('refund');eq(refund.withdrawn,food.quantity-d.applied);eq(refund.alreadyApplied,d.applied);eq(bal(),ad.quantity);eq(c.revoke('refund').duplicate,true);
 restart();eq(bal(),ad.quantity);eq(c.purchase('food').duplicate,true);eq(bal(),ad.quantity);
 const adRegion=c.read().world.cells.find(x=>x.ownerId===owner&&x.id!==region.id&&x.pop>0);
 if(adRegion){const a=c.deliver('food',ad.quantity,'ad-delivery',adRegion.id);eq(a.origins,{purchase:0,ad:a.applied});}
 c.adOffer('reward_food','cancel');c.cancelAd('cancel');receipts.set('cancel',{status:'verified',provider:'test-ad',transactionId:'cancel',quoteId:'cancel',accountId:account,sku:'reward_food'});reject(()=>c.reward('cancel'));pay('reward_goods','ad2',true);pay('reward_ore','ad3',true);reject(()=>c.adOffer('reward_funds','ad4'));
 const frozen=c.read();reject(()=>c.continueHistory());eq(c.read(),frozen);
 // Explicit directed fixture: use the real finish action after providing a qualifying legacy.
 const finalWorld=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
 finalWorld.legacies[owner].achieved.agrarianTrial={turn:finalWorld.turn,evidence:{fixture:true}};
 m.action(finalWorld,'finishGame',owner);
 const hf=file+'-history';let h=coordinator(hf,m,canon,verify,{world:finalWorld,account,gameId:gameId+'-history'},opts);
 reject(()=>h.continueHistory());reject(()=>h.tick());
 const q=h.purchaseOffer('full_game_unlock','unlock');receipts.set('unlock',{status:'verified',provider:'test-play',transactionId:'unlock',quoteId:q.quoteId,accountId:account,sku:q.sku});h.purchase('unlock');
 const old=h.read().world,stage=h.continueHistory(),next=h.read().world;eq(stage.originalEnding,old.completedGame);delete old.completedGame;eq(next,old);h=coordinator(hf,m,canon,verify,null,opts);eq(h.read().stages[0],stage);reject(()=>h.continueHistory());receipts.set('unlock-refund',{status:'revoked',provider:'test-play',transactionId:'unlock',accountId:account,sku:q.sku});eq(h.revoke('unlock-refund').entitlementActive,false);eq(h.read().stages[0],stage);const locked=h.read();reject(()=>h.tick());eq(h.read(),locked);const u2=h.purchaseOffer('full_game_unlock','unlock2');receipts.set('unlock2',{status:'verified',provider:'test-play',transactionId:'unlock2',quoteId:u2.quoteId,accountId:account,sku:u2.sku});h.purchase('unlock2');
 const expected=v8.deserialize(v8.serialize(next));m.cycle(expected);eq(h.tick(),expected.turn);eq(h.read().world,expected);
 }
 console.log(JSON.stringify({mc03Integrated:{checks,seeds:3,scope:'single-process file checkpoint, physical delivery, test-ad quota and directed historical continuation; no native Worker or live providers'}}));
}finally{fs.rmSync(dir,{recursive:true,force:true})}
