'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({society,uniform,demand,SUCCESSION_RULES,MIGRATION_RULES})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],rows=[];
let checks=0,draws=0,noDraw=0,splits=0;
const ck=(x,msg)=>{assert(x,msg);checks++;},eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;},json=(a,b,msg)=>eq(JSON.stringify(a),JSON.stringify(b),msg),near=(a,b,msg)=>{ck(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b);};
const world=seed=>m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),funds=s=>Object.values(s.civilizations).reduce((n,c)=>n+c.funds,0),physical=s=>s.cells.map(({ownerId,soldiers,...c})=>c),owners=s=>s.cells.map(c=>c.ownerId);
function strong(s){for(const c of s.cells)Object.assign(c,{condition:1,unrest:0,scarcity:0});}
for(const seed of seeds){
 const group=[42,43,44].includes(seed)?'historical':'random';
 // T15: sustained scarcity, actual social and journey resolvers, no automatic war.
 {const s=world(seed);for(const c of s.cells)Object.assign(c,{pop:100,initialPop:100,reserveHousing:500,capacity:500,condition:1,stress:0,flood:0,unrest:0,scarcity:0,water:100,conflict:false});
 const id=s.civilizations[s.controlledOwnerId].capital,c=s.cells[id];Object.assign(c,{pop:200,initialPop:200,capacity:200,unrest:.5});s.initialPop=m.populationTotal(s);
 const crisis=clone(s);crisis.cells[id].scarcity=1;
 function run(w){const before=m.populationTotal(w),initialOwners=owners(w),initialDeaths=w.deaths,departures=new Map(),trace=[];
 for(let t=1;t<=3*e.MIGRATION_RULES.interval;t++){
  w.turn=t;e.society(w,w.cells.map(c=>c.pop));
  for(const g of w.migration.groups)if(g.from===id)departures.set(g.id,g.people);
  eq(m.populationTotal(w),before-(w.deaths-initialDeaths),'migration population balance');
  json(owners(w),initialOwners,'society cannot change ownership');eq(w.military.wars.length,0,'no automatic war');
  trace.push({turn:t,unrest:w.cells[id].unrest,conflict:w.cells[id].conflict,inTransit:w.migration.groups.reduce((n,g)=>n+g.people,0)});
 }
 return {departures:[...departures.values()].reduce((n,v)=>n+v,0),groups:departures.size,unrest:w.cells[id].unrest,conflict:w.cells[id].conflict,travelDeaths:w.deaths-initialDeaths,trace};}
 const calm=run(s),pressured=run(crisis);
 eq(calm.departures,0);ck(pressured.departures>0&&pressured.groups>0,'actual departures');ck(pressured.unrest>calm.unrest);ck(pressured.trace.some(x=>x.conflict),'civil conflict under sustained pressure');ck(!calm.trace.some(x=>x.conflict));
 rows.push({id:'T15',seed,group,calm,pressured});}
 // T17: actual adjacent conquest resolver, identical stocks, single supply route.
 {const s=world(seed),edge=s.edges.find(z=>s.cells[z.a].ownerId!==s.cells[z.b].ownerId&&s.cells[z.a].pop>0&&s.cells[z.b].pop>0);ck(!!edge);
 const donor=s.cells[edge.a],target=s.cells[edge.b],oldOwner=target.ownerId,owner=donor.ownerId;
 Object.assign(target,{pop:120,initialPop:120,water:100,condition:1,stress:0,flood:0,unrest:0,scarcity:0});
 const initialPop=m.populationTotal(s),initialFunds=funds(s);m.transferTerritory(s,target.id,owner,'conquest');eq(target.ownerId,owner);ck(oldOwner!==owner);eq(m.populationTotal(s),initialPop);near(funds(s),initialFunds,'transfer money');
 for(const c of s.cells)c.food=e.demand(c,'food');donor.food+=100;target.food=0;
 for(const z of s.edges)z.active=z.id===edge.id;
 s.civilizations[owner].funds=1000;const preRecruit=m.populationTotal(s);m.action(s,'recruit',{regionId:target.id,count:12},'small',owner);eq(target.soldiers,12);eq(m.populationTotal(s),preRecruit);
 const cut=clone(s);cut.edges.find(z=>z.id===edge.id).active=false;
 function supply(w){const c=w.cells[target.id],potential=m.supplyPotential(w,c.id).available,before=w.cells.reduce((n,z)=>n+z.food,0),population=m.populationTotal(w),cap=Object.fromEntries(w.edges.map(z=>[z.id,z.active?m.tradeRouteCapacity(w,z):0]));
  m.militarySupply(w,cap);const x=w.military.supply.find(z=>z.regionId===c.id);ck(!!x);near(before,w.cells.reduce((n,z)=>n+z.food,0)+x.consumed,'military food');eq(m.populationTotal(w),population);return {potential,consumed:x.consumed,coverage:x.coverage,strength:m.militaryStrength(c,x.coverage),secessionChance:m.secessionChance(c)};}
 const connected=supply(s),isolated=supply(cut);ck(connected.potential>0);eq(isolated.potential,0);near(connected.coverage,1,'supplied garrison');eq(isolated.coverage,0);ck(connected.strength>0);eq(isolated.strength,0);eq(connected.secessionChance,isolated.secessionChance,'isolation alone is not political pressure');
 cut.cells[target.id].scarcity=1;const pressureChance=m.secessionChance(cut.cells[target.id]);ck(pressureChance>isolated.secessionChance);
 rows.push({id:'T17',seed,group,region:target.id,oldOwner,owner,edge:edge.id,connected,isolated,pressureChance});}
 // T18: strong succession records a new generation, not a physical transformation.
 {const s=world(seed);strong(s);s.turn=e.SUCCESSION_RULES.interval;const cells=clone(s.cells),accounts=clone(s.civilizations),generation=clone(s.politics.generation),ids=Object.keys(s.civilizations);
 m.successionStep(s);json(s.cells,cells);json(s.civilizations,accounts);json(Object.keys(s.civilizations),ids);
 for(const id of ids){eq(s.politics.generation[id],generation[id]+1);eq(s.politics.log.filter(x=>x.eventId==='successionCrisis'&&x.ownerId===id&&x.turn===s.turn).length,1);}
 eq(s.politics.log.filter(x=>x.eventId==='secession').length,0);
 rows.push({id:'T18',seed,group,generations:clone(s.politics.generation),events:clone(s.politics.log)});}
 // T19: real deterministic draw for each preregistered opportunity, no forced split.
 {const s=world(seed);strong(s);const owner=s.controlledOwnerId,c=s.cells.find(z=>z.ownerId===owner&&z.id!==s.civilizations[owner].capital&&z.pop>0);ck(!!c);
 const crisis=clone(s),target=crisis.cells[c.id];Object.assign(target,{unrest:1,scarcity:1,condition:0});
 const p=m.secessionChance(target);near(p,e.SUCCESSION_RULES.maxSplitProbability,'maximum pressure');eq(m.secessionChance(c),0);
 const observations=[];let split=null;
 for(let i=1;i<=10;i++){
  s.turn=crisis.turn=i*e.SUCCESSION_RULES.interval;
  const beforePop=m.populationTotal(crisis),beforeFunds=funds(crisis),beforePhysical=physical(crisis),oldIds=Object.keys(crisis.civilizations),r=e.uniform(seed,crisis.turn,'secession',target.id),expected=r<p;
  m.successionStep(s);m.successionStep(crisis);draws++;
  eq(Object.keys(s.civilizations).length,2,'strong control does not fragment');
  const actual=Object.keys(crisis.civilizations).length>oldIds.length;eq(actual,expected,'actual secession draw');
  eq(m.populationTotal(crisis),beforePop);near(funds(crisis),beforeFunds,'political funds');json(physical(crisis),beforePhysical,'physical state preserved');
  eq(crisis.military.wars.length,0);observations.push({turn:crisis.turn,draw:r,probability:p,split:actual});
  if(!actual){noDraw++;eq(target.ownerId,owner);continue;}
  const log=crisis.politics.log.find(x=>x.eventId==='secession'&&x.turn===crisis.turn&&x.regionId===target.id);ck(!!log);
  ck(target.ownerId!==owner);eq(log.to,target.ownerId);eq(log.from,owner);eq(crisis.civilizations[target.ownerId].capital,target.id);eq(crisis.civilizations[target.ownerId].expansion.budget,0);ck(!!crisis.legacies[target.ownerId]);split=clone(log);splits++;break;
 }
 rows.push({id:'T19',seed,group,region:target.id,probability:p,observations,split});}
}
eq(rows.length,60);ck(splits>0,'panel must witness at least one actual secession; preserve evidence if insufficient');
const result={seeds,cases:rows.length,checks,draws,noDraw,splits,rows,scope:'directed social, military supply and political phases; random panel fixed before execution, no natural full matches, no visual acceptance or estimated event frequencies'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_politics_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Politics:result}));
})();
