'use strict';
// CE05.03: single integrated audit of the current engine, no new rules.
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+`
const records=[];let actionDepth=0;
const accounts=s=>Object.fromEntries(Object.entries(s.civilizations).map(([id,a])=>[id,a.funds]));
const snapshotAudit=s=>({funds:accounts(s),cells:clone(s.cells),orders:s.orders.length});
function wrap(name,original,set){
 set(function(...args){
  const s=args[0],before=snapshotAudit(s),nested=actionDepth>0,actor=s.actorId??s.controlledOwnerId,cap=['stepTrade','stepForeignTrade','militarySupply'].includes(name)?{...args[1]}:null,
  ledger=name==='finishTick'?clone(args[7].incomeByOwner):name==='stepTrade'?clone(args[4]):name==='stepForeignTrade'?clone(args[3]):null,
  trStart=name==='stepTrade'||name==='stepForeignTrade'?args[2].length:0,
  research=name==='science'?{active:s.research,funds:s.funds,healthy:ownedCells(s).reduce((n,c)=>n+c.pop*c.support*(1-c.unrest),0)}:null,
  limits=name==='stepDemography'?s.cells.map(c=>techValue(s,'storage',DEMOGRAPHY.foodStockLimit,c.ownerId)):null;
  if(name==='action')actionDepth++;
  let result;
  try{result=original(...args);}finally{if(name==='action')actionDepth--;}
  records.push({name,actor,nested,before,after:snapshotAudit(s),newOrders:clone(s.orders.slice(before.orders)),cap,afterCap:cap?{...args[1]}:null,
  trades:name==='stepTrade'||name==='stepForeignTrade'?clone(args[2].slice(trStart)):null,
  ledger,afterLedger:name==='stepTrade'?clone(args[4]):name==='stepForeignTrade'?clone(args[3]):null,
  supply:name==='militarySupply'?clone(s.military.supply):null,research,limits,
  output:name==='stepProduction'?clone(result):null});
  return result;
 });
}
`+['action','order','science','stepProduction','stepTrade','stepForeignTrade','militarySupply','stepDemography','finishTick','successionStep'].map(n=>'wrap('+JSON.stringify(n)+','+n+',fn=>'+n+'=fn);').join('\n')+'\n({newWorld,cycle,action,records,demand,DEMOGRAPHY,round,materialGoodsOutput,damagedLaborCoverage,ownedCells,uniform})',{module:{exports:{}}});
const seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],rows=[],counts={},observed={actions:0,automaticOrders:0,sciencePayments:0,domesticTrades:0,foreignTrades:0,supplyAllocations:0,secessions:0,structures:0,groups:0,events:0,missingInlineEventUnits:0,missingInlineEffectTargets:0,zeroIndustryThroughput:0,zeroFilterCoverage:0,positiveIndustry:0};
const clone=x=>JSON.parse(JSON.stringify(x)),json=JSON.stringify,total=(a,k)=>a.reduce((n,c)=>n+c[k],0),sum=a=>Object.values(a).reduce((n,x)=>n+x,0);
function ck(k,x,msg){assert(x,k+': '+msg);counts[k]=(counts[k]??0)+1;}
function eq(k,a,b,msg){ck(k,a===b,msg+' '+a+' != '+b);}
function near(k,a,b,msg){ck(k,Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+' '+a+' != '+b);}
function fundsSame(r){for(const id of Object.keys(r.before.funds))near('funds',r.before.funds[id],r.after.funds[id],r.name+' '+id);}
function checkRecords(records){
 let net=0;
 for(const r of records){
  const before=r.before.cells,after=r.after.cells;
  if(r.name==='action'||r.name==='order'){
   if(r.name==='order'&&r.nested)continue;
   const debits={};for(const o of r.newOrders){const id=o.ownerId??r.actor;debits[id]=(debits[id]??0)+(o.cost??0);}
   for(const id of Object.keys(r.before.funds))near('funds',r.after.funds[id],e.round(r.before.funds[id]-(debits[id]??0)),r.name+' '+id);
   net-=sum(debits);observed[r.name==='action'?'actions':'automaticOrders']++;
  }else if(r.name==='science'){
   const x=r.research,cost=x.active&&x.funds>=m.RULES.scienceCost&&x.healthy?m.RULES.scienceCost:0;
   for(const id of Object.keys(r.before.funds))near('funds',r.after.funds[id],e.round(r.before.funds[id]-(id===r.actor?cost:0)),'science '+id);
   net-=cost;if(cost)observed.sciencePayments++;
  }else if(r.name==='finishTick'){
   for(const id of Object.keys(r.before.funds)){const expected=e.round(r.before.funds[id]+(r.ledger[id]??0));near('funds',r.after.funds[id],expected,'income '+id);net+=expected-r.before.funds[id];}
  }else if(r.name==='successionStep'){
   near('funds',sum(r.before.funds),sum(r.after.funds),'political transfer');
   observed.secessions+=Object.keys(r.after.funds).length-Object.keys(r.before.funds).length;
  }else if(r.name==='stepProduction'){
   fundsSame(r);
   for(const c of after){
    const old=before[c.id],z=c.materials;
    near('production',c.food-old.food,c.production,'food');near('production',c.goods-old.goods,e.materialGoodsOutput(c,z.throughput),'goods');
    near('mineral',old.ore+z.extracted-z.consumed,c.ore,'ore');near('mineral',old.oreDeposit-z.extracted,c.oreDeposit,'deposit');
    const active=c.emission-(old.waste??0)*m.RULES.wasteLeak;
    if(!z.throughput){near('gates',c.goods-old.goods,0,'no industry throughput');near('gates',active,0,'no active emission');observed.zeroIndustryThroughput++;}
    else{ck('gates',z.consumed>0&&c.labor.assigned.industry>0&&z.waterRatio>0&&c.condition>0,'active industry requires inputs');observed.positiveIndustry++;}
    if(!c.labor.assigned.industry||!z.waterRatio||old.ore+z.extracted<=0||!c.condition)near('gates',z.throughput,0,'mandatory gate');
    if(!c.labor.assigned.filter)observed.zeroFilterCoverage++;
    eq('labor',c.labor.employed+c.labor.unemployed,c.labor.available,'allocation');
    eq('labor',sum(c.labor.assigned),c.labor.employed,'assigned');
   }
  }else if(r.name==='stepTrade'||r.name==='stepForeignTrade'){
   fundsSame(r);for(const k of ['food','goods','ore'])near('trade',total(before,k),total(after,k),k+' conserved');
   for(const id of Object.keys(r.cap)){const used=r.trades.filter(t=>t.path.includes(id)).reduce((n,t)=>n+t.amount,0);near('route',r.cap[id],r.afterCap[id]+used,'route '+id);ck('route',r.afterCap[id]>=-1e-7,'capacity nonnegative');}
   const delta={};for(const t of r.trades){if(t.foreign){delta[t.exporter]=(delta[t.exporter]??0)+t.payment;delta[t.importer]=(delta[t.importer]??0)-t.payment;observed.foreignTrades++;}else{const id=before[t.from].ownerId;delta[id]=(delta[id]??0)+m.tradeIncome(t.amount);observed.domesticTrades++;}}
   for(const id of Object.keys(r.before.funds))near('funds',(r.afterLedger[id]??0)-(r.ledger[id]??0),delta[id]??0,'trade income '+id);
  }else if(r.name==='militarySupply'){
   fundsSame(r);near('militaryFood',total(before,'food'),total(after,'food')+r.supply.reduce((n,t)=>n+t.consumed,0),'military food');
   const allocations=r.supply.flatMap(x=>x.allocations);observed.supplyAllocations+=allocations.length;
   for(const id of Object.keys(r.cap)){const used=allocations.filter(t=>t.path.includes(id)).reduce((n,t)=>n+t.amount,0);near('route',r.cap[id],r.afterCap[id]+used,'military route '+id);ck('route',r.afterCap[id]>=-1e-7,'capacity nonnegative');}
  }else if(r.name==='stepDemography'){
   fundsSame(r);
   for(const c of before){for(const k of ['food','goods']){const limit=k==='food'?r.limits[c.id]:e.DEMOGRAPHY.goodsStockLimit,remaining=Math.min(limit,Math.max(0,c[k]-e.demand(c,k)));near('consumption',after[c.id][k],remaining,k+' consumption');}}
  }
 }
 return net;
}
function referenceAudit(s){
 const ownerIds=new Set(Object.keys(s.civilizations)),edgeIds=new Set(s.edges.map(x=>x.id)),structureIds=new Set(),groupIds=new Set(),regions=new Set(s.cells.map(c=>c.id));
 eq('identity',regions.size,s.cells.length,'regions unique');eq('identity',edgeIds.size,s.edges.length,'routes unique');
 ck('identity',ownerIds.has(s.controlledOwnerId),'controlled owner');
 for(const c of s.cells){
  ck('identity',ownerIds.has(c.ownerId)&&m.BIOMES[c.biomeId]&&(c.settlementRole===null||m.SETTLEMENTS[c.settlementRole]),'region identity');
  ck('identity',c.down===-1||regions.has(c.down),'drainage reference');
  ck('capacity',m.footprintUsed(c)<=m.STRUCTURE_LIMITS.regionFootprint,'regional footprint');
  for(const x of c.structures){observed.structures++;ck('identity',!structureIds.has(x.id)&&x.regionId===c.id,'structure identity');structureIds.add(x.id);
   const p=m.structurePrototype(x.typeId,x.sizeTier);ck('capacity',p.units>0&&p.footprint>0&&p.laborRequired>=0,'prototype');
   if(x.status==='building')eq('identity',s.queue.filter(q=>q.entityId===x.id&&q.id===c.id).length,1,'building reservation');
   ck('capacity',x.laborAssigned>=0&&x.laborAssigned<=p.laborRequired,'individual labor');
  }
  for(const k of Object.keys(m.STRUCTURE_TYPES)){const live=c.structures.filter(x=>x.typeId===k&&x.status==='operational');eq('capacity',c[k],live.reduce((n,x)=>n+m.STRUCTURE_SCALE[x.sizeTier].units,0),'derived capacity');}
 }
 for(const q of s.queue){ck('identity',ownerIds.has(q.ownerId),'queue owner');ck('identity',q.type==='road'?edgeIds.has(q.id):regions.has(q.id)&&structureIds.has(q.entityId),'queue target');ck('capacity',q.left>0&&q.left<=q.total,'construction time');}
 for(const g of s.migration.groups){observed.groups++;ck('identity',!groupIds.has(g.id)&&regions.has(g.from)&&regions.has(g.to)&&g.people>0&&g.arrival>g.departure,'migration reference');groupIds.add(g.id);}
 for(const t of s.trades)ck('identity',regions.has(t.from)&&regions.has(t.to)&&t.path.every(id=>edgeIds.has(id))&&m.RESOURCES[t.resource],'trade refs');
 for(const a of s.eventState.active){observed.events++;ck('identity',regions.has(a.target)&&m.catalog[a.id]&&a.end>=a.start,'event ref');for(const x of a.changes){if(!x.unit)observed.missingInlineEventUnits++;if(x.target===undefined)observed.missingInlineEffectTargets++;if(x.target!==undefined)ck('identity',regions.has(x.target)||edgeIds.has(x.target)||structureIds.has(x.target),'event effect target');ck('causal',x.origin===a.target&&x.turn===a.start&&x.duration===a.end-a.start+1&&typeof x.effectId==='string'&&typeof x.unit==='string'&&x.unit.length>0&&(Number.isFinite(x.magnitude)||typeof x.magnitude==='boolean'),'event causal record');ck('causal',Array.isArray(x.destinationIds)&&x.destinationIds.every(id=>regions.has(id)||edgeIds.has(id)||structureIds.has(id)),'event destinations');}}
 for(const r of Object.values(m.RESOURCES))ck('capacity',typeof r.unit==='string'&&r.unit.length>0,'resource unit');
 const before=json(s);m.view(s);eq('projection',json(s),before,'read-only projection');
}
for(const seed of seeds){
 const args=[seed,'settlement','balanced','standard','normal',true,true,true,true],a=e.newWorld(...args),b=m.newWorld(...args);
 for(const s of [a,b])for(const x of Object.values(s.civilizations))x.funds=1000;
 function commands(engine,s){const c=s.cells[s.civilizations[s.controlledOwnerId].capital];engine.action(s,'expansionBudget',80);engine.action(s,'farm',c.id);if(m.recruitable(c)>=2)engine.action(s,'recruit',{regionId:c.id,count:2});const offer=s.civilizations[s.controlledOwnerId].offers[0];if(offer)engine.action(s,'research',offer);}
 e.records.length=0;const initial=sum(Object.fromEntries(Object.entries(a.civilizations).map(([id,x])=>[id,x.funds])));commands(e,a);commands(m,b);eq('replay',json(a),json(b),'initial actions');const orderNet=checkRecords(e.records);near('funds',sum(Object.fromEntries(Object.entries(a.civilizations).map(([id,x])=>[id,x.funds]))),initial+orderNet,'initial funds ledger');
 let cycles=0;
 for(let t=0;t<24&&!m.endingStatus(b).ended;t++){
  const start=Object.values(a.civilizations).reduce((n,x)=>n+x.funds,0);
  e.records.length=0;e.cycle(a);m.cycle(b);eq('replay',json(a),json(b),'instrumented complete state');
  const net=checkRecords(e.records);near('funds',Object.values(a.civilizations).reduce((n,x)=>n+x.funds,0),start+net,'whole cycle funds');
  eq('population',m.populationTotal(a),a.initialPop+a.births-a.deaths-a.displaced,'global population');
  const w=a.waterBalance,p=a.mass,q=a.materialBalance;
  near('water',w.before+w.rain,w.after+w.evap+w.sea+(w.extraction??0),'water conservation including actual extraction');
  near('pollution',p.before+p.emitted,p.after+p.removed+p.decayed+p.exported,'pollution mass');
  near('mineral',q.before+q.extracted,q.after+q.consumed,'global ore');near('mineral',q.depositBefore,q.depositAfter+q.extracted,'deposit');near('mineral',q.imports,q.exports,'ore trade');
  referenceAudit(a);cycles++;
 }
 rows.push({seed,group:[42,43,44].includes(seed)?'historical':'frozenAdditional',cycles,endingPopulation:m.populationTotal(a),owners:Object.keys(a.civilizations).length});
}
const result={seeds,runs:rows.length,cycles:rows.reduce((n,x)=>n+x.cycles,0),counts,observed,rows,scope:'integrated normal controlled starting funds/commands, actual subsequent cycles; current water balance includes recorded extraction; missing inline causal fields counted, no universal identity/capacity or art acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_integrated_audit_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05IntegratedAudit:result}));
})();
