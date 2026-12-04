'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({stepProduction,pollutionTransport,stepTrade,stepDemography,finishTick,structureCounts,demand,need,tradeRouteCapacity,round,structureProjection,infrastructure,repair,civilizationScope})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b);
const seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],rows=[];
const group=seed=>seed<=44?'historical':'random';
function setup(c,pop,housing){Object.assign(c,{pop,initialPop:pop,reserveHousing:housing,condition:1,stress:0,unrest:0,conflict:false,flood:0,poll:0,waste:0,water:100,discharge:100,food:0});}
function dem(s,tr=[]){const p=m.populationTotal(s),b=s.births,d=s.deaths;e.stepDemography(s,clone(s.cells),[],tr);assert.equal(m.populationTotal(s),p+s.births-b-s.deaths+d);}
function install(c,type,sizeTier='large'){c.structures=[{id:'fixture.'+type+'.'+c.id,typeId:type,regionId:c.id,sizeTier,status:'operational',condition:1,laborAssigned:0,createdCycle:0,completedCycle:0,retiredCycle:null}];e.structureCounts(c);}
const prod=s=>{const prev=clone(s.cells);return e.stepProduction(s,prev,[],e.pollutionTransport(prev));};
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

 // T04: persistent local shortage vs sufficient food; isolated demographic phases, no claim of a full game.
 {const s=m.newWorld(seed,'materials'),a=s.cells[s.capital];setup(a,240,1000);a.need=e.need(a);a.production=0;a.goods=40;const fed=clone(s),b=fed.cells[a.id],trace=[];
 for(let i=0;i<6;i++){for(const w of [s,fed]){w.turn++;for(const c of w.cells){c.need=e.need(c);c.water=100;}}b.food=e.demand(b,'food');dem(s);dem(fed);assert(a.scarcity>b.scarcity&&a.risk>b.risk);trace.push({turn:i+1,shortage:a.diagnostic.foodShort,risk:a.risk,pop:a.pop,fedPopulation:b.pop});}
 assert(a.pop<b.pop);rows.push({id:'T04',seed,group:group(seed),trace});}
 // T05: identical working farm, difference in available water only.
 {const s=m.newWorld(seed,'materials'),a=s.cells[s.capital];setup(a,240,1000);a.discharge=100;install(a,'farm');const dry=clone(s),b=dry.cells[a.id];b.discharge=0;b.flow=0;b.lake=false;b.lakeVolume=0;a.lake=false;a.lakeVolume=0;prod(s);prod(dry);assert(a.water>b.water&&a.production>b.production&&b.production>=0);assert(a.labor.assigned.farm>0&&a.labor.assigned.farm===b.labor.assigned.farm);rows.push({id:'T05',seed,group:group(seed),water:[a.water,b.water],food:[a.production,b.production]});}
 // T01/T08: regional maintenance and unoccupied installations, no per-building upkeep system.
 {const s=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),a=s.cells[s.civilizations[s.controlledOwnerId].capital];setup(a,240,1000);install(a,'industry','small');a.ore=30;a.oreDeposit=0;prod(s);const active=e.structureProjection(a)[0];assert(active.laborAssigned>0);const empty=clone(s),b=empty.cells[a.id];b.pop=0;prod(empty);const abandoned=e.structureProjection(b)[0];assert.equal(abandoned.displayStatus,'abandoned');assert.equal(abandoned.laborAssigned,0);install(a,'housing');a.pop=12;const housing=e.structureProjection(a)[0];assert(housing.nominalCapacity.residents>a.pop);a.condition=.5;s.civilizations[a.ownerId].funds=1000;const old=a.condition,oldFunds=s.civilizations[a.ownerId].funds;m.action(s,'repair',a.id);assert(a.condition>old&&s.civilizations[a.ownerId].funds<oldFunds);rows.push({id:'T01/T08',seed,group:group(seed),abandoned:abandoned.displayStatus,capacity:housing.nominalCapacity.residents,pop:a.pop,repair:[old,a.condition]});}
}
assert.equal(rows.length,60);
const result={seeds,cases:rows.length,rows,scope:'minimum strategic relationships, controlled phases, no complex mechanics or actual visual acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_strategy_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Strategy:result}));
})();
