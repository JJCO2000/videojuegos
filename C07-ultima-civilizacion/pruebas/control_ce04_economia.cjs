'use strict';
(function economicTest(){
 const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
 const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8'),dist=path.join(__dirname,'../dist');
 const e=vm.runInNewContext(core+'\n({stepProduction,pollutionTransport,stepForeignTrade,finishTick,society,infrastructure,science,round,demand})',{module:{exports:{}}});
 const clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b,msg)=>assert.equal(JSON.stringify(a),JSON.stringify(b),msg),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+' '+a+' != '+b);
 const samples=[];let foreignCases=0,settlementChecks=0,constructionCases=0,scienceCases=0,wearCases=0,migrationCases=0,ownershipCases=0;
 function foreignFixture(seed){
  const s=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
  const edge=s.edges.find(z=>s.cells[z.a].ownerId!==s.cells[z.b].ownerId&&s.cells[z.a].pop>0&&s.cells[z.b].pop>0);
  assert(edge);const a=s.cells[edge.a],b=s.cells[edge.b];
  for(const z of s.edges)z.active=z.id===edge.id;
  for(const c of s.cells){c.food=e.demand(c,'food');c.goods=e.demand(c,'goods');c.ore=e.demand(c,'ore');}
  a.food+=100;b.food=0;
  s.civilizations[a.ownerId].funds=100;s.civilizations[b.ownerId].funds=100;
  return {s,edge,a,b};
 }
 for(const seed of [42,43,44]){
  // One border, one food transfer; compare actual settlement and blocked cases.
  const {s,edge,a,b}=foreignFixture(seed),base=clone(s);
  for(const condition of ['open','closed','war','poor']){
   const w=clone(base),x=w.cells[a.id],y=w.cells[b.id],seller=w.civilizations[x.ownerId],buyer=w.civilizations[y.ownerId];
   if(condition==='closed')w.closedBorders=[buyer.id];
   if(condition==='war')w.military.wars=[ [seller.id,buyer.id].sort().join('|') ];
   if(condition==='poor')buyer.funds=0;
   const previous=clone(w.cells),balances=Object.fromEntries(Object.values(w.civilizations).map(a=>[a.id,a.funds])),ledger={},cap=Object.fromEntries(w.edges.map(z=>[z.id,m.tradeRouteCapacity(w,z)])),tr=[];
   const originalCap=cap[edge.id],beforeFood=x.food+y.food;
   e.stepForeignTrade(w,cap,tr,ledger);
   if(condition==='open'){
    assert.equal(tr.length,1);const t=tr[0];
    assert(t.foreign&&t.from===x.id&&t.to===y.id&&t.resource==='food');assert(t.amount>0&&t.payment>0);
    near(x.food,previous[x.id].food-t.amount,'seller stock');near(y.food,previous[y.id].food+t.amount,'buyer stock');near(cap[edge.id],originalCap-t.amount,'residual route');
    near(ledger[seller.id],t.payment,'seller credit');near(ledger[buyer.id],-t.payment,'buyer debit');near(Object.values(ledger).reduce((a,b)=>a+b,0),0,'foreign net zero');
    samples.push({seed,chain:'foreignPayment',amount:t.amount,payment:t.payment,seller:seller.id,buyer:buyer.id});
   }else{assert.equal(tr.length,0,condition+' cannot transfer');eq(ledger,{});eq(w.cells,previous);}
   near(x.food+y.food,beforeFood,'total food');
   // Execute actual finalizer with the isolated foreign ledger, no other income,
   // no pending works and zero pollution sources/removals.
   e.finishTick(w,previous,[],tr,0,0,{decayed:0,exported:0},{emitted:0,removed:0,incomeByOwner:ledger});
   for(const owner of Object.values(w.civilizations)){near(owner.funds,e.round(balances[owner.id]+(ledger[owner.id]??0)),'finalizer applies owner ledger');settlementChecks++;}
   near(Object.values(w.civilizations).reduce((n,q)=>n+q.funds,0),Object.values(balances).reduce((n,q)=>n+q,0),'foreign funds conserved');
   foreignCases++;
  }
  // Use actual owner transfer with a reserved farm and ensure no cash or population
  // creation; the pending asset follows territory and old owner cannot order there.
  const w=clone(base),x=w.cells[a.id],old=x.ownerId,newOwner=b.ownerId;
  w.civilizations[old].funds=1000;w.civilizations[newOwner].funds=1000;
  m.action(w,'farm',x.id,'small',old);const q=w.queue.find(z=>z.id===x.id&&z.type==='farm');
  assert(q);const funds=Object.values(w.civilizations).map(a=>a.funds),pop=m.populationTotal(w),transfer=m.transferTerritory(w,x.id,newOwner,'politicalTransfer');
  assert.equal(x.ownerId,newOwner);assert(transfer.transferred.some(z=>z.id===q.entityId));assert.equal(w.queue.find(z=>z.entityId===q.entityId).ownerId,newOwner);near(m.populationTotal(w),pop,'population unchanged');eq(Object.values(w.civilizations).map(a=>a.funds),funds);
  const before=JSON.stringify(w);assert.throws(()=>m.action(w,'housing',x.id,'small',old),/fuera de territorio/);assert.equal(JSON.stringify(w),before);ownershipCases++;
  // Building capacity only after finalization. Compare the exact production phase
  // before completion and immediately after, with otherwise identical inputs.
  const k=m.newWorld(seed,'entities'),c=k.cells[k.capital];k.funds=1000;c.pop=240;c.initialPop=240;c.food=1000;c.water=100;c.discharge=100;c.condition=1;c.stress=0;c.conflict=false;c.flood=0;c.poll=0;c.waste=0;
  m.action(k,'farm',c.id);const order=k.queue.find(q=>q.id===c.id&&q.type==='farm');assert(order);assert.equal(c.farm,0);
  const unfinished=clone(k),completed=clone(k),target=completed.cells[c.id];completed.queue[0].left=1;
  e.finishTick(completed,clone(completed.cells),[],[],0,completed.funds,{decayed:0,exported:0},{emitted:0,removed:0});
  assert.equal(target.farm,1);assert.equal(target.structures.find(z=>z.id===order.entityId).status,'operational');
  const produce=s=>{const prev=clone(s.cells);e.stepProduction(s,prev,[],e.pollutionTransport(prev));};
  produce(unfinished);produce(completed);assert(completed.cells[c.id].production>unfinished.cells[c.id].production,'operational farm increases actual output');
  samples.push({seed,chain:'constructionProduction',before:unfinished.cells[c.id].production,after:completed.cells[c.id].production});constructionCases++;
  // Actual science completion, not a direct tech toggle. Rival remains unchanged.
  const tech=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),own=tech.controlledOwnerId,rival=Object.keys(tech.civilizations).find(id=>id!==own),account=tech.civilizations[own];
  const owned=tech.cells.find(z=>z.ownerId===own&&z.pop>0);account.funds=1000;account.offers=['irrigation'];account.science=m.RULES.tech.irrigation.cost;
  owned.pop=240;owned.support=1;owned.unrest=0;
  const rivalBefore=clone(tech.civilizations[rival]),cost=account.funds;m.action(tech,'research','irrigation');e.science(m.civilizationScope(tech,own));
  assert(account.tech.irrigation&&account.research===null);near(account.funds,cost-m.RULES.scienceCost,'paid research');eq(tech.civilizations[rival],rivalBefore,'rival science untouched');
  near(m.techValue(tech,'irrigation',1,own),1.45,'owner modifier');near(m.techValue(tech,'irrigation',1,rival),1,'no foreign modifier');scienceCases++;
  // Wear after production; subsequent phase consumes lower regional condition.
  const healthy=m.newWorld(seed,'legacy'),h=healthy.cells[healthy.capital];Object.assign(h,{pop:240,initialPop:240,condition:1,scarcity:0,conflict:false,flood:0,stress:0,food:1000,poll:0,waste:0,discharge:100,farm:1,industry:0,filter:0});
  healthy.turn=40;const damaged=clone(healthy),d=damaged.cells[h.id];d.conflict=true;d.scarcity=1;
  e.infrastructure(healthy);e.infrastructure(damaged);assert(d.condition<h.condition);
  d.conflict=h.conflict;d.scarcity=h.scarcity;produce(healthy);produce(damaged);
  assert(d.water<h.water&&d.production<h.production,'lower condition propagates to water and food');wearCases++;
  samples.push({seed,chain:'wearProduction',healthyCondition:h.condition,damagedCondition:d.condition,healthyWater:h.water,damagedWater:d.water,healthyFood:h.production,damagedFood:d.production});
  // Compare real society/migration under only a scarcity perturbation; viable
  // destination and identical population. Transit remains part of population.
  const calm=m.newWorld(seed,'settlement','off'),origin=calm.cells[calm.capital],road=calm.edges.find(z=>z.a===origin.id||z.b===origin.id),dest=calm.cells[road.a===origin.id?road.b:road.a];
  for(const c of calm.cells){c.pop=100;c.initialPop=100;c.unrest=0;c.scarcity=0;c.capacity=100;c.reserveHousing=100;c.housing=0;c.remains=0;c.flood=0;}
  dest.capacity=500;dest.reserveHousing=500;origin.pop=200;origin.initialPop=200;origin.reserveHousing=400;origin.capacity=200;calm.turn=m.MIGRATION_RULES.interval;
  const crisis=clone(calm);crisis.cells[origin.id].scarcity=1;const total=m.populationTotal(calm),previous=calm.cells.map(c=>c.pop);
  e.society(calm,previous);e.society(crisis,previous);
  assert.equal(calm.migration.groups.length,0);const group=crisis.migration.groups.find(g=>g.from===origin.id);assert(group&&group.people>0&&group.to===dest.id);near(m.populationTotal(crisis),total,'departures conserve living population');assert.equal(crisis.cells[origin.id].pop,200-group.people);
  samples.push({seed,chain:'scarcityMigration',departed:group.people,arrivalCycle:group.arrival,destination:group.to});migrationCases++;
 }
 assert.equal(foreignCases,12);assert.equal(settlementChecks,24);
 for(const n of [constructionCases,scienceCases,wearCases,migrationCases,ownershipCases])assert.equal(n,3);
 const result={foreignCases,settlementChecks,constructionCases,scienceCases,wearCases,migrationCases,ownershipCases,samples,scope:'directed subsystem integration, isolated foreign ledger and actual finalizer; no universal balance or real browser claim'};
 fs.writeFileSync(path.join(dist,'ce04_economic_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce04Economic:result}));
})();
