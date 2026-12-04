'use strict';
(function propagationTest(){
 const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
 const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8'),dist=path.join(__dirname,'../dist');
 const e=vm.runInNewContext(core+'\n({stepProduction,stepTrade,finishMaterials,pollutionTransport,society,stepDemography,tradeRouteCapacity,waterSupply,need,demographicFlows})',{module:{exports:{}}});
 const clone=x=>JSON.parse(JSON.stringify(x)),sum=(a,k)=>a.reduce((n,c)=>n+c[k],0),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+' '+a+' != '+b);
 const balances={water:0,pollution:0,mineral:0,population:0,militaryFood:0,tradeCapacity:0,foreignPayments:0};
 const coverage={trades:0,foreign:0,shipmentsOre:0,militaryAllocations:0};
 function installIndustry(s,c){
  s.funds=1000;m.action(s,'industry',c.id);
  const q=s.queue.find(q=>q.type==='industry'&&q.id===c.id);
  assert(q);for(let i=0;i<q.total;i++)m.baseTick(s);
  const instance=c.structures.find(x=>x.typeId==='industry'&&x.status==='operational');
  assert(instance);instance.condition=1;c.condition=1;c.pop=240;c.initialPop=240;c.stress=0;c.conflict=false;c.flood=0;c.poll=0;c.waste=0;c.oreDeposit=0;c.ore=0;c.water=100;c.discharge=100;c.food=1000;c.goods=1000;
 }
 const samples=[];
 for(const seed of [42,43,44]){
  // Full physical chain: one changed input, no network to mask the deficit.
  const a=m.newWorld(seed,'legacy'),c=a.cells[a.capital];for(const z of a.edges)z.active=false;
  Object.assign(c,{pop:240,initialPop:240,food:0,fertility:85,farm:1,industry:0,filter:0,condition:1,stress:0,unrest:.2,conflict:false,flood:0,poll:0,waste:0});
  const b=clone(a);b.cells[c.id].poll=100000;
  const ap=a.cells.map(z=>z.pop),bp=b.cells.map(z=>z.pop);
  m.baseTick(a);m.baseTick(b);e.society(a,ap);e.society(b,bp);
  const x=a.cells[c.id],y=b.cells[c.id];
  assert(y.poll>x.poll&&m.qualityLoss(y)>m.qualityLoss(x),'contamination increases water quality loss');
  assert(y.water<x.water&&y.production<x.production,'water and food output fall');
  assert(y.scarcity>x.scarcity&&y.risk>x.risk,'scarcity and hazard rise');
  assert(y.unrest>x.unrest,'social pressure rises');
  samples.push({seed,chain:'pollutionWaterFoodPopulationSociety',region:c.id,clean:{water:x.water,foodOutput:x.production,scarcity:x.scarcity,risk:x.risk,unrest:x.unrest},polluted:{water:y.water,foodOutput:y.production,scarcity:y.scarcity,risk:y.risk,unrest:y.unrest}});
  // Actual production order: prior potable water controls mineral throughput.
  const h=m.newWorld(seed,'materials'),k=h.cells[h.capital];installIndustry(h,k);k.ore=30;
  const dry=clone(h);dry.cells[k.id].water=0;
  const produce=s=>{const prev=s.cells.map(c=>({...c}));return e.stepProduction(s,prev,[],e.pollutionTransport(prev));};
  produce(h);produce(dry);const dh=dry.cells[k.id];
  assert(k.materials.waterRatio===1&&dh.materials.waterRatio===0);
  assert(k.materials.consumed>0&&dh.materials.consumed===0);
  assert(k.emission>dh.emission&&dh.water>0,'new water computed after mineral consumption');
  assert(k.goods>dh.goods,'prior water affects goods this cycle');
  samples.push({seed,chain:'priorWaterToIndustry',region:k.id,wet:{consumed:k.materials.consumed,goods:k.goods,emission:k.emission},dry:{consumed:dh.materials.consumed,goods:dh.goods,waterNow:dh.water,emission:dh.emission}});
  // Ore imported after production is stock, not retroactive consumption.
  const s=m.newWorld(seed,'materials'),r=s.cells[s.capital];installIndustry(s,r);
  const road=s.edges.find(z=>z.a===r.id||z.b===r.id),donor=s.cells[road.a===r.id?road.b:road.a];
  for(const z of s.cells){z.food=1000;z.goods=1000;z.ore=0;z.oreDeposit=0;z.poll=0;z.waste=0;z.discharge=100;}
  for(const z of s.edges)z.active=z.id===road.id;donor.ore=30;
  const prev=s.cells.map(z=>({...z}));produce(s);assert(r.materials.required>0&&r.materials.consumed===0);
  const blocked=clone(s);blocked.edges.find(z=>z.id===road.id).active=false;
  function trade(w){const cap=Object.fromEntries(w.edges.map(z=>[z.id,e.tradeRouteCapacity(w,z)])),tr=[];e.stepTrade(w,cap,tr,0,{});e.finishMaterials(w,prev,tr);return tr;}
  const tr=trade(s),no=trade(blocked),imports=tr.filter(z=>z.resource==='ore'&&z.to===r.id).reduce((n,z)=>n+z.amount,0);
  assert(imports>0&&r.materials.imports===imports&&r.materials.consumed===0,'imports are not retroactive');near(r.ore,imports,'recipient mineral stock');
  assert(!no.some(z=>z.resource==='ore'&&z.to===r.id));assert.equal(blocked.cells[r.id].ore,0);
  produce(s);produce(blocked);assert(r.materials.consumed>0&&blocked.cells[r.id].materials.consumed===0,'import available next production');
  samples.push({seed,chain:'oreImportNextCycle',region:r.id,donor:donor.id,imported:imports,nextConsumed:r.materials.consumed,blockedConsumed:blocked.cells[r.id].materials.consumed});
 }
 // Instrument the real cycle at phase boundaries, then compare every full state
 // with an uninstrumented engine. No resource ledger inferred solely from final UI.
 function traceSetup(){
  const records={};
  function wrap(name,original,set){
   set(function(...args){
    const s=args[0],cap=['stepTrade','stepForeignTrade','militarySupply'].includes(name)?args[1]:null;
    const before={cells:s.cells.map(c=>({food:c.food,goods:c.goods,ore:c.ore,water:c.water,pop:c.pop})),cap:cap?{...cap}:null,tr:args[2]&&Array.isArray(args[2])?args[2].length:null};
    const result=original.apply(this,args);
    records[name]={before,after:{cells:s.cells.map(c=>({food:c.food,goods:c.goods,ore:c.ore,water:c.water,pop:c.pop})),cap:cap?{...cap}:null,tr:args[2]&&Array.isArray(args[2])?args[2].slice(before.tr):null},result};
    return result;
   });
  }
 }
 const helper=traceSetup.toString().slice(traceSetup.toString().indexOf('{')+1,traceSetup.toString().lastIndexOf('}'));
 const setup=['stepTrade','stepForeignTrade','militarySupply'].map(k=>'wrap('+JSON.stringify(k)+','+k+',fn=>'+k+'=fn);').join('\n');
 const w=vm.runInNewContext(core+'\n'+helper+'\n'+setup+'\n({newWorld,cycle,action,records,endingStatus})',{module:{exports:{}}});
 const modes=[['legacy'],['materials'],['settlement','off','standard','normal',true,true,true,true]];
 let cycles=0,pairs=0;
 for(const seed of [42,43,44])for(const args of modes){
  const a=w.newWorld(seed,...args),b=m.newWorld(seed,...args);pairs++;
  if(a.military){
   const own=a.cells.find(c=>c.ownerId===a.controlledOwnerId&&c.pop>=24);
   for(const [eng,s] of [[w,a],[m,b]])eng.action(s,'recruit',{regionId:own.id,count:6});
  }
  for(let t=0;t<24;t++){
   if(m.endingStatus(b).ended)break;
   for(const key of Object.keys(w.records))delete w.records[key];w.cycle(a);m.cycle(b);assert.equal(JSON.stringify(a),JSON.stringify(b),'trace preserves full state');
   const h=a.waterBalance,p=a.mass;near(h.before+h.rain,h.after+h.evap+h.sea+(h.extraction??0),'water balance');balances.water++;
   near(p.before+p.emitted,p.after+p.removed+p.decayed+p.exported,'pollution balance');balances.pollution++;
   near(m.populationTotal(a),a.initialPop+a.births-a.deaths-a.displaced,'population with transit');balances.population++;
   if(a.materialMode){const x=a.materialBalance;near(x.before+x.extracted,x.after+x.consumed,'mineral stock');near(x.depositBefore,x.depositAfter+x.extracted,'deposit');near(x.imports,x.exports,'mineral trade');balances.mineral+=3;}
   const stages=['stepTrade','stepForeignTrade'].filter(k=>w.records[k]);
   for(const name of stages){
    const q=w.records[name];for(const resource of ['food','goods',...(a.materialMode?['ore']:[])])near(sum(q.before.cells,resource),sum(q.after.cells,resource),'trade conserves '+resource);
    for(const id of Object.keys(q.before.cap)){const used=q.after.tr.filter(z=>z.path.includes(id)).reduce((n,z)=>n+z.amount,0);near(q.before.cap[id],q.after.cap[id]+used,'route capacity shared');assert(q.after.cap[id]>=-1e-8);balances.tradeCapacity++;}
    for(const z of q.after.tr){coverage.trades++;if(z.resource==='ore')coverage.shipmentsOre++;if(z.foreign){assert(z.payment>0);coverage.foreign++;}}
    if(name==='stepForeignTrade'){const domestic=w.records.stepTrade;assert.equal(JSON.stringify(q.before.cap),JSON.stringify(domestic.after.cap),'foreign consumes residual capacity');balances.foreignPayments++;}
   }
   if(a.military){
    const q=w.records.militarySupply,x=a.military.foodBalance;near(x.before,x.after+x.consumed,'military food balance');near(sum(q.before.cells,'food'),sum(q.after.cells,'food')+x.consumed,'supply actual stock debit');balances.militaryFood+=2;
    const allocations=a.military.supply.flatMap(z=>z.allocations);coverage.militaryAllocations+=allocations.length;
    const prior=w.records.stepForeignTrade??w.records.stepTrade;assert.equal(JSON.stringify(q.before.cap),JSON.stringify(prior.after.cap),'military consumes residual trade capacity');
    for(const id of Object.keys(q.before.cap)){const used=allocations.filter(z=>z.path.includes(id)).reduce((n,z)=>n+z.amount,0);near(q.before.cap[id],q.after.cap[id]+used,'military route debit');assert(q.after.cap[id]>=-1e-8);balances.tradeCapacity++;}
   }
   cycles++;
  }
 }
 assert.equal(pairs,9);assert(cycles>=180&&samples.length===9);assert(coverage.trades>0&&coverage.militaryAllocations>0);
 const result={pairs,cycles,balances,coverage,directedCases:samples.length,samples,scope:'directed pollution/water/food/social chain and intentional material delays; full-cycle ledgers and residual route capacity; foreign payment accounting and other cross-system transitions remain CE04.03.02'};
 fs.writeFileSync(path.join(dist,'ce04_physical_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce04Physical:result}));
})();
