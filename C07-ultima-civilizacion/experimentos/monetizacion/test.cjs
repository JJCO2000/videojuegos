'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {CATALOG,TIERS,RESOURCES,quote,ledger}=require('./catalogo_ledger.cjs');
const m=require('../../pruebas/motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'../../pruebas/motor.cjs'),'utf8');
const canon=vm.runInNewContext(core+'\n({farmCost:B.farm.cost,foodDivisor:DEMOGRAPHY.residentsPerEssentialUnit,goodsDivisor:DEMOGRAPHY.residentsPerGoodsUnit,orePerCapacity:MATERIAL_RULES.orePerCapacity})',{module:{exports:{}}});
let count=0;function ck(v,msg){assert(v,msg);count++}function eq(a,b,msg){assert.equal(a,b,msg);count++}function reject(fn){assert.throws(fn);count++}
eq(Object.keys(CATALOG).length,17);
for(const seed of [42,43,44]){
 const w=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),ownerId=w.controlledOwnerId;
 const s={gameId:'game-'+seed,ownerId,active:true,materialMode:w.materialMode,regions:w.cells.map(c=>({id:c.id,ownerId:c.ownerId,pop:c.pop,industry:c.industry}))};
 const before=JSON.stringify(w),own=s.regions.filter(c=>c.ownerId===ownerId&&c.pop>0);
 const expected={funds:own.length*canon.farmCost,food:own.reduce((a,c)=>a+Math.ceil(c.pop/canon.foodDivisor),0),goods:own.reduce((a,c)=>a+Math.ceil(c.pop/canon.goodsDivisor),0),ore:Math.max(own.length,own.reduce((a,c)=>a+c.industry,0)*canon.orePerCapacity)};
 for(const r of RESOURCES)for(const [tier,v] of Object.entries(TIERS)){const sku=tier==='reward'?'reward_'+r:'pack_'+r+'_'+tier;eq(quote(s,sku,sku,'alice',canon).quantity,expected[r]*v.multiplier);}
 eq(JSON.stringify(w),before,'quote cannot mutate motor');
 const verified=new Map(),l=ledger(id=>verified.get(id));const q=l.offer(s,'pack_food_medium','q1','alice',canon);
 reject(()=>l.settle('missing'));verified.set('pending',{status:'pending'});reject(()=>l.settle('pending'));
 verified.set('r',{status:'verified',provider:'test-play',transactionId:'t',quoteId:'q1',accountId:'alice',sku:q.sku});eq(l.settle('r').duplicate,false);eq(l.balance('alice','food'),q.quantity);eq(l.settle('r').duplicate,true);eq(l.balance('alice','food'),q.quantity);
 const q2=l.offer(s,'pack_food_medium','q2','alice',canon);verified.set('replay',{...verified.get('r'),quoteId:'q2'});reject(()=>l.settle('replay'));
 verified.set('wrong',{...verified.get('r'),transactionId:'t2',quoteId:'q2',accountId:'bob'});reject(()=>l.settle('wrong'));
 verified.set('again',{...verified.get('r'),transactionId:'t2',quoteId:'q2'});l.settle('again');eq(l.balance('alice','food'),q.quantity+q2.quantity);
 const u=l.offer(s,'full_game_unlock','q3','alice',canon);verified.set('unlock',{status:'verified',provider:'test-play',transactionId:'u',quoteId:'q3',accountId:'alice',sku:u.sku});l.settle('unlock');ck(l.unlocked('alice'));ck(!l.unlocked('bob'));
 const total=l.balance('alice','food');const dest=own[0].id;const d=l.reserve('alice','food',10,s.gameId,'d1',ownerId,dest);eq(d.status,'reserved');eq(l.balance('alice','food'),total-10);eq(l.reserve('alice','food',10,s.gameId,'d1',ownerId,dest).status,'reserved');eq(l.balance('alice','food'),total-10);reject(()=>l.reserve('alice','food',11,s.gameId,'d1',ownerId,dest));reject(()=>l.reserve('bob','food',1,s.gameId,'d2',ownerId,dest));const restored=ledger(id=>verified.get(id),JSON.parse(JSON.stringify(l.snapshot())));eq(restored.balance('alice','food'),total-10);ck(restored.unlocked('alice'));eq(restored.settle('r').duplicate,true);reject(()=>restored.confirm('d1',11));eq(restored.confirm('d1',4).applied,4);eq(restored.balance('alice','food'),total-4);eq(restored.confirm('d1',4).status,'confirmed');eq(restored.balance('alice','food'),total-4);reject(()=>restored.confirm('d1',5));const final=ledger(id=>verified.get(id),restored.snapshot());eq(final.balance('alice','food'),total-4);eq(final.confirm('d1',4).applied,4);eq(final.balance('alice','food'),total-4);reject(()=>quote({...s,regions:[...s.regions,s.regions[0]]},q.sku,'bad','alice',canon));reject(()=>quote({...s,regions:s.regions.map((c,i)=>i===0?{...c,pop:-1}:c)},q.sku,'bad','alice',canon));
 reject(()=>quote({...s,active:false},q.sku,'bad','alice',canon));reject(()=>quote({...s,regions:[]},q.sku,'bad','alice',canon));reject(()=>quote({...s,materialMode:false},'pack_ore_small','bad','alice',canon));reject(()=>quote(s,'unknown','bad','alice',canon));reject(()=>quote(s,q.sku,'bad','alice',{...canon,foodDivisor:0}));
}
console.log(JSON.stringify({mc03bLaboratory:{checks:count,seeds:3,scope:'isolated quote, verified receipt ledger and JSON restoration/reservation/partial confirmation; no real provider, durable storage or physical delivery'}}));
