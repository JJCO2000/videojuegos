'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({stepProduction,pollutionTransport,stepTrade,stepDemography,finishTick,society,structureCounts,demand,need,tradeRouteCapacity,MIGRATION_RULES,round})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b);
const seeds=[42,43,44,...Array.from({length:12},(_,i)=>51001+i)],rows=[];
const group=seed=>seed<=44?'historical':'additional';
function setup(c,pop,housing){Object.assign(c,{pop,initialPop:pop,reserveHousing:housing,condition:1,stress:0,unrest:0,conflict:false,flood:0,poll:0,waste:0,water:100,discharge:100,food:0});}
function dem(s,tr=[]){const p=m.populationTotal(s),b=s.births,d=s.deaths;e.stepDemography(s,clone(s.cells),[],tr);assert.equal(m.populationTotal(s),p+s.births-b-s.deaths+d);}
for(const seed of seeds){
 // T03: local agriculture and real domestic trade, no new resources injected between phases.
 {const s=m.newWorld(seed,'materials'),a=s.cells[s.capital],edge=s.edges.find(z=>z.a===a.id||z.b===a.id),b=s.cells[edge.a===a.id?edge.b:edge.a];
 for(const z of s.edges)z.active=z.id===edge.id;
 setup(a,120+12*(seed%3),480);setup(b,48+6*(seed%3),480);b.fertility=0;
 a.structures=[{id:'fixture.farm.'+a.id,typeId:'farm',regionId:a.id,sizeTier:'large',status:'operational',condition:1,laborAssigned:0,createdCycle:0,completedCycle:0,retiredCycle:null}];e.structureCounts(a);
 const start={origin:a.pop,receiver:b.pop,funds:s.funds},trace=[];
 for(let i=0;i<6;i++){
  const prev=clone(s.cells),oldFunds=s.funds,transport=e.pollutionTransport(prev);s.turn++;
  const prod=e.stepProduction(s,prev,[],transport),cap=Object.fromEntries(s.edges.map(z=>[z.id,z.active?e.tradeRouteCapacity(s,z):0])),tr=[];
  const income=e.stepTrade(s,cap,tr,prod.income,{}),imported=tr.filter(z=>z.resource==='food'&&z.to===b.id).reduce((n,z)=>n+z.amount,0);
  assert(a.production>0&&imported>0&&s.cells.every(c=>c.industry===0));
  dem(s,tr);e.finishTick(s,prev,[],tr,income,oldFunds,transport,prod);
  assert.equal(a.scarcity,0);assert.equal(b.scarcity,0);near(s.funds,e.round(oldFunds+income),'income settlement');
  trace.push({turn:s.turn,origin:a.pop,receiver:b.pop,foodProduction:a.production,imported,originScarcity:a.scarcity,receiverScarcity:b.scarcity,funds:s.funds});
 }
 assert(a.pop>start.origin&&b.pop>start.receiver&&s.funds>start.funds);
 rows.push({id:'T03',seed,group:group(seed),start,trace,end:{origin:a.pop,receiver:b.pop,funds:s.funds}});
 }
 // T07: same people and essential resources; only available housing differs.
 {const s=m.newWorld(seed,'settlement','off','standard','normal'),a=s.cells[s.capital];
 for(const c of s.cells){Object.assign(c,{reserveHousing:480,food:100,water:100,need:e.need(c),discharge:100,poll:0,waste:0,stress:0,unrest:0,conflict:false,flood:0,production:40,work:1});}
 a.pop=a.initialPop=240;a.need=e.need(a);a.unrest=.5;a.reserveHousing=480;s.turn=e.MIGRATION_RULES.interval;
 const crowded=clone(s),c=crowded.cells[a.id];c.reserveHousing=24;
 function run(w){const prev=w.cells.map(z=>z.pop),p=m.populationTotal(w),births=w.births,deaths=w.deaths,displaced=w.displaced;
 dem(w);e.society(w,prev);assert.equal(m.populationTotal(w),p+w.births-births-w.deaths+deaths-w.displaced+displaced);
 const x=w.cells[a.id];return{pop:x.pop,capacity:x.capacity,unrest:x.unrest,risk:x.risk,crowdRisk:x.diagnostic.riskParts.crowd,scarcity:x.scarcity,departures:w.migration.groups.filter(g=>g.from===a.id).reduce((n,g)=>n+g.people,0)};}
 const roomy=run(s),packed=run(crowded);
 assert.equal(roomy.scarcity,0);assert.equal(packed.scarcity,0);
 assert(packed.capacity<roomy.capacity&&packed.crowdRisk>roomy.crowdRisk&&packed.risk>roomy.risk&&packed.unrest>roomy.unrest);
 assert.equal(roomy.departures,0);assert(packed.departures>0);
 rows.push({id:'T07',seed,group:group(seed),roomy,packed});}
}
// R05: audit the actual full cycle, compare with uninstrumented replay.
const w=vm.runInNewContext(core+`
const ledgerRecords={};
function wrapLedger(name,fn,set){
 set(function(...args){
 const s=args[0],cap=name==='stepTrade'?args[1]:null;
 const before=clone(s.cells),funds=s.funds,initialCap=cap?{...cap}:null;
 const out=fn(...args);
 ledgerRecords[name]={before,after:clone(s.cells),funds,afterFunds:s.funds,result:out,initialCap,cap:cap?{...cap}:null,tr:name==='stepTrade'?clone(args[2]):null,foodLimits:name==='stepDemography'?before.map(c=>techValue(s,'storage',DEMOGRAPHY.foodStockLimit,c.ownerId)):null,materialMode:!!s.materialMode};
 return out;
 });
}
wrapLedger('stepProduction',stepProduction,fn=>stepProduction=fn);
wrapLedger('stepTrade',stepTrade,fn=>stepTrade=fn);
wrapLedger('stepDemography',stepDemography,fn=>stepDemography=fn);
wrapLedger('finishTick',finishTick,fn=>finishTick=fn);
({newWorld,cycle,ledgerRecords,materialGoodsOutput,legacyGoodsOutput,demand,DEMOGRAPHY,round})
`,{module:{exports:{}}});
const balances={population:0,water:0,pollution:0,mineral:0,production:0,trade:0,route:0,consumption:0,funds:0},runs=[];
const total=(cells,k)=>cells.reduce((n,c)=>n+c[k],0);
for(const seed of seeds)for(const mode of ['legacy','materials']){
 const a=w.newWorld(seed,mode),b=m.newWorld(seed,mode);let cycles=0;
 for(let t=0;t<12&&m.populationTotal(b)>0;t++){
  const funds=b.funds;for(const k of Object.keys(w.ledgerRecords))delete w.ledgerRecords[k];
  w.cycle(a);m.cycle(b);assert.equal(JSON.stringify(a),JSON.stringify(b),'instrumentation preserves complete state');
  const h=a.waterBalance,q=a.mass;
  near(h.before+h.rain,h.after+h.evap+h.sea+(h.extraction??0),'water');balances.water++;
  near(q.before+q.emitted,q.after+q.removed+q.decayed+q.exported,'pollution');balances.pollution++;
  assert.equal(m.populationTotal(a),a.initialPop+a.births-a.deaths-a.displaced);balances.population++;
  if(a.materialMode){const x=a.materialBalance;near(x.before+x.extracted,x.after+x.consumed,'ore');near(x.depositBefore,x.depositAfter+x.extracted,'deposit');near(x.imports,x.exports,'ore transfer');balances.mineral+=3;}
  const p=w.ledgerRecords.stepProduction,tr=w.ledgerRecords.stepTrade,d=w.ledgerRecords.stepDemography,fin=w.ledgerRecords.finishTick;
  for(const c of p.after){const old=p.before[c.id];near(c.food-old.food,c.production,'food generated');const goods=a.materialMode?w.materialGoodsOutput(c,c.materials.throughput):w.legacyGoodsOutput(c,Math.min(1,c.water/Math.max(1,c.need)),c.work);near(c.goods-old.goods,goods,'goods generated');balances.production+=2;}
  for(const k of ['food','goods',...(a.materialMode?['ore']:[])]){near(total(tr.before,k),total(tr.after,k),'trade '+k);balances.trade++;}
  for(const id of Object.keys(tr.initialCap)){const used=tr.tr.filter(x=>x.path.includes(id)).reduce((n,x)=>n+x.amount,0);near(tr.initialCap[id],tr.cap[id]+used,'capacity');assert(tr.cap[id]>=-1e-8);balances.route++;}
  for(const c of d.before){const next=d.after[c.id];for(const k of ['food','goods']){const required=w.demand(c,k),consumed=Math.min(c[k],required),limit=k==='food'?d.foodLimits[c.id]:w.DEMOGRAPHY.goodsStockLimit,discarded=Math.max(0,c[k]-consumed-limit);near(c[k],next[k]+consumed+discarded,'consumption and stock cap '+k);balances.consumption++;}}
  near(fin.afterFunds,w.round(funds+tr.result),'funds with actual income');near(a.funds,fin.afterFunds,'no extra debits without orders or research');balances.funds+=2;
  cycles++;
 }
 assert(cycles>0);runs.push({seed,group:group(seed),mode,cycles,endingPop:m.populationTotal(a),funds:a.funds});
}
assert.equal(rows.length,30);assert.equal(runs.length,30);
const result={seeds,directedCases:rows.length,cycleRuns:runs.length,cycles:runs.reduce((n,x)=>n+x.cycles,0),balances,rows,runs,scope:'T03 six controlled economic phases; T07 controlled demography and migration; R05 sampled full cycles legacy/materials without new orders; no general prosperity or complete integrated monetary audit'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_trajectory_evidence.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({ce05Trajectory:result}));
})();
